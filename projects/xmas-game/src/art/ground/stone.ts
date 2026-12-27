// The paving of Dresden: rows of large granite setts on the streets, small setts laid in arcs on
// the plazas, and slabs of granite with a band of mosaic stones on the sidewalks.
import { hash, mix, shade } from '../canvas.ts';
import { choose, cutRow, DUSTING, makeTile, noise, stonePixel, TILE, tileIndex, type Tile } from './tile.ts';

/** Rows of stones, `rowH` high with the joint: calls `draw` for each stone. */
function rows(rowH: number, least: number, most: number, seed: number, draw: (left: number, top: number, w: number, row: number, k: number) => void): void {
  for (let row = 0; row < TILE / rowH; row++) {
    const cuts = cutRow(row, least, most, seed);
    for (let k = 0; k + 1 < cuts.length; k++) draw(cuts[k]!, row * rowH, cuts[k + 1]! - cuts[k]! - 1, row, k);
  }
}

/** Snow that stayed in the joints, in loose patches. */
function snowyJoint(joint: number, x: number, y: number, seed: number): number {
  const n = noise(x, y, 30, 30, seed) * 0.75 + hash(x, y, seed) * 0.25;
  return n > 0.62 ? mix(joint, DUSTING, Math.min(0.7, (n - 0.62) * 5)) : joint;
}

/** Granite in the greys of the Lausitz, some of it brown or red. */
const SETTS = [0x9d978d, 0x989289, 0xa39c91, 0x938f89, 0x9b9891, 0xa1968a, 0x8f8b86, 0xa39488];
const SETT_JOINT = 0x716c66;

/** A street: setts of 5 to 9 by 5 units in rows, with a joint of 1. */
export function cobbleTile(): Tile {
  const tile = makeTile((x, y) => snowyJoint(SETT_JOINT, x, y, 11));
  rows(6, 6, 10, 12, (left, top, w, row, k) => {
    const worn = noise(left % TILE, top, 50, 50, 13) - 0.5;
    const color = shade(choose(SETTS, hash(k, row, 14)), worn * 0.12 + (hash(k, row, 15) - 0.5) * 0.08);
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < w; x++) tile[tileIndex(left + x, top + y)] = stonePixel(color, SETT_JOINT, x, y, w, 5, 0.1);
    }
  });
  return tile;
}

/** Sandstone and light granite, close to the walls of the landmarks. */
const PLAZA = [0xcbc2b3, 0xc6bdae, 0xd0c7b8, 0xc2baad, 0xc9bca9, 0xcdc6ba];
const PLAZA_JOINT = 0xa69d8f;
/** The width of an arc of setts. */
const ARC = 50;

/** A plaza: small setts of 4 by 4 in arcs side by side, as the paviours of Dresden lay them. */
export function squareTile(): Tile {
  return makeTile((x, y) => {
    const u = (x % ARC) - ARC / 2 + 0.5;
    const bent = y + Math.round((u * u) / 45);
    const row = Math.floor(bent / 5) % (TILE / 5);
    const shift = (row % 2) * 2;
    const col = Math.floor((x + shift) / 5) % (TILE / 5);
    const sx = (x + shift) % 5;
    const sy = bent % 5;
    if (sx === 4 || sy === 4) return snowyJoint(PLAZA_JOINT, x, y, 21);
    const color = shade(choose(PLAZA, hash(col, row, 22)), (hash(col, row, 23) - 0.5) * 0.08 + (noise(x, y, 60, 60, 24) - 0.5) * 0.06);
    return stonePixel(color, PLAZA_JOINT, sx, sy, 4, 4, 0.06);
  });
}

const SLABS = [0xbcb9b3, 0xb7b4af, 0xc1bdb5, 0xb5b3b0, 0xbdb7ad];
const SLAB_JOINT = 0x878480;

/** A sidewalk: granite slabs of 17 to 27 by 14 units, speckled, and here and there a crack. */
export function sidewalkTile(): Tile {
  const tile = makeTile((x, y) => snowyJoint(SLAB_JOINT, x, y, 31));
  rows(15, 18, 28, 32, (left, top, w, row, k) => {
    const color = shade(choose(SLABS, hash(k, row, 33)), (hash(k, row, 34) - 0.5) * 0.09);
    // A crack runs down through one slab of 9, a little to the side at each step.
    let crack = hash(k, row, 35) < 0.11 ? Math.round(w * (0.3 + 0.4 * hash(k, row, 36))) : -1;
    for (let y = 0; y < 14; y++) {
      if (crack >= 0) crack += Math.floor(hash(y, row * 40 + k, 37) * 3) - 1;
      for (let x = 0; x < w; x++) {
        const at = tileIndex(left + x, top + y);
        const grain = hash(left + x, top + y, 38);
        let c = stonePixel(color, SLAB_JOINT, x, y, w, 14, 0.09);
        if (grain < 0.05) c = shade(c, -0.09);
        else if (grain > 0.95) c = shade(c, 0.12);
        if (x === crack) c = mix(c, SLAB_JOINT, 0.75);
        tile[at] = c;
      }
    }
  });
  return tile;
}

const MOSAIC = [0xa9a59e, 0x9c9994, 0xb3aea5, 0x8f8d8a, 0xada496];

/** The mosaic stones between the slabs and the curb: 2 by 2 units with a joint of 1. */
export function mosaicTile(): Tile {
  return makeTile((x, y) => {
    const row = Math.floor(y / 3);
    const sx = (x + (row % 2)) % 3;
    if (sx === 2 || y % 3 === 2) return snowyJoint(SLAB_JOINT, x, y, 31);
    return choose(MOSAIC, hash(Math.floor((x + (row % 2)) / 3) % (TILE / 3), row, 41));
  });
}

/** Rough grey stone: a stepping stone, the rim of a fountain, and the wall of a bridge. */
export function stoneTile(): Tile {
  return makeTile((x, y) => {
    const grain = hash(x, y, 51);
    return shade(0x959ba1, (noise(x, y, 6, 5, 52) - 0.5) * 0.16 + (grain < 0.08 ? -0.1 : grain > 0.93 ? 0.12 : 0));
  });
}
