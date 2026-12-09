import { hurtPlayer } from './attacks';
import { LEVEL_SIZE, groundAt } from './levels/level';
import { levelOf, spotFree } from './terrain';
import * as T from './tuning';
import type { GameState, IceLayer } from './types';

// ---------------------------------------------------------------------------
// The thin ice of the frozen lake, as a layer of one byte for each unit of the level, 1200 by
// 1200 (the level repeats, so a pixel has one state in all its copies). The drawing reads the
// codes in the box `changed`, and the crack pattern says which pixels show a crack.
// ---------------------------------------------------------------------------

/** Not looked at yet. The first touch reads the ground of the level at the pixel's centre. */
export const ICE_UNKNOWN = 0;
/** Never breaks: thick ice, snow, wood, a building. */
export const ICE_SOLID = 1;
/** Thin ice, whole. The codes up to `ICE_THIN_MAX` are thin ice with growing damage. */
export const ICE_THIN_MIN = 2;
/** Thin ice at 0 health, the last code of the damage. */
export const ICE_THIN_MAX = 201;
/** The first of the codes of a pixel at 0 that counts down to breaking. */
export const ICE_FALLING_MIN = 202;
/** The last of them. */
export const ICE_FALLING_MAX = 254;
/** Broken: open water for the rest of the stage. */
export const ICE_BROKEN = 255;

/** Pixels along one side of the layer. */
export const ICE_SIDE = LEVEL_SIZE;
const PIXELS = ICE_SIDE * ICE_SIDE;
/** The most a pixel's time to break is moved by its hash, in seconds. */
const BREAK_SPREAD = 0.3;
/** Codes from whole (2) to 0 health (201), as a step of 199 codes over the health. */
const DAMAGE_CODES = ICE_THIN_MAX - ICE_THIN_MIN;
const FALLING_CODES = ICE_FALLING_MAX - ICE_FALLING_MIN;

function wrapPixel(v: number): number {
  const w = Math.floor(v) % ICE_SIDE;
  return w < 0 ? w + ICE_SIDE : w;
}

/** The index of the pixel that holds the point, read at the point modulo the level. */
export function icePixelAt(x: number, y: number): number {
  return wrapPixel(y) * ICE_SIDE + wrapPixel(x);
}

/** The code of the pixel at a point, 0 (unknown) when the state has no ice layer. */
export function iceCodeAt(state: Pick<GameState, 'ice'>, x: number, y: number): number {
  const ice = state.ice;
  return ice === null ? ICE_UNKNOWN : ice.codes[icePixelAt(x, y)]!;
}

/** A hash of a pixel index, 0 to 1. */
function hash01(i: number): number {
  let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function makeLayer(): IceLayer {
  return {
    codes: new Uint8Array(PIXELS),
    damage: new Float32Array(PIXELS),
    breakList: new Int32Array(1024),
    breaking: 0,
    changedLeft: ICE_SIDE,
    changedTop: ICE_SIDE,
    changedRight: -1,
    changedBottom: -1,
  };
}

/** Notes the pixel in the changed box. */
function mark(ice: IceLayer, px: number, py: number): void {
  if (px < ice.changedLeft) ice.changedLeft = px;
  if (px > ice.changedRight) ice.changedRight = px;
  if (py < ice.changedTop) ice.changedTop = py;
  if (py > ice.changedBottom) ice.changedBottom = py;
}

/**
 * The code of a pixel, read from the ground of the level at its centre on the first touch (thin
 * ice gives 2, everything else gives 1). The read is not a change for the drawing: it shows both
 * the same.
 */
function resolve(state: GameState, ice: IceLayer, index: number, px: number, py: number): number {
  const code = ice.codes[index]!;
  if (code !== ICE_UNKNOWN) return code;
  const kind = groundAt(levelOf(state), px + 0.5, py + 0.5);
  const next = kind === 'thinIce' ? ICE_THIN_MIN : ICE_SOLID;
  ice.codes[index] = next;
  return next;
}

/** Puts a pixel at 0 health on the list of the ones that count down. */
function startBreak(ice: IceLayer, index: number): void {
  if (ice.breaking === ice.breakList.length) {
    const bigger = new Int32Array(ice.breakList.length * 2);
    bigger.set(ice.breakList);
    ice.breakList = bigger;
  }
  ice.breakList[ice.breaking++] = index;
  // From now on `damage` holds the seconds of the countdown.
  ice.damage[index] = 0;
}

/** The weight of the drain at a squared distance from her centre: 1 under it, 0 at the radius. */
function drainWeight(d2: number): number {
  const f = 1 - Math.sqrt(d2) / T.ICE_DRAIN_RADIUS;
  return f * f;
}

/** Every thin pixel near her centre loses health, most under her centre. */
function drain(state: GameState, ice: IceLayer, dt: number): void {
  const p = state.player;
  const r = T.ICE_DRAIN_RADIUS;
  const x0 = Math.floor(p.x - r);
  const x1 = Math.floor(p.x + r);
  const y0 = Math.floor(p.y - r);
  const y1 = Math.floor(p.y + r);
  const rate = (T.ICE_DRAIN * dt * DAMAGE_CODES) / T.ICE_HEALTH;
  for (let y = y0; y <= y1; y++) {
    const dy = y + 0.5 - p.y;
    const py = wrapPixel(y);
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - p.x;
      const d2 = dx * dx + dy * dy;
      if (d2 >= r * r) continue;
      const px = wrapPixel(x);
      const index = py * ICE_SIDE + px;
      const code = resolve(state, ice, index, px, py);
      if (code < ICE_THIN_MIN || code > ICE_THIN_MAX) continue;
      // `damage` is counted in codes, so that it adds up for the small steps at the edge.
      const damage = ice.damage[index]! + rate * drainWeight(d2);
      if (damage >= DAMAGE_CODES) {
        startBreak(ice, index);
        ice.codes[index] = ICE_FALLING_MIN;
        mark(ice, px, py);
      } else {
        ice.damage[index] = damage;
        const next = ICE_THIN_MIN + Math.floor(damage);
        if (next !== code) {
          ice.codes[index] = next;
          mark(ice, px, py);
        }
      }
    }
  }
}

