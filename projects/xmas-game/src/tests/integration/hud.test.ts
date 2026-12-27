// The HUD: the time left in the stage, the item banner in each orientation, the sprite of a
// pickup, and the blink of her protection after a revive.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { ITEM_IDS, ITEMS, tuning } from '../../game';
import { LANDSCAPE, PORTRAIT, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

for (const [name, screen] of [
  ['portrait', PORTRAIT],
  ['landscape', LANDSCAPE],
] as const) {
  test(`in ${name} the item banner lies inside the view and clear of her, and the names queue`, async () => {
    const h = await startHarness({ screen });
    // Let the banner of the first biome pass.
    h.advance(2.05);
    h.giveItem('mocha');
    h.giveItem('necklace');
    h.advance(STEP);
    const { viewWidth, viewHeight } = h.debug.state();
    const banner = h.debug.banner();
    expect(banner).toMatchObject({ text: ITEMS.mocha.name, visible: true });
    // Above her in portrait. In landscape it has no room there, so it is at her right.
    if (viewHeight > viewWidth) expect(banner.y + banner.height).toBeLessThan(Math.floor(viewHeight / 2) - 12);
    else expect(banner.x).toBeGreaterThan(Math.floor(viewWidth / 2) + 40);
    expect(banner.y + banner.height).toBeLessThan(viewHeight);
    expect(banner.x).toBeGreaterThanOrEqual(1);
    expect(banner.x + banner.width).toBeLessThanOrEqual(viewWidth - 1);
    h.advance(2.05);
    expect(h.debug.banner()).toMatchObject({ text: ITEMS.necklace.name, visible: true });
    h.advance(2.1);
    expect(h.debug.banner().visible).toBe(false);
  });
}

test('a pickup shows its sprite at once, also while another banner is up, and then it goes', async () => {
  const h = await startHarness();
  h.giveItem('mocha');
  h.giveItem('necklace');
  h.advance(STEP);
  expect(h.debug.banner().text).not.toBe(ITEMS.mocha.name);
  expect(h.debug.itemPopups()).toEqual(['mocha', 'necklace']);
  h.advance(1.3);
  expect(h.debug.itemPopups()).toEqual([]);
});

test('the timer shows the time left in the stage, and 0:00 while the portal is open', async () => {
  const h = await startHarness();
  h.advance(1);
  expect(h.debug.timer()).toBe('2:59');
  h.state.stageTime = 100;
  h.advance(STEP);
  expect(h.debug.timer()).toBe('1:20');
  h.state.stageTime = tuning.STAGE_DURATION;
  h.advance(1);
  expect(h.debug.state().portalOpen).toBe(true);
  expect(h.debug.timer()).toBe('0:00');
});

test('she blinks while the revive protects her, and stops blinking after it', async () => {
  const h = await startHarness();
  h.giveItem('necklace');
  h.state.player.health = 0.5;
  h.placeSnowman(11, 0);
  const alphas = new Set<number>();
  while (h.state.time < 3 && h.debug.state().stats.revivesLeft > 0) h.advance(STEP);
  for (let i = 0; i < 30; i++) {
    h.advance(STEP);
    alphas.add(h.debug.alpha());
  }
  expect([...alphas].sort()).toEqual([0.5, 1]);
  h.advance(tuning.REVIVE_PROTECTION);
  expect(h.debug.alpha()).toBe(1);
});

test('the longest item name with its tag fits a portrait view 167 units wide', async () => {
  const h = await startHarness({ screen: { width: 390, height: 844 } });
  // Let the banner of the first biome pass.
  h.advance(2.05);
  const longest = ITEM_IDS.reduce((a, b) => (ITEMS[a].name.length >= ITEMS[b].name.length ? a : b));
  h.giveItem(longest);
  h.advance(STEP);
  const banner = h.debug.banner();
  expect(banner.text).toBe(ITEMS[longest].name);
  expect(banner.width).toBeLessThanOrEqual(167 - 2);
});

test('an item banner leaves sooner when another one waits, and no banner lies under the pause menu', async () => {
  const h = await startHarness();
  h.advance(2.05);
  h.giveItem('mocha');
  h.giveItem('necklace');
  h.advance(1.3);
  expect(h.debug.banner()).toMatchObject({ text: ITEMS.necklace.name, visible: true });
  h.engine.setPaused(true);
  expect(h.debug.banner().visible).toBe(false);
});
