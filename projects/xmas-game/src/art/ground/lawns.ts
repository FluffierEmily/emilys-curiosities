// The front and back yards of the suburb, from a lawn that somebody looks after to one that died.
// The contrast is low, as on the other grounds.
import { hash, mix, shade } from '../canvas.ts';
import { grassTile, scatter } from './open.ts';
import { choose, DUSTING, noise, tileIndex, TILE, type Tile } from './tile.ts';

/** Calls `paint` for each pixel of a tile, and puts what it gives in its place. */
function repaint(tile: Tile, paint: (x: number, y: number, color: number) => number): void {
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) tile[y * TILE + x] = paint(x, y, tile[y * TILE + x]!);
}

/** Bare earth where the grass is gone: `share` is about how much of the lawn, with a ragged, dry edge. */
function wearOut(tile: Tile, earth: number, share: number, seed: number): void {
  repaint(tile, (x, y, color) => {
    const n = noise(x, y, 30, 20, seed) * 0.65 + noise(x, y, 10, 10, seed + 1) * 0.35 + (hash(x, y, seed + 2) - 0.5) * 0.08;
    // The noise lies close round 0.5, so the limit does too.
    const over = n - (0.5 + (0.5 - share) * 0.5);
    if (over < 0) return over > -0.05 ? mix(color, 0xbfae80, 0.5) : color;
    const grain = hash(x, y, seed + 3);
    return shade(over < 0.03 ? shade(earth, -0.1) : earth, grain < 0.08 ? -0.12 : grain > 0.94 ? 0.14 : 0);
  });
}

/** Leaves that nobody raked, each of two or three pixels. */
function leaves(tile: Tile, count: number, seed: number): void {
  scatter(count, seed, (x, y, k) => {
    const color = choose([0x9a6b41, 0x86603f, 0xac7f4a], hash(k, 3, seed));
    tile[tileIndex(x, y)] = color;
    tile[tileIndex(x + 1, y)] = shade(color, 0.12);
    if (k % 2 === 0) tile[tileIndex(x, y + 1)] = shade(color, -0.15);
  });
}

/** A lawn that is fed and mown: even green, in the stripes of the mower. */
export function lushLawnTile(): Tile {
  const tile = grassTile(0x82ad66, 0.84, 401);
  repaint(tile, (x, _y, color) => shade(color, Math.floor(x / 15) % 2 === 0 ? 0.06 : -0.05));
  return tile;
}

/** A lawn that is going yellow, in spots, with weeds of a darker green. */
export function tiredLawnTile(): Tile {
  const tile = grassTile(0x9fac6c, 0.78, 411);
  repaint(tile, (x, y, color) => (noise(x, y, 25, 20, 415) * 0.7 + hash(x, y, 416) * 0.3 > 0.6 ? mix(color, 0xcabb80, 0.6) : color));
  scatter(170, 417, (x, y) => {
    for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]] as const) tile[tileIndex(x + dx, y + dy)] = 0x769158;
  });
  return tile;
}

/** A lawn worn through to the earth in places. */
export function patchyLawnTile(): Tile {
  const tile = grassTile(0xaaa871, 0.78, 421);
  wearOut(tile, 0xa48d6d, 0.32, 425);
  leaves(tile, 90, 429);
  return tile;
}

/** A dead lawn: straw, frozen mud, leaves, and snow that nobody walked on. */
export function deadLawnTile(): Tile {
  const tile = grassTile(0xbcab82, 0.72, 431);
  wearOut(tile, 0x968169, 0.52, 435);
  repaint(tile, (x, y, color) => (noise(x, y, 30, 15, 439) * 0.7 + hash(x, y, 440) * 0.3 > 0.72 ? mix(color, DUSTING, 0.6) : color));
  leaves(tile, 200, 441);
  return tile;
}
