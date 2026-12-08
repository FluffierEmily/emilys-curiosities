// Runs one game: owns the game state, the Pixi scene, and input, and drives them with the loop.
import { Application, Container, Graphics, type GraphicsContext } from 'pixi.js';
import { createGame, idleInput, step, tuning, type GameState, type Input } from '../game';
import type { RunResult } from '../store';
import { STEP } from './clock';
import { installDebug, type XmasGameFrameTimes } from './debug';
import {
  COLORS,
  CURL_BUTTON,
  curledContext,
  GROUND_TILE,
  groundContext,
  playerContext,
  snowballContext,
  snowmanContext,
  STICK,
  stickBaseContext,
  stickRingContext,
  stickKnobContext,
} from './draw';
import { GLYPH_HEIGHT, textPixels } from './font';
import { Controls, type StickView } from './input';
import { startLoop } from './loop';
import { formatTime, interpolate, mod } from './math';
import { fitView, NO_INSETS, safeInsets, type Insets } from './view';

/** Pause on her last frame before the end screen, ms. */
export const OVER_DELAY_MS = 800;
/** Size of one HUD font pixel in base pixels. */
const FONT_SCALE = 2;
/** A body that moved farther than this in one step was placed, not walked: draw it unblended. */
const SNAP_DISTANCE = 16;
/** Window for the dev frame-rate and frame-time readings, ms. */
const FPS_WINDOW_MS = 3000;
/** HUD margin in from the safe edges, base pixels. */
const HUD_MARGIN = 4;
/** Health bar size, base pixels. */
const BAR_W = 52;
const BAR_H = 6;
/** Side of one dash charge pip, base pixels. */
const PIP = 6;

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
  // The view follows the screen; `layout` sets the real size before the first frame.
  let viewW = tuning.MAX_VIEW_SHORT;
  let viewH = tuning.MAX_VIEW_LONG;
  let safe: Insets = { ...NO_INSETS };
  await app.init({
    width: viewW,
    height: viewH,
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
    curled: curledContext(),
    snowman: snowmanContext(),
    snowball: snowballContext(tuning.SNOWBALL_RADIUS),
    stickBase: stickBaseContext(),
    stickRing: stickRingContext(),
    stickKnob: stickKnobContext(),
  };
  const ground = new Graphics(contexts.ground);
  const world = new Container();
  const bodies = new Container({ sortableChildren: true });
  const balls = new Container();
  // The dash trail and the push ring lie on the ground, under the bodies.
  const trail = new Graphics();
  const burst = new Graphics();
  world.addChild(trail, burst, bodies, balls);
  const player = new Graphics(contexts.player);
  bodies.addChild(player);
  const enemyPool: Graphics[] = [];
  const ballPool: Graphics[] = [];

  const health = new Graphics();
  const pips = new Graphics();
  const curlButton = new Graphics();
  const timer = new Graphics();
  const stick = new Container({ visible: false });
  const knob = new Graphics(contexts.stickKnob);
  stick.addChild(new Graphics(contexts.stickBase), knob);
  const aimStick = new Container({ visible: false });
  const aimKnob = new Graphics(contexts.stickKnob);
  aimStick.addChild(new Graphics(contexts.stickBase), aimKnob);
  // Faint rings where each joystick's thumb went down; the bases stay fixed.
  const moveRing = new Graphics({ context: contexts.stickRing, visible: false });
  const aimRing = new Graphics({ context: contexts.stickRing, visible: false });
  app.stage.addChild(ground, world, health, pips, curlButton, timer, moveRing, aimRing, stick, aimStick);
  // Contexts these graphics own. `destroy({ children: true })` keeps owned contexts, so the
  // teardown frees them itself.
  const ownedContexts = [trail, burst, health, pips, curlButton, timer].map((g) => g.context);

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
    return interpolate(lerped, prevX.get(id), prevY.get(id), x, y, alpha, SNAP_DISTANCE);
  }

  // One read per frame. Held values repeat in every step; a dash goes to the first step only.
  let lastInput: Input = idleInput();
  function update(steps: number): void {
    const held = controls.read();
    for (let i = 0; i < steps && state.phase === 'playing'; i++) {
      if (i === steps - 1) snapshot();
      lastInput = i === 0 ? held : { ...held, dash: false };
      step(state, lastInput, STEP);
    }
  }

  let dirty = true;
  let shownHealth = -1;
  let shownTime = '';
  let timerWidth = 0;
  let shownStick = '';
  let shownAim = '';
  let shownPips = '';
  let shownCurl = '';
  let trailShown = false;
  let burstShown = false;
  let facing = 1;
  // The curl button's centre, base pixels; `layout` sets it.
  let curlX = 0;
  let curlY = 0;
  let lastAlpha = 0;
  const renderTimes: number[] = [];
  const workAt: number[] = [];
  const workMs: number[] = [];

  function draw(alpha: number, steps: number, now: number): void {
    // A host that had no size at the first layout gets its fit at the first frame it has one,
    // so mouse aim and the curl button work without waiting for a resize.
    if (fitted === '') layout();
    lastAlpha = alpha;
    // Per-step work (counts, facing, tint, HUD) runs only when the state changed.
    const refresh = dirty || steps > 0;
    let changed = refresh;
    dirty = false;
    const p = state.player;
    const at = lerp(p.id, p.x, p.y, alpha);
    const cx = Math.round(at.x);
    const cy = Math.round(at.y);
    // Whole half sizes, so the world and the ground pattern round the same way.
    const halfW = Math.floor(viewW / 2);
    const halfH = Math.floor(viewH / 2);
    changed = place(world, halfW - cx, halfH - cy) || changed;
    place(ground, -mod(cx - halfW, GROUND_TILE), -mod(cy - halfH, GROUND_TILE));
    place(player, cx, cy);
    place(burst, cx, cy);

    if (refresh) {
      if (p.facingX > 0.01) facing = 1;
      else if (p.facingX < -0.01) facing = -1;
      const pose = p.curled ? contexts.curled : contexts.player;
      if (player.context !== pose) player.context = pose;
      // A dash stretches her along the ground.
      const dashing = p.dashTimer > 0;
      player.scale.x = facing * (dashing ? 1.25 : 1);
      player.scale.y = dashing ? 0.85 : 1;
      player.zIndex = p.y;
      // Flicker red while she takes damage.
      player.tint = p.hurtTimer > 0 && Math.floor(state.time * 12) % 2 === 0 ? COLORS.hurt : 0xffffff;
      drawBurst();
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
        g.tint = e.hitTimer > 0 ? COLORS.hit : 0xffffff;
      }
    });
    state.snowballs.forEach((b, i) => {
      const pos = lerp(b.id, b.x, b.y, alpha);
      changed = place(ballPool[i], pos.x, pos.y) || changed;
    });

    // Fading puffs behind her while she dashes.
    if (p.dashTimer > 0 || trailShown) {
      trail.clear();
      trailShown = p.dashTimer > 0;
      if (trailShown) {
        for (let k = 1; k <= 3; k++) {
          trail
            .circle(Math.round(cx - p.facingX * k * 5), Math.round(cy - p.facingY * k * 5), 4 - k)
            .fill({ color: COLORS.white, alpha: 0.9 - k * 0.2 })
            .stroke({ width: 1, color: COLORS.outline, alpha: 0.35 - k * 0.08 });
        }
      }
      changed = true;
    }

    const moveKey = stickKey(controls.stick(), knob, moveRing, screenFit);
    if (moveKey !== shownStick) {
      shownStick = moveKey;
      stick.visible = moveRing.visible = moveKey !== '';
      changed = true;
    }
    const aimKey = stickKey(controls.aimStick(), aimKnob, aimRing, screenFit);
    if (aimKey !== shownAim) {
      shownAim = aimKey;
      aimStick.visible = aimRing.visible = aimKey !== '';
      changed = true;
    }

    if (!changed) return;
    app.render();
    renderTimes.push(now);
    while (renderTimes.length > 0 && now - renderTimes[0] > FPS_WINDOW_MS) renderTimes.shift();
  }

  /** The push ring after a curl: it grows and fades over `CURL_BURST_DURATION`. */
  function drawBurst(): void {
    const p = state.player;
    const on = p.burstTimer > 0 && p.burstRadius > 0;
    if (!on && !burstShown) return;
    burstShown = on;
    burst.clear();
    if (!on) return;
    const t = 1 - p.burstTimer / tuning.CURL_BURST_DURATION;
    const r = Math.round(p.burstRadius * (0.4 + 0.6 * t));
    burst.circle(0, 0, r).fill({ color: COLORS.white, alpha: 0.25 * (1 - t) });
    burst.circle(0, 0, r).stroke({ width: 2, color: COLORS.outline, alpha: 0.6 * (1 - t) });
  }

  function drawHud(): void {
    const p = state.player;
    const hp = Math.max(0, Math.ceil(p.health));
    if (hp !== shownHealth) {
      shownHealth = hp;
      const w = 50;
      const filled = Math.round((w * hp) / p.maxHealth);
      health.clear();
      health.rect(0, 0, w + 2, 6).fill(COLORS.outline);
      health.rect(1, 1, w, 4).fill(COLORS.healthEmpty);
      if (filled > 0) health.rect(1, 1, filled, 4).fill(COLORS.red);
    }
    health.position.set(safe.left + HUD_MARGIN, safe.top + HUD_MARGIN);

    // Dash pips right of the health bar. The next charge fills from the bottom as it returns.
    const partial =
      p.dashCharges < p.maxDashCharges
        ? Math.floor((PIP - 2) * (1 - p.dashRecharge / tuning.DASH_RECHARGE))
        : 0;
    const pipKey = `${p.dashCharges},${p.maxDashCharges},${partial}`;
    if (pipKey !== shownPips) {
      shownPips = pipKey;
      pips.clear();
      for (let i = 0; i < p.maxDashCharges; i++) {
        const x = i * (PIP + 2);
        pips.rect(x, 0, PIP, PIP).fill(COLORS.outline);
        pips.rect(x + 1, 1, PIP - 2, PIP - 2).fill(COLORS.healthEmpty);
        if (i < p.dashCharges) pips.rect(x + 1, 1, PIP - 2, PIP - 2).fill(COLORS.dash);
        else if (i === p.dashCharges && partial > 0) {
          pips.rect(x + 1, PIP - 1 - partial, PIP - 2, partial).fill(COLORS.dash);
        }
      }
    }
    pips.position.set(safe.left + HUD_MARGIN + BAR_W + 3, safe.top + HUD_MARGIN);

    // The curl button: darker while held, with a red ring that fills with the charge.
    const held = p.curled || controls.curlPressed();
    const curlKey = `${held},${Math.round(p.curlCharge * 24)}`;
    if (curlKey !== shownCurl) {
      shownCurl = curlKey;
      const r = CURL_BUTTON.radius;
      curlButton.clear();
      curlButton.circle(0, 0, r).fill({ color: COLORS.outline, alpha: held ? 0.45 : 0.2 });
      curlButton.circle(0, 0, r).stroke({ width: 1, color: COLORS.outline, alpha: 0.6 });
      // A curled-up shape as the icon.
      curlButton.arc(0, 0, 4, Math.PI * 0.15, Math.PI * 1.85).stroke({ width: 2, color: COLORS.white });
      if (p.curlCharge > 0) {
        const end = -Math.PI / 2 + Math.PI * 2 * Math.min(1, p.curlCharge);
        curlButton.arc(0, 0, r - 1.5, -Math.PI / 2, end).stroke({ width: 2, color: COLORS.red });
      }
    }
    curlButton.position.set(curlX, curlY);
    const time = formatTime(state.time);
    if (time !== shownTime) {
      shownTime = time;
      const { pixels, width } = textPixels(time);
      timer.clear();
      for (const [x, y] of pixels) timer.rect(x * FONT_SCALE, y * FONT_SCALE, FONT_SCALE, FONT_SCALE);
      timer.fill(COLORS.outline);
      timerWidth = width * FONT_SCALE;
    }
    // Right-aligned, its middle level with the health bar's.
    timer.position.set(
      viewW - safe.right - HUD_MARGIN - timerWidth,
      safe.top + HUD_MARGIN + 3 - (GLYPH_HEIGHT * FONT_SCALE) / 2,
    );
  }

  function fps(): number {
    const n = renderTimes.length;
    const span = n > 1 ? renderTimes[n - 1] - renderTimes[0] : 0;
    return span > 0 ? ((n - 1) * 1000) / span : 0;
  }

  function measure(ms: number, now: number): void {
    workAt.push(now);
    workMs.push(ms);
    while (workAt.length > 0 && now - workAt[0] > FPS_WINDOW_MS) {
      workAt.shift();
      workMs.shift();
    }
  }

  function frameTimes(): XmasGameFrameTimes {
    const frames = workMs.length;
    let sum = 0;
    let max = 0;
    for (const ms of workMs) {
      sum += ms;
      max = Math.max(max, ms);
    }
    return { avgMs: frames > 0 ? sum / frames : 0, maxMs: max, frames };
  }

  // The canvas covers the whole host. A hidden probe padded by the safe-area insets tells
  // the HUD where the notch and the home bar are.
  const canvas = app.canvas;
  canvas.classList.add('game-canvas');
  host.appendChild(canvas);
  const probe = document.createElement('div');
  probe.className = 'game-safe';
  probe.setAttribute('aria-hidden', 'true');
  host.appendChild(probe);
  let fitted = '';
  // The canvas offset and scale on the host, CSS px, for placing the thumb rings.
  const screenFit = { left: 0, top: 0, scale: 1 };

  /** Refits the view to the host. The run goes on untouched; only the drawing follows. */
  function layout(): void {
    const w = host.clientWidth;
    const h = host.clientHeight;
    const fit = fitView(w, h, window.devicePixelRatio);
    // A hidden or collapsed host keeps the last fit.
    if (fit.width === 0 || fit.height === 0) return;
    const cs = getComputedStyle(probe);
    const insets: Insets = {
      top: parseFloat(cs.paddingTop) || 0,
      right: parseFloat(cs.paddingRight) || 0,
      bottom: parseFloat(cs.paddingBottom) || 0,
      left: parseFloat(cs.paddingLeft) || 0,
    };
    const nextSafe = safeInsets(fit, w, h, insets);
    const key = [fit.width, fit.height, fit.scale, fit.left, fit.top, ...Object.values(nextSafe)].join();
    if (key === fitted) return;
    fitted = key;
    if (fit.width !== viewW || fit.height !== viewH) {
      viewW = fit.width;
      viewH = fit.height;
      app.renderer.resize(viewW, viewH);
    }
    safe = nextSafe;
    screenFit.left = fit.left;
    screenFit.top = fit.top;
    screenFit.scale = fit.scale;
    canvas.style.width = `${viewW * fit.scale}px`;
    canvas.style.height = `${viewH * fit.scale}px`;
    canvas.style.left = `${fit.left}px`;
    canvas.style.top = `${fit.top}px`;
    const stickY = viewH - safe.bottom - STICK.bottom;
    stick.position.set(safe.left + STICK.side, stickY);
    aimStick.position.set(viewW - safe.right - STICK.side, stickY);
    curlX = safe.left + HUD_MARGIN + CURL_BUTTON.radius;
    curlY = safe.top + HUD_MARGIN + BAR_H + 4 + CURL_BUTTON.radius;
    // Her centre and the curl button in CSS px, for mouse aim and the button's touch area.
    controls.setLayout({
      centerX: fit.left + Math.floor(viewW / 2) * fit.scale,
      centerY: fit.top + Math.floor(viewH / 2) * fit.scale,
      curlX: fit.left + curlX * fit.scale,
      curlY: fit.top + curlY * fit.scale,
      curlRadius: (CURL_BUTTON.radius + CURL_BUTTON.reach) * fit.scale,
    });
    // Redraw now, in the same task as the resize, so no stretched or blank frame shows.
    shownHealth = -1;
    shownTime = '';
    shownPips = '';
    shownCurl = '';
    dirty = true;
    draw(lastAlpha, 0, performance.now());
  }
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(layout);
  observer?.observe(host);
  const viewport = window.visualViewport;
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);
  viewport?.addEventListener('resize', layout);
  layout();

  // Draw the first frame now, so the canvas is never blank.
  draw(0, 0, performance.now());
  const loop = startLoop(
    {
      update,
      draw,
      isOver: () => state.phase === 'over',
      onOver: () => onOver({ time: state.time, defeated: state.defeated }),
      measure,
    },
    OVER_DELAY_MS,
  );
  const removeDebug = import.meta.env.DEV
    ? installDebug(state, {
        fps,
        frame: frameTimes,
        view: () => ({ width: viewW, height: viewH }),
        input: () => ({ ...lastInput }),
        sticks: () => ({ move: controls.stick().start, aim: controls.aimStick().start }),
      })
    : null;

  let destroyed = false;
  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      loop.stop();
      removeDebug?.();
      observer?.disconnect();
      window.removeEventListener('resize', layout);
      window.removeEventListener('orientationchange', layout);
      viewport?.removeEventListener('resize', layout);
      controls.destroy();
      probe.remove();
      app.destroy({ removeView: true }, { children: true });
      for (const c of Object.values(contexts)) c.destroy();
      for (const c of ownedContexts) c.destroy();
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

/**
 * Moves a joystick knob to its offset and its ring under the thumb's start point.
 * Returns a key that changes when the overlay does.
 */
function stickKey(
  s: StickView,
  knob: Container,
  ring: Container,
  fit: { left: number; top: number; scale: number },
): string {
  if (!s.active || !s.start) return '';
  const kx = Math.round(s.knob.x * STICK.base);
  const ky = Math.round(s.knob.y * STICK.base);
  knob.position.set(kx, ky);
  const rx = Math.round((s.start.x - fit.left) / fit.scale);
  const ry = Math.round((s.start.y - fit.top) / fit.scale);
  ring.position.set(rx, ry);
  return `${kx},${ky},${rx},${ry}`;
}

/** Grows `pool` to at least `count` graphics in `parent`, and shows only the first `count`. */
function fillPool(pool: Graphics[], parent: Container, context: GraphicsContext, count: number): void {
  while (pool.length < count) pool.push(parent.addChild(new Graphics(context)));
  for (let i = 0; i < pool.length; i++) pool[i].visible = i < count;
}
