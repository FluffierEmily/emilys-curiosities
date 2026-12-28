// The ground of a level as texels, ready for the screen, with the boulders that stand on it. The game and its worker both use it.
import type { ExpandedLevel } from '../../game/levels/level.ts';
import { drawBoulders, type BoulderArt } from '../boulders.ts';
import { artTexels } from '../canvas.ts';
import { BUILDING_ART } from '../buildings/index.ts';
import { lightGrid, litBuilding, sizeOf } from '../night/light.ts';
import { groundArt } from './index.ts';
import { TILE } from './tile.ts';
import { groundTexels, WATER, waveFrames } from './waves.ts';

/** The texels of a ground, and of each frame of the waves under its water. No frames when it has no water. */
export interface GroundTexels {
  texels: Uint8Array<ArrayBuffer>;
  waves: Uint8Array<ArrayBuffer>[];
  /** The pictures of the boulders of the level, by `boulderKey`. */
  boulders: Record<string, BoulderArt>;
  /** What a map at night needs besides, or null by day. */
  night: NightTexels | null;
}

/** The tints of the bodies (`lightGrid`), and the picture of each building in the light of its place. */
export interface NightTexels {
  tints: Int32Array<ArrayBuffer>;
  buildings: { id: string; width: number; height: number; texels: Uint8Array<ArrayBuffer> }[];
}

function drawNight(level: ExpandedLevel): NightTexels {
  const buildings = level.parts.flatMap((p) => {
    const drawer = BUILDING_ART[p.kind];
    if (!drawer) return [];
    const art = litBuilding(level, p, drawer(sizeOf(p)));
    return [{ id: p.id, width: art.width, height: art.height, texels: artTexels(art) }];
  });
  return { tints: lightGrid(level), buildings };
}

export function drawGround(level: ExpandedLevel): GroundTexels {
  const style = WATER[level.biome];
  const waves = style ? waveFrames(style).map((pixels) => artTexels({ width: TILE, height: TILE, pixels })) : [];
  return { texels: groundTexels(groundArt(level)), waves, boulders: drawBoulders(level), night: level.night ? drawNight(level) : null };
}
