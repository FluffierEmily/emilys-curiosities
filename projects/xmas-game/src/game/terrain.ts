import * as T from './tuning';
import type { Biome, GameState, Obstacle, Snowman, SnowPatch } from './types';

const BIOME_INDEX: Record<Biome, number> = {
  forest: 0,
  lake: 1,
  dresden: 2,
  suburb: 3,
};

/** Largest base radius of any obstacle. */
const MAX_BASE = Math.max(T.TALL_RADIUS, T.LOW_RADIUS, T.BRANCH_RADIUS);

/** Cells that the cache keeps. At the limit it is emptied, because a layout is pure. */
const CACHE_LIMIT = 4096;

// ---------------------------------------------------------------------------
// The layout: a pure function of the biome and the cell, with its own hash.
// ---------------------------------------------------------------------------

/** A 32-bit integer hash of a biome and a cell. */
function hashCell(biome: number, cx: number, cy: number, salt: number): number {
  let h = Math.imul(cx | 0, 0x27d4eb2d) ^ Math.imul(cy | 0, 0x165667b1);
  h ^= Math.imul((biome + 1) | 0, 0x9e3779b1) ^ Math.imul(salt | 0, 0x85ebca6b);
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h | 0;
}

/** A small generator (mulberry32) that starts from a hash. It returns [0, 1). */
function stream(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cacheKey(biome: number, cx: number, cy: number): number {
  return ((cx & 0xffff) * 65536 + (cy & 0xffff)) * 4 + biome;
}

const layoutCache = new Map<number, Obstacle[]>();
const snowCache = new Map<number, SnowPatch[]>();

function fits(list: Obstacle[], x: number, y: number, r: number): boolean {
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    const gap = o.radius + r;
    if ((o.x - x) ** 2 + (o.y - y) ** 2 < gap * gap) return false;
  }
  return true;
}

function buildCell(biome: Biome, cx: number, cy: number): Obstacle[] {
  const rand = stream(hashCell(BIOME_INDEX[biome], cx, cy, 1));
  const out: Obstacle[] = [];
  const x0 = cx * T.CELL_SIZE;
  const y0 = cy * T.CELL_SIZE;
  const idOf = () => `${biome}:${cx}:${cy}:${out.length}`;

  if (rand() < T.SOLID_CHANCE) {
    const tall = rand() < T.TALL_SHARE[biome];
    const span = T.CELL_SIZE - 2 * T.SOLID_EDGE;
    out.push({
      id: idOf(),
      kind: tall ? 'tall' : 'low',
      x: x0 + T.SOLID_EDGE + rand() * span,
      y: y0 + T.SOLID_EDGE + rand() * span,
      radius: tall ? T.TALL_RADIUS : T.LOW_RADIUS,
    });
  }

  // A cell holds scattered branches or a batch, not both.
  const roll = rand();
  const batchChance = T.BATCH_CHANCE[biome];
  const scatterChance = T.SCATTER_CHANCE[biome];
  const tries = 8;
  if (roll < batchChance) {
    const count =
      T.BATCH_MIN + Math.floor(rand() * (T.BATCH_MAX - T.BATCH_MIN + 1));
    // The whole circle stays inside the cell.
    const span = T.CELL_SIZE - 2 * T.BATCH_RADIUS;
    const mx = x0 + T.BATCH_RADIUS + rand() * span;
    const my = y0 + T.BATCH_RADIUS + rand() * span;
    const reach = T.BATCH_RADIUS - T.BRANCH_RADIUS;
    for (let i = 0; i < count; i++) {
      for (let t = 0; t < tries; t++) {
        const angle = rand() * Math.PI * 2;
        const dist = Math.sqrt(rand()) * reach;
        const x = mx + Math.cos(angle) * dist;
        const y = my + Math.sin(angle) * dist;
        if (fits(out, x, y, T.BRANCH_RADIUS)) {
          out.push({ id: idOf(), kind: 'branch', x, y, radius: T.BRANCH_RADIUS });
          break;
        }
      }
    }
  } else if (roll < batchChance + scatterChance) {
    const count =
      T.SCATTER_MIN + Math.floor(rand() * (T.SCATTER_MAX[biome] - T.SCATTER_MIN + 1));
    const span = T.CELL_SIZE - 2 * T.BRANCH_RADIUS;
    for (let i = 0; i < count; i++) {
      for (let t = 0; t < tries; t++) {
        const x = x0 + T.BRANCH_RADIUS + rand() * span;
        const y = y0 + T.BRANCH_RADIUS + rand() * span;
        if (fits(out, x, y, T.BRANCH_RADIUS)) {
          out.push({ id: idOf(), kind: 'branch', x, y, radius: T.BRANCH_RADIUS });
          break;
        }
      }
    }
  }
  return out;
}

