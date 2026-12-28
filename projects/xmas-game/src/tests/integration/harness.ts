// Runs the real engine, input code, loop, and game logic for integration tests. The drawing
// layer is the Pixi stub, and the test drives time. Each test file mocks Pixi first:
//   vi.mock('pixi.js', () => import('../engine/pixi-stub'));
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import type { XmasGameDebug } from '../../engine/debug';
import { startEngine, type Engine, type EngineOptions } from '../../engine/engine';
import { giveItem, levelOf, tuning, type Chest, type GameState, type ItemId, type Snowman, type Treat } from '../../game';
import { resetPixi } from '../engine/pixi-stub';

/** One step in ms; each frame of `advance` runs one step. */
export const FRAME_MS = STEP * 1000;
/** A phone in portrait and in landscape, CSS px. */
export const PORTRAIT = { width: 390, height: 844 } as const;
export const LANDSCAPE = { width: 844, height: 390 } as const;
/** Device pixels per CSS pixel, as on the playtest phone. */
const DPR = 3;
/** The seed of every run, so spawns and other draws repeat. */
export const SEED = 7;

export interface HarnessOptions {
  /** Screen size, CSS px. Portrait by default. */
  screen?: { width: number; height: number };
  /** Clears snowmen, snowballs, chests, and treats and stops spawning, so a test adds only what it needs. True by default. */
  isolate?: boolean;
  /**
   * Keeps the real level and her at its arrival spot. By default the harness puts her at (0, 0) and
   * breaks every obstacle of the level, so that a test finds open ground at fixed positions.
   */
  level?: boolean;
  /** The engine's reports and hints. Each callback does nothing by default. */
  callbacks?: Partial<Pick<EngineOptions, 'onOver' | 'onPause' | 'onLapOne' | 'onItem' | 'onHunter' | 'onProgress' | 'hints' | 'audio'>>;
}

export interface Harness {
  /** The live game state. A test may set it up, but reads it after `advance`. */
  readonly state: GameState;
  /** The engine's handle: `setPaused` and `end`. */
  readonly engine: Engine;
  /** Hides or shows the page and fires the visibility event. */
  setHidden(hidden: boolean): void;
  /** The dev handle: the last input, the joysticks, and the curl button. */
  readonly debug: XmasGameDebug;
  /** The test clock, ms. */
  now(): number;
  /** Runs frames of one step each until `seconds` have passed. */
  advance(seconds: number): void;
  /** Runs one slow frame that simulates `steps` steps at once (at most 15). */
  slowFrame(steps: number): void;
  /** Slides a left-half thumb fully toward (`dx`, `dy`) for `seconds`, then lifts it. */
  walk(dx: number, dy: number, seconds: number): void;
  /** Touch pointer events at CSS px from the screen's top-left. */
  touchDown(id: number, x: number, y: number): void;
  touchMove(id: number, x: number, y: number): void;
  touchUp(id: number, x: number, y: number): void;
  touchCancel(id: number): void;
  /** A quick tap: down, `ms` on the clock, up, without running frames. */
  tap(id: number, x: number, y: number, ms?: number): void;
  keyDown(code: string): void;
  keyUp(code: string): void;
  mouseMove(x: number, y: number): void;
  /** Turns or resizes the screen, CSS px, and fires the resize event. */
  setScreen(width: number, height: number): void;
  /** Sets the safe-area insets, CSS px, and fires the resize event. */
  setSafeArea(insets: { top?: number; right?: number; bottom?: number; left?: number }): void;
  /** Her centre on the screen, CSS px. */
  center(): { x: number; y: number };
  /** A point inside the pause button's touch area, CSS px, with no safe-area insets. */
  pauseButton(): { x: number; y: number };
  /** The curl button's centre and touch radius on the screen, CSS px. */
  curlButton(): { x: number; y: number; radius: number };
  /** Removes every snowman, snowball, chest, and treat, and stops snowmen and chests from spawning. */
  isolate(): void;
  /** Adds one snowman at world position (`x`, `y`). Its health is high, so snowballs don't end it. */
  placeSnowman(x: number, y: number, health?: number): Snowman;
  /** Adds one chest at world position (`x`, `y`). */
  placeChest(x: number, y: number): Chest;
  /** Adds one healing treat at world position (`x`, `y`). */
  placeTreat(x: number, y: number): Treat;
  /** Gives her one copy of an item through the game's own `giveItem`. */
  giveItem(id: ItemId): void;
  /**
   * Sets the random state to the first one from which `roll` succeeds, so that a chance
   * comes out the way the test needs. `roll` gets a scratch copy of the state to draw from.
   */
  rigRandom(roll: (scratch: GameState) => boolean): void;
  destroy(): void;
}

