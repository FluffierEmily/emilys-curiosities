import { passesOver } from './hunter-kinds';
import { hurtByHazard } from './attacks';
import { LEVEL_SIZE, groundAt } from './levels/level';
import { levelOf, spotFree } from './terrain';
import * as T from './tuning';
import type { GameState, IceLayer } from './types';

// ---------------------------------------------------------------------------
// The thin ice of the frozen lake, as a layer of one byte for each unit of the level, 1200 by
// 1200 (the level repeats, so a pixel has one state in all its copies). The drawing reads the
// codes in the boxes `changed`, and the crack pattern says which pixels show a crack.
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
const BREAK_SPREAD = 0.067;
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
    changed: new Int16Array(MAX_BOXES * 4),
    changedCount: 0,
  };
}

/** The most boxes of changes in a step. */
export const MAX_BOXES = 8;
/** A change within this many pixels of a box joins it. */
const JOIN_GAP = 16;

/** The gap between two ranges, 0 when they touch or overlap. */
function gapOf(lo1: number, hi1: number, lo2: number, hi2: number): number {
  return Math.max(0, lo1 - hi2, lo2 - hi1);
}

/**
 * Notes the pixel (in wrapped coordinates) in the boxes of changes: it joins a box within 16
 * pixels, else it opens a box, and when the 8 boxes are full the two nearest merge first.
 * It allocates nothing.
 */
