// The ground of each stage as texels. A phone needs up to a second to draw one, which would freeze
// the start of a stage. So a worker draws the ground of the next stage while she plays this one.
import { drawGround, type GroundTexels } from '../art/ground/texels';
import { BIOMES, levelOf, type Biome, type ExpandedLevel } from '../game';
import { LEVELS } from '../game/levels/index';
import { rememberLevel } from '../game/levels/level';

/** What the worker sends: the ground, and the lists of the level, which take time to make as well. */
export interface GroundAhead {
  level: ExpandedLevel;
  drawn: GroundTexels;
}

export interface GroundSource {
  /** A biome's ground, waves, and boulders: the ones drawn ahead, or else drawn now. */
  take(biome: Biome): GroundTexels;
  /** The biome that is drawn ahead, or null while none is. */
  ready(): Biome | null;
  /** Stops the worker. */
  destroy(): void;
}

export function createGroundSource(): GroundSource {
  let worker: Worker | null = null;
  let ahead: { biome: Biome; drawn: GroundTexels } | null = null;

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
    worker.onmessage = (event: MessageEvent<GroundAhead>) => {
      rememberLevel(LEVELS[biome], event.data.level);
      ahead = { biome, drawn: event.data.drawn };
      stop();
    };
    // Without a worker, `take` draws the ground itself.
    worker.onerror = stop;
    worker.postMessage(biome);
  }

  return {
    take(biome) {
      const drawn = ahead?.biome === biome ? ahead.drawn : drawGround(levelOf({ biome }));
      prepare(BIOMES[(BIOMES.indexOf(biome) + 1) % BIOMES.length]!);
      return drawn;
    },
    ready: () => ahead?.biome ?? null,
    destroy: stop,
  };
}
