// Where the M2 HUD sits: the item row and the item banner in each orientation, and the blink
// of her protection after a revive.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { CURL_BUTTON, STICK } from '../../engine/draw';
import { ITEM_IDS, ITEMS, tuning } from '../../game';
import { LANDSCAPE, PORTRAIT, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

for (const [name, screen, row] of [
  ['portrait', PORTRAIT, { x: 5, y: 15 }],
  ['landscape', LANDSCAPE, { x: 29, y: 15 }],
] as const) {
  test(`in ${name} the item row sits at the top, clear of the curl button and both joysticks, and the banner sits above her`, async () => {
    const h = await startHarness({ screen });
    // Let the banner of the first biome pass.
    h.advance(2.05);
    h.giveItem('mocha');
    h.giveItem('mocha');
    h.giveItem('necklace');
    h.advance(STEP);
    const { viewWidth, viewHeight } = h.debug.state();
    expect(h.debug.itemRow()).toEqual(row);
    const b = h.debug.curlButton();
    const sticksTop = viewHeight - 1 - STICK.bottom - STICK.base;
    // One row of icons is 5 units tall.
    expect(row.y + 5).toBeLessThan(sticksTop);
    if (name === 'landscape') expect(row.x).toBeGreaterThan(b.x + CURL_BUTTON.radius);
    else expect(row.y + 5).toBeLessThan(b.y - b.radius);

    // The banner shows the first item found, inside the view, just under the item row and above her head.
    const banner = h.debug.banner();
    expect(banner).toMatchObject({ text: ITEMS.mocha.name, visible: true });
    expect(banner.y + banner.height).toBeLessThan(Math.floor(viewHeight / 2) - 6);
    expect(banner.x).toBeGreaterThanOrEqual(1);
    expect(banner.x + banner.width).toBeLessThanOrEqual(viewWidth - 1);
    expect(banner.y).toBeGreaterThan(row.y + 5);
    expect(banner.y).toBeLessThan(row.y + 5 + 6);
    // The names queue, one for each copy found: each shows for about 2 s.
    h.advance(2.05);
    expect(h.debug.banner()).toMatchObject({ text: ITEMS.mocha.name, visible: true });
    h.advance(2.05);
    expect(h.debug.banner()).toMatchObject({ text: ITEMS.necklace.name, visible: true });
    h.advance(2.1);
    expect(h.debug.banner().visible).toBe(false);
  });
}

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
  // Twice the font size: two lines of 10 units and the padding.
  expect(banner.height).toBe(26);
});
