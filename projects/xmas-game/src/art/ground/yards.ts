// What lies on the lawns of the suburb: the driveways and the garden beds.
import { hash, mix, shade } from '../canvas.ts';
import { stepped } from './open.ts';
import { choose, DUSTING, makeTile, noise, tileIndex, type Tile } from './tile.ts';

/** Old concrete in slabs of 15, with stains, and snow that the shovel left. */
export function drivewayTile(): Tile {
  return makeTile((x, y) => {
    const base = stepped(0xb0aca3, noise(x, y, 30, 30, 501) * 0.7 + noise(x, y, 10, 10, 502) * 0.3, 5, 0.09);
    if (noise(x, y, 15, 10, 503) * 0.7 + hash(x, y, 504) * 0.3 > 0.72) return mix(base, DUSTING, 0.8);
    if (x % 15 === 0 || y % 15 === 0) return shade(base, -0.2);
    const grain = hash(x, y, 505);
    return shade(base, grain < 0.06 ? -0.1 : grain > 0.95 ? 0.12 : 0);
  });
}

/** A row of a garden bed, and the space between two plants in it. */
const ROW = 6;
const PLANT = 5;

/** A garden in winter: rows of kale and purple cabbage in dark earth, with snow in the furrows. */
export function gardenTile(): Tile {
  const tile = makeTile((x, y) => {
    const earth = shade(0x6d5441, (hash(x, y, 511) - 0.5) * 0.18);
    return y % ROW === ROW - 1 && noise(x, y, 6, 6, 512) > 0.45 ? mix(earth, DUSTING, 0.8) : earth;
  });
  for (let row = 0; row < 300 / ROW; row++) {
    for (let k = 0; k < 300 / PLANT; k++) {
      if (hash(k, row, 513) < 0.12) continue;
      const leaf = choose([0x5f9152, 0x4c7d49, 0x7fa663, 0x8a5f8c], hash(k >> 2, row, 514));
      const [x, y] = [k * PLANT + 1, row * ROW + 1];
      for (const [dx, dy, light] of [[1, 0, 0.2], [0, 1, 0.08], [1, 1, 0.32], [2, 1, -0.1], [1, 2, -0.2]] as const) {
        tile[tileIndex(x + dx, y + dy)] = shade(leaf, light);
      }
    }
  }
  return tile;
}
