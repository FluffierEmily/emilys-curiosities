// Turns pointer and keyboard events into the game's input.
import type { Input } from '../game';
import { keysToVector, knobOffset, MOVE_KEYS, stickVector, type Vec } from './math';

/** Thumb travel, in CSS pixels, that gives full speed. A curl thumb that slides this far lets go of the curl. */
export const STICK_RADIUS_CSS = 40;
/** A touch that has moved less than this many CSS pixels is a still one: it does not move her. */
export const SLOP_CSS = 10;
/** A touch that stays still for this many ms curls her up. */
export const HOLD_MS = 250;
/** A flick is a touch that ends within this many ms of going down, ... */
export const FLICK_MS = 200;
/** ... at least this many CSS pixels from where it went down. */
export const FLICK_CSS = 30;

const DASH_KEYS = ['Space'];
const CURL_KEYS = ['ShiftLeft', 'ShiftRight'];
const PAUSE_KEYS = ['Escape', 'KeyP'];

/** What the joystick overlay should show. */
export interface StickView {
  active: boolean;
  /** Knob offset as a fraction of the base radius, length 0 to 1. */
  knob: Vec;
  /** Where the thumb went down, CSS px from the host's top-left corner. Null when idle. */
  start: Vec | null;
}

/** The pause button's touch area: a circle, in CSS pixels from the host's top-left corner. The engine sets it. */
export interface ControlsLayout {
  pauseX: number;
  pauseY: number;
  pauseRadius: number;
}

/** `still` until the touch slides past the slop (`move`) or outlasts the hold time (`curl`). */
type Role = 'still' | 'move' | 'curl';

interface Touch {
  role: Role;
  originX: number;
  originY: number;
  /** Where it went down, relative to the host. */
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  /** Event time stamp of the down, ms. */
  downAt: number;
}

const IDLE: StickView = { active: false, knob: { x: 0, y: 0 }, start: null };

/**
 * Touch gestures on the whole screen, and the keyboard.
 *
 * - A thumb that slides is a joystick, wherever it went down.
 * - A flick, by any thumb, dashes the way it went.
 * - A thumb that holds still curls her up until it lifts. When it slides a full stick radius
 *   instead, the curl ends and the thumb is a joystick.
 *
 * Every touch is tracked by its pointer id, so while one thumb runs, another can flick or hold.
 * The first of two sliding thumbs steers, and the other takes over when it lifts.
 * The mouse only presses the pause button.
 * A touch or a click on the pause button, Escape, and P ask for the pause through `onPause`.
 * Everything is released on window blur, when the page is hidden, and when the run pauses.
 * While paused, every touch and key is ignored.
 */
export class Controls {
  /** Called when the player asks for the pause. */
  onPause: (() => void) | null = null;
  private paused = false;
  /** Clock time of the last resume, ms. */
  private resumedAt = -Infinity;
  private readonly touches = new Map<number, Touch>();
  private readonly keys = new Set<string>();
  private readonly host: HTMLElement;
  private readonly now: () => number;
  private layout: ControlsLayout | null = null;
  /** The way of a dash that waits to be read: a zero vector is along her facing. Null for no dash. */
  private dashQueued: Vec | null = null;

  /** `now` is the clock in ms; tests pass a fake one. */
  constructor(host: HTMLElement, now: () => number = () => performance.now()) {
    this.host = host;
    this.now = now;
    host.addEventListener('pointerdown', this.onDown);
    host.addEventListener('pointermove', this.onMove);
    host.addEventListener('pointerup', this.onUp);
    host.addEventListener('pointercancel', this.onCancel);
    host.addEventListener('lostpointercapture', this.onLostCapture);
    host.addEventListener('contextmenu', this.onPrevent);
    // iOS Safari: stop pinch zoom and scroll even where touch-action is ignored.
    host.addEventListener('touchmove', this.onPrevent, { passive: false });
    host.addEventListener('gesturestart', this.onPrevent);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.reset);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  /** Tells the controls where the pause button is on the host. */
  setLayout(layout: ControlsLayout): void {
    this.layout = layout;
  }

  /**
   * The input for the next step. `dash` is true once per press: reading it clears it, so
   * the caller reads once per frame and gives `dash` to the first step only.
   */
  read(): Input {
    const now = this.now();
    for (const t of this.touches.values()) {
      if (t.role === 'still' && now - t.downAt >= HOLD_MS) t.role = 'curl';
    }
    const move = this.touchOf('move');
    // The dead zone is the slop, so a thumb that wobbles never moves her.
    const mv = move ? stickVector(move.dx, move.dy, STICK_RADIUS_CSS, SLOP_CSS / STICK_RADIUS_CSS) : keysToVector(this.keys);

    const dash = this.dashQueued;
    this.dashQueued = null;
    const curl = this.touchOf('curl') !== null || CURL_KEYS.some((k) => this.keys.has(k));
    return { moveX: mv.x, moveY: mv.y, dash: dash !== null, dashX: dash?.x ?? 0, dashY: dash?.y ?? 0, curl };
  }

