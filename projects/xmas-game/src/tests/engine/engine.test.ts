import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { startEngine, type Engine } from '../../engine/engine';

// Pixi needs WebGL, which happy-dom lacks, so a stand-in records what the engine asks of it.
const pixi = vi.hoisted(() => {
  class Container {
    x = 0;
    y = 0;
    visible = true;
    zIndex = 0;
    tint = 0xffffff;
    scale = { x: 1, y: 1 };
    children: Container[] = [];
    position = {
      set: (x: number, y: number) => {
        this.x = x;
        this.y = y;
      },
    };
    constructor(options?: { visible?: boolean }) {
      if (options?.visible !== undefined) this.visible = options.visible;
    }
    addChild<T extends Container>(...children: T[]): T {
      this.children.push(...children);
      return children[0];
    }
  }
  class Graphics extends Container {
    context: GraphicsContext;
    owned: boolean;
    constructor(arg?: GraphicsContext | { context?: GraphicsContext; visible?: boolean }) {
      const options = arg instanceof GraphicsContext ? { context: arg } : (arg ?? {});
      super(options);
      this.owned = !options.context;
      this.context = options.context ?? new GraphicsContext();
    }
    clear() {
      return this;
    }
    rect() {
      return this;
    }
    circle() {
      return this;
    }
    arc() {
      return this;
    }
    fill() {
      return this;
    }
    stroke() {
      return this;
    }
  }
  const contexts: GraphicsContext[] = [];
  class GraphicsContext {
    constructor() {
      contexts.push(this);
    }
    rect() {
      return this;
    }
    circle() {
      return this;
    }
    ellipse() {
      return this;
    }
    fill() {
      return this;
    }
    stroke() {
      return this;
    }
    destroyed = false;
    destroy() {
      this.destroyed = true;
    }
  }
  const apps: Application[] = [];
  class Application {
    canvas = document.createElement('canvas');
    stage = new Container();
    renders = 0;
    resizes: [number, number][] = [];
    renderer = {
      resize: (w: number, h: number) => {
        this.resizes.push([w, h]);
        this.canvas.width = w;
        this.canvas.height = h;
      },
    };
    constructor() {
      apps.push(this);
    }
    async init(options: { width: number; height: number }) {
      this.canvas.width = options.width;
      this.canvas.height = options.height;
    }
    render() {
      this.renders++;
    }
    destroy() {
      this.canvas.remove();
    }
  }
  return { apps, contexts, Application, Container, Graphics, GraphicsContext };
});
vi.mock('pixi.js', () => pixi);

// A manual requestAnimationFrame: `tick(ms)` runs the queued frame at time `ms`.
let queued: FrameRequestCallback | null = null;
function tick(ms: number): void {
  const cb = queued;
  queued = null;
  cb?.(ms);
}

let screenW = 390;
let screenH = 844;
let host: HTMLElement;
let engine: Engine | null = null;

beforeEach(() => {
  queued = null;
  pixi.apps.length = 0;
  pixi.contexts.length = 0;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    queued = cb;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    queued = null;
  });
  vi.stubGlobal('devicePixelRatio', 3);
  screenW = 390;
  screenH = 844;
  host = document.createElement('div');
  Object.defineProperty(host, 'clientWidth', { configurable: true, get: () => screenW });
  Object.defineProperty(host, 'clientHeight', { configurable: true, get: () => screenH });
  document.body.appendChild(host);
});

afterEach(() => {
  engine?.destroy();
  engine = null;
  host.remove();
  vi.unstubAllGlobals();
});

async function start(): Promise<Engine> {
  const started = await startEngine(host, { signal: new AbortController().signal, onOver: vi.fn(), seed: 7 });
  expect(started).not.toBeNull();
  engine = started;
  return started!;
}

const MS = STEP * 1000;

/** Runs `frames` frames of one step each, starting at `from` ms. Returns the next frame time. */
function play(from: number, frames: number): number {
  for (let i = 0; i < frames; i++) tick(from + i * MS);
  return from + frames * MS;
}

const debug = () => window.__xmasGame!;

test('fits the canvas to the screen before the first frame', async () => {
  await start();
  const app = pixi.apps[0];
  expect(debug().state()).toMatchObject({ viewWidth: 168, viewHeight: 362 });
  expect([app.canvas.width, app.canvas.height]).toEqual([168, 362]);
  expect(parseFloat(app.canvas.style.width)).toBeCloseTo(392);
  expect(parseFloat(app.canvas.style.height)).toBeCloseTo(844.667, 2);
  expect(parseFloat(app.canvas.style.left)).toBeCloseTo(-1);
});

test('a turn to landscape in the middle of a run keeps the run, its state, and its time', async () => {
  await start();
  const app = pixi.apps[0];
  let now = play(0, 61);
  const before = debug().state();
  expect(before.phase).toBe('playing');
  expect(before.time).toBeCloseTo(60 * STEP);

  const rendersBefore = app.renders;
  screenW = 844;
  screenH = 390;
  window.dispatchEvent(new Event('resize'));

  const after = debug().state();
  expect(pixi.apps).toHaveLength(1);
  expect(after).toEqual({ ...before, viewWidth: 362, viewHeight: 168 });
  expect(app.resizes.at(-1)).toEqual([362, 168]);
  expect(parseFloat(app.canvas.style.width)).toBeCloseTo(362 * (7 / 3));
  // The new size is drawn at once, so the old frame is never shown stretched.
  expect(app.renders).toBe(rendersBefore + 1);

  // The clock carries on from where it was.
  now = play(now, 1);
  expect(debug().state().time).toBeCloseTo(before.time + STEP);
  expect(debug().state().phase).toBe('playing');
  play(now, 1);
});

