// Backlog: the run pauses when the page is hidden, and it does not go on by itself when the
// page is back.
import { vi } from 'vitest';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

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
