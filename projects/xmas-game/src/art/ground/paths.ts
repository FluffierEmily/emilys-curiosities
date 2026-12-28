// The paths through the snow and the trails over the dunes: ground that many feet have trodden down.
// The rules know a path as a line with a width. The picture follows that line, with a ragged edge
// that sinks into the snow, a worn middle, footprints, and an end that thins out.
import { LEVEL_SIZE, type ExpandedLevel, type Shape } from '../../game/levels/level.ts';
import { hash, mix, shade } from '../canvas.ts';
import { lineUnits, unitIndex, type GroundMap } from './areas.ts';
import { choose, noise, TILE, tileIndex } from './tile.ts';

type Line = Extract<Shape, { type: 'line' }>;
type Point = [number, number];

interface Look {
  /** The ground of the path, from its loose side to its worn middle. */
  soil: readonly number[];
  stones: readonly number[];
  /** The dry blades that stand along the sides, from dark to light. */
  blades: readonly number[];
}

const EARTH: Look = {
  soil: [0xd3cabb, 0xcabfad, 0xc1b5a1, 0xb8ab96, 0xb0a28c],
  stones: [0xa9a49b, 0xb7b1a6, 0x9d968a],
  blades: [0x8f8263, 0xa89a76],
};
const DUNE: Look = {
  soil: [0xdccb9f, 0xd4c193, 0xcbb787, 0xc2ad7d, 0xbaa475],
  stones: [0xe9dfc8, 0xb3a68a, 0xf0e8d8],
  blades: [0x8d8a55, 0xaba468],
};

/** The shade that the snow at the side throws on the path. */
const SHADE = 0x75809a;
/** Over how many units an end narrows, and how far the footprints go on beyond it. */
const TAPER = 44;
const PRINTS_BEYOND = 34;

/** The lumps of the soil, from 0 to 1. They repeat as a texture does, so they are made once. */
let lumpsOfSoil: Float32Array | undefined;
function soilLumps(): Float32Array {
  return (lumpsOfSoil ??= Float32Array.from({ length: TILE * TILE }, (_, i) => {
    const x = i % TILE;
    const y = (i - x) / TILE;
    return noise(x, y, 20, 12, 111) * 0.6 + noise(x, y, 5, 5, 112) * 0.4;
  }));
}

/** From this depth on, the noise of the sides cannot cover a path. */
const ALWAYS_BARE = 0.55;

/** Whether a path stops at this point in the open, and does not go on over the edge of the level or into another way. */
function isOpen([x, y]: Point, self: Line, ways: Line[]): boolean {
  if (x <= 0 || y <= 0 || x >= LEVEL_SIZE || y >= LEVEL_SIZE) return false;
  return !ways.some((way) => way !== self && touches(way, x, y));
}

function touches(way: Line, x: number, y: number): boolean {
  return way.points.slice(1).some(([bx, by], i) => {
    const [ax, ay] = way.points[i]!;
    const [dx, dy] = [bx - ax, by - ay];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - ax - t * dx, y - ay - t * dy) <= way.width / 2;
  });
}

function lengthOf({ points }: Line): number {
  return points.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - points[i]![0], y - points[i]![1]), 0);
}

