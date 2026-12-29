import { vi } from 'vitest';
import { Controls, FLICK_CSS, FLICK_MS, HOLD_MS, SLOP_CSS, STICK_RADIUS_CSS } from '../../engine/input';

let host: HTMLDivElement;
let controls: Controls;
let clock = 0;

// A 400 by 800 screen. The pause button is a circle at (370, 30).
beforeEach(() => {
  clock = 1000;
  host = document.createElement('div');
  host.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 400, bottom: 800, width: 400, height: 800, x: 0, y: 0 }) as DOMRect;
  document.body.appendChild(host);
  controls = new Controls(host, () => clock);
  controls.setLayout({ pauseX: 370, pauseY: 30, pauseRadius: 25 });
});

afterEach(() => {
  controls.destroy();
  host.remove();
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
});

/** Sends a pointer event whose time stamp is `at`, or the fake clock. */
function pointer(type: string, init: PointerEventInit, at = clock): void {
  const e = new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch', ...init });
  Object.defineProperty(e, 'timeStamp', { value: at });
  host.dispatchEvent(e);
}

function down(pointerId: number, clientX: number, clientY: number): void {
  pointer('pointerdown', { pointerId, clientX, clientY });
}
function move(pointerId: number, clientX: number, clientY: number): void {
  pointer('pointermove', { pointerId, clientX, clientY });
}
function up(pointerId: number, clientX: number, clientY: number): void {
  pointer('pointerup', { pointerId, clientX, clientY });
}

/** A touch from (100, 600) to (100 + `dx`, 600 + `dy`) that lasts `ms`. */
function swipe(pointerId: number, dx: number, dy: number, ms = 80): void {
  down(pointerId, 100, 600);
  clock += ms / 2;
  move(pointerId, 100 + dx / 2, 600 + dy / 2);
  clock += ms / 2;
  up(pointerId, 100 + dx, 600 + dy);
}

function key(type: 'keydown' | 'keyup', code: string, repeat = false): void {
  window.dispatchEvent(new KeyboardEvent(type, { code, repeat, bubbles: true, cancelable: true }));
}

const IDLE = { moveX: 0, moveY: 0, dash: false, dashX: 0, dashY: 0, curl: false };

test.each([
  ['left', 60],
  ['right', 330],
])('a thumb on the %s side of the screen moves her at once, with no wait', (_side, x) => {
  down(1, x, 600);
  move(1, x, 600 + STICK_RADIUS_CSS);
  expect(controls.read()).toEqual({ ...IDLE, moveY: 1 });
  expect(controls.stick()).toEqual({ active: true, knob: { x: 0, y: 1 }, start: { x, y: 600 } });
});

test('a running thumb that comes back to its start and rests there does not curl her', () => {
  down(1, 100, 600);
  move(1, 140, 600);
  controls.read();
  move(1, 100, 600);
  clock += HOLD_MS * 4;
  expect(controls.read()).toEqual(IDLE);
});

test('a flick dashes once the way it went, by any thumb, and curls nothing', () => {
  swipe(1, 0, -60);
  expect(controls.read()).toEqual({ ...IDLE, dash: true, dashY: -1 });
  expect(controls.read()).toEqual(IDLE);

  down(1, 300, 600);
  move(1, 340, 600);
  swipe(2, -60, 0);
  const input = controls.read();
  expect(input).toMatchObject({ dash: true, dashX: -1, dashY: 0, curl: false });
  expect(input.moveX).toBeCloseTo(1);
});

test('a slow slide, a short one, a tap, and a cancelled flick do not dash', () => {
  swipe(1, 60, 0, FLICK_MS);
  expect(controls.read().dash).toBe(false);
  swipe(2, FLICK_CSS - 1, 0);
  expect(controls.read().dash).toBe(false);
  swipe(3, 0, 0);
  swipe(4, 0, 0);
  expect(controls.read().dash).toBe(false);
  down(5, 100, 600);
  move(5, 160, 600);
  pointer('pointercancel', { pointerId: 5, clientX: 160, clientY: 600 });
  expect(controls.read()).toEqual(IDLE);
});

test('a flick uses the event time stamps, so a slow frame keeps it', () => {
  pointer('pointerdown', { pointerId: 1, clientX: 100, clientY: 600 }, 0);
  pointer('pointerup', { pointerId: 1, clientX: 160, clientY: 600 }, 80);
  // The events are handled long after they happened, by the fake clock.
  clock += 5000;
  expect(controls.read().dash).toBe(true);
});

