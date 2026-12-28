import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { WARP_IN_MS, WARP_OUT_MS } from '../../engine/warp';
import { OVER_DELAY_MS } from '../../engine/engine';
import { ITEM_IDS, ITEMS, levelOf, tuning } from '../../game';
import { type Harness, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(() => {
  stopHarness();
  vi.useRealTimers();
});

// G1: the pause holds the run still, a resume does not play the paused time, and the pause
// button and its keys ask for the pause menu, with how the run stands.

/** Puts a thumb down on the left half and slides it to the right: she walks right. */
function thumbRight(h: Harness): void {
  h.touchDown(1, 100, 500);
  h.touchMove(1, 160, 500);
}

test('while paused nothing moves although a thumb is down, and the resume adds at most one frame', async () => {
  const h = await startHarness();
  thumbRight(h);
  h.advance(0.5);
  expect(h.state.player.x).toBeGreaterThan(0);

  h.engine.setPaused(true);
  const { time } = h.state;
  const { x, y } = h.state.player;
  h.advance(2);
  expect(h.state.time).toBe(time);
  expect(h.state.player.x).toBe(x);
  expect(h.state.player.y).toBe(y);

  h.engine.setPaused(false);
  h.advance(STEP);
  expect(h.state.time - time).toBeLessThanOrEqual(STEP + 1e-9);
});

test('a thumb that lifts during the pause does not walk her after it', async () => {
  const h = await startHarness();
  thumbRight(h);
  h.advance(0.3);
  h.engine.setPaused(true);
  h.touchUp(1, 160, 500);
  h.engine.setPaused(false);
  h.advance(STEP * 2);
  const { x } = h.state.player;
  h.advance(0.5);
  expect(h.state.player.x).toBeCloseTo(x, 5);
  expect(h.debug.input().moveX).toBe(0);
});

test('a pause reports the time and a copy of the items', async () => {
  const onPause = vi.fn();
  const h = await startHarness({ callbacks: { onPause } });
  h.giveItem('mocha');
  h.advance(1);
  h.keyDown('Escape');
  const run = onPause.mock.calls[0][0];
  expect(run).toMatchObject({ time: h.state.time, items: { mocha: 1, necklace: 0 } });
  h.giveItem('mocha');
  expect(run.items.mocha).toBe(1);
});

test('the pause button, Escape, and P ask for the pause; while paused no key or touch does', async () => {
  const onPause = vi.fn();
  const h = await startHarness({ callbacks: { onPause } });
  const button = h.pauseButton();
  h.touchDown(3, button.x, button.y);
  h.advance(STEP);
  expect(onPause).toHaveBeenCalledTimes(1);
  // The touch on the button is not the aim joystick.
  expect(h.debug.sticks().aim).toBeNull();
  h.touchUp(3, button.x, button.y);
  h.keyDown('Escape');
  h.keyUp('Escape');
  h.keyDown('KeyP');
  h.keyUp('KeyP');
  expect(onPause).toHaveBeenCalledTimes(3);

  h.engine.setPaused(true);
  h.keyDown('Escape');
  h.keyDown('KeyP');
  h.touchDown(4, button.x, button.y);
  expect(onPause).toHaveBeenCalledTimes(3);
});

// Backlog: the run pauses when the page is hidden, and it does not go on by itself when the
// page is back.

test('a hidden page reports the progress, asks for the pause, and holds the run', async () => {
  const onProgress = vi.fn();
  const onPause = vi.fn();
  const h = await startHarness({ callbacks: { onProgress, onPause } });
  h.advance(1);
  const { time } = h.state;

  h.setHidden(true);
  expect(onProgress).toHaveBeenCalledTimes(1);
  expect(onProgress).toHaveBeenCalledWith({ time, defeated: 0, lap: 1 });
  expect(onPause).toHaveBeenCalledTimes(1);
  expect(onProgress.mock.invocationCallOrder[0]).toBeLessThan(onPause.mock.invocationCallOrder[0]);

  h.advance(1);
  h.setHidden(false);
  h.advance(1);
  expect(h.state.time).toBe(time);

  h.engine.setPaused(false);
  h.advance(0.5);
  expect(h.state.time).toBeGreaterThan(time);
});

test('a page hidden after her health reaches zero, before the end is reported, reports the progress', async () => {
  const onProgress = vi.fn();
  const onOver = vi.fn();
  const h = await startHarness({ callbacks: { onProgress, onOver } });
  h.advance(1);
  h.state.player.health = 0;
  h.advance(0.1);
  expect(h.state.phase).toBe('over');
  expect(onOver).not.toHaveBeenCalled();

  h.setHidden(true);
  expect(onProgress).toHaveBeenCalledTimes(1);
  expect(onProgress).toHaveBeenCalledWith({ time: h.state.time, defeated: 0, lap: 1 });
});

// M3: she walks into the open portal, and the next stage starts.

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
  // The run holds still for the first half of the passage.
  h.advance(1.6 + WARP_IN_MS / 1000);
  expect(h.debug.banner()).toMatchObject({ text: 'FROZEN LAKE', visible: true });
});

