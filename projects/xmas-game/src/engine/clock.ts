// The fixed-step frame clock, kept pure so it can be unit-tested.

/** Simulation step, seconds. */
export const STEP = 1 / 60;
/** Most real time one frame may simulate, so a stalled tab does not spiral. */
export const MAX_CATCH_UP = 0.25;

export interface ClockTick {
  /** Whole steps to simulate this frame. */
  steps: number;
  /** Time left over, in [0, STEP); `acc / STEP` is the interpolation alpha. */
  acc: number;
}

/**
 * Adds the time since `last` (ms, as from requestAnimationFrame) to `acc` (s) and splits it
 * into whole steps. `last` is null on the first frame after a start or resume, so a long
 * hidden gap adds nothing. A clock that goes backwards adds nothing.
 */
export function advanceClock(acc: number, last: number | null, now: number): ClockTick {
  const elapsed = last === null ? 0 : Math.max(0, (now - last) / 1000);
  const total = Math.min(Math.max(0, acc) + elapsed, MAX_CATCH_UP);
  // The epsilon absorbs float error so 0.25 s is exactly 15 steps.
  const steps = Math.floor(total / STEP + 1e-6);
  return { steps, acc: Math.max(0, total - steps * STEP) };
}
