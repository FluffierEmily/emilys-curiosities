import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { WARP_IN_MS } from '../../engine/warp';
import { ITEM_IDS, ITEMS, levelOf, tuning } from '../../game';
import { type Harness, LANDSCAPE, PORTRAIT, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

// The HUD: the time left in the stage, the item banner in each orientation, the surge of a
// pickup, and the blink of her protection after a revive.

for (const [name, screen] of [
  ['portrait', PORTRAIT],
  ['landscape', LANDSCAPE],
] as const) {
  test(`in ${name} the item banner lies in the middle of the view, clear of her in portrait, and the names queue`, async () => {
    const h = await startHarness({ screen });
    // Let the banner of the first biome pass.
    h.advance(2.05);
    h.giveItem('mocha');
    h.giveItem('necklace');
    h.advance(STEP);
    const { viewWidth, viewHeight } = h.debug.state();
    const banner = h.debug.banner();
    expect(banner).toMatchObject({ text: ITEMS.mocha.name, visible: true });
    // In landscape it has no room above her, so it covers her for as long as it shows.
    if (viewHeight > viewWidth) expect(banner.y + banner.height).toBeLessThan(Math.floor(viewHeight / 2) - 12);
    expect(banner.y + banner.height).toBeLessThan(viewHeight);
    expect(Math.abs(banner.x + banner.width / 2 - viewWidth / 2)).toBeLessThanOrEqual(0.5);
    expect(banner.x).toBeGreaterThanOrEqual(1);
    expect(banner.x + banner.width).toBeLessThanOrEqual(viewWidth - 1);
    h.advance(2.05);
    expect(h.debug.banner()).toMatchObject({ text: ITEMS.necklace.name, visible: true });
    h.advance(2.1);
    expect(h.debug.banner().visible).toBe(false);
  });
}

test('the power surges round her at a pickup, also while another banner is up, and then it goes', async () => {
  const h = await startHarness();
  h.giveItem('mocha');
  h.advance(STEP);
  expect(h.debug.banner().text).not.toBe(ITEMS.mocha.name);
  expect(h.debug.surging()).toBe(true);
  h.advance(1.3);
  expect(h.debug.surging()).toBe(false);
});

test('the open portal takes the place of the banner on show, stays for 4 seconds, and goes when she is through', async () => {
  const h = await startHarness();
  h.advance(2.05);
  h.giveItem('mocha');
  h.advance(STEP);
  expect(h.debug.banner().text).toBe(ITEMS.mocha.name);
  h.state.enemyPower = 3;
  h.state.stageTime = tuning.STAGE_DURATION;
  h.advance(2 * STEP);
  expect(h.debug.banner()).toMatchObject({ text: 'PORTAL OPEN', visible: true });
  h.advance(3.8);
  expect(h.debug.banner()).toMatchObject({ text: 'PORTAL OPEN', visible: true });
  Object.assign(h.state.portal!, { x: h.state.player.x, y: h.state.player.y });
  h.advance(4 * STEP);
  expect(h.debug.warping()).toBe(true);
  expect(h.debug.banner().visible).toBe(false);
  h.advance(WARP_IN_MS / 1000);
  expect(h.debug.banner()).toMatchObject({ text: 'FROZEN LAKE', visible: true });
});

test('no portal banner shows when she stands on the spot as the portal opens', async () => {
  const h = await startHarness({ level: true });
  h.advance(2.05);
  Object.assign(h.state.player, levelOf(h.state).portal);
  h.state.enemyPower = 3;
  h.state.stageTime = tuning.STAGE_DURATION;
  h.advance(WARP_IN_MS / 1000 + 4 * STEP);
  expect(h.debug.state().biome).toBe('lake');
  expect(h.debug.banner().text).toBe('FROZEN LAKE');
});

test('the arrow of a portal straight up stands beside the countdown, not under it', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  h.state.stageTime = tuning.STAGE_DURATION;
  h.advance(2 * STEP);
  Object.assign(h.state.portal!, { x: h.state.player.x + 5, y: h.state.player.y - 500 });
  h.advance(STEP);
  const arrow = h.debug.portalArrow()!;
  // The plate is 80 units wide in landscape, in the middle of the view.
  expect(Math.abs(arrow.x - h.debug.state().viewWidth / 2)).toBeGreaterThan(40 + 10);
  expect(arrow.angle).toBeCloseTo(-Math.PI / 2, 1);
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

// Mechanic 10: the edge arrow points at a chest off the screen and hides when it is on the screen.

// At 390 by 844 CSS px the safe area starts 1 unit in from each edge that the canvas hangs past.
function expectInsideSafe(h: Harness, x: number, y: number): void {
  const { viewWidth, viewHeight } = h.debug.state();
  expect(x).toBeGreaterThanOrEqual(1);
  expect(x).toBeLessThanOrEqual(viewWidth - 1);
  expect(y).toBeGreaterThanOrEqual(1);
  expect(y).toBeLessThanOrEqual(viewHeight - 1);
}

test('in portrait an arrow at the top edge points up at a chest far above, and hides as she walks up to it', async () => {
  const h = await startHarness({ screen: PORTRAIT });
  const chest = h.placeChest(0, -300);
  h.advance(STEP);
  const [arrow] = h.debug.arrows();
  expect(h.debug.arrows()).toHaveLength(1);
  expect(arrow.chest).toBe(chest.id);
  expect(arrow.angle).toBeCloseTo(-Math.PI / 2, 5);
  // Level with her, at the top of the safe area.
  expect(arrow.x).toBe(Math.floor(h.debug.state().viewWidth / 2));
  expect(arrow.y).toBe(1 + 3);
  expectInsideSafe(h, arrow.x, arrow.y);

  // Off to the side and above, it turns to follow.
  h.walk(-1, 0, 1);
  const turned = h.debug.arrows()[0];
  expect(turned.angle).toBeCloseTo(Math.atan2(-300 - h.state.player.y, -h.state.player.x), 1);
  expectInsideSafe(h, turned.x, turned.y);

  h.walk(1, -1, 3);
  expect(h.debug.state().chests).toHaveLength(1);
  expect(h.debug.arrows()).toHaveLength(0);
});

test('in landscape an arrow at the right edge points at a chest far to the right, and hides once it is on the screen', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  h.placeChest(400, 0);
  h.advance(STEP);
  const [arrow] = h.debug.arrows();
  expect(arrow.angle).toBeCloseTo(0, 5);
  expect(arrow.x).toBe(h.debug.state().viewWidth - 1 - 3);
  expect(arrow.y).toBe(Math.floor(h.debug.state().viewHeight / 2));
  expectInsideSafe(h, arrow.x, arrow.y);

  h.walk(1, 0, 4);
  expect(h.debug.state().chests).toHaveLength(1);
  expect(h.debug.arrows()).toHaveLength(0);
});

// Mechanic 9: she walks into a chest and gets one item. The chest is gone.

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
