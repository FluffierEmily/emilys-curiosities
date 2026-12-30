import { LEVELS } from './levels';
import { LEVEL_SIZE, expandLevel, groundAt, shapeBounds } from './levels/level';
import type { ExpandedLevel } from './levels/level';
import { ICE_BROKEN, icePixelAt } from './thin-ice';
import { passesOver } from './hunter-kinds';
import * as T from './tuning';
import type { Biome, BoulderKind, GameState, GroundKind, IceLayer, Obstacle, Part, Snowman, SnowPatch, Tram, TramWagon } from './types';

/** Largest base radius of any obstacle. */
const MAX_BASE = Math.max(T.TALL_RADIUS, T.LOW_RADIUS, T.BRANCH_RADIUS, ...Object.values(T.BOULDERS).map((b) => b.radius));
/** The farthest that the drawing of an obstacle reaches above the centre of its base. */
export const MAX_DRAW_HEIGHT = Math.max(T.TALL_DRAW_HEIGHT, ...Object.values(T.BOULDERS).map((b) => b.height));
const TALL_COVER = { half: T.TALL_DRAW_WIDTH / 2, height: T.TALL_DRAW_HEIGHT };
const BOULDER_COVERS = Object.fromEntries(
  Object.entries(T.BOULDERS).map(([kind, b]) => [kind, { half: b.radius, height: b.height }]),
) as Record<BoulderKind, { half: number; height: number }>;

/** The box above the base in which the drawing of an obstacle hides what is behind it, or null for a low one. */
export function coverOf(o: Obstacle): { half: number; height: number } | null {
  if (o.kind === 'tall') return TALL_COVER;
  return o.boulder && o.boulder !== 'stone' ? BOULDER_COVERS[o.boulder] : null;
}

// ---------------------------------------------------------------------------
// The level, and what is derived from it once: buckets of obstacles and parts, and a coarse
// map of where water may lie. The level is a tile that repeats in every direction: a point
// of the game reads the level at its position modulo `LEVEL_SIZE`, and a thing of the level
// has one id, so one state, in all its copies.
// ---------------------------------------------------------------------------

const SIZE = LEVEL_SIZE;
/** Side of a bucket, in units. */
const BUCKET = 60;
const BUCKETS = SIZE / BUCKET;
/** Side of a cell of the water map, in units. */
const WET_CELL = 12;
const WET_COLS = SIZE / WET_CELL;
/** Side of a cell of the map of what is near, in units. */
const NEAR_CELL = 6;
const NEAR_COLS = SIZE / NEAR_CELL;
/** The largest body that the map of what is near answers for. A larger one looks the lists up. */
const NEAR_BODY = 8;
/** The bits of that map. */
const NEAR_OBSTACLE = 1;
const NEAR_PART = 2;

interface Derived {
  level: ExpandedLevel;
  /** The obstacles of each bucket, by the bucket of their place in the level. */
  obstacles: Obstacle[][];
  /** The parts that reach into each bucket, round the wrap. */
  parts: Part[][];
  /** 1 where a water area may cover the cell. 0 where none does. */
  wet: Uint8Array;
  hasWater: boolean;
  /** For each cell, whether a body of `NEAR_BODY` in it may touch an obstacle or a solid part. */
  near: Uint8Array;
}

const derived: Partial<Record<Biome, Derived>> = {};

/** A coordinate inside the level: 0 up to `LEVEL_SIZE`. */
function wrap(v: number): number {
  const m = v % SIZE;
  const w = m < 0 ? m + SIZE : m;
  return w >= SIZE ? 0 : w;
}

function bucketOf(i: number): number {
  return ((i % BUCKETS) + BUCKETS) % BUCKETS;
}

/** Marks each cell of `near` that comes within `reach` of the box, round the wrap. An obstacle is a box with no size. */
function markNear(near: Uint8Array, bit: number, x: number, y: number, halfW: number, halfH: number, reach: number): void {
  const i1 = Math.floor((x + halfW + reach) / NEAR_CELL);
  const j1 = Math.floor((y + halfH + reach) / NEAR_CELL);
  for (let j = Math.floor((y - halfH - reach) / NEAR_CELL); j <= j1; j++) {
    // From the box to the nearest edge of the cell.
    const dy = Math.max(0, j * NEAR_CELL - y - halfH, y - halfH - (j + 1) * NEAR_CELL);
    for (let i = Math.floor((x - halfW - reach) / NEAR_CELL); i <= i1; i++) {
      const dx = Math.max(0, i * NEAR_CELL - x - halfW, x - halfW - (i + 1) * NEAR_CELL);
      if (dx * dx + dy * dy > reach * reach) continue;
      near[(((j % NEAR_COLS) + NEAR_COLS) % NEAR_COLS) * NEAR_COLS + (((i % NEAR_COLS) + NEAR_COLS) % NEAR_COLS)]! |= bit;
    }
  }
}

function derive(biome: Biome): Derived {
  const level = expandLevel(LEVELS[biome]);
  const obstacles: Obstacle[][] = Array.from({ length: BUCKETS * BUCKETS }, () => []);
  for (const o of level.obstacles) {
    obstacles[bucketOf(Math.floor(wrap(o.y) / BUCKET)) * BUCKETS + bucketOf(Math.floor(wrap(o.x) / BUCKET))]!.push(o);
  }
  const parts: Part[][] = Array.from({ length: BUCKETS * BUCKETS }, () => []);
  for (const p of level.parts) {
    const i0 = Math.floor((p.x - p.halfW) / BUCKET);
    const i1 = Math.min(Math.floor((p.x + p.halfW) / BUCKET), i0 + BUCKETS - 1);
    const j0 = Math.floor((p.y - p.halfH) / BUCKET);
    const j1 = Math.min(Math.floor((p.y + p.halfH) / BUCKET), j0 + BUCKETS - 1);
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) parts[bucketOf(j) * BUCKETS + bucketOf(i)]!.push(p);
    }
  }
  const wet = new Uint8Array(WET_COLS * WET_COLS);
  let hasWater = false;
  for (const g of level.ground) {
    if (g.kind !== 'water') continue;
    hasWater = true;
    const [left, top, right, bottom] = shapeBounds(g.shape);
    const i1 = Math.floor((right + 1) / WET_CELL);
    const j1 = Math.floor((bottom + 1) / WET_CELL);
    for (let j = Math.floor((top - 1) / WET_CELL); j <= j1; j++) {
      for (let i = Math.floor((left - 1) / WET_CELL); i <= i1; i++) {
        wet[(((j % WET_COLS) + WET_COLS) % WET_COLS) * WET_COLS + (((i % WET_COLS) + WET_COLS) % WET_COLS)] = 1;
      }
    }
  }
  // A little more than the reach, so that no rounding leaves out a cell.
  const near = new Uint8Array(NEAR_COLS * NEAR_COLS);
  for (const o of level.obstacles) markNear(near, NEAR_OBSTACLE, o.x, o.y, 0, 0, o.radius + NEAR_BODY + 0.01);
  for (const p of level.parts) if (p.solid) markNear(near, NEAR_PART, p.x, p.y, p.halfW, p.halfH, NEAR_BODY + 0.01);
  return { level, obstacles, parts, wet, hasWater, near };
}

