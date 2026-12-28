// Boulders, rendered from solid shapes: each rock is a few many-sided blocks that a light from the
// upper left falls on, with snow where a face looks up. Pure: no import from the browser.
//
// Space is in world units: x to the right, y toward the viewer along the ground, z up. The camera
// of the game sees the ground from above and the fronts too, so a point lies on the screen at
// (x, y - z), and each pixel looks along (0, 1, 1).
import type { Biome, BoulderKind, Obstacle } from '../game/types.ts';
import { CLEAR, createArt, getPixel, hash, mix, type PixelArt } from './canvas.ts';

/** Pixels of a boulder to a world unit. The canvas of the game has as many. */
export const BOULDER_DETAIL = 2;

/** One many-sided block: its middle on the ground, its half width and half depth, and its height. */
interface Block {
  x: number;
  y: number;
  rx: number;
  ry: number;
  h: number;
  /** How steep its sides are: 0 is round, and 1 is a pillar. */
  steep?: number;
  /** The slope of its top, toward x and y. */
  tilt?: [number, number];
  /** Faces cut flat, each as a normal along the ground and a distance from its middle. */
  cuts?: [number, number, number][];
}

/** The blocks of each kind, for each of its shapes. They fill the round base that blocks her. */
export const BOULDER_BLOCKS: Record<BoulderKind, Block[][]> = {
  stone: [
    [{ x: 0, y: 0, rx: 9.5, ry: 7, h: 11 }],
    [{ x: 1.5, y: -0.5, rx: 8, ry: 6.5, h: 12, tilt: [-0.3, 0.1] }, { x: -5.5, y: 3, rx: 4.5, ry: 3.8, h: 5.5 }],
    [{ x: -1, y: 0, rx: 9, ry: 7, h: 8, tilt: [0.25, 0.1] }, { x: 6, y: 3.2, rx: 3.8, ry: 3.2, h: 4.5 }],
  ],
  boulder: [
    [{ x: 0, y: 0, rx: 13.5, ry: 10.5, h: 19, steep: 0.3, tilt: [-0.15, 0.1] }],
    [{ x: -1.5, y: -1, rx: 12, ry: 10, h: 17, steep: 0.2, tilt: [0.3, 0.1] }, { x: 8.5, y: 5, rx: 5.2, ry: 4.4, h: 7 }],
  ],
  slab: [
    [{ x: 0, y: 0, rx: 17, ry: 12, h: 9, steep: 0.75, tilt: [0.12, 0.05] }],
    [{ x: -1, y: 1, rx: 16, ry: 11.5, h: 6.5, steep: 0.8 }, { x: 3, y: -2, rx: 12, ry: 8.5, h: 12.5, steep: 0.8, tilt: [-0.12, 0.05] }],
  ],
  spire: [
    [{ x: 0, y: -1, rx: 8.5, ry: 7, h: 34, steep: 0.72, tilt: [-0.55, 0.1] }, { x: -6, y: 4.5, rx: 5, ry: 4, h: 8 }],
    [{ x: 1.5, y: -1, rx: 7.5, ry: 6.5, h: 30, steep: 0.6, tilt: [0.5, 0.1] }, { x: -4.5, y: 1, rx: 6, ry: 5.5, h: 18, steep: 0.6, tilt: [0.4, 0.1] }],
  ],
  split: [
    [
      { x: -7.5, y: 0, rx: 10, ry: 12, h: 23, steep: 0.45, tilt: [0.18, 0.1], cuts: [[0.98, 0.18, 5.2]] },
      { x: 8, y: 1, rx: 9.5, ry: 11.5, h: 19, steep: 0.45, tilt: [-0.25, 0.1], cuts: [[-0.98, -0.18, 5.4]] },
    ],
    [
      { x: -8, y: 1, rx: 9, ry: 11, h: 17, steep: 0.45, tilt: [0.2, 0.1], cuts: [[0.96, -0.26, 5]] },
      { x: 7, y: 0, rx: 10.5, ry: 12, h: 25, steep: 0.5, tilt: [-0.1, 0.15], cuts: [[-0.96, 0.26, 5]] },
    ],
  ],
  pile: [
    [
      { x: 2, y: -6, rx: 13, ry: 10, h: 27, steep: 0.3, tilt: [-0.2, 0.1] },
      { x: -9.5, y: 2, rx: 10, ry: 9, h: 16, steep: 0.2, tilt: [0.2, 0.1] },
      { x: 8, y: 6, rx: 10.5, ry: 8.5, h: 12, steep: 0.2 },
      { x: -4, y: 11.5, rx: 5, ry: 4, h: 6 },
    ],
    [
      { x: -5, y: -5, rx: 13, ry: 10.5, h: 23, steep: 0.35, tilt: [0.3, 0.1] },
      { x: 9.5, y: -1, rx: 9.5, ry: 9, h: 18, steep: 0.3, tilt: [-0.3, 0.1] },
      { x: 1, y: 8, rx: 9.5, ry: 7, h: 10.5, tilt: [0.1, 0.1] },
      { x: -12, y: 7, rx: 5.5, ry: 4.6, h: 6.5 },
    ],
  ],
  giant: [
    [
      { x: 1, y: -3, rx: 21, ry: 17, h: 40, steep: 0.4, tilt: [-0.22, 0.12] },
      { x: -14, y: 7, rx: 10.5, ry: 9.5, h: 19, steep: 0.3, tilt: [0.25, 0.1] },
      { x: 13, y: 11, rx: 8.5, ry: 6.5, h: 9.5 },
    ],
    [
      { x: -5, y: -4, rx: 18.5, ry: 16, h: 35, steep: 0.5, tilt: [0.2, 0.12] },
      { x: 12, y: 1, rx: 12, ry: 13, h: 25, steep: 0.45, tilt: [-0.2, 0.1] },
      { x: -9, y: 13, rx: 9, ry: 6.5, h: 8.5 },
    ],
  ],
};

