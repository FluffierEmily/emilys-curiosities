import { Controls, MOUSE_AIM_MS, TAP_MS } from '../../engine/input';

let host: HTMLDivElement;
let controls: Controls;
let clock = 0;

// A 400 by 800 screen: x < 200 is the left half. The curl button is a circle at (30, 60).
beforeEach(() => {
  clock = 1000;
  host = document.createElement('div');
  host.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 400, bottom: 800, width: 400, height: 800, x: 0, y: 0 }) as DOMRect;
  document.body.appendChild(host);
  controls = new Controls(host, () => clock);
  controls.setLayout({ centerX: 200, centerY: 400, curlX: 30, curlY: 60, curlRadius: 25 });
});

afterEach(() => {
  controls.destroy();
  host.remove();
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
});

function pointer(type: string, init: PointerEventInit): void {
  host.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch', ...init }));
}

function key(type: 'keydown' | 'keyup', code: string, repeat = false): void {
  window.dispatchEvent(new KeyboardEvent(type, { code, repeat, bubbles: true, cancelable: true }));
}

/** Puts a touch down and lets it age past the tap window, so it reads as a joystick. */
function hold(pointerId: number, clientX: number, clientY: number): void {
  pointer('pointerdown', { pointerId, clientX, clientY });
  clock += TAP_MS;
}

const IDLE = { moveX: 0, moveY: 0, aimX: 0, aimY: 0, dash: false, curl: false };

test('a touch on the left half drives the move joystick and release stops it', () => {
  hold(1, 100, 600);
  expect(controls.stick().active).toBe(true);
  pointer('pointermove', { pointerId: 1, clientX: 100, clientY: 500 });
  const input = controls.read();
  expect(input.moveX).toBeCloseTo(0);
  expect(input.moveY).toBeCloseTo(-1);
  expect(input.aimX).toBe(0);
  pointer('pointerup', { pointerId: 1, clientX: 100, clientY: 500 });
  expect(controls.stick().active).toBe(false);
  expect(controls.read()).toEqual(IDLE);
});

test('two thumbs at once: one on each half gives both a move and an aim vector', () => {
  hold(1, 100, 600);
  hold(2, 300, 600);
  pointer('pointermove', { pointerId: 1, clientX: 140, clientY: 600 });
  pointer('pointermove', { pointerId: 2, clientX: 300, clientY: 560 });
  const both = controls.read();
  expect(both.moveX).toBeCloseTo(1);
  expect(both.moveY).toBeCloseTo(0);
  expect(both.aimX).toBeCloseTo(0);
  expect(both.aimY).toBeCloseTo(-1);
  expect(controls.stick().active).toBe(true);
  expect(controls.aimStick().active).toBe(true);

  // Moving one changes only its own vector.
  pointer('pointermove', { pointerId: 2, clientX: 260, clientY: 600 });
  const moved = controls.read();
  expect(moved.moveX).toBeCloseTo(1);
  expect(moved.aimX).toBeCloseTo(-1);
  expect(moved.aimY).toBeCloseTo(0);
});

test('ending one thumb leaves the other as it is', () => {
  hold(1, 100, 600);
  hold(2, 300, 600);
  pointer('pointermove', { pointerId: 1, clientX: 100, clientY: 640 });
  pointer('pointermove', { pointerId: 2, clientX: 340, clientY: 600 });
  pointer('pointerup', { pointerId: 2, clientX: 340, clientY: 600 });
  const left = controls.read();
  expect(left.moveY).toBeCloseTo(1);
  expect(left.aimX).toBe(0);
  expect(controls.aimStick().active).toBe(false);
  expect(controls.stick().active).toBe(true);
});

test('cancelling one thumb leaves the other as it is, and gives no dash', () => {
  hold(1, 100, 600);
  hold(2, 300, 600);
  pointer('pointermove', { pointerId: 2, clientX: 340, clientY: 600 });
  pointer('pointercancel', { pointerId: 1, clientX: 100, clientY: 600 });
  const input = controls.read();
  expect(input.moveX).toBe(0);
  expect(input.aimX).toBeCloseTo(1);
  expect(input.dash).toBe(false);
  expect(controls.stick().active).toBe(false);
});