/**
 * What a round body at the point may touch, as bits of `near`. A bit that is not set is certain; one
 * that is set needs a look at the lists. Broken obstacles still count.
 */
function nearBits(d: Derived, x: number, y: number, radius: number): number {
  if (radius > NEAR_BODY) return NEAR_OBSTACLE | NEAR_PART;
  return d.near[Math.floor(wrap(y) / NEAR_CELL) * NEAR_COLS + Math.floor(wrap(x) / NEAR_CELL)]!;
}

function derivedOf(biome: Biome): Derived {
  return (derived[biome] ??= derive(biome));
}

/** The level of the state's biome, expanded once. */
export function levelOf(state: Pick<GameState, 'biome'>): ExpandedLevel {
  return derivedOf(state.biome).level;
}

/** The kind of ground at a point, read at the point modulo the level. */
export function groundKindAt(state: Pick<GameState, 'biome'>, x: number, y: number): GroundKind {
  return groundAt(derivedOf(state.biome).level, wrap(x), wrap(y));
}

/**
 * True when the last ground area that covers the point is water, or when the cell of the
 * ice layer at the point is broken. Pass no layer to ignore the broken ice.
 */
function waterAt(d: Derived, x: number, y: number, ice: IceLayer | null): boolean {
  if (ice !== null && ice.codes[icePixelAt(x, y)] === ICE_BROKEN) return true;
  if (!d.hasWater) return false;
  const wx = wrap(x);
  const wy = wrap(y);
  if (d.wet[Math.floor(wy / WET_CELL) * WET_COLS + Math.floor(wx / WET_CELL)] === 0) return false;
  return groundAt(d.level, wx, wy) === 'water';
}

// ---------------------------------------------------------------------------
// Obstacles near a point, each at the copy nearest the point.
// ---------------------------------------------------------------------------

/** The broken ids of a run as a set, by their list. */
const brokenSets = new WeakMap<string[], Set<string>>();

/**
 * The broken ids as a set. The list only grows, and a new stage starts a new one, so the set takes
 * what is new since the last call. Every search asks it, and a list gets slow as a stage goes on.
 */
function brokenOf(state: GameState): Set<string> {
  const list = state.broken;
  let set = brokenSets.get(list);
  if (!set) brokenSets.set(list, (set = new Set()));
  if (set.size !== list.length) for (const id of list) set.add(id);
  return set;
}

/** Copies of obstacles at another tile, reused by every call. */
const obstaclePool: Obstacle[] = [];
const scratch: Obstacle[] = [];

/**
 * Fills a shared list with the obstacles near a point: the ones of the level whose centre
 * is within `range` on both axes, without the broken ones. The list is reused by the next
 * call, so read it before calling again. A copy of the level's own tile is the level's own
 * object; another copy is a pooled object (or a new one when `fresh`) with the same id.
 */
function scan(state: GameState, x: number, y: number, range: number, fresh = false): Obstacle[] {
  scratch.length = 0;
  const d = derivedOf(state.biome);
  const broken = brokenOf(state);
  const i0 = Math.floor((x - range) / BUCKET);
  const i1 = Math.floor((x + range) / BUCKET);
  const j0 = Math.floor((y - range) / BUCKET);
  const j1 = Math.floor((y + range) / BUCKET);
  let used = 0;
  for (let j = j0; j <= j1; j++) {
    const bj = bucketOf(j);
    const oy = Math.floor(j / BUCKETS) * SIZE;
    for (let i = i0; i <= i1; i++) {
      const bi = bucketOf(i);
      const ox = Math.floor(i / BUCKETS) * SIZE;
      const cell = d.obstacles[bj * BUCKETS + bi]!;
      for (let k = 0; k < cell.length; k++) {
        const o = cell[k]!;
        const wx = o.x + ox;
        const wy = o.y + oy;
        if (Math.abs(wx - x) > range || Math.abs(wy - y) > range) continue;
        if (broken.size > 0 && broken.has(o.id)) continue;
        if (ox === 0 && oy === 0) {
          scratch.push(o);
        } else if (fresh) {
          scratch.push({ ...o, x: wx, y: wy });
        } else {
          const slot = (obstaclePool[used] ??= { id: '', kind: 'branch', x: 0, y: 0, radius: 0 });
          used++;
          slot.id = o.id;
          slot.kind = o.kind;
          slot.x = wx;
          slot.y = wy;
          slot.radius = o.radius;
          slot.look = o.look;
          slot.boulder = o.boulder;
          scratch.push(slot);
        }
      }
    }
  }
  return scratch;
}

/**
 * Every obstacle of the level whose centre is within `range` units of the point on both
 * axes, without the broken ones. Each is at the copy of the level nearest the point. The
 * list and the objects are new, so a caller may keep them.
 */
export function obstaclesNear(
  state: GameState,
  x: number,
  y: number,
  range: number,
): Obstacle[] {
  return scan(state, x, y, range, true).slice();
}

// ---------------------------------------------------------------------------
// Parts near a point.
// ---------------------------------------------------------------------------

const partPool: Part[] = [];
const partScratch: Part[] = [];

