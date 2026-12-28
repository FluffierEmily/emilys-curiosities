// The light of a level at night. The moon gives every place the same dim blue. Each lamp, window,
// stall, tree, candle, and string of bulbs adds warm light round it. Pure: no import from the browser.
//
// Nothing darkens the finished screen. The ground, the buildings, and the trees are drawn as the light
// falls on them, and the engine tints each body by `lightGrid`. So what must be read at once, such as
// a shot, a warning, or the HUD, keeps its full colors.
import { LEVEL_SIZE, wrapDelta, type ExpandedLevel, type Garland } from '../../game/levels/level.ts';
import type { Part } from '../../game/types.ts';
import { BUILDING_ART } from '../buildings/index.ts';
import type { BuildingSize } from '../buildings/types.ts';
import { CLEAR, hash, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';

/** How much of its color a thing shows, for red, green, and blue. 1 is the color as it is drawn. */
export type Light = [red: number, green: number, blue: number];

/** The light of the moon on the snowy town: dim, and never black. */
const MOON: Light = [0.36, 0.42, 0.64];
/** The most that light adds up to. Under a lamp snow is a warm yellow and not white. */
const MOST: Light = [1.08, 0.95, 0.76];

const LAMP: Light = [1, 0.74, 0.3];
const WINDOW: Light = [1, 0.72, 0.28];
const FLAME: Light = [1, 0.62, 0.2];
const FLOOD: Light = [1, 0.8, 0.44];
const POOL: Light = [0.5, 0.78, 0.9];

interface Source {
  x: number;
  y: number;
  /** The height over the ground. */
  z: number;
  reach: number;
  color: Light;
  power: number;
  /** Shines only down the screen: a window, or a lamp at the foot of a wall. */
  front?: boolean;
}

/** The height of the lantern of a lamppost, of the bulbs of a tree, and of the middle of a stall. */
const LANTERN_Z = 21;
const TREE_Z = 11;

/** The colors that shine by themselves in the picture of a building. */
const SHINING = new Set<number>([PALETTE.gold, PALETTE.goldLight, PALETTE.goldDark]);

export const sizeOf = (p: Part): BuildingSize => ({ w: Math.round(p.halfW * 2), d: Math.round(p.halfH * 2), rise: Math.round(p.rise), style: p.style });

/** The size of a square of the wall whose windows count as one light. */
const PANE = 16;

/** The light of the windows of a building: each square of its front shines as much as it has lit glass. */
function windows(p: Part, art: PixelArt): Source[] {
  const size = sizeOf(p);
  const counts = new Map<number, number>();
  for (let y = size.d; y < art.height; y++) {
    for (let x = 0; x < art.width; x++) {
      if (!SHINING.has(art.pixels[y * art.width + x]!)) continue;
      const key = Math.floor((art.height - 1 - y) / PANE) * 1000 + Math.floor(x / PANE);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  const out: Source[] = [];
  for (const [key, count] of counts) {
    const [row, column] = [Math.floor(key / 1000), key % 1000];
    // The light of a high window falls far from the wall and is weak on the ground.
    if (count < 6 || row > 3) continue;
    out.push({
      x: p.x - p.halfW + Math.min(size.w - PANE / 2, (column + 0.5) * PANE),
      y: p.y + p.halfH,
      z: (row + 0.5) * PANE,
      reach: 40 + row * 10,
      color: WINDOW,
      power: Math.min(1, count / 45) * (p.kind === 'stall' ? 0.6 : 0.42) * (1 - row * 0.2),
      front: true,
    });
  }
  return out;
}

/** The buildings that the town lights from below, with how far apart their floodlights stand. */
const FLOODLIT: Partial<Record<Part['kind'], number>> = { frauenkirche: 34, semperoper: 34, kreuzkirche: 30, pavilion: 54, zwingerGate: 40 };

function floodlights(p: Part): Source[] {
  const gap = FLOODLIT[p.kind];
  // The piers of the crown gate are low, and hide behind it.
  if (gap === undefined || p.rise < 40) return [];
  const count = Math.max(1, Math.round((p.halfW * 2) / gap));
  return Array.from({ length: count }, (_, i) => ({
    x: p.x - p.halfW + ((i + 0.5) * p.halfW * 2) / count,
    y: p.y + p.halfH + 5,
    z: 2,
    reach: Math.min(130, 40 + p.rise * 0.75),
    color: FLOOD,
    power: 0.5,
  }));
}

/** The points of a garland, `step` units apart. It sags in the middle. */
export function garlandPoints({ from, to }: Garland, step: number): { x: number; y: number; z: number }[] {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const count = Math.max(2, Math.round(length / step));
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    const on = (k: 0 | 1 | 2) => from[k] + (to[k] - from[k]) * t;
    return { x: on(0), y: on(1), z: on(2) - Math.min(9, length * 0.12) * 4 * t * (1 - t) };
  });
}

/** Every light of a level. */
function sources(level: ExpandedLevel): Source[] {
  const out: Source[] = [];
  for (const o of level.obstacles) {
    if (o.kind !== 'tall') continue;
    if (o.look === 'tree') out.push({ x: o.x, y: o.y + 2, z: TREE_Z, reach: 34, color: FLAME, power: 0.4 });
    else out.push({ x: o.x, y: o.y, z: LANTERN_Z, reach: 80, color: LAMP, power: 0.8 });
  }
  for (const p of level.parts) {
    const drawer = BUILDING_ART[p.kind];
    if (!drawer) continue;
    if (p.kind === 'pyramid') out.push({ x: p.x, y: p.y + p.halfH, z: 20, reach: 70, color: FLAME, power: 0.8 });
    else out.push(...windows(p, drawer(sizeOf(p))));
    out.push(...floodlights(p));
  }
  for (const f of level.fountains) out.push({ x: f.x, y: f.y, z: 0, reach: 34, color: POOL, power: 0.55 });
  for (const d of level.details) if (d.look === 'picture' && d.of === 'candle') out.push({ x: d.x, y: d.y, z: 2, reach: 19, color: FLAME, power: 0.75 });
  for (const g of level.garlands) for (const b of garlandPoints(g, 18)) out.push({ ...b, reach: 34, color: LAMP, power: 0.16 });
  return out;
}

/** The side of a block of the index, in units. It divides the level. */
const BLOCK = 60;
const BLOCKS = LEVEL_SIZE / BLOCK;

/** The lights of a level, with an index of the ones that reach each block. */
interface Lights {
  near(x: number, y: number): readonly Source[];
}

const known = new WeakMap<ExpandedLevel, Lights>();

function lightsOf(level: ExpandedLevel): Lights {
  const hit = known.get(level);
  if (hit) return hit;
  const blocks: Source[][] = Array.from({ length: BLOCKS * BLOCKS }, () => []);
  const wrap = (n: number) => ((n % BLOCKS) + BLOCKS) % BLOCKS;
  for (const s of sources(level)) {
    for (let j = Math.floor((s.y - s.reach) / BLOCK); j <= (s.y + s.reach) / BLOCK; j++) {
      for (let i = Math.floor((s.x - s.reach) / BLOCK); i <= (s.x + s.reach) / BLOCK; i++) blocks[wrap(j) * BLOCKS + wrap(i)]!.push(s);
    }
  }
  const lights: Lights = { near: (x, y) => blocks[wrap(Math.floor(y / BLOCK)) * BLOCKS + wrap(Math.floor(x / BLOCK))]! };
  known.set(level, lights);
  return lights;
}

/**
 * The light at a point: the ground at `z` 0, or a wall at a height. Only what stands in front of a
 * wall lights it. `out` takes the result, so that a loop over a level makes no arrays.
 */
function lightAt(lights: readonly Source[], x: number, y: number, z: number, wall: boolean, out: Light): Light {
  out[0] = MOON[0];
  out[1] = MOON[1];
  out[2] = MOON[2];
  for (const s of lights) {
    const dx = wrapDelta(s.x, x);
    const dy = wrapDelta(s.y, y);
    if (wall ? s.front || dy > 2 : s.front && dy < 0) continue;
    // On the ground the light of a lamp is a round pool. A wall also counts the height.
    const dz = wall ? z - s.z : 0;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz) / s.reach;
    if (d >= 1) continue;
    const add = (1 - d) * (1 - d) * (1 + d) * s.power;
    out[0] += add * s.color[0];
    out[1] += add * s.color[1];
    out[2] += add * s.color[2];
  }
  return out;
}

