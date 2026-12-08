import { Controls } from '../../engine/input';

let host: HTMLDivElement;
let controls: Controls;

beforeEach(() => {
  host = document.createElement('div');
  host.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 400, bottom: 800, width: 400, height: 800, x: 0, y: 0 }) as DOMRect;
  document.body.appendChild(host);
  controls = new Controls(host);
});

afterEach(() => {
  controls.destroy();
  host.remove();
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
});

function pointer(type: string, init: PointerEventInit): void {
  host.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch', ...init }));
}

function key(type: 'keydown' | 'keyup', code: string): void {
  window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
}

test('a touch on the left half drives the joystick and release stops it', () => {
  pointer('pointerdown', { pointerId: 1, clientX: 100, clientY: 600 });
  expect(controls.stick().active).toBe(true);
  pointer('pointermove', { pointerId: 1, clientX: 100, clientY: 500 });
  expect(controls.read().moveX).toBeCloseTo(0);
  expect(controls.read().moveY).toBeCloseTo(-1);
  pointer('pointerup', { pointerId: 1, clientX: 100, clientY: 500 });
  expect(controls.stick().active).toBe(false);
  expect(controls.read()).toEqual({ moveX: 0, moveY: 0 });
});

test('a second pointer is ignored while the first is held', () => {
  pointer('pointerdown', { pointerId: 1, clientX: 100, clientY: 600 });
  pointer('pointerdown', { pointerId: 2, clientX: 50, clientY: 300 });
  pointer('pointermove', { pointerId: 2, clientX: 150, clientY: 300 });
  expect(controls.read()).toEqual({ moveX: 0, moveY: 0 });
  pointer('pointerup', { pointerId: 2, clientX: 150, clientY: 300 });
  expect(controls.stick().active).toBe(true);
  pointer('pointermove', { pointerId: 1, clientX: 200, clientY: 600 });
  expect(controls.read().moveX).toBeCloseTo(1);
});

test('a touch on the right half is rejected', () => {
  pointer('pointerdown', { pointerId: 1, clientX: 300, clientY: 600 });
  expect(controls.stick().active).toBe(false);
  pointer('pointermove', { pointerId: 1, clientX: 200, clientY: 600 });
  expect(controls.read()).toEqual({ moveX: 0, moveY: 0 });
});

test('mouse buttons other than the main one are ignored', () => {
  pointer('pointerdown', { pointerId: 1, pointerType: 'mouse', button: 2, clientX: 100, clientY: 600 });
  expect(controls.stick().active).toBe(false);
  pointer('pointerdown', { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 100, clientY: 600 });
  expect(controls.stick().active).toBe(true);
});

test('WASD and arrows move her, and the joystick wins while held', () => {
  key('keydown', 'KeyD');
  expect(controls.read()).toEqual({ moveX: 1, moveY: 0 });
  pointer('pointerdown', { pointerId: 1, clientX: 100, clientY: 600 });
  expect(controls.read()).toEqual({ moveX: 0, moveY: 0 });
  pointer('pointerup', { pointerId: 1, clientX: 100, clientY: 600 });
  key('keyup', 'KeyD');
  key('keydown', 'ArrowUp');
  expect(controls.read()).toEqual({ moveX: 0, moveY: -1 });
});

test('keys and the joystick clear on window blur', () => {
  key('keydown', 'KeyW');
  pointer('pointerdown', { pointerId: 1, clientX: 100, clientY: 600 });
  window.dispatchEvent(new Event('blur'));
  expect(controls.stick().active).toBe(false);
  expect(controls.read()).toEqual({ moveX: 0, moveY: 0 });
});

test('keys clear when the page is hidden', () => {
  key('keydown', 'KeyA');
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
  document.dispatchEvent(new Event('visibilitychange'));
  expect(controls.read()).toEqual({ moveX: 0, moveY: 0 });
});

test('destroy removes the listeners', () => {
  controls.destroy();
  key('keydown', 'KeyD');
  pointer('pointerdown', { pointerId: 1, clientX: 100, clientY: 600 });
  expect(controls.read()).toEqual({ moveX: 0, moveY: 0 });
  expect(controls.stick().active).toBe(false);
});
