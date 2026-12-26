// Turns pointer and keyboard events into the game's input.
import type { Input } from '../game';
import { keysToVector, knobOffset, MOVE_KEYS, stickVector, type Vec } from './math';

/** Thumb travel, in CSS pixels, that gives full speed or full aim. */
const STICK_RADIUS_CSS = 40;
/** A tap is a left-half touch that ends within this many ms of going down, ... */
export const TAP_MS = 200;
/** ... and that moves less than this many CSS pixels. */
export const TAP_SLOP_CSS = 10;
/**
 * A left-half touch that goes down within this many ms after a tap ended is the second tap
 * of a double tap: it dashes at once and then works as the move joystick.
 */
export const DOUBLE_TAP_MS = 300;
/** The mouse stops aiming this long after its last move, ms. */
export const MOUSE_AIM_MS = 1500;

const DASH_KEYS = ['Space'];
const CURL_KEYS = ['ShiftLeft', 'ShiftRight'];
const PAUSE_KEYS = ['Escape', 'KeyP'];

/** What a joystick overlay should show. */
export interface StickView {
  active: boolean;
  /** Knob offset as a fraction of the base radius, length 0 to 1. */
  knob: Vec;
  /** Where the thumb went down, CSS px from the host's top-left corner. Null when idle. */
  start: Vec | null;
}

/** Where things are on the host, in CSS pixels from its top-left corner. The engine sets it. */
export interface ControlsLayout {
  /** Her position on the screen, which the mouse aims from. */
  centerX: number;
  centerY: number;
  /** The curl button's touch area: a circle. */
  curlX: number;
  curlY: number;
  curlRadius: number;
  /** The pause button's touch area: a circle carved out of the aim half. None when left out. */
  pauseX?: number;
  pauseY?: number;
  pauseRadius?: number;
}

type Role = 'move' | 'aim' | 'curl';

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
  /** Farthest the touch got from where it went down, CSS px. */
  reach: number;
  /** True for the second tap of a double tap, which can't arm another pair. */
  dashed: boolean;
}

const IDLE: StickView = { active: false, knob: { x: 0, y: 0 }, start: null };