test('an orientation change and a visual viewport change refit too', async () => {
  await start();
  screenW = 844;
  screenH = 390;
  window.dispatchEvent(new Event('orientationchange'));
  expect(debug().state()).toMatchObject({ viewWidth: 362, viewHeight: 168 });

  screenW = 360;
  screenH = 800;
  vi.stubGlobal('devicePixelRatio', 2);
  window.dispatchEvent(new Event('resize'));
  expect(debug().state()).toMatchObject({ viewWidth: 180, viewHeight: 400 });
});

test('an unchanged size does not redraw, and a collapsed host keeps the last fit', async () => {
  await start();
  const app = pixi.apps[0];
  const renders = app.renders;
  window.dispatchEvent(new Event('resize'));
  expect(app.renders).toBe(renders);
  screenW = 0;
  window.dispatchEvent(new Event('resize'));
  expect(debug().state()).toMatchObject({ viewWidth: 168, viewHeight: 362 });
});

test('the debug handle reports frame work times over the last 3 s', async () => {
  await start();
  expect(debug().frame()).toEqual({ avgMs: 0, maxMs: 0, frames: 0 });
  play(0, 10);
  const times = debug().frame();
  expect(times.frames).toBe(10);
  expect(times.maxMs).toBeGreaterThanOrEqual(times.avgMs);
  play(10_000, 2);
  expect(debug().frame().frames).toBe(2);
});

test('after destroy a resize does nothing', async () => {
  const e = await start();
  const app = pixi.apps[0];
  e.destroy();
  const count = app.resizes.length;
  screenW = 844;
  screenH = 390;
  window.dispatchEvent(new Event('resize'));
  expect(app.resizes).toHaveLength(count);
  expect(window.__xmasGame).toBeUndefined();
});

test('a dash goes to one step only, even when a frame runs several steps', async () => {
  await start();
  let now = play(0, 2);
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
  const charges = debug().state().dashCharges;
  // A slow frame: 4 steps at once. The dash spends one charge, and the last step has no dash.
  tick(now + 4 * MS);
  now += 4 * MS;
  expect(debug().state().dashCharges).toBe(charges - 1);
  expect(debug().input().dash).toBe(false);
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));
  play(now + MS, 1);
});

test('held keys repeat in every step and show in the debug handle', async () => {
  await start();
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' }));
  play(0, 4);
  expect(debug().input()).toMatchObject({ moveX: 1, curl: true, dash: false });
  const s = debug().state();
  expect(s.curled).toBe(true);
  expect(s.curlCharge).toBeGreaterThan(0);
  for (const k of ['dashCharges', 'throwX', 'throwY', 'burstTimer'] as const) expect(typeof s[k]).toBe('number');
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft' }));
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyD' }));
});

test('destroy frees every graphics context, shared and owned', async () => {
  const e = await start();
  expect(pixi.contexts.length).toBeGreaterThan(0);
  e.destroy();
  expect(pixi.contexts.filter((c) => !c.destroyed)).toEqual([]);
});

test('a host with no size at the start is fitted at its first frame with a size', async () => {
  screenW = 0;
  screenH = 0;
  await start();
  screenW = 390;
  screenH = 844;
  let now = play(0, 1);
  expect(debug().state()).toMatchObject({ viewWidth: 168, viewHeight: 362 });
  // The mouse aim works without a resize: her centre is known.
  host.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 300, clientY: 421 }));
  now = play(now, 2);
  expect(debug().input().aimX).toBeCloseTo(1, 1);
  // So does the curl button's touch area, about (30, 54) CSS px at this size.
  host.getBoundingClientRect = () => ({ left: 0, top: 0, width: 390, height: 844 }) as DOMRect;
  host.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 2, pointerType: 'touch', clientX: 30, clientY: 54 }));
  play(now, 2);
  expect(debug().input().curl).toBe(true);
});

test('a joystick ring sits under the start point of its thumb, far from the fixed base', async () => {
  await start();
  host.getBoundingClientRect = () => ({ left: 0, top: 0, width: 390, height: 844 }) as DOMRect;
  const touch = (type: string, pointerId: number, clientX: number, clientY: number) =>
    host.dispatchEvent(new PointerEvent(type, { pointerId, pointerType: 'touch', clientX, clientY }));
  touch('pointerdown', 1, 150, 300);
  touch('pointerdown', 2, 300, 200);
  let now = play(0, 2);
  expect(debug().sticks()).toEqual({ move: { x: 150, y: 300 }, aim: { x: 300, y: 200 } });
  // The rings are the stage children drawn just under the two fixed joysticks.
  const stage = pixi.apps[0].stage.children;
  const [moveRing, aimRing] = stage.slice(-4, -2);
  expect(moveRing.visible && aimRing.visible).toBe(true);
  // 1 CSS px of canvas hangs past the left edge and 1/3 px past the top; a unit is 7/3 px.
  expect([moveRing.x, moveRing.y]).toEqual([Math.round(151 / (7 / 3)), Math.round((300 + 1 / 3) / (7 / 3))]);
  expect([aimRing.x, aimRing.y]).toEqual([Math.round(301 / (7 / 3)), Math.round((200 + 1 / 3) / (7 / 3))]);

  // In landscape the ring follows the new scale.
  screenW = 844;
  screenH = 390;
  window.dispatchEvent(new Event('resize'));
  now = play(now, 1);
  expect(aimRing.x).toBe(Math.round((300 + 1 / 3) / (7 / 3)));

  touch('pointerup', 1, 150, 300);
  touch('pointerup', 2, 300, 200);
  play(now, 1);
  expect(debug().sticks()).toEqual({ move: null, aim: null });
  expect(moveRing.visible || aimRing.visible).toBe(false);
});