function scanParts(state: GameState, x: number, y: number, range: number): Part[] {
  partScratch.length = 0;
  const d = derivedOf(state.biome);
  const gone = state.goneParts;
  const i0 = Math.floor((x - range) / BUCKET);
  const i1 = Math.floor((x + range) / BUCKET);
  const j0 = Math.floor((y - range) / BUCKET);
  const j1 = Math.floor((y + range) / BUCKET);
  let used = 0;
  for (let j = j0; j <= j1; j++) {
    const bj = bucketOf(j);
    const oy = Math.floor(j / BUCKETS) * SIZE;
    for (let i = i0; i <= i1; i++) {
      const bi = bucketOf(i);
      const ox = Math.floor(i / BUCKETS) * SIZE;
      const cell = d.parts[bj * BUCKETS + bi]!;
      for (let k = 0; k < cell.length; k++) {
        const p = cell[k]!;
        if (gone.size > 0 && gone.has(p.id)) continue;
        // A part that runs through an edge is in a bucket of the other side: try each copy.
        for (let sy = -1; sy <= 1; sy++) {
          const wy = p.y + oy + sy * SIZE;
          if (Math.abs(wy - y) > p.halfH + range) continue;
          for (let sx = -1; sx <= 1; sx++) {
            const wx = p.x + ox + sx * SIZE;
            if (Math.abs(wx - x) > p.halfW + range) continue;
            let seen = false;
            for (let m = 0; m < partScratch.length; m++) {
              const q = partScratch[m]!;
              if (q.id === p.id && q.x === wx && q.y === wy) {
                seen = true;
                break;
              }
            }
            if (seen) continue;
            if (wx === p.x && wy === p.y) {
              partScratch.push(p);
            } else {
              const slot = (partPool[used] ??= { id: '', kind: p.kind, x: 0, y: 0, halfW: 0, halfH: 0, rise: 0, solid: true });
              used++;
              slot.id = p.id;
              slot.kind = p.kind;
              slot.x = wx;
              slot.y = wy;
              slot.halfW = p.halfW;
              slot.halfH = p.halfH;
              slot.rise = p.rise;
              slot.solid = p.solid;
              slot.style = p.style;
              partScratch.push(slot);
            }
          }
        }
      }
    }
  }
  return partScratch;
}

/**
 * The parts whose base is within `range` units of the point on both axes, each at the copy
 * of the level nearest the point. The list and the objects are shared and reused by the
 * next call to this function or to any function of the walls: read them before that, and
 * copy what you keep.
 */
export function partsNear(state: GameState, x: number, y: number, range: number): Part[] {
  return scanParts(state, x, y, range);
}

/** True when a round body at the point overlaps the base of the part. */
function overlapsPart(p: Part, x: number, y: number, radius: number): boolean {
  const qx = Math.max(p.x - p.halfW, Math.min(p.x + p.halfW, x));
  const qy = Math.max(p.y - p.halfH, Math.min(p.y + p.halfH, y));
  return (x - qx) ** 2 + (y - qy) ** 2 < radius * radius;
}

/** The solid part that a round body at the point overlaps most, or null. The object is shared. */
function solidPartAt(state: GameState, x: number, y: number, radius: number): Part | null {
  const list = scanParts(state, x, y, radius);
  let hit: Part | null = null;
  let deepest = -1;
  for (let i = 0; i < list.length; i++) {
    const p = list[i]!;
    if (!p.solid || !overlapsPart(p, x, y, radius)) continue;
    const qx = Math.max(p.x - p.halfW, Math.min(p.x + p.halfW, x));
    const qy = Math.max(p.y - p.halfH, Math.min(p.y + p.halfH, y));
    const depth = radius * radius - ((x - qx) ** 2 + (y - qy) ** 2);
    if (depth > deepest) {
      deepest = depth;
      hit = p;
    }
  }
  return hit;
}

/**
 * True when a body of this radius at the point stands in a solid part, in water, or in broken
 * ice. A body that `crossHoles` flies over broken ice.
 */
export function inWall(state: GameState, x: number, y: number, radius: number, crossHoles = false): boolean {
  return (
    waterAt(derivedOf(state.biome), x, y, crossHoles ? null : state.ice) ||
    solidPartAt(state, x, y, radius) !== null ||
    tramAt(state, x, y, radius)
  );
}

// ---------------------------------------------------------------------------
// The tram: a row of wagons, each a turned rectangle that blocks, and carries a body aside.
// ---------------------------------------------------------------------------

const TRAM_HALF_L = T.TRAM_LENGTH / 2;
const TRAM_HALF_W = T.TRAM_WIDTH / 2;

/** The first wagon of the tram that a round body at the point touches, or null. */
function wagonAt(t: Tram, x: number, y: number, radius: number): TramWagon | null {
  const wagons = t.wagons;
  for (let i = 0; i < wagons.length; i++) {
    const w = wagons[i]!;
    const rx = x - w.x;
    const ry = y - w.y;
    if (Math.abs(rx * w.dx + ry * w.dy) < TRAM_HALF_L + radius && Math.abs(ry * w.dx - rx * w.dy) < TRAM_HALF_W + radius) {
      return w;
    }
  }
  return null;
}

/** True when a round body at the point touches an active tram. */
function tramAt(state: GameState, x: number, y: number, radius: number): boolean {
  const trams = state.trams;
  for (let i = 0; i < trams.length; i++) {
    const t = trams[i]!;
    if (t.active && wagonAt(t, x, y, radius) !== null) return true;
  }
  return false;
}

/** The first place along the segment, 0 to 1, where a thing of `radius` meets an active tram, or 2. */
function tramT(state: GameState, ax: number, ay: number, bx: number, by: number, radius: number): number {
  let best = 2;
  const trams = state.trams;
  for (let i = 0; i < trams.length; i++) {
    const t = trams[i]!;
    if (!t.active) continue;
    for (let j = 0; j < t.wagons.length; j++) {
      const w = t.wagons[j]!;
      // The segment in the frame of the wagon: u along its long side, v across it.
      const rax = ax - w.x;
      const ray = ay - w.y;
      const au = rax * w.dx + ray * w.dy;
      const av = ray * w.dx - rax * w.dy;
      const bu = (bx - w.x) * w.dx + (by - w.y) * w.dy;
      const bv = (by - w.y) * w.dx - (bx - w.x) * w.dy;
      let t0 = 0;
      let t1 = 1;
      for (let axis = 0; axis < 2 && t0 <= t1; axis++) {
        const a = axis === 0 ? au : av;
        const v = (axis === 0 ? bu : bv) - a;
        const reach = (axis === 0 ? TRAM_HALF_L : TRAM_HALF_W) + radius;
        if (Math.abs(v) < 1e-12) {
          if (a < -reach || a > reach) t0 = 2;
        } else {
          const ta = (-reach - a) / v;
          const tb = (reach - a) / v;
          t0 = Math.max(t0, Math.min(ta, tb));
          t1 = Math.min(t1, Math.max(ta, tb));
        }
      }
      if (t0 <= t1 && t0 < best) best = t0;
    }
  }
  return best;
}