function cellObstacles(biome: Biome, cx: number, cy: number): Obstacle[] {
  const key = cacheKey(BIOME_INDEX[biome], cx, cy);
  let cell = layoutCache.get(key);
  if (!cell) {
    if (layoutCache.size >= CACHE_LIMIT) layoutCache.clear();
    cell = buildCell(biome, cx, cy);
    layoutCache.set(key, cell);
  }
  return cell;
}

function cellSnow(cx: number, cy: number): SnowPatch[] {
  const key = cacheKey(BIOME_INDEX.lake, cx, cy);
  let cell = snowCache.get(key);
  if (!cell) {
    if (snowCache.size >= CACHE_LIMIT) snowCache.clear();
    const rand = stream(hashCell(BIOME_INDEX.lake, cx, cy, 2));
    cell = [];
    for (let i = 0; i < T.SNOW_PATCHES_PER_CELL; i++) {
      cell.push({
        x: (cx + rand()) * T.CELL_SIZE,
        y: (cy + rand()) * T.CELL_SIZE,
        radius:
          T.SNOW_RADIUS_MIN + rand() * (T.SNOW_RADIUS_MAX - T.SNOW_RADIUS_MIN),
      });
    }
    snowCache.set(key, cell);
  }
  return cell;
}

// ---------------------------------------------------------------------------
// The three functions that the drawings use.
// ---------------------------------------------------------------------------

const scratch: Obstacle[] = [];

/**
 * Fills a shared list with the obstacles near a point: the ones of the stage's biome
 * whose centre is within `range` on both axes, without the broken ones and the ones in
 * the clear start. The list is reused by the next call, so read it before calling again.
 */
function scan(state: GameState, x: number, y: number, range: number): Obstacle[] {
  scratch.length = 0;
  const size = T.CELL_SIZE;
  const c0x = Math.floor((x - range) / size);
  const c1x = Math.floor((x + range) / size);
  const c0y = Math.floor((y - range) / size);
  const c1y = Math.floor((y + range) / size);
  const clearSq = T.CLEAR_START_RADIUS ** 2;
  const broken = state.broken;
  for (let cx = c0x; cx <= c1x; cx++) {
    for (let cy = c0y; cy <= c1y; cy++) {
      const cell = cellObstacles(state.biome, cx, cy);
      for (let i = 0; i < cell.length; i++) {
        const o = cell[i]!;
        if (Math.abs(o.x - x) > range || Math.abs(o.y - y) > range) continue;
        if ((o.x - state.clearX) ** 2 + (o.y - state.clearY) ** 2 <= clearSq) {
          continue;
        }
        if (broken.length > 0 && broken.includes(o.id)) continue;
        scratch.push(o);
      }
    }
  }
  return scratch;
}

/**
 * Every obstacle of the stage's biome whose centre is within `range` units of the point
 * on both axes, without the broken ones and the ones in the clear start.
 */
export function obstaclesNear(
  state: GameState,
  x: number,
  y: number,
  range: number,
): Obstacle[] {
  return scan(state, x, y, range).slice();
}

/** The snow patches of the lake that reach into the box. Empty in every other biome. */
export function snowPatchesNear(
  biome: Biome,
  x: number,
  y: number,
  range: number,
): SnowPatch[] {
  const out: SnowPatch[] = [];
  if (biome !== 'lake') return out;
  const size = T.CELL_SIZE;
  const reach = range + T.SNOW_RADIUS_MAX;
  for (let cx = Math.floor((x - reach) / size); cx <= Math.floor((x + reach) / size); cx++) {
    for (let cy = Math.floor((y - reach) / size); cy <= Math.floor((y + reach) / size); cy++) {
      for (const p of cellSnow(cx, cy)) {
        if (Math.abs(p.x - x) <= range + p.radius && Math.abs(p.y - y) <= range + p.radius) {
          out.push(p);
        }
      }
    }
  }
  return out;
}

