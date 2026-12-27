// The ground outside the old town: snow, ice, water, paths, grass, wood, and asphalt. The contrast
// is low on purpose: she, the snowmen, and the snowballs must stand out from it.
import { hash, mix, shade } from '../canvas.ts';
import { choose, cutRow, DUSTING, makeTile, noise, stonePixel, TILE, tileIndex, type Tile } from './tile.ts';

/** Shifts the color in steps, so that a soft change shows as flat patches of pixel art. */
function stepped(color: number, n: number, steps: number, reach: number): number {
  return shade(color, (Math.round((n - 0.5) * steps) / steps) * 2 * reach);
}

/** Lays small marks on a tile: `count` of them, each at a fixed place. `draw` gets its left upper corner. */
function scatter(count: number, seed: number, draw: (x: number, y: number, k: number) => void): void {
  for (let k = 0; k < count; k++) draw(Math.floor(hash(k, 1, seed) * TILE), Math.floor(hash(k, 2, seed) * TILE), k);
}

/** Snow: low drifts that lie across the wind, and a few specks and glints. */
export function snowTile(): Tile {
  const tile = makeTile((x, y) => {
    const n = noise(x, y, 60, 25, 101) * 0.65 + noise(x, y, 20, 10, 102) * 0.35;
    return n > 0.62 ? 0xf2f6fa : n < 0.36 ? 0xe5edf3 : 0xecf2f6;
  });
  scatter(260, 103, (x, y, k) => {
    tile[tileIndex(x, y)] = 0xcfdbe6;
    if (k % 2 === 0) tile[tileIndex(x + 1, y)] = 0xcfdbe6;
    if (k % 5 === 0) tile[tileIndex(x, y - 1)] = 0xffffff;
  });
  return tile;
}

/** A path of trodden, frozen earth with small stones and snow in its hollows. */
export function pathTile(): Tile {
  const tile = makeTile((x, y) => {
    const n = noise(x, y, 20, 12, 111) * 0.6 + noise(x, y, 5, 5, 112) * 0.4;
    if (n > 0.7) return mix(0xd6cdbd, DUSTING, 0.6);
    return stepped(0xd2c8b7, n, 5, 0.09);
  });
  scatter(420, 113, (x, y, k) => {
    const stone = choose([0xb3a895, 0xbeb3a0, 0xa89e8e], hash(k, 3, 113));
    tile[tileIndex(x, y)] = shade(stone, 0.2);
    tile[tileIndex(x + 1, y)] = stone;
    if (k % 3 === 0) tile[tileIndex(x, y + 1)] = shade(stone, -0.1);
  });
  return tile;
}

/** Grass in tufts of a few blades, with snow that stayed between them. */
function grassTile(color: number, snowFrom: number, seed: number): Tile {
  const tile = makeTile((x, y) => {
    const n = noise(x, y, 30, 25, seed) * 0.6 + noise(x, y, 10, 6, seed + 1) * 0.4;
    if (n + hash(x, y, seed + 2) * 0.06 > snowFrom) return mix(color, DUSTING, 0.7);
    return stepped(color, n, 6, 0.08);
  });
  scatter(1500, seed + 3, (x, y, k) => {
    const tuft = k % 3 === 0 ? shade(color, 0.18) : shade(color, -0.14);
    tile[tileIndex(x, y)] = tuft;
    tile[tileIndex(x, y + 1)] = tuft;
    if (k % 2 === 0) tile[tileIndex(x + 1, y + 1)] = tuft;
    if (k % 4 === 0) tile[tileIndex(x + 2, y)] = tuft;
  });
  return tile;
}
export const parkTile = (): Tile => grassTile(0x9fbf7f, 0.74, 121);
export const lawnTile = (): Tile => grassTile(0x8fa68a, 0.7, 131);

/** Water: long soft bands, and short waves of light with a dark line under them. */
export function waterTile(): Tile {
  const tile = makeTile((x, y) => stepped(0x5a95ca, noise(x, y, 50, 10, 141) * 0.7 + noise(x, y, 25, 5, 142) * 0.3, 5, 0.08));
  scatter(330, 143, (x, y, k) => {
    const w = 3 + Math.floor(hash(k, 3, 143) * 6);
    for (let i = 0; i < w; i++) {
      tile[tileIndex(x + i, y)] = k % 4 === 0 ? 0xa9cdea : 0x7fb2dd;
      if (i > 0) tile[tileIndex(x + i, y + 1)] = 0x4d86bb;
    }
  });
  return tile;
}

