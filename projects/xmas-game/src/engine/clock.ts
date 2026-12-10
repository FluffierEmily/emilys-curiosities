// The fixed-step frame clock, kept pure so it can be unit-tested.

/** Simulation step, seconds. */
export const STEP = 1 / 60;
/** Most real time one frame may simulate, so a stalled tab does not spiral. */
export const MAX_CATCH_UP = 0.25;
/** Bounds of the game speed factor that the address may set. */
export const MIN_SPEED = 0.25;
export const MAX_SPEED = 8;

export interface ClockTick {
  /** Whole steps to simulate this frame. */
  steps: number;
  /** Time left over, in [0, STEP); `acc / STEP` is the interpolation alpha. */
  acc: number;
}

/**
 * Adds the time since `last` (ms, as from requestAnimationFrame) to `acc` (s) and splits it
 * into whole steps. `last` is null on the first frame after a start or resume, so a long
 * hidden gap adds nothing. A clock that goes backwards adds nothing. `speed` multiplies the
 * elapsed time and the catch-up limit, so the whole game runs that many times faster.
 */
export function advanceClock(acc: number, last: number | null, now: number, speed = 1): ClockTick {
  const elapsed = last === null ? 0 : Math.max(0, (now - last) / 1000) * speed;
  const total = Math.min(Math.max(0, acc) + elapsed, MAX_CATCH_UP * speed);
  // The epsilon absorbs float error so 0.25 s is exactly 15 steps.
  const steps = Math.floor(total / STEP + 1e-6);
  return { steps, acc: Math.max(0, total - steps * STEP) };
}

/**
 * The speed factor in `?speed=` of an address query, clamped to [MIN_SPEED, MAX_SPEED].
 * A missing value or one that is not a number gives 1.
 */
export function parseSpeed(search: string): number {
  const raw = new URLSearchParams(search).get('speed');
  const n = raw === null || raw.trim() === '' ? NaN : Number(raw);
  if (!Number.isFinite(n)) return 1;
  return Math.min(MAX_SPEED, Math.max(MIN_SPEED, n));
}
