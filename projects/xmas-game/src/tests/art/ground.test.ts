// @vitest-environment node
import { groundMap } from '../../art/ground/areas.ts';
import { groundArt } from '../../art/ground/index.ts';
import { WATER } from '../../art/ground/waves.ts';
import { LEVELS } from '../../game/levels/index.ts';
import { expandLevel, groundAt, LEVEL_SIZE } from '../../game/levels/level.ts';

vi.unmock('../../art/ground/index');
vi.unmock('../../art/ground/waves');
const levels = Object.values(LEVELS).map((l) => [l.biome, expandLevel(l)] as const);

// The picture of the ground fills its shapes with code of its own, which is fast. The rules ask
// `groundAt`. Where the two differ, she would stop at water that she does not see.
it.each(levels)('draws the ground of %s where the rules have it', (_name, level) => {
  const { kinds, units } = groundMap(level);
  const rules = { base: level.base, ground: level.ground.filter((g) => g.kind !== 'tram') };
  let asked = 0;
  let wrong = 0;
  for (let y = 0; y < LEVEL_SIZE; y += 7) {
    for (let x = 0; x < LEVEL_SIZE; x += 7) {
      asked++;
      if (kinds[units[y * LEVEL_SIZE + x]!] !== groundAt(rules, x + 0.5, y + 0.5)) wrong++;
    }
  }
  // The outline of a drift of snow is drawn with 64 corners, so a few units on it differ.
  expect(wrong / asked).toBeLessThan(0.002);
});

it.each(levels)('has a color for every unit of %s', (_name, level) => {
  const { pixels, sheer } = groundArt(level);
  expect(pixels.length).toBe(LEVEL_SIZE * LEVEL_SIZE);
  expect(pixels.every((color) => color > 0 && color <= 0xffffff)).toBe(true);
  // The waves lie under the whole level. Dry ground must hide them.
  // A trail that runs out over the shallows is drawn as water there.
  const { kinds, units } = groundMap({ base: level.base, ground: level.ground.filter((g) => g.kind !== 'path') });
  const water = new Set(['water', 'shallow'].map((kind) => kinds.indexOf(kind as never)));
  expect(sheer.every((s, at) => s === 0 || water.has(units[at]!))).toBe(true);
  expect(sheer.some((s) => s > 0)).toBe(level.biome in WATER);
  // It draws over a million pixels: 1 to 2 seconds alone, and more than 5 while every other test runs.
}, 20_000);
