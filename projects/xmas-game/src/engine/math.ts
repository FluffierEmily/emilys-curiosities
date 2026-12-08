// Pure helpers for the engine. No DOM or Pixi, so they are unit-tested directly.
import { VIEW_HEIGHT, VIEW_WIDTH } from '../game';

/** A 2D vector. */
export interface Vec {
  x: number;
  y: number;
}

/**
 * CSS-pixel scale that fits the base view into `availW` by `availH`, keeping the aspect ratio.
 * Snaps down to a whole number of device pixels per base pixel when that keeps at least
 * 80% of the size, so every base pixel is the same size on screen.
 */
export function fitScale(
  availW: number,
  availH: number,
  dpr: number,
  baseW: number = VIEW_WIDTH,
  baseH: number = VIEW_HEIGHT,
): number {
  if (!(availW > 0 && availH > 0 && baseW > 0 && baseH > 0)) return 0;
  const ratio = dpr > 0 && Number.isFinite(dpr) ? dpr : 1;
  const device = Math.min(availW / baseW, availH / baseH) * ratio;
  const whole = Math.floor(device);
  const snapped = whole >= 1 && whole / device >= 0.8 ? whole : device;
  return snapped / ratio;
}

/**
 * Joystick output for a thumb `dx`, `dy` away from where it went down.
 * Length is 0 inside the dead zone and reaches 1 at `radius`.
 */
export function stickVector(dx: number, dy: number, radius: number, deadZone = 0.15): Vec {
  const d = Math.hypot(dx, dy);
  if (!(radius > 0) || !(d > radius * deadZone)) return { x: 0, y: 0 };
  const mag = Math.min(1, (d / radius - deadZone) / (1 - deadZone));
  return { x: (dx / d) * mag, y: (dy / d) * mag };
}

/** Knob offset for drawing: the thumb offset divided by `radius`, clamped to length 1. */
export function knobOffset(dx: number, dy: number, radius: number): Vec {
  const d = Math.hypot(dx, dy);
  if (!(radius > 0) || !(d > 0)) return { x: 0, y: 0 };
  const k = Math.min(d, radius) / radius / d;
  return { x: dx * k, y: dy * k };
}

const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const UP = ['KeyW', 'ArrowUp'];
const DOWN = ['KeyS', 'ArrowDown'];

/** Key codes that move her. */
export const MOVE_KEYS: ReadonlySet<string> = new Set([...LEFT, ...RIGHT, ...UP, ...DOWN]);

/** Movement vector from held key codes (`KeyboardEvent.code`); diagonals have length 1. */
export function keysToVector(keys: ReadonlySet<string>): Vec {
  const held = (codes: string[]) => (codes.some((c) => keys.has(c)) ? 1 : 0);
  const x = held(RIGHT) - held(LEFT);
  const y = held(DOWN) - held(UP);
  const len = Math.hypot(x, y);
  return len > 0 ? { x: x / len, y: y / len } : { x: 0, y: 0 };
}

/** Seconds as m:ss, rounded down. */
export function formatTime(seconds: number): string {
  const s = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** `a` modulo `n`, always in [0, n). */
export function mod(a: number, n: number): number {
  return ((a % n) + n) % n;
}
