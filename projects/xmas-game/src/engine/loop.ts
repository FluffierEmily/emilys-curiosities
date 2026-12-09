// The requestAnimationFrame loop. It knows nothing about Pixi, so tests drive it with a fake clock.
import { advanceClock, STEP } from './clock';

export interface LoopHooks {
  /** Simulates `steps` fixed steps. */
  update(steps: number): void;
  /** Draws the frame; `alpha` in [0, 1) is how far it is between the last two steps. */
  draw(alpha: number, steps: number, now: number): void;
  isOver(): boolean;
  /** Called once, `overDelayMs` after the run is over. */
  onOver(): void;
  /** Called after each frame with the ms its update and draw took. */
  measure?(workMs: number, now: number): void;
}

export interface Loop {
  /** Cancels the frame, the end timer, and the visibility listener. Safe to call twice. */
  stop(): void;
  /** True holds the loop still: no frame runs. False lets it go on, without catching up. */
  hold(held: boolean): void;
}

/**
 * Starts the loop. It stops while the page is hidden. When the page is back it goes on by
 * itself only if it is not held, and it never catches up.
 * `speed` scales the time fed into the steps; the end delay stays in real time.
 */
export function startLoop(hooks: LoopHooks, overDelayMs: number, speed = 1): Loop {
  let raf = 0;
  let last: number | null = null;
  let acc = 0;
  let stopped = false;
  let held = false;
  let overTimer: ReturnType<typeof setTimeout> | undefined;

  function frame(now: number): void {
    raf = 0;
    const start = performance.now();
    const tick = advanceClock(acc, last, now, speed);
    acc = tick.acc;
    last = now;
    if (tick.steps > 0) hooks.update(tick.steps);
    hooks.draw(acc / STEP, tick.steps, now);
    hooks.measure?.(performance.now() - start, now);
    if (hooks.isOver()) {
      overTimer ??= setTimeout(() => {
        if (!stopped) hooks.onOver();
      }, overDelayMs);
      return;
    }
    // A hook may hold the loop during the frame, for example at the end of a lap.
    if (stopped || held) return;
    raf = requestAnimationFrame(frame);
  }

  function resume(): void {
    if (stopped || held || raf || overTimer !== undefined || document.hidden) return;
    last = null;
    raf = requestAnimationFrame(frame);
  }

  function onVisibility(): void {
    if (!document.hidden) return resume();
    cancelAnimationFrame(raf);
    raf = 0;
  }

  document.addEventListener('visibilitychange', onVisibility);
  resume();

  return {
    stop() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(overTimer);
      document.removeEventListener('visibilitychange', onVisibility);
    },
    hold(next) {
      held = next;
      if (!held) return resume();
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
