// Draws the ground of one biome away from the main thread. See `ground.ts`.
import { artTexels } from '../art/canvas';
import { groundArt } from '../art/ground/index';
import { LEVELS } from '../game/levels/index';
import { expandLevel } from '../game/levels/level';
import type { Biome } from '../game/types';

self.onmessage = (event: MessageEvent<Biome>) => {
  const texels = artTexels(groundArt(expandLevel(LEVELS[event.data])));
  self.postMessage(texels, { transfer: [texels.buffer] });
};
