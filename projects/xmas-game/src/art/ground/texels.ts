// The ground of a level as texels, ready for the screen, with the boulders that stand on it. The game and its worker both use it.
import type { ExpandedLevel } from '../../game/levels/level.ts';
import { drawBoulders, type BoulderArt } from '../boulders.ts';
import { artTexels } from '../canvas.ts';
import { groundArt } from './index.ts';
import { TILE } from './tile.ts';
import { groundTexels, WATER, waveFrames } from './waves.ts';

/** The texels of a ground, and of each frame of the waves under its water. No frames when it has no water. */
export interface GroundTexels {
  texels: Uint8Array<ArrayBuffer>;
  waves: Uint8Array<ArrayBuffer>[];
  /** The pictures of the boulders of the level, by `boulderKey`. */
  boulders: Record<string, BoulderArt>;
}

export function drawGround(level: ExpandedLevel): GroundTexels {
  const style = WATER[level.biome];
  const waves = style ? waveFrames(style).map((pixels) => artTexels({ width: TILE, height: TILE, pixels })) : [];
  return { texels: groundTexels(groundArt(level)), waves, boulders: drawBoulders(level) };
}
