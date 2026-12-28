// A ground texture is a square tile that repeats without a seam. Its side divides the side of a
// level, so the textures also meet at the edges where the level wraps. Pure: no import from the browser.
import { hash, mix, shade } from '../canvas.ts';

/** The side of every texture, in units. It divides `LEVEL_SIZE`. */
export const TILE = 300;

/** The colors of a texture as 0xRRGGBB, row by row, `TILE` by `TILE`. */
export type Tile = Int32Array;

/** The color of snow that lies in joints and along edges. */
export const DUSTING = 0xe6edf2;

/** The place of a pixel in a tile. It wraps, for any whole number. */
export function tileIndex(x: number, y: number): number {
  return (((y % TILE) + TILE) % TILE) * TILE + (((x % TILE) + TILE) % TILE);
}

export function makeTile(paint: (x: number, y: number) => number): Tile {
  const tile = new Int32Array(TILE * TILE);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) tile[y * TILE + x] = paint(x, y);
  return tile;
}

/** Smooth noise from 0 to 1 that repeats with the tile. `cellW` and `cellH` divide `TILE`: the size of its lumps. */
export function noise(x: number, y: number, cellW: number, cellH: number, seed: number): number {
  const u = x / cellW;
  const v = y / cellH;
  const i = Math.floor(u);
  const j = Math.floor(v);
  const at = (a: number, b: number) => hash((i + a) % (TILE / cellW), (j + b) % (TILE / cellH), seed);
  const s = (u - i) ** 2 * (3 - 2 * (u - i));
  const t = (v - j) ** 2 * (3 - 2 * (v - j));
  const top = at(0, 0) + (at(1, 0) - at(0, 0)) * s;
  const low = at(0, 1) + (at(1, 1) - at(0, 1)) * s;
  return top + (low - top) * t;
}

/** `noise` for a whole tile, worked out once at its first use. Much faster than `noise` for each unit. */
export function noiseField(cellW: number, cellH: number, seed: number): () => Float64Array {
  let field: Float64Array | undefined;
  return () => (field ??= makeField(cellW, cellH, seed));
}

function makeField(cellW: number, cellH: number, seed: number): Float64Array {
  const [cols, rows] = [TILE / cellW, TILE / cellH];
  const field = new Float64Array(TILE * TILE);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const at = (a: number, b: number) => hash((i + a) % cols, (j + b) % rows, seed);
      const [a, b, c, d] = [at(0, 0), at(1, 0), at(0, 1), at(1, 1)];
      for (let y = 0; y < cellH; y++) {
        const v = y / cellH;
        const t = v ** 2 * (3 - 2 * v);
        for (let x = 0; x < cellW; x++) {
          const u = x / cellW;
          const s = u ** 2 * (3 - 2 * u);
          const top = a + (b - a) * s;
          field[(j * cellH + y) * TILE + i * cellW + x] = top + (c + (d - c) * s - top) * t;
        }
      }
    }
  }
  return field;
}

/** One of the colors, by a number from 0 to under 1. */
export function choose(colors: readonly number[], at: number): number {
  return colors[Math.floor(at * colors.length)]!;
}

/** A row of stones between joints of 1 unit: the left side of each stone, and the end of the row. */
export function cutRow(row: number, least: number, most: number, seed: number): number[] {
  // Each row starts at a place of its own, so that no joint runs on into the next row.
  const cuts = [Math.floor(hash(row, 0, seed) * most)];
  const end = cuts[0]! + TILE;
  for (let k = 1; ; k++) {
    const left = end - cuts[k - 1]!;
    if (left <= most) break;
    const width = least + Math.floor(hash(row, k, seed) * (most - least + 1));
    // The last two stones share what is left, so that none is too narrow.
    cuts.push(cuts[k - 1]! + (left - width < least ? Math.floor(left / 2) : width));
  }
  cuts.push(end);
  return cuts;
}

/**
 * The color of a pixel of a stone that is `w` by `h` units: light from the upper left, a shade at
 * the lower right, and corners that sink into the joint.
 */
export function stonePixel(color: number, joint: number, x: number, y: number, w: number, h: number, relief: number): number {
  const sideX = x === 0 || x === w - 1;
  const sideY = y === 0 || y === h - 1;
  if (sideX && sideY) return mix(color, joint, 0.55);
  if (y === 0 || x === 0) return shade(color, relief);
  if (y === h - 1 || x === w - 1) return shade(color, -relief);
  return color;
}