/** True when a round body at the point stands in a solid part, an obstacle that is not a branch, or water. */
function blockedAt(state: GameState, x: number, y: number, radius: number): boolean {
  if (waterAt(derivedOf(state.biome), x, y, state.ice) || solidPartAt(state, x, y, radius) !== null) return true;
  const list = scan(state, x, y, radius + MAX_BASE);
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    const reach = o.radius + radius;
    if (o.kind !== 'branch' && (o.x - x) ** 2 + (o.y - y) ** 2 < reach * reach) return true;
  }
  return false;
}

const aside = { x: 0, y: 0 };

/**
 * Puts in `aside` the place beside the tram, on one side of it, where a body at the point touches no
 * wagon. At a bend or a gap the body can leave one wagon and still touch the next, so it goes on to
 * the same side. Returns false if that place is a wall.
 */
function besideTram(state: GameState, t: Tram, x: number, y: number, radius: number, side: number): boolean {
  const off = TRAM_HALF_W + radius + 0.01;
  let w = wagonAt(t, x, y, radius);
  for (let i = 0; w !== null && i < 2 * t.wagons.length; i++) {
    const u = (x - w.x) * w.dx + (y - w.y) * w.dy;
    // The normal of the long side is (-dy, dx).
    x = w.x + w.dx * u - w.dy * off * side;
    y = w.y + w.dy * u + w.dx * off * side;
    w = wagonAt(t, x, y, radius);
  }
  aside.x = x;
  aside.y = y;
  return w === null && !blockedAt(state, x, y, radius);
}

/**
 * Carries a round body out of every active tram, across to the nearer long side. If that side
 * is a wall, to the other side. Returns true if the body moved.
 */
export function pushOutOfTrams(state: GameState, body: Point, radius: number): boolean {
  const trams = state.trams;
  let moved = false;
  // Twice: where two lines cross, leaving one tram can put the body in the other.
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < trams.length; i++) {
      const t = trams[i]!;
      if (!t.active) continue;
      const w = wagonAt(t, body.x, body.y, radius);
      if (w === null) continue;
      const side = (body.y - w.y) * w.dx - (body.x - w.x) * w.dy >= 0 ? 1 : -1;
      // Both sides are walls: the body stays where it is.
      if (!besideTram(state, t, body.x, body.y, radius, side) && !besideTram(state, t, body.x, body.y, radius, -side)) continue;
      body.x = aside.x;
      body.y = aside.y;
      moved = true;
    }
  }
  return moved;
}

/** The first place along the segment, 0 to 1, where a thing of `radius` meets the part's base, or 2. */
function segmentPartT(ax: number, ay: number, bx: number, by: number, p: Part, radius: number): number {
  let t0 = 0;
  let t1 = 1;
  for (let axis = 0; axis < 2; axis++) {
    const a = axis === 0 ? ax : ay;
    const v = (axis === 0 ? bx : by) - a;
    const lo = (axis === 0 ? p.x - p.halfW : p.y - p.halfH) - radius;
    const hi = (axis === 0 ? p.x + p.halfW : p.y + p.halfH) + radius;
    if (Math.abs(v) < 1e-12) {
      if (a < lo || a > hi) return 2;
    } else {
      const ta = (lo - a) / v;
      const tb = (hi - a) / v;
      t0 = Math.max(t0, Math.min(ta, tb));
      t1 = Math.min(t1, Math.max(ta, tb));
      if (t0 > t1) return 2;
    }
  }
  return t0;
}

/** The id of the part that the last `wallT` found first, or '' when it was a tram or nothing. */
let wallId = '';

/** The first place along the segment where a thing of `radius` meets a solid part or a tram, 0 to 1, or 2. */
function wallT(state: GameState, ax: number, ay: number, bx: number, by: number, radius: number): number {
  const half = Math.hypot(bx - ax, by - ay) / 2 + radius;
  const list = scanParts(state, (ax + bx) / 2, (ay + by) / 2, half);
  let best = tramT(state, ax, ay, bx, by, radius);
  wallId = '';
  for (let i = 0; i < list.length; i++) {
    const p = list[i]!;
    if (!p.solid) continue;
    const t = segmentPartT(ax, ay, bx, by, p, radius);
    if (t < best) {
      best = t;
      wallId = p.id;
    }
  }
  return best;
}

/** The id of the part that stopped the last snowball that `snowballHits` reported, or '' for anything else. */
export function ballStoppedBy(): string {
  return wallId;
}

// ---------------------------------------------------------------------------
// Snow on the lake: the grip on the ice.
// ---------------------------------------------------------------------------

/** The snow patches of the lake that reach into the box, at the copy nearest the box. Empty in every other biome. */
export function snowPatchesNear(
  biome: Biome,
  x: number,
  y: number,
  range: number,
): SnowPatch[] {
  const out: SnowPatch[] = [];
  if (biome !== 'lake') return out;
  for (const p of derivedOf(biome).level.snowPatches) {
    const reach = range + p.radius;
    for (let a = Math.ceil((x - reach - p.x) / SIZE); a <= Math.floor((x + reach - p.x) / SIZE); a++) {
      for (let b = Math.ceil((y - reach - p.y) / SIZE); b <= Math.floor((y + reach - p.y) / SIZE); b++) {
        out.push(a === 0 && b === 0 ? p : { x: p.x + a * SIZE, y: p.y + b * SIZE, radius: p.radius });
      }
    }
  }
  return out;
}

/** True when the biome is not the lake, or when the ground at the point is not ice. */
export function onSnow(state: GameState, x: number, y: number): boolean {
  if (state.biome !== 'lake') return true;
  // The ground at the centre of the pixel, as the ice layer reads it, so that both agree at a snow edge.
  const kind = groundKindAt(state, Math.floor(wrap(x)) + 0.5, Math.floor(wrap(y)) + 0.5);
  return kind !== 'ice' && kind !== 'thinIce';
}

// ---------------------------------------------------------------------------
// Breaking.
// ---------------------------------------------------------------------------

