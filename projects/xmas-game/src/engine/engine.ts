// Runs one game: owns the game state, the Pixi scene, and input, and drives them with the loop.
import { Application, Container, Graphics, type GraphicsContext } from 'pixi.js';
import { createGame, step, tuning, VIEW_HEIGHT, VIEW_WIDTH, type GameState } from '../game';
import type { RunResult } from '../store';
import { STEP } from './clock';
import { installDebug } from './debug';
import {
  COLORS,
  GROUND_TILE,
  groundContext,
  playerContext,
  snowballContext,
  snowmanContext,
  STICK,
  stickBaseContext,
  stickKnobContext,
} from './draw';
import { GLYPH_HEIGHT, textPixels } from './font';
import { Controls } from './input';
import { startLoop } from './loop';
import { fitScale, formatTime, mod } from './math';

/** Pause on her last frame before the end screen, ms. */
export const OVER_DELAY_MS = 800;
/** Size of one HUD font pixel in base pixels. */
const FONT_SCALE = 2;
/** A body that moved farther than this in one step was placed, not walked: draw it unblended. */
const SNAP_DISTANCE = 16;
/** Window for the dev frame-rate reading, ms. */
const FPS_WINDOW_MS = 3000;
const HALF_W = VIEW_WIDTH / 2;
const HALF_H = VIEW_HEIGHT / 2;

export interface EngineOptions {
  /** Aborting before Pixi finishes starting makes `startEngine` clean up and return null. */
  signal: AbortSignal;
  /** Called once, a moment after her health reaches zero. */
  onOver: (result: RunResult) => void;
  seed?: number;
}

export interface Engine {
  /** Stops the loop, removes listeners and the canvas, and frees Pixi. Safe to call twice. */
  destroy(): void;
}

