// @vitest-environment node
import { advanceClock, MAX_CATCH_UP, STEP } from '../../engine/clock';

const MS = STEP * 1000;

test('the first frame after a start runs no steps', () => {
  expect(advanceClock(0, null, 5000)).toEqual({ steps: 0, acc: 0 });
});

test('one frame of 1/60 s runs exactly one step', () => {
  const t = advanceClock(0, 1000, 1000 + MS);
  expect(t.steps).toBe(1);
  expect(t.acc).toBeCloseTo(0);
});

test('wobbling frame times carry the remainder', () => {
  const a = advanceClock(0, 0, MS * 0.9);
  expect(a.steps).toBe(0);
  expect(a.acc).toBeCloseTo(STEP * 0.9);
  const b = advanceClock(a.acc, MS * 0.9, MS * 1.6);
  expect(b.steps).toBe(1);
  expect(b.acc).toBeCloseTo(STEP * 0.6);
});

test('a 90 Hz display runs 2 steps every 3 frames', () => {
  let acc = 0;
  let last: number | null = 0;
  const steps: number[] = [];
  for (let i = 1; i <= 9; i++) {
    const t = advanceClock(acc, last, (i * 1000) / 90);
    acc = t.acc;
    last = (i * 1000) / 90;
    steps.push(t.steps);
  }
  expect(steps.reduce((a, b) => a + b, 0)).toBe(6);
});

test('a long stall is capped at MAX_CATCH_UP', () => {
  const t = advanceClock(0, 0, 10_000);
  expect(t.steps).toBe(Math.round(MAX_CATCH_UP / STEP));
  expect(t.acc).toBeLessThan(STEP);
});

test('resuming after a long hidden gap catches up nothing', () => {
  // The loop clears `last` on resume, so the hidden minute is not simulated.
  const before = advanceClock(0, 0, MS * 0.5);
  const resumed = advanceClock(before.acc, null, 60_000);
  expect(resumed.steps).toBe(0);
  expect(resumed.acc).toBeCloseTo(before.acc);
  const next = advanceClock(resumed.acc, 60_000, 60_000 + MS);
  expect(next.steps).toBe(1);
});

test('a clock that goes backwards adds nothing', () => {
  expect(advanceClock(0, 2000, 1000)).toEqual({ steps: 0, acc: 0 });
});

test('at a speed of 2 one frame of 1/60 s runs two steps, and a speed of 1 keeps the old clock', () => {
  expect(advanceClock(0, 1000, 1000 + MS, 2).steps).toBe(2);
  expect(advanceClock(0, 0, 10_000, 2).steps).toBe(Math.round((2 * MAX_CATCH_UP) / STEP));
  for (const [acc, last, now] of [
    [0, 1000, 1000 + MS],
    [STEP * 0.9, MS * 0.9, MS * 1.6],
    [0, 0, 10_000],
  ] as const) {
    expect(advanceClock(acc, last, now, 1)).toEqual(advanceClock(acc, last, now));
  }
});