/** Breaks an obstacle for the rest of the stage. */
export function breakObstacle(state: GameState, o: Obstacle): void {
  if (state.broken.includes(o.id)) return;
  state.broken.push(o.id);
  delete state.wear[o.id];
  state.events.push({ type: 'obstacleBroken', id: o.id, kind: o.kind, x: o.x, y: o.y });
}

/** Adds wear to a branch. `hits` and `touch` are the amounts to add. */
function wearBranch(state: GameState, o: Obstacle, hits: number, touch: number): void {
  const w = (state.wear[o.id] ??= { hits: 0, touch: 0 });
  w.hits += hits;
  w.touch += touch;
  if (w.hits >= T.BRANCH_SNOWBALL_HITS || w.touch >= T.BRANCH_TOUCH_SECONDS) {
    breakObstacle(state, o);
  }
}

/** A gust of hail breaks every branch inside it. A heavy hunter breaks every tall solid too, with `tall`. */
export function breakObstaclesIn(state: GameState, x: number, y: number, radius: number, tall = false): void {
  const list = scan(state, x, y, radius + MAX_BASE);
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    if (o.kind !== 'branch' && !(tall && o.kind === 'tall')) continue;
    if ((o.x - x) ** 2 + (o.y - y) ** 2 <= (radius + o.radius) ** 2) {
      breakObstacle(state, o);
    }
  }
}

// ---------------------------------------------------------------------------
// Bodies that meet obstacles, solid parts, and water.
// ---------------------------------------------------------------------------

export interface Point {
  x: number;
  y: number;
}

/** The list for a place with nothing near. */
const NONE: readonly never[] = [];

/** Pushes a round body out of a part's base along the normal. Returns true if it moved. */
function pushOutOfPart(p: Part, body: Point, radius: number): boolean {
  const left = p.x - p.halfW;
  const right = p.x + p.halfW;
  const top = p.y - p.halfH;
  const bottom = p.y + p.halfH;
  const qx = Math.max(left, Math.min(right, body.x));
  const qy = Math.max(top, Math.min(bottom, body.y));
  const dx = body.x - qx;
  const dy = body.y - qy;
  const sq = dx * dx + dy * dy;
  if (sq >= (radius - 1e-4) ** 2 && sq > 0) return false;
  if (sq > 1e-12) {
    const d = Math.sqrt(sq);
    body.x = qx + (dx / d) * radius;
    body.y = qy + (dy / d) * radius;
    return true;
  }
  // The centre is inside the base: leave by the nearest side.
  const toLeft = body.x - left;
  const toRight = right - body.x;
  const toTop = body.y - top;
  const toBottom = bottom - body.y;
  const least = Math.min(toLeft, toRight, toTop, toBottom);
  if (least === toLeft) body.x = left - radius;
  else if (least === toRight) body.x = right + radius;
  else if (least === toTop) body.y = top - radius;
  else body.y = bottom + radius;
  return true;
}

/** A body in water goes to the nearest dry place on a ring round it. Returns true if it moved. */
function leaveWater(state: GameState, body: Point, radius: number, ice: IceLayer | null): boolean {
  const d = derivedOf(state.biome);
  if (!waterAt(d, body.x, body.y, ice)) return false;
  for (let ring = 1; ring <= 20; ring++) {
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const x = body.x + Math.cos(a) * ring * 2;
      const y = body.y + Math.sin(a) * ring * 2;
      if (!waterAt(d, x, y, ice) && solidPartAt(state, x, y, radius) === null) {
        body.x = x;
        body.y = y;
        return true;
      }
    }
  }
  return false;
}

/** A body that moved from (ox, oy) into water keeps the part of its move that leaves it on dry ground. */
function holdOutOfWater(state: GameState, body: Point, ox: number, oy: number): void {
  const d = derivedOf(state.biome);
  const ice = state.ice;
  if (!waterAt(d, body.x, body.y, ice)) return;
  const wide = Math.abs(body.x - ox) >= Math.abs(body.y - oy);
  const nx = body.x;
  const ny = body.y;
  if (wide && !waterAt(d, nx, oy, ice)) body.y = oy;
  else if (!wide && !waterAt(d, ox, ny, ice)) body.x = ox;
  else if (!waterAt(d, ox, ny, ice)) body.x = ox;
  else if (!waterAt(d, nx, oy, ice)) body.y = oy;
  else {
    body.x = ox;
    body.y = oy;
  }
}

/**
 * Pushes a round body out of every obstacle and every solid part along the normal, and out of
 * water to the nearest dry place. It ends outside all of them, unless they are packed so tight
 * that no place is free. A body that `crossHoles` may stand in broken ice, and one that goes
 * `throughBranches` may stand in a branch. Returns true if the body moved.
 */
export function pushOut(state: GameState, body: Point, radius: number, crossHoles = false, throughBranches = false): boolean {
  let moved = false;
  const d = derivedOf(state.biome);
  for (let pass = 0; pass < 4; pass++) {
    let again = false;
    // The push-apart asks this for every enemy, many times a step, and most stand in the open.
    const list = nearBits(d, body.x, body.y, radius) & NEAR_OBSTACLE ? scan(state, body.x, body.y, radius + MAX_BASE) : NONE;
    for (let i = 0; i < list.length; i++) {
      const o = list[i]!;
      if (throughBranches && o.kind === 'branch') continue;
      const dx = body.x - o.x;
      const dy = body.y - o.y;
      const reach = o.radius + radius;
      const sq = dx * dx + dy * dy;
      if (sq >= (reach - 1e-4) ** 2) continue;
      const away = Math.sqrt(sq);
      if (away > 1e-6) {
        body.x = o.x + (dx / away) * reach;
        body.y = o.y + (dy / away) * reach;
      } else {
        body.x = o.x + reach;
      }
      moved = true;
      again = true;
    }
    const parts = nearBits(d, body.x, body.y, radius) & NEAR_PART ? scanParts(state, body.x, body.y, radius) : NONE;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]!;
      if (p.solid && pushOutOfPart(p, body, radius)) {
        moved = true;
        again = true;
      }
    }
    if (state.trams.length > 0 && pushOutOfTrams(state, body, radius)) {
      moved = true;
      again = true;
    }
    if (!again) break;
  }
  if (leaveWater(state, body, radius, crossHoles ? null : state.ice)) moved = true;
  return moved;
}

