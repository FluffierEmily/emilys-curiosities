import { useCallback, useEffect, useRef, useState } from 'react';
import type { Camera } from './layout';

/** Time constant of the camera ease in ms. The camera covers 95% of the distance in 3 × this. */
const EASE_MS = 70;

function prefersReducedMotion() {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Board camera that eases toward a target, one frame at a time. A new target
 * mid-ease continues from where the camera is, so repeated wheel steps blend.
 * x, y and zoom move by the same fraction each frame, which keeps a zoom anchor
 * point fixed on screen for the whole ease.
 */
export function useCamera(initial: () => Camera) {
  const [camera, setCamera] = useState(initial);
  const shown = useRef(camera);
  const target = useRef(camera);
  const frame = useRef(0);

  const show = useCallback((next: Camera) => {
    shown.current = next;
    setCamera(next);
  }, []);

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }, []);

  useEffect(() => stop, [stop]);

  const run = useCallback(() => {
    if (frame.current) return;
    let last = performance.now();
    const tick = (now: number) => {
      const k = 1 - Math.exp(-Math.min(64, now - last) / EASE_MS);
      last = now;
      const from = shown.current;
      const to = target.current;
      const next = {
        x: from.x + (to.x - from.x) * k,
        y: from.y + (to.y - from.y) * k,
        zoom: from.zoom + (to.zoom - from.zoom) * k,
      };
      const done =
        Math.abs(to.x - next.x) < 0.5 &&
        Math.abs(to.y - next.y) < 0.5 &&
        Math.abs(to.zoom - next.zoom) < 0.001;
      show(done ? to : next);
      frame.current = done ? 0 : requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [show]);

  /** Ease to a new target. `update` receives the current target, so steps add up. */
  const easeTo = useCallback(
    (update: (target: Camera) => Camera) => {
      target.current = update(target.current);
      if (prefersReducedMotion()) {
        stop();
        show(target.current);
      } else {
        run();
      }
    },
    [run, show, stop]
  );

  /** Move at once and cancel any ease. For live gestures such as dragging the board. */
  const jumpTo = useCallback(
    (next: Camera) => {
      stop();
      target.current = next;
      show(next);
    },
    [show, stop]
  );

  /** Shift the camera and its target together, so an ease in progress keeps going. */
  const panBy = useCallback(
    (dx: number, dy: number) => {
      target.current = { ...target.current, x: target.current.x + dx, y: target.current.y + dy };
      show({ ...shown.current, x: shown.current.x + dx, y: shown.current.y + dy });
    },
    [show]
  );

  return { camera, easeTo, jumpTo, panBy };
}