/** The rock of a biome: its colors from dark to light, and what lies and grows on it. */
interface Rock {
  ramp: number[];
  /** How far a face must look up for snow to stay on it: above 1 none stays. */
  snowFrom: number;
  /** What grows on it: on the shaded faces, or in a band at its foot. */
  growth: { color: number; at: 'patches' | 'foot' } | null;
  /** Snow blown against its foot. */
  drift: boolean;
}

export const ROCKS: Partial<Record<Biome, Rock>> = {
  // Grey granite with moss.
  forest: {
    ramp: [0x2c313d, 0x3d4350, 0x525864, 0x696e78, 0x82868c, 0x9c9e9f, 0xb8b7b2, 0xd2cfc5],
    snowFrom: 0.72,
    growth: { color: 0x5f7a3c, at: 'patches' },
    drift: true,
  },
  // Cold blue slate.
  lake: {
    ramp: [0x222e42, 0x314159, 0x445872, 0x5a708a, 0x748aa1, 0x91a5b8, 0xb1c2cf, 0xd2dee6],
    snowFrom: 0.66,
    growth: null,
    drift: true,
  },
  // The brown rock of the jetties, with weed up to the line of the tide.
  sandyHook: {
    ramp: [0x2f2a2e, 0x443c3d, 0x5c5150, 0x766963, 0x918279, 0xab9c8f, 0xc5b7a7, 0xdcd1c1],
    snowFrom: 0.88,
    growth: { color: 0x46542f, at: 'foot' },
    drift: false,
  },
};

const OUTLINE = 0x232a36;
const SNOW = [0x9db6cf, 0xbdd0e2, 0xd9e5ef, 0xeef4f9, 0xffffff];
type Vec = [number, number, number];
const unit = ([x, y, z]: Vec): Vec => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};
const LIGHT = unit([-0.62, 0.3, 0.72]);

/** The half space n · p <= d. */
interface Plane {
  n: Vec;
  d: number;
}

function planesOf(b: Block, seed: number): Plane[] {
  const steep = b.steep ?? 0;
  const planes: Plane[] = [];
  // The block is an egg whose middle is a bit above the ground, cut flat all round.
  const mid = b.h * (0.3 + 0.2 * steep);
  const up = b.h - mid;
  const add = (azimuth: number, elevation: number, slack: number) => {
    const n: Vec = [Math.cos(azimuth) * Math.cos(elevation), Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation)];
    const reach = Math.hypot(n[0] * b.rx, n[1] * b.ry, n[2] * up) * slack;
    planes.push({ n, d: n[0] * b.x + n[1] * b.y + n[2] * mid + reach });
  };
  const rings: [count: number, elevation: number, slack: number][] = [
    [8, 0.08, 0.95],
    [7, 0.5 - 0.2 * steep, 0.93 + 0.09 * steep],
    [5, 0.98, 0.92 + 0.22 * steep],
  ];
  rings.forEach(([count, elevation, slack], r) => {
    for (let k = 0; k < count; k++) {
      const a = ((k + 0.7 * hash(k, r, seed)) / count) * Math.PI * 2;
      add(a, elevation + 0.22 * (hash(k, r + 9, seed) - 0.5), slack + 0.1 * (hash(k, r + 5, seed) - 0.5));
    }
  });
  const top = unit([b.tilt?.[0] ?? 0.08, b.tilt?.[1] ?? 0.1, 1]);
  planes.push({ n: top, d: top[0] * b.x + top[1] * b.y + top[2] * b.h * 0.94 });
  for (const [nx, ny, d] of b.cuts ?? []) planes.push({ n: unit([nx, ny, 0.06]), d: nx * b.x + ny * b.y + d });
  return planes;
}

