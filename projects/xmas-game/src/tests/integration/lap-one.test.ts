// G1: the end of lap 1 holds the run and reports once, and `end` reports the end of the run once.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { OVER_DELAY_MS } from '../../engine/engine';
import { tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(() => {
  stopHarness();
  vi.useRealTimers();
});

test('she enters the fourth portal: the run holds, and `end` reports once with the lap', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const onLapOne = vi.fn();
  const onOver = vi.fn();
  const h = await startHarness({ callbacks: { onLapOne, onOver } });
  // Just before the fourth portal of lap 1: the last stage, the portal under her.
  const s = h.state;
  s.stage = 3;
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