/** True when the biome is not the lake, or when the point lies on a patch of snow. */
export function onSnow(state: GameState, x: number, y: number): boolean {
  if (state.biome !== 'lake') return true;
  return snowPatchesNear(state.biome, x, y, 0).some(
    (p) => (p.x - x) ** 2 + (p.y - y) ** 2 <= p.radius ** 2,
  );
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

/** A gust of hail breaks every branch inside it. */
export function breakBranchesIn(state: GameState, x: number, y: number, radius: number): void {
  const list = scan(state, x, y, radius + T.BRANCH_RADIUS);
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    if (o.kind !== 'branch') continue;
    if ((o.x - x) ** 2 + (o.y - y) ** 2 <= (radius + o.radius) ** 2) {
      breakObstacle(state, o);
    }
  }
}

// ---------------------------------------------------------------------------
// Bodies that meet obstacles.
// ---------------------------------------------------------------------------

interface Point {
  x: number;
  y: number;
}

/**
 * Pushes a round body out of every obstacle along the normal. It ends outside all of
 * them, unless the obstacles are packed so tight that no place is free. Returns true if
 * the body moved.
 */
export function pushOut(state: GameState, body: Point, radius: number): boolean {
  let moved = false;
  for (let pass = 0; pass < 4; pass++) {
    const list = scan(state, body.x, body.y, radius + MAX_BASE);
    let again = false;
    for (let i = 0; i < list.length; i++) {
      const o = list[i]!;
      const dx = body.x - o.x;
      const dy = body.y - o.y;
      const reach = o.radius + radius;
      const sq = dx * dx + dy * dy;
      if (sq >= (reach - 1e-4) ** 2) continue;
      const d = Math.sqrt(sq);
      if (d > 1e-6) {
        body.x = o.x + (dx / d) * reach;
        body.y = o.y + (dy / d) * reach;
      } else {
        body.x = o.x + reach;
      }
      moved = true;
      again = true;
    }
    if (!again) break;
  }
  return moved;
}

/** Her walk: she moves, then slides out of whatever she walked into. */
export function walkPlayer(state: GameState, dx: number, dy: number): void {
  const p = state.player;
  p.x += dx;
  p.y += dy;
  pushOut(state, p, p.radius);
}

/**
 * Her dash. She travels along (dx, dy) in short steps. A branch breaks and the dash goes
 * on, a low solid is passed, and a tall solid stops her. If she ends inside a low solid,
 * she lands at its far edge. Returns true if a tall solid stopped her.
 */
export function dashPlayer(state: GameState, dx: number, dy: number): boolean {
  const p = state.player;
  const len = Math.hypot(dx, dy);
  if (len < 1e-9) return false;
  const fx = dx / len;
  const fy = dy / len;
  const n = Math.max(1, Math.ceil(len / 3));
  let stopped = false;
  for (let i = 0; i < n && !stopped; i++) {
    const nx = p.x + dx / n;
    const ny = p.y + dy / n;
    const list = scan(state, nx, ny, p.radius + MAX_BASE);
    for (let k = 0; k < list.length; k++) {
      const o = list[k]!;
      const reach = o.radius + p.radius;
      if ((o.x - nx) ** 2 + (o.y - ny) ** 2 >= reach * reach) continue;
      if (o.kind === 'tall') stopped = true;
      else if (o.kind === 'branch') breakObstacle(state, o);
    }
    if (!stopped) {
      p.x = nx;
      p.y = ny;
    }
  }
  // Land at the far edge of a low solid, and clear of anything else.
  for (let pass = 0; pass < 3; pass++) {
    const list = scan(state, p.x, p.y, p.radius + MAX_BASE);
    let again = false;
    for (let k = 0; k < list.length; k++) {
      const o = list[k]!;
      if (o.kind !== 'low') continue;
      const reach = o.radius + p.radius;
      const wx = p.x - o.x;
      const wy = p.y - o.y;
      if (wx * wx + wy * wy >= reach * reach) continue;
      const along = wx * fx + wy * fy;
      const t = -along + Math.sqrt(Math.max(0, along * along - (wx * wx + wy * wy) + reach * reach));
      p.x += fx * (t + 1e-3);
      p.y += fy * (t + 1e-3);
      again = true;
    }
    if (!again) break;
  }
  pushOut(state, p, p.radius);
  return stopped;
}

