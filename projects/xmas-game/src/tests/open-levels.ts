// Five empty levels for the tests of game logic that need an open field: no part, no obstacle, no
// water, and she arrives at (0, 0). A test file uses them with
//   vi.mock('../../game/levels', () => import('../open-levels'));
import type { Biome } from '../game';
import type { Level } from '../game/levels/level';

function open(biome: Biome, base: Level['base']): Level {
  return {
    biome,
    base,
    arrive: { x: 0, y: 0 },
    portal: { x: 250, y: 0 },
    ground: [],
    parts: [],
    obstacles: [],
    regions: [],
    roads: [],
  };
}

export const LEVELS: Record<Biome, Level> = {
  forest: open('forest', 'snow'),
  lake: open('lake', 'ice'),
  dresden: open('dresden', 'square'),
  sandyHook: open('sandyHook', 'sand'),
  suburb: open('suburb', 'snow'),
};
