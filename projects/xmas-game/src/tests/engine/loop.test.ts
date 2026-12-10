import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { startLoop, type LoopHooks } from '../../engine/loop';

// A manual requestAnimationFrame: `tick(ms)` runs the queued frame at time `ms`.
let queued: FrameRequestCallback | null = null;
function tick(ms: number): void {
  const cb = queued;
  queued = null;
  cb?.(ms);
}

function setHidden(hidden: boolean): void {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  document.dispatchEvent(new Event('visibilitychange'));
}

beforeEach(() => {
  queued = null;
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    queued = cb;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    queued = null;
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
});

function hooks(overAfterSteps = Infinity) {
  let steps = 0;
  const h = {
    update: vi.fn((n: number) => {
      steps += n;
    }),
    draw: vi.fn(),
    isOver: () => steps >= overAfterSteps,
    onOver: vi.fn(),
  } satisfies LoopHooks;
  return { h, steps: () => steps };
}

const MS = STEP * 1000;

test('runs fixed steps and draws every frame with an alpha in [0, 1)', () => {
  const { h, steps } = hooks();
  const loop = startLoop(h, 800);
  tick(0);
  tick(MS * 1.5);
  tick(MS * 3);
  expect(steps()).toBe(3);
  expect(h.draw).toHaveBeenCalledTimes(3);
  for (const [alpha] of h.draw.mock.calls) {
    expect(alpha).toBeGreaterThanOrEqual(0);
    expect(alpha).toBeLessThan(1);
  }
  loop.stop();
});

test('the end-of-run callback fires exactly once, after its delay', () => {
  const { h } = hooks(2);
  const loop = startLoop(h, 800);
  tick(0);
  tick(MS * 2);
  expect(queued).toBeNull();
  vi.advanceTimersByTime(799);
  expect(h.onOver).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(h.onOver).toHaveBeenCalledTimes(1);
  // A visibility change after the end must not restart the loop or the timer.
  setHidden(true);
  setHidden(false);
  expect(queued).toBeNull();
  vi.advanceTimersByTime(5000);
  expect(h.onOver).toHaveBeenCalledTimes(1);
  loop.stop();
});

test('stopping before the delay ends cancels the callback', () => {
  const { h } = hooks(1);
  const loop = startLoop(h, 800);
  tick(0);
  tick(MS);
  loop.stop();
  vi.advanceTimersByTime(5000);
  expect(h.onOver).not.toHaveBeenCalled();
});

test('pauses while hidden and resumes without catching up', () => {
  const { h, steps } = hooks();
  const loop = startLoop(h, 800);
  tick(0);
  tick(MS);
  expect(steps()).toBe(1);
  setHidden(true);
  expect(queued).toBeNull();
  setHidden(false);
  tick(60_000);
  expect(steps()).toBe(1);
  tick(60_000 + MS);
  expect(steps()).toBe(2);
  loop.stop();
  expect(queued).toBeNull();
});

test('reports the work time of every frame', () => {
  const { h } = hooks();
  const measure = vi.fn();
  const loop = startLoop({ ...h, measure }, 800);
  tick(0);
  tick(MS);
  expect(measure).toHaveBeenCalledTimes(2);
  const [ms, now] = measure.mock.calls[1];
  expect(ms).toBeGreaterThanOrEqual(0);
  expect(now).toBe(MS);
  loop.stop();
});