/** Steps of brightness for a full color, and a fixed pattern of 4 by 4 that hides the edges between them. */
const STEPS = 26;
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

/** The color of a thing in a light. The brightness goes in small steps, as in the rest of the pixel art. */
export function litColor(color: number, light: Light, x: number, y: number): number {
  const nudge = PATTERN[(y & 3) * 4 + (x & 3)]!;
  const r = (((color >> 16) & 255) * Math.floor(Math.min(MOST[0], light[0]) * STEPS + nudge)) / STEPS;
  const g = (((color >> 8) & 255) * Math.floor(Math.min(MOST[1], light[1]) * STEPS + nudge)) / STEPS;
  const b = ((color & 255) * Math.floor(Math.min(MOST[2], light[2]) * STEPS + nudge)) / STEPS;
  return (Math.min(255, r) << 16) | (Math.min(255, g) << 8) | Math.min(255, b);
}

/** Light changes slowly, so it is worked out at every fourth unit, and the units between take their share. */
const COARSE = 4;

/**
 * Calls `paint` for each unit of a field of `width` by `height`, with its light. `at` gives the light
 * at a corner of the coarse grid.
 */
function spread(width: number, height: number, at: (x: number, y: number, out: Light) => void, paint: (x: number, y: number, light: Light) => void): void {
  const cols = Math.ceil(width / COARSE) + 1;
  let above = new Float32Array(cols * 3);
  let below = new Float32Array(cols * 3);
  const light: Light = [0, 0, 0];
  const fill = (row: Float32Array, y: number) => {
    for (let i = 0; i < cols; i++) {
      at(i * COARSE, y, light);
      row.set(light, i * 3);
    }
  };
  fill(below, 0);
  for (let top = 0; top < height; top += COARSE) {
    [above, below] = [below, above];
    fill(below, top + COARSE);
    for (let y = top; y < Math.min(height, top + COARSE); y++) {
      const v = (y - top + 0.5) / COARSE;
      for (let x = 0; x < width; x++) {
        const i = Math.floor(x / COARSE) * 3;
        const u = ((x % COARSE) + 0.5) / COARSE;
        for (let k = 0; k < 3; k++) {
          const high = above[i + k]! + (above[i + 3 + k]! - above[i + k]!) * u;
          const low = below[i + k]! + (below[i + 3 + k]! - below[i + k]!) * u;
          light[k] = high + (low - high) * v;
        }
        paint(x, y, light);
      }
    }
  }
}

