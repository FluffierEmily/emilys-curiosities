// Mechanic 9: she walks into a chest and gets one item. The chest is gone.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { ITEM_IDS, ITEMS } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

const held = (items: Record<string, number>) => Object.values(items).reduce((a, b) => a + b, 0);

test('walking into a chest gives one item, removes the chest, and shows the name for about 2 s', async () => {
  const h = await startHarness();
  // Let the banner of the first biome pass.
  h.advance(2.05);
  h.placeChest(40, 0);
  h.advance(STEP);
  expect(h.debug.state().chests).toHaveLength(1);
  expect(held(h.debug.state().items)).toBe(0);

  h.walk(1, 0, 0.6);
  const s = h.debug.state();
  expect(s.chests).toHaveLength(0);
  expect(held(s.items)).toBe(1);
  const found = ITEM_IDS.find((id) => s.items[id] === 1)!;
  expect(h.debug.banner()).toMatchObject({ text: ITEMS[found].name, visible: true });

  // Walking on finds nothing more, and the banner goes after about 2 s.
  h.walk(1, 0, 1);
  expect(held(h.debug.state().items)).toBe(1);
  h.advance(1);
  expect(h.debug.banner().visible).toBe(false);
});

test('a chest opened in the middle of a slow frame is not lost', async () => {
  const h = await startHarness();
  h.placeChest(30, 0);
  h.touchDown(1, 100, 500);
  h.touchMove(1, 160, 500);
  h.advance(0.1);
  // One frame of 15 steps: she reaches the chest in an early step of it.
  h.slowFrame(15);
  expect(h.state.chests).toHaveLength(0);
  expect(h.debug.events().filter((e) => e.type === 'itemFound')).toHaveLength(1);
  expect(h.debug.banner().visible).toBe(true);
});
