import { vi, type Mock } from 'vitest';
import { BEATS, SKIP_AFTER_MS, startCutscene, type Cutscene } from '../../engine/cutscene';
import type * as Cabin from '../../art/cabin/index';
import { nightScene, roomScene } from '../../art/cabin/index';
import * as pixi from './pixi-stub';

vi.mock('pixi.js', () => import('./pixi-stub'));
// The real scenes, drawn once for all the tests of this file.
vi.mock('../../art/cabin/index', async (original) => {
  const { nightScene, roomScene } = await original<typeof Cabin>();
  const night = nightScene();
  const room = roomScene();
  return { nightScene: () => night, roomScene: () => room };
});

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

test('destroy frees every drawing, and the picture fills a tall phone without a bare strip', async () => {
  const started = await start();
  const [app] = pixi.apps;
  // 1170 by 2532 device pixels at 6 for a scene pixel.
  expect([app!.canvas.width, app!.canvas.height]).toEqual([195, 422]);
  // The room lies over the whole view from the first frame of its camera move.
  play(0, BEATS.inFade);
  expect(pixi.textures.length).toBeGreaterThan(0);
  const room = app!.stage.children[1]!;
  expect(room.visible).toBe(true);
  expect(room.y).toBeLessThanOrEqual(0);
  started.destroy();
  expect(pixi.contexts.length).toBeGreaterThan(0);
  expect(pixi.contexts.filter((c) => !c.destroyed)).toEqual([]);
  expect(pixi.textures.filter((t) => !t.destroyed)).toEqual([]);
});

test('on a tall phone the picture grows toward the couch, in whole pixels at the end', async () => {
  await start();
  const { canvas } = pixi.apps[0]!;
  play(0, BEATS.nearFrom);
  expect(canvas.style.transform).toBe('');
  play(BEATS.nearFrom + 50, BEATS.nearTo + 100);
  // From 6 device pixels for a scene pixel to 9.
  expect(canvas.style.transform).toBe('scale(1.5)');
});

test('the picture does not grow for someone who asks for less motion', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  await start();
  play(0, BEATS.nearTo + 100);
  expect(pixi.apps[0]!.canvas.style.transform).toBe('');
});

test('the room is not drawn before the night has gone black, and both scenes have one size', async () => {
  await start();
  play(0, BEATS.inside - 100);
  const night = pixi.textures.length;
  play(BEATS.inside - 50, BEATS.inFade);
  expect(pixi.textures.length).toBeGreaterThan(night);
  const [a, b] = [nightScene(), roomScene()];
  expect([b.width, b.height]).toEqual([a.width, a.height]);
});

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
