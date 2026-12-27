// The ground of each stage as texels. A phone needs up to a second to draw one, which would freeze
// the start of a stage. So a worker draws the ground of the next stage while she plays this one.
import { artTexels } from '../art/canvas';
import { groundArt } from '../art/ground/index';
import { BIOMES, levelOf, type Biome } from '../game';

export interface GroundSource {
  /** The texels of a biome's ground: the ones drawn ahead, or else drawn now. */
  take(biome: Biome): Uint8Array;
  /** Stops the worker. */
  destroy(): void;
}

export function createGroundSource(): GroundSource {
  let worker: Worker | null = null;
  let ahead: { biome: Biome; texels: Uint8Array } | null = null;

  function stop(): void {
    worker?.terminate();
    worker = null;
  }

  /** Each ground gets a worker of its own, which ends with it and frees its memory. */
  function prepare(biome: Biome): void {
    stop();
    ahead = null;
    if (typeof Worker === 'undefined') return;
    worker = new Worker(new URL('./ground-worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<Uint8Array>) => {
      ahead = { biome, texels: event.data };
      stop();
    };
    // Without a worker, `take` draws the ground itself.
    worker.onerror = stop;
    worker.postMessage(biome);
  }

  return {
    take(biome) {
      const texels = ahead?.biome === biome ? ahead.texels : artTexels(groundArt(levelOf({ biome })));
      prepare(BIOMES[(BIOMES.indexOf(biome) + 1) % BIOMES.length]!);
      return texels;
    },
    destroy: stop,
  };
}
