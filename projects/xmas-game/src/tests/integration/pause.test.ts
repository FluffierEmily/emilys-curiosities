// G1: the pause holds the run still, a resume does not play the paused time, and the pause
// button and its keys ask for the pause menu, with how the run stands.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { startHarness, stopHarness, type Harness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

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