/** Her walk: she moves, then slides out of whatever she walked into. Water holds her at its edge. */
export function walkPlayer(state: GameState, dx: number, dy: number): void {
  walkBody(state, state.player, dx, dy);
}

/** The walk of her or of a deer. */
export function walkBody(state: GameState, body: Point & { radius: number }, dx: number, dy: number): void {
  const ox = body.x;
  const oy = body.y;
  body.x += dx;
  body.y += dy;
  holdOutOfWater(state, body, ox, oy);
  pushOut(state, body, body.radius);
}

/** True when a body at the point stands on whole ground, with no wall, solid, or tram. */
export function landsFree(state: GameState, x: number, y: number, radius: number): boolean {
  return !inWall(state, x, y, radius) && !solidAt(state, x, y, radius);
}

/**
 * Her dash. She travels along (dx, dy) in short steps. A branch breaks and the dash goes
 * on. A tall or a low solid, a solid part, or water stops her. Broken ice stops her too, unless
 * her dash lands on whole ground: `ahead` is the distance from her to the end of the whole
 * dash, and then she flies over a hole. Returns true if one stopped her.
 */
export function dashPlayer(state: GameState, dx: number, dy: number, ahead = 0): boolean {
  const p = state.player;
  const len = Math.hypot(dx, dy);
  if (len < 1e-9) return false;
  const cross =
    state.ice !== null &&
    ahead > 0 &&
    landsFree(state, p.x + (dx / len) * ahead, p.y + (dy / len) * ahead, p.radius);
  const stopped = travel(state, p, dx, dy, cross);
  pushOut(state, p, p.radius, cross);
  return stopped;
}

/**
 * A leap of a wolf, along (dx, dy), in short steps, with the checks of her dash. A branch breaks
 * and the leap goes on. A tall or a low solid, a solid part, water, and a hole in the ice end it.
 * Returns true if one ended it.
 */
export function leapEnemy(state: GameState, e: Snowman, dx: number, dy: number): boolean {
  return travel(state, e, dx, dy, false);
}

/**
 * The steps of a dash or a leap: a round body moves along (dx, dy) in steps of at most 3 units.
 * A branch breaks and the move goes on. Any other obstacle, a wall, or water ends it before the
 * body enters; broken ice counts as water unless `cross`. Returns true if one ended it.
 */
function travel(state: GameState, body: Point & { radius: number }, dx: number, dy: number, cross: boolean): boolean {
  const len = Math.hypot(dx, dy);
  if (len < 1e-9) return false;
  const n = Math.max(1, Math.ceil(len / 3));
  let stopped = false;
  for (let i = 0; i < n && !stopped; i++) {
    const nx = body.x + dx / n;
    const ny = body.y + dy / n;
    const list = scan(state, nx, ny, body.radius + MAX_BASE);
    for (let k = 0; k < list.length; k++) {
      const o = list[k]!;
      const reach = o.radius + body.radius;
      if ((o.x - nx) ** 2 + (o.y - ny) ** 2 >= reach * reach) continue;
      if (o.kind === 'branch') breakObstacle(state, o);
      else stopped = true;
    }
    if (!stopped && inWall(state, nx, ny, body.radius, cross)) stopped = true;
    if (!stopped) {
      body.x = nx;
      body.y = ny;
    }
  }
  return stopped;
}

/**
 * Her slide on ice by (dx, dy), in short steps. A branch breaks and the slide goes on. A
 * tall or low solid, a solid part, or water stops it before she touches it. A patch of snow
 * stops it where she reaches it. Returns true if the slide has ended.
 */
export function slidePlayer(state: GameState, dx: number, dy: number): boolean {
  const p = state.player;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / T.SLIDE_STEP));
  let ended = false;
  for (let i = 0; i < n && !ended; i++) {
    const nx = p.x + dx / n;
    const ny = p.y + dy / n;
    const list = scan(state, nx, ny, p.radius + MAX_BASE);
    let blocked = false;
    for (let k = 0; k < list.length; k++) {
      const o = list[k]!;
      const reach = o.radius + p.radius;
      if ((o.x - nx) ** 2 + (o.y - ny) ** 2 >= reach * reach) continue;
      if (o.kind === 'branch') breakObstacle(state, o);
      else blocked = true;
    }
    if (!blocked && inWall(state, nx, ny, p.radius)) blocked = true;
    if (blocked) {
      ended = true;
    } else {
      p.x = nx;
      p.y = ny;
      if (onSnow(state, nx, ny)) ended = true;
    }
  }
  pushOut(state, p, p.radius);
  return ended;
}

/**
 * An enemy's walk by (dx, dy). It slides round a base that it meets: the part of the
 * walk that goes into the base turns to the side that points toward her, or to a side
 * fixed by its id when it walks straight at the centre. At a solid part it slides along
 * the wall toward the corner of that wall that is nearer to her. Water holds it at the
 * edge. A branch that it meets wears. The tinsel snake and the wreath go through
 * branches, and a hunter that flies meets nothing.
 */
export function walkEnemy(
  state: GameState,
  e: Snowman,
  dx: number,
  dy: number,
  dt: number,
): void {
  const ox = e.x;
  const oy = e.y;
  const nx = ox + dx;
  const ny = oy + dy;
  if (passesOver(e.kind)) {
    e.x = nx;
    e.y = ny;
    return;
  }
  const move = Math.hypot(dx, dy);
  const through = goesThroughBranches(e);
  const part = solidPartAt(state, nx, ny, e.radius);
  if (part) {
    slideAlongWall(state, e, part, nx, ny, move);
    holdOutOfWater(state, e, ox, oy);
    pushOut(state, e, e.radius, false, through);
    wearTouched(state, e, scan(state, e.x, e.y, e.radius + MAX_BASE), dt);
    return;
  }
  const list = scan(state, nx, ny, e.radius + MAX_BASE);
  let hit: Obstacle | null = null;
  let deepest = 0;
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    if (through && o.kind === 'branch') continue;
    const reach = o.radius + e.radius;
    const sq = (o.x - nx) ** 2 + (o.y - ny) ** 2;
    if (sq < reach * reach && reach * reach - sq > deepest) {
      deepest = reach * reach - sq;
      hit = o;
    }
  }
  if (!hit) {
    e.x = nx;
    e.y = ny;
    holdOutOfWater(state, e, ox, oy);
    wearTouched(state, e, list, dt);
    return;
  }
  let rx = nx - hit.x;
  let ry = ny - hit.y;
  let rd = Math.hypot(rx, ry);
  if (rd < 1e-6) {
    rx = -dx;
    ry = -dy;
    rd = move || 1;
  }
  rx /= rd;
  ry /= rd;
  let tx = -ry;
  let ty = rx;
  const along = tx * dx + ty * dy;
  const side = Math.abs(along) < 0.15 * move ? (e.id % 2 === 0 ? 1 : -1) : Math.sign(along);
  tx *= side;
  ty *= side;
  e.x += tx * move;
  e.y += ty * move;
  holdOutOfWater(state, e, ox, oy);
  pushOut(state, e, e.radius, false, through);
  // Every branch that it touches wears, not only the one that it overlaps most.
  wearTouched(state, e, scan(state, e.x, e.y, e.radius + MAX_BASE), dt);
}