/** Random numbers at the points of a lattice of 32 by 32 by 32, which repeats: far faster than a hash for each. */
const LATTICE = Float32Array.from({ length: 32 ** 3 }, (_, i) => hash(i, i >> 7, 5));

/** Smooth noise from 0 to 1 over space. */
function noise(x: number, y: number, z: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fy = y - yi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const w = fz * fz * (3 - 2 * fz);
  // Each seed starts at another corner of the lattice.
  const x0 = (xi + seed * 7) & 31;
  const x1 = (x0 + 1) & 31;
  const y0 = ((yi + seed * 13) & 31) << 5;
  const y1 = (y0 + 32) & 1023;
  const z0 = ((zi + seed * 19) & 31) << 10;
  const z1 = (z0 + 1024) & 32767;
  const near = (LATTICE[x0 + y0 + z0]! * (1 - u) + LATTICE[x1 + y0 + z0]! * u) * (1 - v) + (LATTICE[x0 + y1 + z0]! * (1 - u) + LATTICE[x1 + y1 + z0]! * u) * v;
  const far = (LATTICE[x0 + y0 + z1]! * (1 - u) + LATTICE[x1 + y0 + z1]! * u) * (1 - v) + (LATTICE[x0 + y1 + z1]! * (1 - u) + LATTICE[x1 + y1 + z1]! * u) * v;
  return near * (1 - w) + far * w;
}

/** True when something of the rock lies between the point and the light. */
function shaded(blocks: Plane[][], p: Vec): boolean {
  return blocks.some((planes) => {
    let from = 0.6;
    let to = Infinity;
    for (const { n, d } of planes) {
      const along = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
      const room = d - (n[0] * p[0] + n[1] * p[1] + n[2] * p[2]);
      if (along > 1e-6) to = Math.min(to, room / along);
      else if (along < -1e-6) from = Math.max(from, room / along);
      else if (room < 0) return false;
      if (from >= to) return false;
    }
    return to - from > 0.8;
  });
}

/** A drawing of a boulder. The middle of its base is at (anchorX, anchorY), in pixels. */
export interface BoulderArt {
  art: PixelArt;
  anchorX: number;
  anchorY: number;
}

/** The kind and the shape of the boulder that an obstacle is, or null when it is none. A place keeps its shape. */
export function boulderOf(biome: Biome, o: Obstacle): { kind: BoulderKind; shape: number } | null {
  if (o.kind !== 'low' || !ROCKS[biome]) return null;
  const kind = o.boulder ?? 'stone';
  return { kind, shape: Number(o.id.slice(o.id.lastIndexOf('-') + 1)) % BOULDER_BLOCKS[kind].length };
}

/** A name for each boulder that a level can show. */
export const boulderKey = (b: { kind: BoulderKind; shape: number }) => `${b.kind}:${b.shape}`;

/** The boulders that stand in a level, by `boulderKey`. */
export function drawBoulders(level: { biome: Biome; obstacles: Obstacle[] }): Record<string, BoulderArt> {
  const drawn: Record<string, BoulderArt> = {};
  for (const o of level.obstacles) {
    const b = boulderOf(level.biome, o);
    if (b) drawn[boulderKey(b)] ??= boulderArt(level.biome, b.kind, b.shape);
  }
  return drawn;
}