/** Shallow water: the sand shows through it, under a net of light. */
export function shallowTile(): Tile {
  const tile = makeTile((x, y) => stepped(0xa3d0d9, noise(x, y, 60, 20, 211) * 0.65 + noise(x, y, 20, 10, 212) * 0.35, 5, 0.06));
  scatter(300, 213, (x, y, k) => {
    const w = 3 + Math.floor(hash(k, 3, 213) * 5);
    // A wave bends down at both ends.
    for (let i = 0; i < w; i++) tile[tileIndex(x + i, i === 0 || i === w - 1 ? y + 1 : y)] = k % 3 === 0 ? 0xc6e6ea : 0xb6dce3;
    if (k % 3 === 0) for (let i = 1; i < w - 1; i++) tile[tileIndex(x + i, y + 1)] = 0x94c4cf;
  });
  return tile;
}

/** Beach sand: ripples of the wind, grains, and a few shells and pebbles. */
export function sandTile(): Tile {
  const tile = makeTile((x, y) => {
    const n = noise(x, y, 50, 20, 221) * 0.6 + noise(x, y, 20, 5, 222) * 0.4;
    const grain = hash(x, y, 223);
    return shade(stepped(0xe2cf9f, n, 5, 0.07), grain < 0.05 ? -0.1 : grain > 0.96 ? 0.25 : 0);
  });
  scatter(130, 224, (x, y, k) => {
    const color = choose([0xf3ead6, 0xb9a57c, 0xc9b58a, 0xa8977a], hash(k, 3, 224));
    tile[tileIndex(x, y)] = color;
    tile[tileIndex(x + 1, y)] = shade(color, -0.1);
  });
  return tile;
}

/** Ice with slanted streaks of light. It has no cracks: a crack on the lake is a warning. */
function iceTile(color: number, streaks: number, light: number, seed: number): Tile {
  const tile = makeTile((x, y) => stepped(color, noise(x, y, 50, 30, seed) * 0.7 + noise(x, y, 15, 10, seed + 1) * 0.3, 5, 0.05));
  scatter(streaks, seed + 2, (x, y, k) => {
    const n = 4 + Math.floor(hash(k, 3, seed + 2) * 10);
    for (let i = 0; i < n; i++) {
      for (const side of [0, 1]) tile[tileIndex(x + 2 * i + side, y - i)] = shade(color, light);
    }
  });
  return tile;
}
export const thickIceTile = (): Tile => iceTile(0xcde6f6, 110, 0.4, 151);
export const thinIceTile = (): Tile => iceTile(0x8aa6b8, 80, 0.13, 161);

const PLANKS = [0x9a6a3e, 0x936339, 0xa27245, 0x8d5f37];

/** Planks across the way of a bridge or a pier, with their grain and nails. */
export function woodTile(): Tile {
  const tile = makeTile(() => 0x5b3a22);
  for (let row = 0; row < TILE / 6; row++) {
    const cuts = cutRow(row, 36, 60, 171);
    for (let k = 0; k + 1 < cuts.length; k++) {
      const w = cuts[k + 1]! - cuts[k]! - 1;
      const color = shade(choose(PLANKS, hash(k, row, 172)), (hash(k, row, 173) - 0.5) * 0.1);
      for (let y = 0; y < 5; y++) {
        for (let x = 0; x < w; x++) {
          const at = tileIndex(cuts[k]! + x, row * 6 + y);
          const grain = noise(at % TILE, row * 6 + y, 10, 1, 174) > 0.72;
          const nail = (x === 2 || x === w - 3) && y === 2;
          tile[at] = nail ? 0x4a3020 : stonePixel(grain ? shade(color, -0.1) : color, 0x5b3a22, x, y, w, 5, 0.1);
        }
      }
    }
  }
  return tile;
}

/** Asphalt: grains of stone, old and new patches, and a few cracks that were sealed. */
function asphaltTile(color: number, cracks: number, seed: number): Tile {
  const tile = makeTile((x, y) => {
    const grain = hash(x, y, seed);
    const base = stepped(color, noise(x, y, 60, 50, seed + 1) * 0.6 + noise(x, y, 15, 15, seed + 2) * 0.4, 5, 0.07);
    return shade(base, grain < 0.07 ? -0.12 : grain > 0.94 ? 0.12 : 0);
  });
  scatter(cracks, seed + 3, (x, y, k) => {
    const n = 14 + Math.floor(hash(k, 3, seed + 3) * 26);
    const down = k % 2 === 0;
    let off = 0;
    for (let i = 0; i < n; i++) {
      off += Math.floor(hash(i, k, seed + 4) * 3) - 1;
      tile[down ? tileIndex(x + off, y + i) : tileIndex(x + i, y + off)] = shade(color, -0.25);
    }
  });
  return tile;
}
export const roadTile = (): Tile => asphaltTile(0x5a5d63, 14, 181);
export const parkingTile = (): Tile => asphaltTile(0x7a7d82, 20, 191);
