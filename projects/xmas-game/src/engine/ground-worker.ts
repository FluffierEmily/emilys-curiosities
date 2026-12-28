// Draws the ground of one biome away from the main thread. See `ground.ts`.
import { drawGround } from '../art/ground/texels';
import { LEVELS } from '../game/levels/index';
import { expandLevel } from '../game/levels/level';
import type { Biome } from '../game/types';

self.onmessage = (event: MessageEvent<Biome>) => {
  const drawn = drawGround(expandLevel(LEVELS[event.data]));
  self.postMessage(drawn, { transfer: [drawn.texels, ...drawn.waves].map((t) => t.buffer) });
};