/** The boulder of `kind` in its `shape`, of the rock of `biome`. */
export function boulderArt(biome: Biome, kind: BoulderKind, shape: number): BoulderArt {
  const rock = ROCKS[biome];
  if (!rock) throw new Error(`no rock for ${biome}`);
  const D = BOULDER_DETAIL;
  const specs = BOULDER_BLOCKS[kind][shape]!;
  const seed = shape * 17 + kind.length * 101 + kind.charCodeAt(0);
  const blocks = specs.map((b, i) => planesOf(b, seed + i * 7));
  const half = Math.ceil(Math.max(...specs.map((b) => Math.abs(b.x) + b.rx)) * 1.1) + 2;
  const above = Math.ceil(Math.max(...specs.map((b) => b.h + b.ry - b.y))) + 3;
  const below = Math.ceil(Math.max(...specs.map((b) => b.y + b.ry)) * 1.1) + 3;
  const width = half * 2 * D;
  const height = (above + below) * D;
  const art = createArt(width, height);
  /** Of each pixel: the height of the rock there, the block in front, and how much light its snow gets (-1 for bare rock). */
  const high = new Float32Array(width * height).fill(-1);
  const front = new Int8Array(width * height).fill(-1);
  const snow = new Float32Array(width * height).fill(-1);

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const x = (px + 0.5) / D - half;
      const sy = (py + 0.5) / D - above;
      let hit = -1;
      let z = 0;
      let face = blocks[0]![0]!;
      let next = face;
      let edge = Infinity;
      // Plain loops: a phone runs this for each pixel of each boulder.
      for (let i = 0; i < blocks.length; i++) {
        const box = specs[i]!;
        if (Math.abs(x - box.x) > box.rx * 1.2 || sy > box.y + box.ry * 1.2 || sy < box.y - box.ry * 1.2 - box.h) continue;
        const planes = blocks[i]!;
        let from = 0;
        let to = Infinity;
        let second = Infinity;
        let a = 0;
        let b = 0;
        for (let k = 0; k < planes.length && from <= to; k++) {
          const { n, d } = planes[k]!;
          const along = n[1] + n[2];
          const room = d - n[0] * x - n[1] * sy;
          if (along > 1e-6) {
            const t = room / along;
            if (t < to) {
              second = to;
              b = a;
              to = t;
              a = k;
            } else if (t < second) {
              second = t;
              b = k;
            }
          } else if (along < -1e-6) from = Math.max(from, room / along);
          else if (room < 0) to = -1;
        }
        if (to < from || (hit >= 0 && to <= z)) continue;
        hit = i;
        z = to;
        face = planes[a]!;
        next = planes[b]!;
        edge = second - to;
      }
      if (hit < 0) continue;
      const at = py * width + px;
      const p: Vec = [x, sy + z, z];
      high[at] = z;
      front[at] = hit;

      // The edges are worn round, and the faces are rough.
      const worn = Math.max(0, 1 - edge / 1.3) * 0.5;
      const rough = (k: number, scale: number) => noise(p[0] / scale + k * 13, p[1] / scale, p[2] / scale, seed + k) - 0.5;
      const n = unit([
        face.n[0] * (1 - worn) + next.n[0] * worn + 0.42 * rough(1, 3) + 0.3 * rough(4, 1.1),
        face.n[1] * (1 - worn) + next.n[1] * worn + 0.42 * rough(2, 3) + 0.3 * rough(5, 1.1),
        face.n[2] * (1 - worn) + next.n[2] * worn + 0.42 * rough(3, 3) + 0.3 * rough(6, 1.1),
      ]);
      const dark = shaded(blocks, p);
      const lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);

      if (face.n[2] + 0.3 * rough(7, 6) > rock.snowFrom) {
        snow[at] = 0.35 + 0.62 * lit - (dark ? 0.3 : 0);
        continue;
      }
      // The light of the sky from above, the sun, and the gloom near the ground.
      let tone = 0.1 + 0.16 * Math.max(0, n[2]) + (dark ? 0.12 * lit : 0.72 * lit);
      tone += 0.06 * (noise(p[0] / 9, p[1] / 9, (p[2] + 0.35 * p[0]) / 1.6, seed + 8) - 0.5) * 2;
      tone -= 0.14 * Math.max(0, 1 - z / 4);
      // A worn edge that looks up catches the light.
      if (worn > 0.2 && n[2] > 0.3 && !dark) tone += 0.12;
      // Cracks run where a slow noise crosses its middle.
      const crack = Math.abs(noise(p[0] / 7, p[1] / 7, p[2] / 10, seed + 11) - 0.5);
      if (crack < 0.014 && noise(p[0] / 6, p[1] / 6, p[2] / 6, seed + 12) > 0.45) tone -= 0.26;
      const step = Math.max(0, Math.min(rock.ramp.length - 1, Math.floor(tone * rock.ramp.length)));
      let color = rock.ramp[step]!;
      if (rock.growth) {
        const patch = noise(p[0] / 4.5, p[1] / 4.5, p[2] / 4.5, seed + 13) + 0.35 * rough(14, 1);
        const grows = rock.growth.at === 'foot' ? z < 2.2 + 2.6 * patch : patch > 0.68 && n[2] > 0.05;
        if (grows) color = mix(color, mix(0x1d2a1c, mix(rock.growth.color, 0xd8dd8a, tone * 0.45), 0.35 + tone * 0.8), 0.8);
      }
      art.pixels[at] = color;
    }
  }

  layDrift(art, high, snow, rock, seed);
  laySnow(art, snow, seed);
  drawEdges(art, high, front, rock.drift);
  return { art, anchorX: half * D, anchorY: above * D };
}

