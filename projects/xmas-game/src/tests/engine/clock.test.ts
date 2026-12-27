// @vitest-environment node
import { advanceClock, MAX_CATCH_UP, STEP } from '../../engine/clock';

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

test('a clock that goes backwards adds nothing', () => {
  expect(advanceClock(0, 2000, 1000)).toEqual({ steps: 0, acc: 0 });
});
