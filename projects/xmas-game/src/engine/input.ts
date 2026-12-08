// Turns pointer and keyboard events into the game's movement input.
import type { Input } from '../game';
import { keysToVector, knobOffset, MOVE_KEYS, stickVector, type Vec } from './math';

/** Thumb travel, in CSS pixels, that gives full speed. */
const STICK_RADIUS_CSS = 40;

/** What the joystick overlay should show. */
export interface StickView {
  active: boolean;
  /** Knob offset as a fraction of the base radius, length 0 to 1. */
  knob: Vec;
}

/**
 * Movement from a touch joystick on the left half of `host`, or from WASD and the arrow keys.
 * The joystick reads the thumb's offset from where it went down. Everything is released
 * on window blur and when the page is hidden.
 */
export class Controls {
  private pointerId: number | null = null;
  private originX = 0;
  private originY = 0;
  private dx = 0;
  private dy = 0;
  private readonly keys = new Set<string>();
  private readonly host: HTMLElement;

  constructor(host: HTMLElement) {
    this.host = host;
    host.addEventListener('pointerdown', this.onDown);
    host.addEventListener('pointermove', this.onMove);
    host.addEventListener('pointerup', this.onUp);
    host.addEventListener('pointercancel', this.onUp);
    host.addEventListener('lostpointercapture', this.onUp);
    host.addEventListener('contextmenu', this.onPrevent);
    // iOS Safari: stop pinch zoom and scroll even where touch-action is ignored.
    host.addEventListener('touchmove', this.onPrevent, { passive: false });
    host.addEventListener('gesturestart', this.onPrevent);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.reset);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  /** Current movement input. The joystick wins over the keys while held. */
  read(): Input {
    const v =
      this.pointerId !== null
        ? stickVector(this.dx, this.dy, STICK_RADIUS_CSS)
        : keysToVector(this.keys);
    return { moveX: v.x, moveY: v.y };
  }

  stick(): StickView {
    return {
      active: this.pointerId !== null,
      knob: knobOffset(this.dx, this.dy, STICK_RADIUS_CSS),
    };
  }

  /** Releases the joystick and all keys, for example when the page is hidden. */
  readonly reset = (): void => {
    this.release();
    this.keys.clear();
  };

  destroy(): void {
    const { host } = this;
    host.removeEventListener('pointerdown', this.onDown);
    host.removeEventListener('pointermove', this.onMove);
    host.removeEventListener('pointerup', this.onUp);
    host.removeEventListener('pointercancel', this.onUp);
    host.removeEventListener('lostpointercapture', this.onUp);
    host.removeEventListener('contextmenu', this.onPrevent);
    host.removeEventListener('touchmove', this.onPrevent);
    host.removeEventListener('gesturestart', this.onPrevent);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.reset);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.reset();
  }

  private release(): void {
    const id = this.pointerId;
    this.pointerId = null;
    this.dx = 0;
    this.dy = 0;
    if (id !== null && this.host.hasPointerCapture?.(id)) this.host.releasePointerCapture(id);
  }

  private readonly onDown = (e: PointerEvent): void => {
    e.preventDefault();
    if (this.pointerId !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const rect = this.host.getBoundingClientRect();
    if (e.clientX - rect.left >= rect.width / 2) return;
    this.pointerId = e.pointerId;
    this.originX = e.clientX;
    this.originY = e.clientY;
    this.dx = 0;
    this.dy = 0;
    try {
      this.host.setPointerCapture(e.pointerId);
    } catch {
      // Capture is a nicety; moves still arrive while the thumb stays on the host.
    }
  };

  private readonly onMove = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointerId) return;
    this.dx = e.clientX - this.originX;
    this.dy = e.clientY - this.originY;
  };

  private readonly onUp = (e: PointerEvent): void => {
    if (e.pointerId === this.pointerId) this.release();
  };

  private readonly onVisibility = (): void => {
    if (document.hidden) this.reset();
  };

  private readonly onPrevent = (e: Event): void => {
    e.preventDefault();
  };

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (!MOVE_KEYS.has(e.code) || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    this.keys.add(e.code);
  };

  private readonly onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };
}
