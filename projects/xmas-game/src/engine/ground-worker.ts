// Draws the ground of one biome away from the main thread. See `ground.ts`.
import { drawGround } from '../art/ground/texels';
import { LEVELS } from '../game/levels/index';
import { expandLevel } from '../game/levels/level';
import type { Biome } from '../game/types';
import type { GroundAhead } from './ground';

self.onmessage = (event: MessageEvent<Biome>) => {
  const level = expandLevel(LEVELS[event.data]);
  const drawn = drawGround(level);
  self.postMessage({ level, drawn } satisfies GroundAhead, { transfer: [drawn.texels, ...drawn.waves, ...(drawn.night ? [drawn.night.tints, ...drawn.night.buildings.map((b) => b.texels)] : [])].map((t) => t.buffer) });
};