/**
 * Twin-stick touch controls, the keyboard, and mouse aim.
 *
 * Every touch is tracked by its pointer id, so up to three thumbs work at once and one never
 * moves or ends another. A touch that starts on the curl button holds the curl. Otherwise a
 * touch on the left half of the screen is the move joystick, and on the right half the aim
 * joystick; a second touch on a half that is taken is ignored. A double tap on the left half
 * is a dash. The mouse only aims, and only for a moment after it moves.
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
  private dashQueued = false;
  /** Event time stamp at which the last left-half tap ended, ms. -Infinity when no pair is armed. */
  private tapEndedAt = -Infinity;
  private mouseX = 0;
  private mouseY = 0;
  private mouseAt = -Infinity;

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

  /** Tells the controls where her centre and the curl button are on the host. */
  setLayout(layout: ControlsLayout): void {
    this.layout = layout;
  }

  /**
   * The input for the next step. `dash` is true once per press: reading it clears it, so
   * the caller reads once per frame and gives `dash` to the first step only.
   */
  read(): Input {
    const now = this.now();
    const move = this.touchOf('move');
    let mv: Vec;
    // The dead zone is the tap slop, so a tap that slips never moves her or turns her dash.
    if (move) mv = stickVector(move.dx, move.dy, STICK_RADIUS_CSS, TAP_SLOP_CSS / STICK_RADIUS_CSS);
    else mv = keysToVector(this.keys);

    const aimTouch = this.touchOf('aim');
    const aim = aimTouch ? stickVector(aimTouch.dx, aimTouch.dy, STICK_RADIUS_CSS) : this.mouseAim(now);

    const dash = this.dashQueued;
    this.dashQueued = false;
    const curl = this.touchOf('curl') !== null || CURL_KEYS.some((k) => this.keys.has(k));
    return { moveX: mv.x, moveY: mv.y, aimX: aim.x, aimY: aim.y, dash, curl };
  }

  /** The move joystick overlay. */
  stick(): StickView {
    return this.view('move');
  }

  /** The aim joystick overlay. */
  aimStick(): StickView {
    return this.view('aim');
  }

  /** Whether the curl button is held by a touch. */
  curlPressed(): boolean {
    return this.touchOf('curl') !== null;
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
    this.dashQueued = false;
    this.tapEndedAt = -Infinity;
    this.mouseAt = -Infinity;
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

  private view(role: Role): StickView {
    const t = this.touchOf(role);
    if (!t) return IDLE;
    const start = { x: t.startX, y: t.startY };
    return { active: true, knob: knobOffset(t.dx, t.dy, STICK_RADIUS_CSS), start };
  }

  private mouseAim(now: number): Vec {
    const l = this.layout;
    if (!l || now - this.mouseAt > MOUSE_AIM_MS) return { x: 0, y: 0 };
    const dx = this.mouseX - l.centerX;
    const dy = this.mouseY - l.centerY;
    const d = Math.hypot(dx, dy);
    return d >= 1 ? { x: dx / d, y: dy / d } : { x: 0, y: 0 };
  }

  /** Ends touch `id`. Returns it, or undefined when it was not tracked. */
  private release(id: number): Touch | undefined {
    const t = this.touches.get(id);
    if (!t) return undefined;
    this.touches.delete(id);
    if (this.host.hasPointerCapture?.(id)) this.host.releasePointerCapture(id);
    return t;
  }

  /** Pointer position relative to the host. */
  private local(e: PointerEvent): { x: number; y: number; width: number } {
    const rect = this.host.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, width: rect.width };
  }

  private readonly onDown = (e: PointerEvent): void => {
    e.preventDefault();
    if (this.paused || this.touches.has(e.pointerId)) return;
    const at = this.local(e);
    const l = this.layout;
    if (l?.pauseRadius !== undefined && l.pauseX !== undefined && l.pauseY !== undefined) {
      if (Math.hypot(at.x - l.pauseX, at.y - l.pauseY) <= l.pauseRadius) {
        if (e.pointerType !== 'mouse' || e.button === 0) this.onPause?.();
        return;
      }
    }
    const onCurl = l !== null && Math.hypot(at.x - l.curlX, at.y - l.curlY) <= l.curlRadius;
    let role: Role;
    if (onCurl) role = 'curl';
    else if (e.pointerType === 'mouse') return;
    else role = at.x < at.width / 2 ? 'move' : 'aim';
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (this.touchOf(role)) return;
    // Event time stamps, not the frame clock, so a slow frame does not lose a double tap.
    const dashed = role === 'move' && e.timeStamp - this.tapEndedAt <= DOUBLE_TAP_MS;
    if (dashed) {
      this.dashQueued = true;
      this.tapEndedAt = -Infinity;
    }
    this.touches.set(e.pointerId, {
      role,
      originX: e.clientX,
      originY: e.clientY,
      startX: at.x,
      startY: at.y,
      dx: 0,
      dy: 0,
      downAt: e.timeStamp,
      reach: 0,
      dashed,
    });
    try {
      this.host.setPointerCapture(e.pointerId);
    } catch {
      // Capture is a nicety; moves still arrive while the thumb stays on the host.
    }
  };

  private readonly onMove = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse') {
      const at = this.local(e);
      this.mouseX = at.x;
      this.mouseY = at.y;
      this.mouseAt = this.now();
    }
    const t = this.touches.get(e.pointerId);
    if (!t) return;
    t.dx = e.clientX - t.originX;
    t.dy = e.clientY - t.originY;
    t.reach = Math.max(t.reach, Math.hypot(t.dx, t.dy));
  };

  private readonly onUp = (e: PointerEvent): void => {
    const t = this.touches.get(e.pointerId);
    if (t) {
      // The up event's own position counts, in case no move event came before it.
      t.reach = Math.max(t.reach, Math.hypot(e.clientX - t.originX, e.clientY - t.originY));
      // A tap arms a pair, any other move touch disarms it. The second tap arms nothing,
      // so a third quick tap does not dash again from the same pair.
      if (t.role === 'move') {
        const tap = !t.dashed && e.timeStamp - t.downAt < TAP_MS && t.reach < TAP_SLOP_CSS;
        this.tapEndedAt = tap ? e.timeStamp : -Infinity;
      }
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
      if (!e.repeat) this.dashQueued = true;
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