/**
 * Her slide on ice by (dx, dy), in short steps. A branch breaks and the slide goes on. A
 * tall or low solid stops it before she touches it. A patch of snow stops it where she
 * reaches it. Returns true if the slide has ended.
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
 * fixed by its id when it walks straight at the centre. A branch that it meets wears.
 */
export function walkEnemy(
  state: GameState,
  e: Snowman,
  dx: number,
  dy: number,
  dt: number,
): void {
  const nx = e.x + dx;
  const ny = e.y + dy;
  const list = scan(state, nx, ny, e.radius + MAX_BASE);
  let hit: Obstacle | null = null;
  let deepest = 0;
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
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
    wearTouched(state, e, list, dt);
    return;
  }
  const move = Math.hypot(dx, dy);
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
  pushOut(state, e, e.radius);
  // Every branch that it touches wears, not only the one that it overlaps most.
  wearTouched(state, e, scan(state, e.x, e.y, e.radius + MAX_BASE), dt);
}

/** An enemy beside a branch touches it, and a touch wears it. */
function wearTouched(state: GameState, e: Snowman, list: readonly Obstacle[], dt: number): void {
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
 * Moves an enemy by (dx, dy) in short steps, and stops it at the first obstacle. A
 * strong push breaks a tall solid or a branch that it runs into, and the enemy takes
 * `damage`. Returns nothing: the caller reads the enemy.
 */
export function pushEnemy(
  state: GameState,
  e: Snowman,
  dx: number,
  dy: number,
  strong: boolean,
  damage: number,
): void {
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
 * A snowball flew from (px, py) to its place now. Returns true if an obstacle stopped
 * it. A branch wears: a ball that can't pierce stops at it, and the third such hit
 * breaks it; a ball that can pierce breaks it and flies on.
 */
export function snowballHits(
  state: GameState,
  b: { x: number; y: number; radius: number; pierce: number },
  px: number,
  py: number,
): boolean {
  const half = Math.hypot(b.x - px, b.y - py) / 2 + b.radius + MAX_BASE;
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
    if (!best) return false;
    if (best.kind !== 'branch') return true;
    if (b.pierce > 0) {
      breakObstacle(state, best);
      continue;
    }
    wearBranch(state, best, 1, 0);
    return true;
  }
  return false;
}

/** True when a tall or low solid covers the point, for a thrown thing of this radius. */
export function solidAt(state: GameState, x: number, y: number, radius: number): boolean {
  const list = scan(state, x, y, radius + MAX_BASE);
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    if (o.kind === 'branch') continue;
    const reach = o.radius + radius;
    if ((o.x - x) ** 2 + (o.y - y) ** 2 <= reach * reach) return true;
  }
  return false;
}

/** True when no tall or low solid lies on the line. A branch does not block a throw. */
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
  return true;
}

// ---------------------------------------------------------------------------
// Where a chest, a portal, or a treat may stand.
// ---------------------------------------------------------------------------

/** True when a round thing at the place keeps its gap from every obstacle and from the drawing of a tall solid. */
export function spotFree(state: GameState, x: number, y: number, radius: number): boolean {
  const gap = radius + T.OBSTACLE_GAP;
  const list = scan(state, x, y, gap + MAX_BASE + T.TALL_DRAW_HEIGHT);
  for (let i = 0; i < list.length; i++) {
    const o = list[i]!;
    const reach = o.radius + gap;
    if ((o.x - x) ** 2 + (o.y - y) ** 2 < reach * reach) return false;
    if (o.kind === 'tall') {
      // The drawing: 16 wide, from the base up (toward smaller y) 26 units.
      const half = T.TALL_DRAW_WIDTH / 2;
      const cx = Math.max(o.x - half, Math.min(o.x + half, x));
      const cy = Math.max(o.y - T.TALL_DRAW_HEIGHT, Math.min(o.y + o.radius, y));
      if ((cx - x) ** 2 + (cy - y) ** 2 < gap * gap) return false;
    }
  }
  return true;
}

/**
 * The nearest free place to a point: the point itself, or the first one on a ring around
 * it. It uses no random numbers. If none is free it returns the point.
 */
export function freeSpot(state: GameState, x: number, y: number, radius: number): Point {
  if (spotFree(state, x, y, radius)) return { x, y };
  for (let ring = 1; ring <= 12; ring++) {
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