/** The most parts in line that count as one wall. */
const WALL_CHAIN = 8;
/** Faces that are out of line by no more than this are still one wall. */
const WALL_STEP = 2;
/** Seconds that an enemy goes on round a wall the same way after an inner corner. */
const CORNER_MEMORY = 4;
/** Whether the end that `wallEnd` found last is open. False when another part closes it: an inner corner. */
let endOpen = true;

/**
 * The end of a wall in the direction `dir` (1 or -1), from the end `from` of one part of it. Parts
 * that touch with their faces in line are one wall. The wall runs along x at y `face` when
 * `across` is true, else along y at x `face`, and the open ground is on the side `out` (1 or -1).
 */
function wallEnd(state: GameState, across: boolean, face: number, out: number, from: number, dir: number, radius: number): number {
  let end = from;
  for (let i = 0; i < WALL_CHAIN; i++) {
    const past = end + dir;
    const beside = face + out * (radius + WALL_STEP + 0.5);
    endOpen = (across ? solidPartAt(state, past, beside, radius) : solidPartAt(state, beside, past, radius)) === null;
    if (!endOpen) return end;
    const inside = face - out * (WALL_STEP + 1);
    const next = across ? solidPartAt(state, past, inside, 0.5) : solidPartAt(state, inside, past, 0.5);
    if (next === null) return end;
    end = across ? next.x + dir * next.halfW : next.y + dir * next.halfH;
  }
  return end;
}

/**
 * An enemy that its walk to (nx, ny) would put into a part slides along the wall that it
 * meets, by the length of the walk, toward the end of that wall that is nearer to her. In an
 * inner corner it turns onto the other wall, and for a while it then follows every wall the same
 * way round. Without that it would come back to the corner for ever.
 */
function slideAlongWall(
  state: GameState,
  e: Snowman,
  p: Part,
  nx: number,
  ny: number,
  move: number,
): void {
  // The part is a shared object that the next search changes, so its numbers are read first.
  const cx = p.x;
  const cy = p.y;
  const hw = p.halfW;
  const hh = p.halfH;
  const qx = Math.max(cx - hw, Math.min(cx + hw, nx));
  const qy = Math.max(cy - hh, Math.min(cy + hh, ny));
  let ex = nx - qx;
  let ey = ny - qy;
  if (ex === 0 && ey === 0) {
    ex = (nx - cx) / hw;
    ey = (ny - cy) / hh;
  }
  // A wall that runs across is slid along x, one that runs up and down along y.
  const across = Math.abs(ex) < Math.abs(ey);
  const out = (across ? ey : ex) >= 0 ? 1 : -1;
  const face = across ? cy + out * hh : cx + out * hw;
  const centre = across ? cx : cy;
  const half = across ? hw : hh;
  const low = wallEnd(state, across, face, out, centre - half, -1, e.radius);
  const lowOpen = endOpen;
  const high = wallEnd(state, across, face, out, centre + half, 1, e.radius);
  const highOpen = endOpen;
  // Both ends are at the same distance from her across the wall, so only the way along it counts.
  const her = across ? state.player.x : state.player.y;
  const toLow = Math.abs(her - low);
  const toHigh = Math.abs(her - high);
  let dir = toLow < toHigh ? -1 : toLow > toHigh ? 1 : e.id % 2 === 0 ? -1 : 1;
  // The way round, 1 or -1, is the same number on every side of a building.
  const turn = across ? -out : out;
  const remembers = e.cornerUntil !== undefined && state.time < e.cornerUntil;
  if (remembers) dir = e.cornerWay! * turn;
  else if (lowOpen !== highOpen && dir < 0 !== lowOpen) {
    dir = -dir;
    e.cornerWay = dir * turn;
    e.cornerUntil = state.time + CORNER_MEMORY;
  }
  const here = across ? e.x : e.y;
  const inCorner = dir < 0 ? !lowOpen && here - low < e.radius + 1 : !highOpen && high - here < e.radius + 1;
  if (inCorner) {
    e.cornerWay = dir * turn;
    e.cornerUntil = state.time + CORNER_MEMORY;
    if (across) e.y += out * move;
    else e.x += out * move;
  } else if (across) e.x += dir * move;
  else e.y += dir * move;
}

function goesThroughBranches(e: Snowman): boolean {
  return e.kind === 'tinselSnake' || e.kind === 'rollingWreath';
}

/** An enemy beside a branch touches it, and a touch wears it. The tinsel snake and the wreath leave it whole. */
function wearTouched(state: GameState, e: Snowman, list: readonly Obstacle[], dt: number): void {
  if (goesThroughBranches(e)) return;
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    if (o.kind !== 'branch') continue;
    const reach = o.radius + e.radius + T.BRANCH_TOUCH_SLACK;
    if ((o.x - e.x) ** 2 + (o.y - e.y) ** 2 <= reach * reach) {
      wearBranch(state, o, 0, dt);
    }
  }
}

/**
 * Moves an enemy by (dx, dy) in short steps, and stops it at the first obstacle, solid part,
 * or water. A strong push breaks a tall solid or a branch that it runs into, and the enemy
 * takes `damage`; a wall or water only stops it. A hunter that flies passes over all of them. Returns
 * nothing: the caller reads the enemy.
 */
