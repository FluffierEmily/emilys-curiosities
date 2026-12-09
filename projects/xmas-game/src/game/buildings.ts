import * as T from './tuning';
import type { Biome, GameState, Part, PartKind, RoadLine } from './types';

// ---------------------------------------------------------------------------
// The layout of buildings and roads: a pure function of the biome and the place
// where she arrived. It does not use the random generator of the run. Dresden
// has districts with one landmark each. The suburb has blocks between roads.
// ---------------------------------------------------------------------------

/** A 32-bit integer hash of a block and a salt. */
function hashBlock(bi: number, bj: number, salt: number): number {
  let h = Math.imul(bi | 0, 0x27d4eb2d) ^ Math.imul(bj | 0, 0x165667b1);
  h ^= Math.imul(salt | 0, 0x85ebca6b) ^ 0x9e3779b1;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** A number in [0, 1) from the hash of a block and a salt. */
function unit(bi: number, bj: number, salt: number): number {
  return hashBlock(bi, bj, salt) / 4294967296;
}

/** The parts of one district or block. Cached until the arrival spot changes. */
const cache = new Map<number, Part[]>();
let cacheBiome: Biome | null = null;
let cacheX = NaN;
let cacheY = NaN;

/** The list that `partsNear` fills. The next call reuses it. */
const scratch: Part[] = [];

function key(i: number, j: number): number {
  return (i & 0xffff) * 65536 + (j & 0xffff);
}

function mk(
  id: string,
  kind: PartKind,
  x: number,
  y: number,
  w: number,
  d: number,
  rise: number,
  solid = true,
): Part {
  return { id, kind, x, y, halfW: w / 2, halfH: d / 2, rise, solid };
}

// --- Dresden ---------------------------------------------------------------

const LANDMARKS: readonly PartKind[] = ['frauenkirche', 'semperoper', 'zwingerWall'];

/** The three landmarks cycle so that neighbours left, right, above, and below differ. */
function landmarkIndex(i: number, j: number): number {
  return (((i + 2 * j) % 3) + 3) % 3;
}

function buildDistrict(i: number, j: number, ox: number, oy: number): Part[] {
  const cx = ox + i * T.DISTRICT_SIZE;
  const cy = oy + j * T.DISTRICT_SIZE;
  const id = `dresden:${i}:${j}`;
  const kind = LANDMARKS[landmarkIndex(i, j)]!;
  const out: Part[] = [];
  if (kind === 'frauenkirche' || kind === 'semperoper') {
    const big = kind === 'frauenkirche';
    const w = big ? T.FRAUENKIRCHE_W : T.SEMPEROPER_W;
    const d = big ? T.FRAUENKIRCHE_D : T.SEMPEROPER_D;
    const rise = big ? T.FRAUENKIRCHE_RISE : T.SEMPEROPER_RISE;
    out.push(mk(id, kind, cx, cy - T.LANDMARK_BACK - d / 2, w, d, rise));
    return out;
  }
  // The Zwinger: walls round the yard. The lower wall holds the crown gate.
  const t = T.ZWINGER_WALL_THICK;
  const yw = T.ZWINGER_YARD_W;
  const yd = T.ZWINGER_YARD_D;
  const outerW = yw + 2 * t;
  const outerD = yd + 2 * t;
  const yy = cy - T.LANDMARK_BACK - outerD / 2; // centre of the yard
  const rise = T.ZWINGER_WALL_RISE;
  const half = T.ZWINGER_OPENING / 2;
  // Upper wall, across the full width, with an opening in the middle.
  const upW = (outerW - T.ZWINGER_OPENING) / 2;
  const upX = half + upW / 2;
  const upY = yy - yd / 2 - t / 2;
  out.push(mk(`${id}:up0`, kind, cx - upX, upY, upW, t, rise));
  out.push(mk(`${id}:up1`, kind, cx + upX, upY, upW, t, rise));
  // Left and right walls, between the upper and the lower wall.
  const sideD = (yd - T.ZWINGER_OPENING) / 2;
  const sideY = half + sideD / 2;
  const sideX = yw / 2 + t / 2;
  out.push(mk(`${id}:left0`, kind, cx - sideX, yy - sideY, t, sideD, rise));
  out.push(mk(`${id}:left1`, kind, cx - sideX, yy + sideY, t, sideD, rise));
  out.push(mk(`${id}:right0`, kind, cx + sideX, yy - sideY, t, sideD, rise));
  out.push(mk(`${id}:right1`, kind, cx + sideX, yy + sideY, t, sideD, rise));
  // Lower wall: a stretch of wall, a gate part, the passage, a gate part, a stretch of wall.
  const lowY = yy + yd / 2 + t / 2;
  const passHalf = T.ZWINGER_GATE_PASSAGE / 2;
  const gateX = passHalf + T.ZWINGER_GATE_W / 2;
  const lowW = outerW / 2 - passHalf - T.ZWINGER_GATE_W;
  const lowX = passHalf + T.ZWINGER_GATE_W + lowW / 2;
  out.push(mk(`${id}:low0`, kind, cx - lowX, lowY, lowW, t, rise));
  out.push(mk(`${id}:low1`, kind, cx + lowX, lowY, lowW, t, rise));
  out.push(mk(`${id}:gate0`, 'zwingerGate', cx - gateX, lowY, T.ZWINGER_GATE_W, t, T.ZWINGER_GATE_RISE));
  out.push(mk(`${id}:gate1`, 'zwingerGate', cx + gateX, lowY, T.ZWINGER_GATE_W, t, T.ZWINGER_GATE_RISE));
  return out;
}

// --- The suburb ------------------------------------------------------------

/** Distance from the centre of a block to the edge of its roads. */
const BLOCK_HALF_OPEN = (T.BLOCK_SIZE - T.ROAD_WIDTH) / 2;

function buildBlock(bi: number, bj: number, ox: number, oy: number): Part[] {
  const cx = ox + bi * T.BLOCK_SIZE;
  const cy = oy + bj * T.BLOCK_SIZE;
  const id = `suburb:${bi}:${bj}`;
  const out: Part[] = [];
  const grocery = unit(bi, bj, 1) < T.GROCERY_BLOCK_SHARE;
  const gas = !grocery && unit(bi, bj, 2) < T.GAS_BLOCK_SHARE;
  const gasSide = unit(bi, bj, 3) < 0.5 ? -1 : 1;
  const gasLot = unit(bi, bj, 4) < 0.5 ? 0 : T.LOTS_PER_SIDE - 1;
  /** Centre line of a rectangle along the depth: its near edge is `back` from the road edge. */
  const inward = (side: number, back: number, d: number) =>
    cy + side * BLOCK_HALF_OPEN - side * (back + d / 2);

  for (const side of [-1, 1]) {
    if (grocery && side === -1) {
      const y = inward(side, T.HOME_SETBACK, T.GROCERY_D);
      out.push(mk(`${id}:grocery`, 'grocery', cx, y, T.GROCERY_W, T.GROCERY_D, T.GROCERY_RISE));
      continue;
    }
    for (let k = 0; k < T.LOTS_PER_SIDE; k++) {
      const lx = cx + (k - (T.LOTS_PER_SIDE - 1) / 2) * T.LOT_WIDTH;
      const lotId = `${id}:${side < 0 ? 'u' : 'l'}${k}`;
      if (gas && side === gasSide && k === gasLot) {
        const roofY = inward(side, 0, T.GAS_ROOF_D);
        out.push(mk(`${lotId}:roof`, 'gasRoof', lx, roofY, T.GAS_ROOF_W, T.GAS_ROOF_D, T.GAS_ROOF_RISE, false));
        const pumpY = inward(side, T.GAS_PUMP_BACK, T.GAS_PUMP_D);
        const pumpX = (T.GAS_PUMP_PASSAGE + T.GAS_PUMP_W) / 2;
        out.push(mk(`${lotId}:pump0`, 'gasPump', lx - pumpX, pumpY, T.GAS_PUMP_W, T.GAS_PUMP_D, T.GAS_PUMP_RISE));
        out.push(mk(`${lotId}:pump1`, 'gasPump', lx + pumpX, pumpY, T.GAS_PUMP_W, T.GAS_PUMP_D, T.GAS_PUMP_RISE));
        const shopY = inward(side, T.GAS_ROOF_D + T.GAS_SHOP_BACK, T.GAS_SHOP_D);
        out.push(mk(`${lotId}:shop`, 'gasShop', lx, shopY, T.GAS_SHOP_W, T.GAS_SHOP_D, T.GAS_SHOP_RISE));
        continue;
      }
      const colonial = unit(bi * 8 + k, bj * 2 + (side < 0 ? 0 : 1), 5) < T.COLONIAL_SHARE;
      const w = colonial ? T.COLONIAL_W : T.RANCH_W;
      const d = colonial ? T.COLONIAL_D : T.RANCH_D;
      const rise = colonial ? T.COLONIAL_RISE : T.RANCH_RISE;
      out.push(mk(lotId, colonial ? 'colonial' : 'ranch', lx, inward(side, T.HOME_SETBACK, d), w, d, rise));
    }
  }
  return out;
}

// --- The functions that the other tasks use ---------------------------------

function cell(state: GameState, i: number, j: number): Part[] {
  if (
    cacheBiome !== state.biome ||
    cacheX !== state.clearX ||
    cacheY !== state.clearY ||
    cache.size >= T.BUILDING_CACHE_LIMIT
  ) {
    cache.clear();
    cacheBiome = state.biome;
    cacheX = state.clearX;
    cacheY = state.clearY;
  }
  const k = key(i, j);
  let parts = cache.get(k);
  if (!parts) {
    parts =
      state.biome === 'dresden'
        ? buildDistrict(i, j, state.clearX, state.clearY)
        : buildBlock(i, j, state.clearX, state.clearY);
    cache.set(k, parts);
  }
  return parts;
}

/**
 * Every part of the stage's biome whose base is within `range` units of the point on both
 * axes. The list is reused by the next call, so read it before calling again. The forest
 * and the lake have none.
 */
export function partsNear(
  state: GameState,
  x: number,
  y: number,
  range: number,
): readonly Part[] {
  scratch.length = 0;
  if (state.biome !== 'dresden' && state.biome !== 'suburb') return scratch;
  const size = state.biome === 'dresden' ? T.DISTRICT_SIZE : T.BLOCK_SIZE;
  // Every part lies inside its own square, centred on the cell's centre.
  const i0 = Math.floor((x - range - state.clearX) / size + 0.5);
  const i1 = Math.floor((x + range - state.clearX) / size + 0.5);
  const j0 = Math.floor((y - range - state.clearY) / size + 0.5);
  const j1 = Math.floor((y + range - state.clearY) / size + 0.5);
  for (let i = i0; i <= i1; i++) {
    for (let j = j0; j <= j1; j++) {
      const parts = cell(state, i, j);
      for (let n = 0; n < parts.length; n++) {
        const p = parts[n]!;
        if (Math.abs(p.x - x) - p.halfW > range) continue;
        if (Math.abs(p.y - y) - p.halfH > range) continue;
        scratch.push(p);
      }
    }
  }
  return scratch;
}

/** The centre line of the road of an axis that lies nearest to a coordinate. */
function lineNear(origin: number, v: number): number {
  const offset = T.BLOCK_SIZE / 2;
  return origin + offset + Math.round((v - origin - offset) / T.BLOCK_SIZE) * T.BLOCK_SIZE;
}

/** Is the point on a road? Only the suburb has roads. */
export function roadAt(state: GameState, x: number, y: number): boolean {
  if (state.biome !== 'suburb') return false;
  const halfRoad = T.ROAD_WIDTH / 2;
  return (
    Math.abs(x - lineNear(state.clearX, x)) <= halfRoad ||
    Math.abs(y - lineNear(state.clearY, y)) <= halfRoad
  );
}

/**
 * The centre line of the nearest road, or null where there are no roads (every biome but the
 * suburb). With `axis`, only roads of that axis count: 'x' for a road that runs down on the
 * line x = at, 'y' for a road that runs across on the line y = at.
 */
export function nearestRoad(
  state: GameState,
  x: number,
  y: number,
  axis?: 'x' | 'y',
): RoadLine | null {
  if (state.biome !== 'suburb') return null;
  const ax = lineNear(state.clearX, x);
  const ay = lineNear(state.clearY, y);
  if (axis === 'x') return { axis: 'x', at: ax };
  if (axis === 'y') return { axis: 'y', at: ay };
  return Math.abs(x - ax) <= Math.abs(y - ay)
    ? { axis: 'x', at: ax }
    : { axis: 'y', at: ay };
}