export function mark(ice: IceLayer, px: number, py: number): void {
  const c = ice.changed;
  const n = ice.changedCount;
  for (let i = 0; i < n; i++) {
    const k = i * 4;
    if (px >= c[k]! - JOIN_GAP && px <= c[k + 2]! + JOIN_GAP && py >= c[k + 1]! - JOIN_GAP && py <= c[k + 3]! + JOIN_GAP) {
      if (px < c[k]!) c[k] = px;
      if (px > c[k + 2]!) c[k + 2] = px;
      if (py < c[k + 1]!) c[k + 1] = py;
      if (py > c[k + 3]!) c[k + 3] = py;
      return;
    }
  }
  let at = n;
  if (n === MAX_BOXES) {
    // Full: the two nearest boxes become one, and the new box takes the free slot.
    let bi = 0;
    let bj = 1;
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = i * 4;
        const b = j * 4;
        const d = Math.max(gapOf(c[a]!, c[a + 2]!, c[b]!, c[b + 2]!), gapOf(c[a + 1]!, c[a + 3]!, c[b + 1]!, c[b + 3]!));
        if (d < best) {
          best = d;
          bi = i;
          bj = j;
        }
      }
    }
    const a = bi * 4;
    const b = bj * 4;
    c[a] = Math.min(c[a]!, c[b]!);
    c[a + 1] = Math.min(c[a + 1]!, c[b + 1]!);
    c[a + 2] = Math.max(c[a + 2]!, c[b + 2]!);
    c[a + 3] = Math.max(c[a + 3]!, c[b + 3]!);
    at = bj;
  } else {
    ice.changedCount = n + 1;
  }
  const k = at * 4;
  c[k] = c[k + 2] = px;
  c[k + 1] = c[k + 3] = py;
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
export function startBreak(ice: IceLayer, index: number): void {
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
  const under = icePixelAt(p.x, p.y);
  // Curled up she is lighter on the ice: whole ice holds for a full charge.
  const share = p.curled ? T.ICE_CURL_DRAIN : 1;
  const rate = (T.ICE_DRAIN * share * dt * DAMAGE_CODES) / T.ICE_HEALTH;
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
        if (index === under) state.events.push({ type: 'iceGivingWay' });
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
  hurtByHazard(state, T.ICE_FALL_DAMAGE, false);
  p.vx = 0;
  p.vy = 0;
  p.slideTimer = 0;
  p.coastX = 0;
  p.coastY = 0;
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
  ice.changedCount = 0;
  const p = state.player;
  // The fight with the boss is hard enough: the ice holds.
  if (state.protectionTimer <= 0 && !state.boss) drain(state, ice, dt);
  countDown(ice, dt);
  // A snowman does not drain the ice, and it sinks with the pixel that breaks under it.
  const enemies = state.enemies;
  let alive = 0;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i]!;
    // The Yule Cat jumps over a hole, and other hunters fly over it. The portal depends on the boss, and
    // a locked present on the hunter of a shrine, so neither sinks.
    if (!passesOver(e.kind) && !e.boss && !e.elite && ice.codes[icePixelAt(e.x, e.y)] === ICE_BROKEN) {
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
/** The share of the tile that the lines cover, as a goal for the builder (the tiers together: 12% to 18%). */
const CRACK_COVER = 0.15;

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

/**
 * Builds the tile in three tiers, so that every neighbourhood holds cracks of every tier:
 * main cracks (10% to 30% of the damage range, slow noise along the line), branches off them
 * (35% to 65%, rising to the tip), and fine pieces (70% to 95%). Lines wrap at the edges.
 */
function buildCracks(): Uint8Array {
  const n = CRACK_TILE;
  const tile = new Uint8Array(n * n);
  const rand = seeded(20241225);
  let covered = 0;
  const code = (fraction: number): number => Math.max(3, Math.min(ICE_THIN_MAX - 1, Math.round(ICE_THIN_MIN + fraction * (ICE_THIN_MAX - ICE_THIN_MIN))));
  const put = (x: number, y: number, fraction: number): void => {
    const at = (((Math.floor(y) % n) + n) % n) * n + (((Math.floor(x) % n) + n) % n);
    const value = code(fraction);
    const old = tile[at]!;
    if (old === 0) {
      tile[at] = value;
      covered++;
    } else if (value < old) tile[at] = value;
  };
  /** Pixels of the main cracks, for the branches to leave from: x, y, and the angle of the line there. */
  const mains: number[] = [];
  /** Pixels of the branches, for the fine pieces. */
  const branches: number[] = [];
  /** A smooth periodic noise of the period `n`, in -1 to 1, from three sines of whole waves. */
  const noise = (): ((t: number) => number) => {
    const w = [1 + Math.floor(rand() * 3), 3 + Math.floor(rand() * 4), 7 + Math.floor(rand() * 5)];
    const ph = [rand() * 6.28, rand() * 6.28, rand() * 6.28];
    return (t) => (Math.sin((t / n) * Math.PI * 2 * w[0]! + ph[0]!) * 0.5 + Math.sin((t / n) * Math.PI * 2 * w[1]! + ph[1]!) * 0.3 + Math.sin((t / n) * Math.PI * 2 * w[2]! + ph[2]!) * 0.2);
  };
  // Main cracks: lines that wander across the whole tile. Most run left to right, some top to bottom.
  const lines = (count: number, vertical: boolean): void => {
    for (let i = 0; i < count; i++) {
      const base = (i + 0.5 + (rand() - 0.5) * 0.3) * (n / count);
      const wander = noise();
      const level = noise();
      const amp = 2 + rand() * 3;
      let last = -1;
      for (let t = 0; t < n; t++) {
        const pos = Math.round(base + wander(t) * amp);
        // 8-neighbour steps: when the line moves sideways by more than one, fill the pixels between.
        const f = 0.2 + level(t) * 0.1;
        const from = last < 0 ? pos : last;
        const steps = Math.max(1, Math.abs(pos - from));
        for (let s = 1; s <= steps; s++) {
          const q = from + Math.sign(pos - from) * s;
          const x = vertical ? q : t;
          const y = vertical ? t : q;
          put(x, y, f);
          if (s === steps && t % 3 === 0) mains.push(x, y, vertical ? 1 : 0);
        }
        last = pos;
      }
    }
  };
  lines(13, false);
  lines(5, true);
  // Branches: leave the main cracks at an angle, the threshold rising from the root to the tip.
  const branchCount = Math.floor(mains.length / 3);
  for (let k = 0; k < branchCount && covered < n * n * 0.1; k += 1) {
    const m = Math.floor(rand() * branchCount) * 3;
    const side = rand() < 0.5 ? -1 : 1;
    const base = mains[m + 2] === 1 ? Math.PI / 2 : 0;
    let a = base + side * (0.6 + rand() * 0.9) + (rand() < 0.5 ? Math.PI : 0);
    let x = mains[m]!;
    let y = mains[m + 1]!;
    const length = 6 + Math.floor(rand() * 9);
    const from = 0.35 + rand() * 0.08;
    for (let i = 1; i <= length; i++) {
      a += (rand() - 0.5) * 0.5;
      x += Math.cos(a);
      y += Math.sin(a);
      const f = from + ((0.65 - from) * i) / length;
      put(x, y, f);
      if (i % 2 === 0) branches.push(x, y, a);
    }
  }
  // Fine pieces: short, off the branches and the main cracks, in the last tier.
  const sources = branches.concat(mains);
  const fineCount = Math.floor(sources.length / 3);
  const fine = (m: number): void => {
    let a = rand() * Math.PI * 2;
    let x = sources[m]!;
    let y = sources[m + 1]!;
    const length = 3 + Math.floor(rand() * 4);
    for (let i = 1; i <= length; i++) {
      a += (rand() - 0.5) * 0.6;
      x += Math.cos(a);
      y += Math.sin(a);
      put(x, y, 0.7 + rand() * 0.25);
    }
  };
  // One piece from every cell of 12 by 12 pixels that holds a line, so that no place is without one.
  const cell = 12;
  const cells = n / cell;
  const buckets: number[][] = Array.from({ length: cells * cells }, () => []);
  for (let m = 0; m < fineCount; m++) {
    const x = ((Math.floor(sources[m * 3]!) % n) + n) % n;
    const y = ((Math.floor(sources[m * 3 + 1]!) % n) + n) % n;
    buckets[Math.floor(y / cell) * cells + Math.floor(x / cell)]!.push(m * 3);
  }
  for (const bucket of buckets) if (bucket.length > 0) fine(bucket[Math.floor(rand() * bucket.length)]!);
  for (let guard = 0; guard < 4000 && covered < n * n * CRACK_COVER; guard++) fine(Math.floor(rand() * fineCount) * 3);
  return tile;
}

/**
 * The crack pattern, one tile of 240 by 240 pixels that repeats over the level. 0 for a pixel
 * that is never a crack line; for a pixel of a line, the damage code (3 to 200) at which the
 * crack shows there. Main cracks show first, branches grow off them, and fine cracks come last,
 * and every neighbourhood of 16 by 16 pixels holds all three, so the cracks grow at every place.
 */
export function crackThreshold(x: number, y: number): number {
  crackTile ??= buildCracks();
  const ix = ((Math.floor(x) % CRACK_TILE) + CRACK_TILE) % CRACK_TILE;
  const iy = ((Math.floor(y) % CRACK_TILE) + CRACK_TILE) % CRACK_TILE;
  return crackTile[iy * CRACK_TILE + ix]!;
}