test('three at once with the curl, each independent; the button wins over the left half', () => {
  hold(3, 35, 55);
  hold(1, 100, 600);
  hold(2, 300, 600);
  pointer('pointermove', { pointerId: 1, clientX: 60, clientY: 600 });
  pointer('pointermove', { pointerId: 2, clientX: 300, clientY: 640 });
  let input = controls.read();
  expect(input.curl).toBe(true);
  expect(input.moveX).toBeCloseTo(-1);
  expect(input.aimY).toBeCloseTo(1);
  expect(controls.curlPressed()).toBe(true);
  // A curl thumb that slides off the button still holds the curl, and drives nothing else.
  pointer('pointermove', { pointerId: 3, clientX: 150, clientY: 300 });
  input = controls.read();
  expect(input.curl).toBe(true);
  expect(input.moveX).toBeCloseTo(-1);
  pointer('pointerup', { pointerId: 3, clientX: 150, clientY: 300 });
  input = controls.read();
  expect(input.curl).toBe(false);
  expect(input.moveX).toBeCloseTo(-1);
  expect(input.aimY).toBeCloseTo(1);
  expect(input.dash).toBe(false);
});

test('a second touch on a half that is taken is ignored', () => {
  hold(1, 100, 600);
  hold(2, 50, 300);
  pointer('pointermove', { pointerId: 2, clientX: 150, clientY: 300 });
  expect(controls.read().moveX).toBe(0);
  pointer('pointerup', { pointerId: 2, clientX: 150, clientY: 300 });
  expect(controls.stick().active).toBe(true);
  pointer('pointermove', { pointerId: 1, clientX: 200, clientY: 600 });
  expect(controls.read().moveX).toBeCloseTo(1);
});

test('a tap on the left half gives exactly one dash and does not move her', () => {
  pointer('pointerdown', { pointerId: 1, clientX: 100, clientY: 600 });
  pointer('pointermove', { pointerId: 1, clientX: 105, clientY: 604 });
  expect(controls.read()).toEqual(IDLE);
  clock += TAP_MS - 50;
  pointer('pointerup', { pointerId: 1, clientX: 105, clientY: 604 });
  expect(controls.read()).toEqual({ ...IDLE, dash: true });
  expect(controls.read().dash).toBe(false);
});

test('a long touch or a wide touch on the left half gives no dash', () => {
  pointer('pointerdown', { pointerId: 1, clientX: 100, clientY: 600 });
  clock += TAP_MS + 1;
  pointer('pointerup', { pointerId: 1, clientX: 100, clientY: 600 });
  expect(controls.read().dash).toBe(false);

  pointer('pointerdown', { pointerId: 2, clientX: 100, clientY: 600 });
  pointer('pointermove', { pointerId: 2, clientX: 112, clientY: 600 });
  pointer('pointermove', { pointerId: 2, clientX: 100, clientY: 600 });
  pointer('pointerup', { pointerId: 2, clientX: 100, clientY: 600 });
  expect(controls.read().dash).toBe(false);

  // A tap on the right half is not a dash either.
  pointer('pointerdown', { pointerId: 3, clientX: 300, clientY: 600 });
  pointer('pointerup', { pointerId: 3, clientX: 300, clientY: 600 });
  expect(controls.read().dash).toBe(false);
});