/** The pixels at 0 count down, and the ones whose time is out break. */
function countDown(ice: IceLayer, dt: number): void {
  const list = ice.breakList;
  let i = 0;
  while (i < ice.breaking) {
    const index = list[i]!;
    const total = T.ICE_BREAK_SECONDS + hash01(index) * BREAK_SPREAD;
    const elapsed = ice.damage[index]! + dt;
    const px = index % ICE_SIDE;
    const py = (index - px) / ICE_SIDE;
    if (elapsed >= total) {
      ice.codes[index] = ICE_BROKEN;
      mark(ice, px, py);
      // Fill the gap with the last entry.
      ice.breaking--;
      list[i] = list[ice.breaking]!;
      continue;
    }
    ice.damage[index] = elapsed;
    const code = ICE_FALLING_MIN + Math.floor((elapsed / total) * FALLING_CODES);
    if (code !== ice.codes[index]) {
      ice.codes[index] = code;
      mark(ice, px, py);
    }
    i++;
  }
}

/** True when the pixel at the point is ground that never breaks: not thin ice, not broken. */
function stableAt(state: GameState, ice: IceLayer, x: number, y: number): boolean {
  const px = wrapPixel(x);
  const py = wrapPixel(y);
  return resolve(state, ice, py * ICE_SIDE + px, px, py) === ICE_SOLID;
}

/** She is in a hole: she loses health, and goes to the nearest free thick ice or snow. */
function fallIn(state: GameState, ice: IceLayer): void {
  const p = state.player;
  state.events.push({ type: 'fellThroughIce', x: p.x, y: p.y });
  hurtPlayer(state, T.ICE_FALL_DAMAGE, false);
  p.vx = 0;
  p.vy = 0;
  p.slideTimer = 0;
  state.protectionTimer = Math.max(state.protectionTimer, T.ICE_FALL_SAFE);
  const ox = p.x;
  const oy = p.y;
  for (let ring = 1; ring <= 80; ring++) {
    const d = ring * 4;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const x = ox + Math.cos(a) * d;
      const y = oy + Math.sin(a) * d;
      if (stableAt(state, ice, x, y) && spotFree(state, x, y, p.radius)) {
        p.x = x;
        p.y = y;
        return;
      }
    }
  }
  // No free spot near: the arrival spot of the level, at the copy nearest her.
  const arrive = levelOf(state).arrive;
  p.x = arrive.x + Math.round((ox - arrive.x) / LEVEL_SIZE) * LEVEL_SIZE;
  p.y = arrive.y + Math.round((oy - arrive.y) / LEVEL_SIZE) * LEVEL_SIZE;
}

