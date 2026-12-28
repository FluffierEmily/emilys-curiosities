import { afterEach } from 'vitest';
import type * as Boulders from '../art/boulders';
import type * as Waves from '../art/ground/waves';

afterEach(() => {
  globalThis.localStorage?.clear();
});

// The picture of the ground has over a million pixels, and Pixi is a stub that shows none of them.
// So the engine gets one pixel for it, and one for each boulder. `art/ground.test.ts` draws the real picture of every level.
vi.mock('../art/ground/index', () => ({ groundArt: () => ({ width: 1, height: 1, pixels: new Int32Array(1), sheer: new Uint8Array(1) }) }));
const pebble = { art: { width: 1, height: 1, pixels: new Int32Array(1) }, anchorX: 0, anchorY: 0 };
vi.mock('../art/boulders', async (load) => ({ ...(await load<typeof Boulders>()), boulderArt: () => pebble, drawBoulders: () => ({}) }));
vi.mock('../art/ground/waves', async (load) => ({ ...(await load<typeof Waves>()), waveFrames: () => [new Int32Array(1)] }));