/** Starts a run drawn into a new canvas inside `host`. */
export async function startEngine(host: HTMLElement, options: EngineOptions): Promise<Engine | null> {
  const { signal, onOver } = options;
  const app = new Application();
  await app.init({
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
    resolution: 1,
    autoDensity: false,
    antialias: false,
    roundPixels: true,
    background: COLORS.snow,
    autoStart: false,
    preference: 'webgl',
  });
  if (signal.aborted) {
    app.destroy({ removeView: true }, { children: true });
    return null;
  }

  const state: GameState = createGame(options.seed ?? (Math.random() * 2 ** 32) | 0);
  const controls = new Controls(host);

  // Scene: ground, then the world (bodies sorted by y, snowballs on top), then the HUD.
  const contexts = {
    ground: groundContext(),
    player: playerContext(),
    snowman: snowmanContext(),
    snowball: snowballContext(tuning.SNOWBALL_RADIUS),
    stickBase: stickBaseContext(),
    stickKnob: stickKnobContext(),
  };
  const ground = new Graphics(contexts.ground);
  const world = new Container();
  const bodies = new Container({ sortableChildren: true });
  const balls = new Container();
  world.addChild(bodies, balls);
  const player = new Graphics(contexts.player);
  bodies.addChild(player);
  const enemyPool: Graphics[] = [];
  const ballPool: Graphics[] = [];

  const health = new Graphics();
  const timer = new Graphics();
  const stick = new Container({ visible: false });
  stick.position.set(STICK.x, STICK.y);
  const knob = new Graphics(contexts.stickKnob);
  stick.addChild(new Graphics(contexts.stickBase), knob);
  app.stage.addChild(ground, world, health, timer, stick);

  // Positions before the latest step, keyed by body id, for drawing between steps.
  const prevX = new Map<number, number>();
  const prevY = new Map<number, number>();
  const lerped = { x: 0, y: 0 };

  function snapshot(): void {
    prevX.clear();
    prevY.clear();
    const keep = (b: { id: number; x: number; y: number }) => {
      prevX.set(b.id, b.x);
      prevY.set(b.id, b.y);
    };
    keep(state.player);
    state.enemies.forEach(keep);
    state.snowballs.forEach(keep);
  }

  /** Sets `lerped` to the body's position `alpha` of the way from its previous step. */
  function lerp(id: number, x: number, y: number, alpha: number): typeof lerped {
    const ox = prevX.get(id);
    const oy = prevY.get(id);
    if (ox === undefined || oy === undefined || Math.abs(x - ox) > SNAP_DISTANCE || Math.abs(y - oy) > SNAP_DISTANCE) {
      lerped.x = x;
      lerped.y = y;
    } else {
      lerped.x = ox + (x - ox) * alpha;
      lerped.y = oy + (y - oy) * alpha;
    }
    return lerped;
  }

  function update(steps: number): void {
    const input = controls.read();
    for (let i = 0; i < steps && state.phase === 'playing'; i++) {
      if (i === steps - 1) snapshot();
      step(state, input, STEP);
    }
  }

  let dirty = true;
  let shownHealth = -1;
  let shownTime = '';
  let shownStick = '';
  let facing = 1;
  const renderTimes: number[] = [];

  function draw(alpha: number, steps: number, now: number): void {
    // Per-step work (counts, facing, tint, HUD) runs only when the state changed.
    const refresh = dirty || steps > 0;
    let changed = refresh;
    dirty = false;
    const p = state.player;
    const at = lerp(p.id, p.x, p.y, alpha);
    const cx = Math.round(at.x);
    const cy = Math.round(at.y);
    changed = place(world, HALF_W - cx, HALF_H - cy) || changed;
    place(ground, -mod(cx - HALF_W, GROUND_TILE), -mod(cy - HALF_H, GROUND_TILE));
    place(player, cx, cy);

    if (refresh) {
      if (p.facingX > 0.01) facing = 1;
      else if (p.facingX < -0.01) facing = -1;
      player.scale.x = facing;
      player.zIndex = p.y;
      // Flicker red while she takes damage.
      player.tint = p.hurtTimer > 0 && Math.floor(state.time * 12) % 2 === 0 ? COLORS.hurt : 0xffffff;
      fillPool(enemyPool, bodies, contexts.snowman, state.enemies.length);
      fillPool(ballPool, balls, contexts.snowball, state.snowballs.length);
      drawHud();
    }

    state.enemies.forEach((e, i) => {
      const g = enemyPool[i];
      const pos = lerp(e.id, e.x, e.y, alpha);
      changed = place(g, pos.x, pos.y) || changed;
      if (refresh) {
        g.scale.x = e.facingX < 0 ? -1 : 1;
        g.zIndex = e.y;
      }
    });
    state.snowballs.forEach((b, i) => {
      const pos = lerp(b.id, b.x, b.y, alpha);
      changed = place(ballPool[i], pos.x, pos.y) || changed;
    });

    const s = controls.stick();
    const kx = Math.round(s.knob.x * STICK.base);
    const ky = Math.round(s.knob.y * STICK.base);
    const stickKey = s.active ? `${kx},${ky}` : '';
    if (stickKey !== shownStick) {
      shownStick = stickKey;
      stick.visible = s.active;
      knob.position.set(kx, ky);
      changed = true;
    }

    if (!changed) return;
    app.render();
    renderTimes.push(now);
    while (renderTimes.length > 0 && now - renderTimes[0] > FPS_WINDOW_MS) renderTimes.shift();
  }

  function drawHud(): void {
    const p = state.player;
    const hp = Math.max(0, Math.ceil(p.health));
    if (hp !== shownHealth) {
      shownHealth = hp;
      const w = 50;
      const filled = Math.round((w * hp) / p.maxHealth);
      health.clear();
      health.rect(4, 4, w + 2, 6).fill(COLORS.outline);
      health.rect(5, 5, w, 4).fill(COLORS.healthEmpty);
      if (filled > 0) health.rect(5, 5, filled, 4).fill(COLORS.red);
    }
    const time = formatTime(state.time);
    if (time !== shownTime) {
      shownTime = time;
      const { pixels, width } = textPixels(time);
      const x0 = VIEW_WIDTH - 4 - width * FONT_SCALE;
      const y0 = 7 - (GLYPH_HEIGHT * FONT_SCALE) / 2;
      timer.clear();
      for (const [x, y] of pixels) timer.rect(x0 + x * FONT_SCALE, y0 + y * FONT_SCALE, FONT_SCALE, FONT_SCALE);
      timer.fill(COLORS.outline);
    }
  }

  function fps(): number {
    const n = renderTimes.length;
    const span = n > 1 ? renderTimes[n - 1] - renderTimes[0] : 0;
    return span > 0 ? ((n - 1) * 1000) / span : 0;
  }

  // Fit the canvas into the host's content box (inside the safe-area padding).
  const canvas = app.canvas;
  canvas.classList.add('game-canvas');
  host.appendChild(canvas);
  function layout(): void {
    const cs = getComputedStyle(host);
    const w = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = host.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const scale = fitScale(w, h, window.devicePixelRatio);
    canvas.style.width = `${VIEW_WIDTH * scale}px`;
    canvas.style.height = `${VIEW_HEIGHT * scale}px`;
    dirty = true;
  }
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(layout);
  observer?.observe(host);
  window.addEventListener('resize', layout);
  layout();

  // Draw the first frame now, so the canvas is never blank.
  draw(0, 0, performance.now());
  const loop = startLoop(
    {
      update,
      draw,
      isOver: () => state.phase === 'over',
      onOver: () => onOver({ time: state.time, defeated: state.defeated }),
    },
    OVER_DELAY_MS,
  );
  const removeDebug = import.meta.env.DEV ? installDebug(state, fps) : null;

  let destroyed = false;
  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      loop.stop();
      removeDebug?.();
      observer?.disconnect();
      window.removeEventListener('resize', layout);
      controls.destroy();
      app.destroy({ removeView: true }, { children: true });
      for (const c of Object.values(contexts)) c.destroy();
    },
  };
}

/** Moves `c` to the rounded position. Returns whether it moved. */
function place(c: Container, x: number, y: number): boolean {
  const nx = Math.round(x);
  const ny = Math.round(y);
  if (c.x === nx && c.y === ny) return false;
  c.position.set(nx, ny);
  return true;
}

/** Grows `pool` to at least `count` graphics in `parent`, and shows only the first `count`. */
function fillPool(pool: Graphics[], parent: Container, context: GraphicsContext, count: number): void {
  while (pool.length < count) pool.push(parent.addChild(new Graphics(context)));
  for (let i = 0; i < pool.length; i++) pool[i].visible = i < count;
}