/**
 * One step of the ice. It makes the layer when a stage on the lake starts and drops it when
 * the stage is over. On the lake the thin pixels near her centre drain, the pixels at 0 count
 * down, a snowman on a broken pixel sinks, and she falls through a broken pixel under her
 * centre. It allocates nothing (the list of falling pixels doubles when it is full) and
 * reads only the pixels near her and the ones that count down.
 */
export function updateIce(state: GameState, dt: number): void {
  if (state.biome !== 'lake') {
    state.ice = null;
    return;
  }
  const ice = (state.ice ??= makeLayer());
  ice.changedLeft = ICE_SIDE;
  ice.changedTop = ICE_SIDE;
  ice.changedRight = -1;
  ice.changedBottom = -1;
  const p = state.player;
  if (state.protectionTimer <= 0) drain(state, ice, dt);
  countDown(ice, dt);
  // A snowman does not drain the ice, and it sinks with the pixel that breaks under it.
  const enemies = state.enemies;
  let alive = 0;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i]!;
    if (ice.codes[icePixelAt(e.x, e.y)] === ICE_BROKEN) {
      state.events.push({ type: 'enemySank', x: e.x, y: e.y });
    } else {
      enemies[alive++] = e;
    }
  }
  enemies.length = alive;
  // A dash flies over a hole, and ends on whole ground.
  if (p.dashTimer <= 0 && ice.codes[icePixelAt(p.x, p.y)] === ICE_BROKEN) fallIn(state, ice);
}

// ---------------------------------------------------------------------------
// The crack pattern.
// ---------------------------------------------------------------------------

/** Side of the tile of the pattern. 1200 is 5 times 240. */
export const CRACK_TILE = 240;
/** The share of the tile that the lines cover, as a goal for the builder. */
const CRACK_COVER = 0.1;

let crackTile: Uint8Array | null = null;

/** A small seeded generator (Mulberry32), local to the pattern. */
function seeded(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildCracks(): Uint8Array {
  const n = CRACK_TILE;
  const tile = new Uint8Array(n * n);
  const rand = seeded(20241225);
  let covered = 0;
  /** A walk of `length` steps from a point, the threshold rising by `slope` a step. Branches grow from it. */
  const walk = (x: number, y: number, angle: number, threshold: number, slope: number, length: number, depth: number): void => {
    let a = angle;
    let t = threshold;
    for (let k = 0; k < length; k++) {
      a += (rand() - 0.5) * 0.7;
      x += Math.cos(a);
      y += Math.sin(a);
      t = Math.min(T_MAX, t + slope * (0.6 + rand() * 0.8));
      const ix = ((Math.floor(x) % n) + n) % n;
      const iy = ((Math.floor(y) % n) + n) % n;
      const at = iy * n + ix;
      const value = Math.floor(t);
      const old = tile[at]!;
      if (old === 0) {
        tile[at] = value;
        covered++;
      } else if (value < old) {
        tile[at] = value;
      }
      if (depth < 2 && k > 4 && rand() < 0.07) {
        const side = rand() < 0.5 ? -1 : 1;
        walk(x, y, a + side * (0.5 + rand() * 0.9), t + 12 + rand() * 25, 2.8, 14 + Math.floor(rand() * 26), depth + 1);
      }
    }
  };
  const T_MAX = ICE_THIN_MAX;
  for (let guard = 0; guard < 400 && covered < n * n * CRACK_COVER; guard++) {
    const x = rand() * n;
    const y = rand() * n;
    // A main crack runs both ways from its seed: low thresholds at the seed, rising along the line.
    const a = rand() * Math.PI * 2;
    const start = 3 + rand() * 30;
    const slope = 1.4 + rand() * 0.8;
    walk(x, y, a, start, slope, 45 + Math.floor(rand() * 40), 0);
    walk(x, y, a + Math.PI, start, slope, 45 + Math.floor(rand() * 40), 0);
  }
  return tile;
}

/**
 * The crack pattern, one tile of 240 by 240 pixels that repeats over the level. 0 for a pixel
 * that is never a crack line; for a pixel of a line, the damage code (3 to 201) at which the
 * crack shows there. Cracks start at low codes near their seed and rise along the line, with
 * side branches at higher codes, so the cracks grow from a point outward as the damage grows.
 */
export function crackThreshold(x: number, y: number): number {
  crackTile ??= buildCracks();
  const ix = ((Math.floor(x) % CRACK_TILE) + CRACK_TILE) % CRACK_TILE;
  const iy = ((Math.floor(y) % CRACK_TILE) + CRACK_TILE) % CRACK_TILE;
  return crackTile[iy * CRACK_TILE + ix]!;
}
