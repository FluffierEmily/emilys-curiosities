// M3: she walks into the open portal, and the next stage starts.
import { vi } from 'vitest';
import { ITEM_IDS, ITEMS, levelOf, tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('walking into the open portal starts the frozen lake on an empty field, with one more legendary and its banner', async () => {
  const h = await startHarness();
  const legendaries = () =>
    ITEM_IDS.filter((id) => ITEMS[id].tier === 'legendary').reduce((n, id) => n + h.state.items[id], 0);
  // The run starts with the banner of the first biome. Let it pass.
  h.advance(0.1);
  expect(h.debug.banner()).toMatchObject({ text: 'WINTER FOREST', visible: true });
  h.advance(1.95);
  h.state.stageTime = tuning.STAGE_DURATION - 0.05;
  // The enemies got their three powers before that.
  h.state.enemyPower = 3;
  h.advance(0.1);
  expect(h.debug.state()).toMatchObject({ portalOpen: true, biome: 'forest' });
  expect(h.debug.banner()).toMatchObject({ text: 'PORTAL OPEN', visible: true });

  // The portal next to her, and things on the field that the new stage clears.
  const p = h.state.player;
  Object.assign(h.state.portal!, { x: p.x + 30, y: p.y });
  const snowman = h.placeSnowman(p.x - 100, p.y - 100);
  const chest = h.placeChest(p.x - 60, p.y + 60);
  h.state.zones.push({ id: h.state.nextId++, kind: 'puddle', x: p.x, y: p.y + 80, radius: tuning.PUDDLE_RADIUS, warn: 0, life: tuning.PUDDLE_LIFE });
  const before = legendaries();
  h.walk(1, 0, 0.5);
  const s = h.debug.state();
  expect(s).toMatchObject({ biome: 'lake', lap: 1, stage: 1, portalOpen: false, zones: 0, shots: 0, cars: 0 });
  expect(h.state.enemies.find((e) => e.id === snowman.id)).toBeUndefined();
  expect(h.state.chests.find((c) => c.id === chest.id)).toBeUndefined();
  expect(legendaries()).toBe(before + 1);

  // The banner on show finishes first; then the name of the biome jumps ahead of the item.
  h.advance(1.6);
  expect(h.debug.banner()).toMatchObject({ text: 'FROZEN LAKE', visible: true });
});

test('the portal opens at the designed spot of the level, at its copy nearest her', async () => {
  const h = await startHarness({ level: true });
  const p = h.state.player;
  const spot = levelOf(h.state).portal;
  // She stands three tiles to the right of her arrival.
  p.x += 3 * 1200;
  h.state.stageTime = tuning.STAGE_DURATION;
  h.advance(0.1);
  expect(h.state.portal).toMatchObject({ x: spot.x + 3 * 1200, y: spot.y });
});