/** Draws every path of a level over the finished picture of the ground below it. `below` is the map of that ground, and `inPath` says where the rules have a path. */
export function drawPaths(pixels: Int32Array, level: ExpandedLevel, below: GroundMap, inPath: (at: number) => boolean): void {
  const areas = level.ground.filter((g) => g.kind === 'path');
  if (areas.length === 0) return;
  const look = level.biome === 'sandyHook' ? DUNE : EARTH;
  const lines = areas.map((g) => g.shape).filter((s): s is Line => s.type === 'line');
  const ways = level.ground.filter((g) => g.kind === 'path' || g.kind === 'road').map((g) => g.shape).filter((s): s is Line => s.type === 'line');
  const paths = lines.map((line) => ({
    line,
    length: lengthOf(line),
    from: isOpen(line.points[0]!, line, ways),
    to: isOpen(line.points[line.points.length - 1]!, line, ways),
  }));

  // How far each unit lies inside a path, from 0 at the side to 1 in the middle. Where two paths meet, the deeper one counts.
  const inside = new Float32Array(pixels.length).fill(-1);
  const found: number[] = [];
  for (const { line, length, from, to } of paths) {
    const half = line.width / 2;
    lineUnits(line, (at, off, along) => {
      const end = Math.min(from ? along : TAPER, to ? length - along : TAPER, TAPER);
      const deep = 1 - off / half - 0.55 * (1 - end / TAPER);
      if (inside[at] === -1) found.push(at);
      if (deep > inside[at]!) inside[at] = deep;
    });
  }

  const kindBelow = (at: number) => below.kinds[below.units[at]!]!;
  // A trail to the beach stops at the water.
  const isPath = (at: number) => inPath(at) && kindBelow(at) !== 'water' && kindBelow(at) !== 'shallow';

  // Which units are bare. The rest of the path lies under snow, or under loose sand on a beach.
  const bare = new Uint8Array(pixels.length);
  const units = found.filter(isPath);
  for (const at of units) {
    const deep = inside[at]!;
    // The noise only matters near the sides.
    if (deep > ALWAYS_BARE) {
      bare[at] = 1;
      continue;
    }
    const x = at % LEVEL_SIZE;
    const y = (at - x) / LEVEL_SIZE;
    const lumps = noise(x, y, 25, 20, 231) * 0.55 + noise(x, y, 10, 10, 232) * 0.3 + noise(x, y, 4, 4, 233) * 0.15;
    if (deep > 0.02 + (lumps - 0.3) * 0.75) bare[at] = 1;
  }

  const soil = soilLumps();
  for (const at of units) {
    const deep = inside[at]!;
    const x = at % LEVEL_SIZE;
    const y = (at - x) / LEVEL_SIZE;
    // Only a side against the snow has a lip: the path runs level into a road or a bridge.
    const covered = (dx: number, dy: number) => {
      const near = unitIndex(x + dx, y + dy);
      return bare[near] === 0 && kindBelow(near) === kindBelow(at);
    };
    if (bare[at] === 0) {
      const color = pixels[at]!;
      // The light comes from the upper left, so the lip on the lower side of the path catches it.
      const lit = bare[unitIndex(x, y - 1)] === 1 || bare[unitIndex(x - 1, y)] === 1;
      pixels[at] = lit ? shade(color, 0.45) : bare[unitIndex(x, y + 1)] === 1 ? shade(color, -0.07) : color;
      continue;
    }
    const worn = Math.min(1, deep * 1.15) * 0.62 + soil[tileIndex(x, y)]! * 0.5 - 0.06;
    const step = Math.max(0, Math.min(look.soil.length - 1, Math.floor(worn * look.soil.length)));
    const grain = hash(x, y, 234);
    const color = grain < 0.05 ? shade(look.soil[step]!, -0.08) : grain > 0.96 ? shade(look.soil[step]!, 0.18) : look.soil[step]!;
    pixels[at] = covered(0, -1) ? mix(color, SHADE, 0.42) : covered(-1, 0) || covered(0, -2) ? mix(color, SHADE, 0.2) : color;
  }

  for (const [k, path] of paths.entries()) {
    footprints(path, k, (x, y) => {
      const at = unitIndex(x, y);
      if (bare[at] === 1) pixels[at] = shade(pixels[at]!, -0.17);
      else if (kindBelow(at) === 'snow') pixels[at] = mix(pixels[at]!, SHADE, 0.22);
      else if (kindBelow(at) === 'sand') pixels[at] = shade(pixels[at]!, -0.11);
    });
  }
  const put = (x: number, y: number, color: number) => {
    const at = unitIndex(x, y);
    if (isPath(at)) pixels[at] = color;
  };
  for (const at of units) {
    if (bare[at] === 0) continue;
    const deep = inside[at]!;
    const x = at % LEVEL_SIZE;
    const y = (at - x) / LEVEL_SIZE;
    const pick = hash(x, y, 235);
    // Feet push the stones to the sides, and the dry grass stands only there.
    if (pick < (deep < 0.45 ? 0.009 : 0.003)) stone(put, x, y, choose(look.stones, hash(x, y, 236)), pixels[at]!);
    else if (deep < 0.4 && pick > 0.988) tuft(put, x, y, look.blades);
  }
}

