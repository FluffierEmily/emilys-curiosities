import { vi, type Mock } from 'vitest';
import { BEATS, SKIP_AFTER_MS, startCutscene, type Cutscene } from '../../engine/cutscene';
import * as pixi from './pixi-stub';

vi.mock('pixi.js', () => import('./pixi-stub'));

// A manual requestAnimationFrame: `tick(ms)` runs the queued frame at time `ms`.
let queued: FrameRequestCallback | null = null;
function tick(ms: number): void {
  const cb = queued;
  queued = null;
  cb?.(ms);
}

/** Runs frames 50 ms apart from `from` up to `to` ms. */
function play(from: number, to: number): void {
  for (let t = from; t <= to; t += 50) tick(t);
}

let host: HTMLElement;
let scene: Cutscene | null = null;
let onDone: Mock<() => void>;

beforeEach(() => {
  queued = null;
  pixi.resetPixi();
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    queued = cb;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    queued = null;
  });
  vi.stubGlobal('devicePixelRatio', 3);
  host = document.createElement('div');
  Object.defineProperty(host, 'clientWidth', { configurable: true, get: () => 390 });
  Object.defineProperty(host, 'clientHeight', { configurable: true, get: () => 844 });
  document.body.appendChild(host);
  onDone = vi.fn<() => void>();
});

afterEach(() => {
  scene?.destroy();
  scene = null;
  host.remove();
  vi.unstubAllGlobals();
});

async function start(): Promise<Cutscene> {
  const started = await startCutscene(host, { signal: new AbortController().signal, onDone });
  expect(started).not.toBeNull();
  scene = started;
  return started!;
}

/** A finished tap. The click is its last event, after the finger has lifted. */
const tap = () => host.dispatchEvent(new Event('click'));

test('calls onDone once at the end of the scene', async () => {
  await start();
  play(0, BEATS.end - 100);
  expect(onDone).not.toHaveBeenCalled();
  play(BEATS.end, BEATS.end + 1000);
  expect(onDone).toHaveBeenCalledTimes(1);
});

test('a tap in the first second does nothing', async () => {
  await start();
  play(0, SKIP_AFTER_MS - 100);
  tap();
  window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
  expect(onDone).not.toHaveBeenCalled();
});

test('after the first second a held key repeating or a lone Shift does not end the scene', async () => {
  await start();
  play(0, SKIP_AFTER_MS + 100);
  window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', repeat: true }));
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }));
  expect(onDone).not.toHaveBeenCalled();
  window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
  expect(onDone).toHaveBeenCalledTimes(1);
});

test('a tap after the first second ends the scene, and destroy calls nothing more', async () => {
  const started = await start();
  play(0, SKIP_AFTER_MS + 100);
  // The finger that goes down does not end the scene. The click of the same tap would
  // otherwise land on the button that the prompt puts under the finger.
  host.dispatchEvent(new Event('pointerdown'));
  expect(onDone).not.toHaveBeenCalled();
  tap();
  tap();
  expect(onDone).toHaveBeenCalledTimes(1);
  started.destroy();
  started.destroy();
  play(SKIP_AFTER_MS + 200, BEATS.end + 1000);
  tap();
  expect(onDone).toHaveBeenCalledTimes(1);
  expect(host.querySelector('canvas')).toBeNull();
});