/** Calls `paint` for each unit of the level with the light on the ground there. */
export function eachLit(level: ExpandedLevel, paint: (at: number, light: Light, x: number, y: number) => void): void {
  const lights = lightsOf(level);
  spread(
    LEVEL_SIZE,
    LEVEL_SIZE,
    (x, y, out) => lightAt(lights.near(x, y), x, y, 0, false, out),
    (x, y, light) => paint(y * LEVEL_SIZE + x, light, x, y),
  );
}

/** How much a shining pixel lights the ones round it, by their distance across or down. */
const GLOW_NEAR = 0.3;
const GLOW_FAR = 0.14;

/** The picture of a building as it looks at its place at night. Its windows shine, with a glow round each. */
export function litBuilding(level: ExpandedLevel, p: Part, art: PixelArt): PixelArt {
  const lights = lightsOf(level);
  const { width, height, pixels } = art;
  const out = new Int32Array(pixels);
  const roof = FLOODLIT[p.kind] === undefined ? sizeOf(p).d : 0;
  const foot = p.y + p.halfH;
  const left = p.x - p.halfW;
  // The garland on each stall lights its awning.
  const base = p.kind === 'stall' ? 0.34 : 0;
  const glow = new Float32Array(width * height).fill(base);
  const shines = pixels.map((color) => (SHINING.has(color) ? 1 : 0));
  for (let i = 0; i < shines.length; i++) {
    if (shines[i] === 0) continue;
    const x = i % width;
    for (const [far, much] of [[1, GLOW_NEAR], [2, GLOW_FAR]] as const) {
      if (x >= far) glow[i - far] = Math.max(glow[i - far]!, much);
      if (x + far < width) glow[i + far] = Math.max(glow[i + far]!, much);
      if (i >= far * width) glow[i - far * width] = Math.max(glow[i - far * width]!, much);
      if (i + far * width < glow.length) glow[i + far * width] = Math.max(glow[i + far * width]!, much);
    }
  }
  // Whatever lights a column stands in front of the wall, within reach of its foot.
  const columns = Array.from({ length: Math.ceil(width / COARSE) + 1 }, (_, i) => {
    const x = left + i * COARSE;
    return [...new Set([...lights.near(x, foot), ...lights.near(x, foot + BLOCK)])];
  });
  spread(
    width,
    height,
    (x, y, to) => lightAt(columns[x / COARSE]!, left + x, foot, Math.max(0, height - y), true, to),
    (x, y, light) => {
      const i = y * width + x;
      const color = pixels[i]!;
      if (color === CLEAR) return;
      if (shines[i] === 1) {
        out[i] = litColor(color, MOST, x, y);
        return;
      }
      // The roof of a house faces the sky, and gets little of the light of the street.
      if (y < roof) for (const k of [0, 1, 2] as const) light[k] = MOON[k] + (light[k] - MOON[k]) * 0.35;
      light[0] += glow[i]!;
      light[1] += glow[i]! * 0.76;
      light[2] += glow[i]! * 0.42;
      out[i] = litColor(color, light, x, y);
    },
  );
  return { width, height, pixels: out };
}

/** The side of a square of `lightGrid`, in units. */
export const GRID = 10;

/** The tint of a body for each square of the level, as 0xRRGGBB, row by row. A body is never as dark as the ground, so that it always shows. */
export function lightGrid(level: ExpandedLevel): Int32Array<ArrayBuffer> {
  const lights = lightsOf(level);
  const side = LEVEL_SIZE / GRID;
  const light: Light = [0, 0, 0];
  return Int32Array.from({ length: side * side }, (_, at) => {
    const [x, y] = [((at % side) + 0.5) * GRID, (Math.floor(at / side) + 0.5) * GRID];
    lightAt(lights.near(x, y), x, y, 0, false, light);
    const channel = (k: 0 | 1 | 2) => Math.round(Math.min(1, 0.36 + light[k] * 0.7) * 255);
    return (channel(0) << 16) | (channel(1) << 8) | channel(2);
  });
}

/** The colors of the bulbs of a tree or a garland, by their number. */
const BULBS = [0xffd27a, 0xff6a5a, 0xffe9b0, 0x7fd08a];
export const bulbColor = (k: number): number => BULBS[Math.floor(hash(k, 0, 811) * BULBS.length)]!;