test('the run holds still while the whirl of the portal closes, and goes on while it opens', async () => {
  const h = await startHarness();
  h.debug.portal();
  while (h.debug.state().biome === 'forest') h.walk(1, 0, STEP);
  const { time } = h.state;
  h.advance(WARP_IN_MS / 1000 - 0.1);
  expect(h.debug.warping()).toBe(true);
  expect(h.state.time).toBe(time);
  h.advance(0.3);
  expect(h.debug.warping()).toBe(true);
  expect(h.state.time).toBeGreaterThan(time);
  h.advance(WARP_OUT_MS / 1000);
  expect(h.debug.warping()).toBe(false);
});

test('a pause in the middle of the passage goes straight to the new level', async () => {
  const onItem = vi.fn();
  const h = await startHarness({ callbacks: { onItem } });
  h.debug.portal();
  while (h.debug.state().biome === 'forest') h.walk(1, 0, STEP);
  h.advance(0.1);
  expect(onItem).not.toHaveBeenCalled();
  h.engine.setPaused(true);
  expect(onItem).toHaveBeenCalledTimes(1);
  expect(h.debug.warping()).toBe(false);
  h.engine.setPaused(false);
  const { time } = h.state;
  h.advance(0.1);
  expect(h.state.time).toBeGreaterThan(time);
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

// G1: the end of lap 1 holds the run and reports once, and `end` reports the end of the run once.

test('she enters the fifth portal: the run holds, and `end` reports once with the lap', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const onLapOne = vi.fn();
  const onOver = vi.fn();
  const h = await startHarness({ callbacks: { onLapOne, onOver } });
  // Just before the fifth portal of lap 1: the last stage, the portal under her.
  const s = h.state;
  s.stage = 4;
  s.biome = 'suburb';
  s.portal = { id: s.nextId++, x: s.player.x, y: s.player.y, radius: tuning.PORTAL_RADIUS };
  h.advance(STEP);
  expect(onLapOne).toHaveBeenCalledTimes(1);
  expect(s.lap).toBe(2);

  const { time } = s;
  h.advance(1);
  expect(s.time).toBe(time);
  expect(onLapOne).toHaveBeenCalledTimes(1);

  h.engine.end();
  expect(onOver).toHaveBeenCalledTimes(1);
  expect(onOver).toHaveBeenCalledWith({ time, defeated: s.defeated, lap: 2 });
  h.engine.setPaused(false);
  h.advance(0.5);
  vi.advanceTimersByTime(OVER_DELAY_MS * 2);
  h.engine.end();
  expect(onOver).toHaveBeenCalledTimes(1);
  expect(onLapOne).toHaveBeenCalledTimes(1);
});

// Mechanic 13: the heart necklace. At zero health she revives once with full health, and the
// run ends the second time.

test('with the necklace she revives once with full health and a moment of protection; the second time the run ends', async () => {
  const h = await startHarness();
  h.giveItem('necklace');
  expect(h.debug.state().stats.revivesLeft).toBe(1);
  // A snowman at her side wears down her last bit of health.
  h.state.player.health = 0.5;
  const snowman = h.placeSnowman(11, 0);
  let revived = false;
  while (!revived && h.state.time < 5) {
    h.advance(STEP);
    revived = h.debug.events().some((e) => e.type === 'revived');
  }
  expect(revived).toBe(true);
  const s = h.debug.state();
  expect(s.phase).toBe('playing');
  expect(s.health).toBe(s.maxHealth);
  expect(s.stats.revivesLeft).toBe(0);
  expect(h.state.protectionTimer).toBeGreaterThan(0);
  // The snowman was pushed back.
  expect(Math.hypot(snowman.x, snowman.y)).toBeGreaterThan(tuning.REVIVE_PUSH);

  // She takes no damage while the protection lasts, even with the snowman back at her side.
  snowman.x = 11;
  snowman.y = 0;
  h.advance(tuning.REVIVE_PROTECTION / 2);
  expect(h.state.player.health).toBe(h.state.player.maxHealth);
  h.advance(tuning.REVIVE_PROTECTION / 2 + 0.1);
  expect(h.state.protectionTimer).toBe(0);
  expect(h.state.player.health).toBeLessThan(h.state.player.maxHealth);

  // The second time her health reaches zero, the run ends.
  h.state.player.health = 0.5;
  h.advance(1);
  expect(h.debug.state()).toMatchObject({ phase: 'over', health: 0 });
});

test('without the necklace the run ends the first time', async () => {
  const h = await startHarness();
  h.state.player.health = 0.5;
  h.placeSnowman(11, 0);
  h.advance(1);
  expect(h.debug.state()).toMatchObject({ phase: 'over', health: 0 });
});
