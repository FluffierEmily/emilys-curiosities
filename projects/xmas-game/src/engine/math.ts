// Pure helpers for the engine. No DOM or Pixi, so they are unit-tested directly.

/** A 2D vector. */
export interface Vec {
  x: number;
  y: number;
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

/**
 * Sets `out` to the point `alpha` of the way from the previous step's position (`ox`, `oy`)
 * to this step's (`x`, `y`), for drawing between steps. A body with no previous position,
 * or one that moved farther than `snap` in one step (placed, not walked), is drawn where it is.
 */
export function interpolate(
  out: Vec,
  ox: number | undefined,
  oy: number | undefined,
  x: number,
  y: number,
  alpha: number,
  snap: number,
): Vec {
  if (ox === undefined || oy === undefined || Math.abs(x - ox) > snap || Math.abs(y - oy) > snap) {
    out.x = x;
    out.y = y;
  } else {
    out.x = ox + (x - ox) * alpha;
    out.y = oy + (y - oy) * alpha;
  }
  return out;
}

/** `a` modulo `n`, always in [0, n). */
export function mod(a: number, n: number): number {
  return ((a % n) + n) % n;
}