test('a wide move unlocks the joystick at once, inside the tap window', () => {
  pointer('pointerdown', { pointerId: 1, clientX: 100, clientY: 600 });
  pointer('pointermove', { pointerId: 1, clientX: 140, clientY: 600 });
  expect(controls.read().moveX).toBeCloseTo(1);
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

test('Shift holds the curl', () => {
  key('keydown', 'ShiftLeft');
  expect(controls.read().curl).toBe(true);
  expect(controls.read().curl).toBe(true);
  key('keyup', 'ShiftLeft');
  expect(controls.read().curl).toBe(false);
});

test('WASD and arrows move her, and the joystick wins while held', () => {
  key('keydown', 'KeyD');
  expect(controls.read()).toEqual({ ...IDLE, moveX: 1 });
  hold(1, 100, 600);
  expect(controls.read().moveX).toBe(0);
  pointer('pointerup', { pointerId: 1, clientX: 100, clientY: 600 });
  key('keyup', 'KeyD');
  key('keydown', 'ArrowUp');
  expect(controls.read()).toEqual({ ...IDLE, moveY: -1 });
});

test('the mouse aims from her to the pointer and times out', () => {
  pointer('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 200, clientY: 300 });
  let input = controls.read();
  expect(input.aimX).toBeCloseTo(0);
  expect(input.aimY).toBeCloseTo(-1);
  clock += MOUSE_AIM_MS;
  expect(controls.read().aimY).toBeCloseTo(-1);
  clock += 1;
  input = controls.read();
  expect(input.aimX).toBe(0);
  expect(input.aimY).toBe(0);
  // A new move aims again.
  pointer('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 300, clientY: 400 });
  expect(controls.read().aimX).toBeCloseTo(1);
});

test('the mouse does not drive the joysticks, but a pen does', () => {
  pointer('pointerdown', { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 100, clientY: 600 });
  pointer('pointerdown', { pointerId: 2, pointerType: 'mouse', button: 0, clientX: 300, clientY: 600 });
  expect(controls.stick().active).toBe(false);
  expect(controls.aimStick().active).toBe(false);
  pointer('pointerdown', { pointerId: 3, pointerType: 'pen', clientX: 300, clientY: 600 });
  expect(controls.aimStick().active).toBe(true);
});

test('a touch aim wins over the mouse', () => {
  pointer('pointermove', { pointerId: 9, pointerType: 'mouse', clientX: 200, clientY: 300 });
  hold(1, 300, 600);
  pointer('pointermove', { pointerId: 1, clientX: 340, clientY: 600 });
  expect(controls.read().aimX).toBeCloseTo(1);
});

test('everything clears on window blur', () => {
  key('keydown', 'KeyW');
  key('keydown', 'ShiftLeft');
  key('keydown', 'Space');
  hold(1, 100, 600);
  hold(2, 300, 600);
  window.dispatchEvent(new Event('blur'));
  expect(controls.stick().active).toBe(false);
  expect(controls.aimStick().active).toBe(false);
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
  hold(1, 100, 600);
  expect(controls.read()).toEqual(IDLE);
  expect(controls.stick().active).toBe(false);
});

test('a live thumb that loses its capture on the host ends; a lost capture from a child is ignored', () => {
  const child = document.createElement('span');
  host.appendChild(child);
  hold(1, 100, 600);
  hold(2, 300, 600);
  pointer('pointermove', { pointerId: 2, clientX: 340, clientY: 600 });
  child.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 2, bubbles: true, pointerType: 'touch' }));
  expect(controls.aimStick().active).toBe(true);
  expect(controls.read().aimX).toBeCloseTo(1);
  pointer('lostpointercapture', { pointerId: 2 });
  expect(controls.aimStick().active).toBe(false);
  expect(controls.read().aimX).toBe(0);
  expect(controls.stick().active).toBe(true);
});

test('a move thumb that crosses into the right half stays the move joystick', () => {
  hold(1, 150, 600);
  pointer('pointermove', { pointerId: 1, clientX: 350, clientY: 600 });
  const input = controls.read();
  expect(input.moveX).toBeCloseTo(1);
  expect(input.aimX).toBe(0);
  expect(controls.aimStick().active).toBe(false);
  // The right half is still free for the aim thumb.
  hold(2, 300, 600);
  expect(controls.aimStick().active).toBe(true);
});

test('an aim thumb that crosses into the left half stays the aim joystick', () => {
  hold(1, 250, 600);
  pointer('pointermove', { pointerId: 1, clientX: 50, clientY: 600 });
  const input = controls.read();
  expect(input.aimX).toBeCloseTo(-1);
  expect(input.moveX).toBe(0);
  expect(controls.stick().active).toBe(false);
  expect(controls.aimStick().start).toEqual({ x: 250, y: 600 });
});