test('a thumb that holds still, with a small wobble, curls her until it lifts', () => {
  down(1, 100, 600);
  move(1, 100 + SLOP_CSS - 1, 600);
  clock += HOLD_MS - 1;
  expect(controls.read()).toEqual(IDLE);
  clock += 1;
  expect(controls.read()).toEqual({ ...IDLE, curl: true });
  // It may slip while it holds.
  move(1, 100 + STICK_RADIUS_CSS - 1, 600);
  expect(controls.read()).toEqual({ ...IDLE, curl: true });
  up(1, 100 + STICK_RADIUS_CSS - 1, 600);
  expect(controls.read()).toEqual(IDLE);
});

test('a curl thumb that slides a full stick radius lets go of the curl and runs', () => {
  down(1, 100, 600);
  clock += HOLD_MS;
  expect(controls.read().curl).toBe(true);
  move(1, 100 + STICK_RADIUS_CSS, 600);
  expect(controls.read()).toEqual({ ...IDLE, moveX: 1 });
});

test('the first of two sliding thumbs steers, and the other takes over when it lifts', () => {
  down(1, 100, 600);
  move(1, 140, 600);
  down(2, 300, 600);
  move(2, 300, 640);
  clock += FLICK_MS;
  expect(controls.read()).toEqual({ ...IDLE, moveX: 1 });
  up(1, 140, 600);
  expect(controls.read()).toEqual({ ...IDLE, moveY: 1 });
});

test('a touch on the pause button asks for the pause and is no gesture', () => {
  const onPause = vi.fn();
  controls.onPause = onPause;
  down(1, 365, 35);
  clock += HOLD_MS;
  expect(controls.read()).toEqual(IDLE);
  up(1, 300, 35);
  expect(controls.read()).toEqual(IDLE);
  expect(onPause).toHaveBeenCalledTimes(1);
});

test('Space gives one dash per press, not per key repeat', () => {
  key('keydown', 'Space');
  key('keydown', 'Space', true);
  key('keydown', 'Space', true);
  expect(controls.read().dash).toBe(true);
  expect(controls.read().dash).toBe(false);
  key('keyup', 'Space');
  key('keydown', 'Space');
  expect(controls.read().dash).toBe(true);
});

test('WASD and arrows move her, and the joystick wins while it slides', () => {
  key('keydown', 'KeyD');
  expect(controls.read()).toEqual({ ...IDLE, moveX: 1 });
  down(1, 100, 600);
  move(1, 100, 640);
  expect(controls.read()).toEqual({ ...IDLE, moveY: 1 });
  up(1, 100, 640);
  controls.read();
  key('keyup', 'KeyD');
  key('keydown', 'ArrowUp');
  expect(controls.read()).toEqual({ ...IDLE, moveY: -1 });
});

test('the mouse makes no gesture, but a pen does', () => {
  const at = { clientX: 100, clientY: 600 };
  pointer('pointerdown', { pointerId: 1, pointerType: 'mouse', button: 0, ...at });
  clock += HOLD_MS;
  expect(controls.read()).toEqual(IDLE);
  pointer('pointerdown', { pointerId: 3, pointerType: 'pen', ...at });
  clock += HOLD_MS;
  expect(controls.read().curl).toBe(true);
});

test('everything clears on window blur', () => {
  key('keydown', 'KeyW');
  key('keydown', 'ShiftLeft');
  key('keydown', 'Space');
  swipe(3, 60, 0);
  down(1, 100, 600);
  move(1, 140, 600);
  down(2, 300, 600);
  window.dispatchEvent(new Event('blur'));
  clock += HOLD_MS;
  expect(controls.stick().active).toBe(false);
  expect(controls.read()).toEqual(IDLE);
});

test('keys clear when the page is hidden', () => {
  key('keydown', 'KeyA');
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
  document.dispatchEvent(new Event('visibilitychange'));
  expect(controls.read()).toEqual(IDLE);
});

test('destroy removes the listeners', () => {
  controls.destroy();
  key('keydown', 'KeyD');
  down(1, 100, 600);
  clock += HOLD_MS;
  expect(controls.read()).toEqual(IDLE);
});

test('a live thumb that loses its capture on the host ends; a lost capture from a child is ignored', () => {
  const child = document.createElement('span');
  host.appendChild(child);
  down(1, 100, 600);
  move(1, 140, 600);
  child.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 1, bubbles: true, pointerType: 'touch' }));
  expect(controls.read().moveX).toBeCloseTo(1);
  pointer('lostpointercapture', { pointerId: 1 });
  expect(controls.read()).toEqual(IDLE);
});