/** A stone of 2 to 4 units: light above, and its shade on the ground below. */
function stone(put: (x: number, y: number, color: number) => void, x: number, y: number, color: number, ground: number): void {
  const w = 2 + Math.floor(hash(x, y, 237) * 3);
  for (let i = 0; i < w; i++) {
    put(x + i, y, shade(color, i === w - 1 ? 0.05 : 0.3));
    if (w > 2) put(x + i, y + 1, shade(color, i === 0 ? 0 : -0.12));
    put(x + i, y + (w > 2 ? 2 : 1), shade(ground, -0.18));
  }
}

/** Three dry blades that lean apart. */
function tuft(put: (x: number, y: number, color: number) => void, x: number, y: number, [dark, light]: readonly number[]): void {
  for (let i = 0; i < 4; i++) put(x, y - i, i < 2 ? dark! : light!);
  for (const side of [-1, 1]) {
    put(x + side, y - 1, dark!);
    put(x + 2 * side, y - 2, light!);
  }
}

/** The steps of two walkers, one each way. At an open end they go on over the snow. */
function footprints({ line, from, to }: { line: Line; from: boolean; to: boolean }, seed: number, press: (x: number, y: number) => void): void {
  const points = line.points.map(([x, y]): Point => [x, y]);
  if (from) points[0] = beyond(points[1]!, points[0]!);
  if (to) points[points.length - 1] = beyond(points[points.length - 2]!, points[points.length - 1]!);
  const length = lengthOf({ ...line, points });
  for (const walker of [0, 1]) {
    let foot = 1;
    for (let along = 4 + walker * 5; along < length; along += 8 + hash(along | 0, seed, 238) * 2) {
      foot = -foot;
      // Here and there the snow or the wind has filled the prints.
      if (hash(Math.floor(along / 28), seed * 2 + walker, 239) < 0.3) continue;
      const { x, y, ux, uy } = pointAt(points, along);
      const sway = Math.sin(along / 37 + seed * 2 + walker * 3) * line.width * 0.1;
      const off = (walker - 0.5) * line.width * 0.36 + sway + foot * 2;
      const cx = Math.round(x - uy * off);
      const cy = Math.round(y + ux * off);
      const upright = Math.abs(uy) > Math.abs(ux);
      // The sole of 2 by 3, a gap, and the heel.
      for (const i of [0, 1, 2, 4]) {
        const step = walker === 0 ? i : -i;
        for (const j of [0, 1]) press(cx + (upright ? j : step), cy + (upright ? step : j));
      }
    }
  }
}

/** The point `PRINTS_BEYOND` further than `b`, on the way from `a`. */
function beyond([ax, ay]: Point, [bx, by]: Point): Point {
  const reach = PRINTS_BEYOND / Math.hypot(bx - ax, by - ay);
  return [bx + (bx - ax) * reach, by + (by - ay) * reach];
}

/** The place at a distance along a line, with the direction of the line there. */
function pointAt(points: Point[], along: number): { x: number; y: number; ux: number; uy: number } {
  let left = along;
  for (let i = 0; ; i++) {
    const [ax, ay] = points[i]!;
    const [bx, by] = points[i + 1]!;
    const len = Math.hypot(bx - ax, by - ay);
    if (left <= len || i + 2 === points.length) {
      const [ux, uy] = [(bx - ax) / len, (by - ay) / len];
      return { x: ax + ux * left, y: ay + uy * left, ux, uy };
    }
    left -= len;
  }
}