export function pushEnemy(
  state: GameState,
  e: Snowman,
  dx: number,
  dy: number,
  strong: boolean,
  damage: number,
): void {
  // Nothing pushes a boss.
  if (e.kind === 'boss') return;
  if (passesOver(e.kind)) {
    e.x += dx;
    e.y += dy;
    return;
  }
  const len = Math.hypot(dx, dy);
  const n = Math.max(1, Math.ceil(len / 3));
  for (let i = 0; i < n; i++) {
    const nx = e.x + dx / n;
    const ny = e.y + dy / n;
    const list = scan(state, nx, ny, e.radius + MAX_BASE);
    let blocker: Obstacle | null = null;
    for (let k = 0; k < list.length; k++) {
      const o = list[k]!;
      const reach = o.radius + e.radius;
      if ((o.x - nx) ** 2 + (o.y - ny) ** 2 < reach * reach) {
        blocker = o;
        break;
      }
    }
    if (blocker) {
      if (strong && blocker.kind !== 'low') {
        breakObstacle(state, blocker);
        e.health -= damage;
        e.hitTimer = T.HIT_FLASH;
      }
      return;
    }
    if (inWall(state, nx, ny, e.radius)) return;
    e.x = nx;
    e.y = ny;
  }
}

/** Closest approach of a segment to a point, as the distance squared and the place along it (0 to 1). */
function segmentReach(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  px: number,
  py: number,
): { sq: number; t: number } {
  const sx = bx - ax;
  const sy = by - ay;
  const ll = sx * sx + sy * sy;
  let t = ll > 1e-12 ? ((px - ax) * sx + (py - ay) * sy) / ll : 0;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + sx * t - px;
  const cy = ay + sy * t - py;
  return { sq: cx * cx + cy * cy, t };
}

/**
 * A snowball flew from (px, py) to its place now. Returns true if an obstacle or a solid
 * part stopped it. Water does not. A branch wears: a ball that can't pierce stops at it, and
 * the third such hit breaks it; a ball that can pierce breaks it and flies on.
 */
export function snowballHits(
  state: GameState,
  b: { x: number; y: number; radius: number; pierce: number },
  px: number,
  py: number,
): boolean {
  const half = Math.hypot(b.x - px, b.y - py) / 2 + b.radius + MAX_BASE;
  const wall = wallT(state, px, py, b.x, b.y, b.radius);
  for (let guard = 0; guard < 8; guard++) {
    const list = scan(state, (px + b.x) / 2, (py + b.y) / 2, half);
    let best: Obstacle | null = null;
    let bestT = 2;
    for (let i = 0; i < list.length; i++) {
      const o = list[i]!;
      const r = segmentReach(px, py, b.x, b.y, o.x, o.y);
      const reach = o.radius + b.radius;
      if (r.sq <= reach * reach && r.t < bestT) {
        bestT = r.t;
        best = o;
      }
    }
    if (wall <= 1 && wall <= bestT) return true;
    if (!best) return false;
    if (best.kind !== 'branch') {
      // An obstacle came first: the ball did not reach the wall.
      wallId = '';
      return true;
    }
    if (b.pierce > 0) {
      breakObstacle(state, best);
      continue;
    }
    wallId = '';
    wearBranch(state, best, 1, 0);
    return true;
  }
  return false;
}

/** True when a tall or low solid, or a solid part, covers the point, for a thrown thing of this radius. */
export function solidAt(state: GameState, x: number, y: number, radius: number): boolean {
  const list = scan(state, x, y, radius + MAX_BASE);
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    if (o.kind === 'branch') continue;
    const reach = o.radius + radius;
    if ((o.x - x) ** 2 + (o.y - y) ** 2 <= reach * reach) return true;
  }
  return solidPartAt(state, x, y, radius) !== null || tramAt(state, x, y, radius);
}

/** True when no tall or low solid and no solid part lies on the line. A branch does not block a throw. */
export function clearThrow(
  state: GameState,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  radius: number,
): boolean {
  const half = Math.hypot(bx - ax, by - ay) / 2 + radius + MAX_BASE;
  const list = scan(state, (ax + bx) / 2, (ay + by) / 2, half);
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    if (o.kind === 'branch') continue;
    const reach = o.radius + radius;
    if (segmentReach(ax, ay, bx, by, o.x, o.y).sq <= reach * reach) return false;
  }
  return wallT(state, ax, ay, bx, by, radius) > 1;
}

// ---------------------------------------------------------------------------
// Where a chest, a treat, or an enemy at its spawn may stand.
// ---------------------------------------------------------------------------

/**
 * True when a round thing at the place keeps its gap from every obstacle, from the drawing of
 * a tall solid or a large boulder, and from every part (the roof of a gas station too), and has no water at its
 * centre or at its sides.
 */
export function spotFree(state: GameState, x: number, y: number, radius: number): boolean {
  const gap = radius + T.OBSTACLE_GAP;
  const list = scan(state, x, y, gap + MAX_BASE + MAX_DRAW_HEIGHT);
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    const reach = o.radius + gap;
    if ((o.x - x) ** 2 + (o.y - y) ** 2 < reach * reach) return false;
    const cover = coverOf(o);
    if (cover) {
      // The drawing: its width, and from the base up (toward smaller y) its height.
      const { half, height } = cover;
      const cx = Math.max(o.x - half, Math.min(o.x + half, x));
      const cy = Math.max(o.y - height, Math.min(o.y + o.radius, y));
      if ((cx - x) ** 2 + (cy - y) ** 2 < gap * gap) return false;
    }
  }
  const parts = scanParts(state, x, y, gap);
  for (let i = 0; i < parts.length; i++) {
    if (overlapsPart(parts[i]!, x, y, gap)) return false;
  }
  const d = derivedOf(state.biome);
  const ice = state.ice;
  return !(
    waterAt(d, x, y, ice) ||
    waterAt(d, x + gap, y, ice) ||
    waterAt(d, x - gap, y, ice) ||
    waterAt(d, x, y + gap, ice) ||
    waterAt(d, x, y - gap, ice)
  );
}

/**
 * The nearest free place to a point: the point itself, or the first one on a ring around
 * it. It uses no random numbers. If none is free it returns the point.
 */
export function freeSpot(state: GameState, x: number, y: number, radius: number): Point {
  if (spotFree(state, x, y, radius)) return { x, y };
  for (let ring = 1; ring <= 30; ring++) {
    const d = ring * 6;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d;
      if (spotFree(state, px, py, radius)) return { x: px, y: py };
    }
  }
  return { x, y };
}