/** Starts a run. Call `destroy` after the test; `afterEach(stopHarness)` does it too. */
export async function startHarness(options: HarnessOptions = {}): Promise<Harness> {
  stopHarness();
  resetPixi();
  let clock = 1000;
  let queued: FrameRequestCallback | null = null;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    queued = cb;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    queued = null;
  });
  vi.stubGlobal('devicePixelRatio', DPR);
  vi.spyOn(performance, 'now').mockImplementation(() => clock);

  let screenW: number = options.screen?.width ?? PORTRAIT.width;
  let screenH: number = options.screen?.height ?? PORTRAIT.height;
  const host = document.createElement('div');
  Object.defineProperty(host, 'clientWidth', { configurable: true, get: () => screenW });
  Object.defineProperty(host, 'clientHeight', { configurable: true, get: () => screenH });
  host.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: screenW, bottom: screenH, width: screenW, height: screenH, x: 0, y: 0 }) as DOMRect;
  document.body.appendChild(host);

  // Set by the engine's `inspect` hook; the cast keeps TS from narrowing it to null.
  let state = null as GameState | null;
  let engine: Engine | null = null;
  try {
    engine = await startEngine(host, {
      signal: new AbortController().signal,
      onOver: () => {},
      ...options.callbacks,
      seed: SEED,
      inspect: (s) => (state = s),
    });
  } finally {
    // The run is torn down by `stopHarness` even when a check fails.
    current = () => {
      engine?.destroy();
      host.remove();
      delete (document as { hidden?: boolean }).hidden;
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    };
  }
  if (!engine || !state) throw new Error('the engine did not start');
  const run: GameState = state;
  const live: Engine = engine;
  const debug = window.__xmasGame!;

  function frame(): void {
    clock += FRAME_MS;
    const cb = queued;
    queued = null;
    cb?.(clock);
  }
  // The first frame only starts the clock; it runs no step.
  frame();

  function pointer(type: string, id: number, x: number, y: number, pointerType = 'touch'): void {
    const e = new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: id,
      pointerType,
      clientX: x,
      clientY: y,
    });
    Object.defineProperty(e, 'timeStamp', { value: clock });
    host.dispatchEvent(e);
  }
  function key(type: 'keydown' | 'keyup', code: string): void {
    window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
  }
  function probe(): HTMLElement {
    return host.querySelector<HTMLElement>('.game-safe')!;
  }
  /** CSS px per world unit and the canvas offset, from the canvas style the engine set. */
  function fit(): { left: number; top: number; scale: number } {
    const canvas = host.querySelector('canvas')!;
    return {
      left: parseFloat(canvas.style.left),
      top: parseFloat(canvas.style.top),
      scale: parseFloat(canvas.style.width) / debug.state().viewWidth,
    };
  }
  function isolate(): void {
    run.enemies.length = 0;
    run.snowballs.length = 0;
    run.chests.length = 0;
    run.treats.length = 0;
    run.spawnBudget = -Infinity;
    run.chestTimer = Infinity;
    run.hunterMarks = tuning.HUNTER_TIMES.length;
  }
  if (!options.level) {
    run.player.x = 0;
    run.player.y = 0;
    run.broken.push(...levelOf(run).obstacles.map((o) => o.id));
  }
  if (options.isolate ?? true) isolate();
  function advance(seconds: number): void {
    const frames = Math.round(seconds / STEP);
    for (let i = 0; i < frames; i++) frame();
  }

  return {
    state: run,
    engine: live,
    setHidden(hidden) {
      // An own property shadows the document's getter; the teardown deletes it.
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
      document.dispatchEvent(new Event('visibilitychange'));
    },
    debug,
    now: () => clock,
    advance,
    slowFrame(steps) {
      clock += FRAME_MS * (steps - 1);
      frame();
    },
    walk(dx, dy, seconds) {
      const x = screenW * 0.25;
      const y = screenH * 0.6;
      const d = Math.hypot(dx, dy) || 1;
      pointer('pointerdown', 7, x, y);
      pointer('pointermove', 7, x + (dx / d) * 60, y + (dy / d) * 60);
      advance(seconds);
      pointer('pointerup', 7, x, y);
    },
    touchDown: (id, x, y) => pointer('pointerdown', id, x, y),
    touchMove: (id, x, y) => pointer('pointermove', id, x, y),
    touchUp: (id, x, y) => pointer('pointerup', id, x, y),
    touchCancel: (id) => pointer('pointercancel', id, 0, 0),
    tap(id, x, y, ms = 50) {
      pointer('pointerdown', id, x, y);
      clock += ms;
      pointer('pointerup', id, x, y);
    },
    keyDown: (code) => key('keydown', code),
    keyUp: (code) => key('keyup', code),
    mouseMove: (x, y) => pointer('pointermove', 1, x, y, 'mouse'),
    setScreen(width, height) {
      screenW = width;
      screenH = height;
      window.dispatchEvent(new Event('resize'));
    },
    setSafeArea(insets) {
      const p = probe();
      p.style.paddingTop = `${insets.top ?? 0}px`;
      p.style.paddingRight = `${insets.right ?? 0}px`;
      p.style.paddingBottom = `${insets.bottom ?? 0}px`;
      p.style.paddingLeft = `${insets.left ?? 0}px`;
      window.dispatchEvent(new Event('resize'));
    },
    center() {
      const f = fit();
      const { viewWidth, viewHeight } = debug.state();
      return { x: f.left + Math.floor(viewWidth / 2) * f.scale, y: f.top + Math.floor(viewHeight / 2) * f.scale };
    },
    pauseButton() {
      // The button sits 4 units in from the upper-right safe corner, 6 units in radius, and its
      // touch area reaches 10 units: 11 units in from the view's corner is inside it.
      const f = fit();
      const { viewWidth } = debug.state();
      return { x: f.left + (viewWidth - 11) * f.scale, y: f.top + 11 * f.scale };
    },
    curlButton() {
      const f = fit();
      const b = debug.curlButton();
      return { x: f.left + b.x * f.scale, y: f.top + b.y * f.scale, radius: b.radius * f.scale };
    },
    isolate,
    placeSnowman(x, y, health = 1000) {
      const e: Snowman = {
        id: run.nextId++,
        x,
        y,
        radius: tuning.SNOWMAN_RADIUS,
        health,
        maxHealth: health,
        facingX: 0,
        facingY: 0,
        hitTimer: 0,
        throwTimer: 0,
        kind: 'snowman',
      };
      run.enemies.push(e);
      return e;
    },
    placeChest(x, y) {
      const c: Chest = { id: run.nextId++, x, y, radius: tuning.CHEST_RADIUS };
      run.chests.push(c);
      return c;
    },
    placeTreat(x, y) {
      const t: Treat = { id: run.nextId++, x, y, radius: tuning.TREAT_RADIUS, heal: tuning.TREAT_HEAL, life: tuning.TREAT_LIFE };
      run.treats.push(t);
      return t;
    },
    giveItem: (id) => giveItem(run, id),
    rigRandom(roll) {
      for (let rng = 1; rng < 1_000_000; rng++) {
        if (roll({ ...run, rng })) {
          run.rng = rng;
          return;
        }
      }
      throw new Error('no random state makes the roll succeed');
    },
    destroy: stopHarness,
  };
}

let current: (() => void) | null = null;

/** Ends the running harness, if any. */
export function stopHarness(): void {
  const stop = current;
  current = null;
  stop?.();
}