const snowColor = (light: number) => SNOW[Math.max(0, Math.min(SNOW.length - 1, Math.floor(light * SNOW.length)))]!;

/** Snow blown against the foot: it hides the lowest pixels of the rock along a wavy line. */
function layDrift(art: PixelArt, high: Float32Array, snow: Float32Array, rock: Rock, seed: number): void {
  if (!rock.drift) return;
  for (let x = 0; x < art.width; x++) {
    for (let y = art.height - 1; y >= 0; y--) {
      const at = y * art.width + x;
      if (high[at]! < 0) continue;
      const deep = Math.round(4.5 * noise(x / 9, 0, 0, seed + 21) - 0.8);
      for (let k = 0; k < deep && y - k >= 0; k++) if (high[at - k * art.width]! >= 0) snow[at - k * art.width] = 0.45 + (0.4 * k) / deep;
      break;
    }
  }
}

/** Paints the snow as a layer with a thickness: it stands over the top edge and hangs over the lower one. */
function laySnow(art: PixelArt, snow: Float32Array, seed: number): void {
  const { width, height } = art;
  const is = (x: number, y: number) => y >= 0 && y < height && snow[y * width + x]! >= 0;
  const paint = (x: number, y: number, color: number) => {
    if (y >= 0 && y < height) art.pixels[y * width + x] = color;
  };
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      if (!is(x, y)) continue;
      paint(x, y, snowColor(snow[y * width + x]!));
      if (!is(x, y - 1) && getPixel(art, x, y - 1) === CLEAR) for (let k = 1; k <= 2; k++) paint(x, y - k, SNOW[4]!);
      if (is(x, y + 1) || y + 1 >= height || getPixel(art, x, y + 1) === CLEAR) continue;
      // The lip of the snow, in lobes a few pixels wide, and the shadow under it.
      const lobe = Math.round(4 * noise(x / 3.2, y / 14, 0, seed + 31));
      let k = 1;
      for (; k <= lobe && !is(x, y + k) && getPixel(art, x, y + k) !== CLEAR; k++) paint(x, y + k, SNOW[k === lobe ? 1 : 2]!);
      for (let s = 0; s < 2; s++, k++) {
        const under = getPixel(art, x, y + k);
        if (under !== CLEAR && !is(x, y + k)) paint(x, y + k, mix(under, OUTLINE, s === 0 ? 0.55 : 0.25));
      }
    }
  }
}

/** A dark line round the whole, but a pale one under the snow at its foot, and a softer one where a block stands in front of another. */
function drawEdges(art: PixelArt, high: Float32Array, front: Int8Array, drift: boolean): void {
  const { width, height } = art;
  const lines: [number, number][] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = y * width + x;
      const color = art.pixels[at]!;
      if (color === CLEAR) {
        const near = [getPixel(art, x - 1, y), getPixel(art, x + 1, y), getPixel(art, x, y - 1), getPixel(art, x, y + 1)];
        if (near.some((c) => c !== CLEAR)) lines.push([at, drift && SNOW.includes(near[2]!) ? SNOW[0]! : OUTLINE]);
        continue;
      }
      if (front[at]! < 0) continue;
      for (const by of [at - 1, at + 1, at - width, at + width]) {
        if (front[by] === undefined || front[by]! < 0 || front[by] === front[at] || high[by]! <= high[at]! + 0.4) continue;
        lines.push([at, mix(color, OUTLINE, 0.6)]);
        break;
      }
    }
  }
  for (const [at, color] of lines) art.pixels[at] = color;
}