  /** The joystick overlay. */
  stick(): StickView {
    const t = this.touchOf('move');
    if (!t) return IDLE;
    return { active: true, knob: knobOffset(t.dx, t.dy, STICK_RADIUS_CSS), start: { x: t.startX, y: t.startY } };
  }

  /** Pausing releases everything; while paused no touch or key counts. */
  setPaused(paused: boolean): void {
    if (this.paused && !paused) this.resumedAt = this.now();
    this.paused = paused;
    this.reset();
  }

  /** Releases every touch and key and drops a pending dash, for example when the page is hidden. */
  readonly reset = (): void => {
    for (const id of [...this.touches.keys()]) this.release(id);
    this.keys.clear();
    this.dashQueued = null;
  };

  destroy(): void {
    const { host } = this;
    host.removeEventListener('pointerdown', this.onDown);
    host.removeEventListener('pointermove', this.onMove);
    host.removeEventListener('pointerup', this.onUp);
    host.removeEventListener('pointercancel', this.onCancel);
    host.removeEventListener('lostpointercapture', this.onLostCapture);
    host.removeEventListener('contextmenu', this.onPrevent);
    host.removeEventListener('touchmove', this.onPrevent);
    host.removeEventListener('gesturestart', this.onPrevent);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.reset);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.reset();
  }

  private touchOf(role: Role): Touch | null {
    for (const t of this.touches.values()) if (t.role === role) return t;
    return null;
  }

  /** Ends touch `id`, if it is tracked. */
  private release(id: number): void {
    if (!this.touches.delete(id)) return;
    if (this.host.hasPointerCapture?.(id)) this.host.releasePointerCapture(id);
  }

  /** Pointer position relative to the host. */
  private local(e: PointerEvent): Vec {
    const rect = this.host.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  private readonly onDown = (e: PointerEvent): void => {
    e.preventDefault();
    if (this.paused || this.touches.has(e.pointerId)) return;
    const at = this.local(e);
    const l = this.layout;
    if (l && Math.hypot(at.x - l.pauseX, at.y - l.pauseY) <= l.pauseRadius) {
      if (e.pointerType !== 'mouse' || e.button === 0) this.onPause?.();
      return;
    }
    if (e.pointerType === 'mouse') return;
    this.touches.set(e.pointerId, {
      role: 'still',
      originX: e.clientX,
      originY: e.clientY,
      startX: at.x,
      startY: at.y,
      dx: 0,
      dy: 0,
      downAt: e.timeStamp,
    });
    try {
      this.host.setPointerCapture(e.pointerId);
    } catch {
      // Capture is a nicety; moves still arrive while the thumb stays on the host.
    }
  };

  private readonly onMove = (e: PointerEvent): void => {
    const t = this.touches.get(e.pointerId);
    if (!t) return;
    t.dx = e.clientX - t.originX;
    t.dy = e.clientY - t.originY;
    if (Math.hypot(t.dx, t.dy) >= (t.role === 'curl' ? STICK_RADIUS_CSS : SLOP_CSS)) t.role = 'move';
  };

  private readonly onUp = (e: PointerEvent): void => {
    const t = this.touches.get(e.pointerId);
    if (t) {
      // The up event's own position counts, in case no move event came before it. Event time
      // stamps, not the frame clock, so a slow frame does not lose a flick.
      const dx = e.clientX - t.originX;
      const dy = e.clientY - t.originY;
      const d = Math.hypot(dx, dy);
      if (e.timeStamp - t.downAt < FLICK_MS && d >= FLICK_CSS) this.dashQueued = { x: dx / d, y: dy / d };
    }
    this.release(e.pointerId);
  };

  private readonly onCancel = (e: PointerEvent): void => {
    this.release(e.pointerId);
  };

  /** Only the host's own capture counts; a child's lost capture that bubbles up is not ours. */
  private readonly onLostCapture = (e: PointerEvent): void => {
    if (e.target === this.host) this.release(e.pointerId);
  };

  private readonly onVisibility = (): void => {
    if (document.hidden) this.reset();
  };

  private readonly onPrevent = (e: Event): void => {
    e.preventDefault();
  };

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (this.paused || e.metaKey || e.ctrlKey || e.altKey) return;
    if (PAUSE_KEYS.includes(e.code)) {
      e.preventDefault();
      // The Escape that resumed the run, seen by a menu listener that ran first, does not pause again.
      if (!e.repeat && e.timeStamp > this.resumedAt) this.onPause?.();
      return;
    }
    if (DASH_KEYS.includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) this.dashQueued = { x: 0, y: 0 };
      return;
    }
    if (!MOVE_KEYS.has(e.code) && !CURL_KEYS.includes(e.code)) return;
    e.preventDefault();
    this.keys.add(e.code);
  };

  private readonly onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };
}
