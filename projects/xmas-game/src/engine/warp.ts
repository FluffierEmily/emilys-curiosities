// The passage through a portal: the level that she leaves holds still while a whirl grows out of the
// portal and pulls her in. The levels change behind the whirl, and then it opens on the new one.
// It runs on the clock of the frames and not of the game, which holds still in the first half.
import { Container, Graphics, type GraphicsContext } from 'pixi.js';
import { PORTAL_MOUTH } from '../art/effects/portal';
import { COLORS } from './draw';

/** Milliseconds until the whirl covers the view, and then until it is open again. */
export const WARP_IN_MS = 650;
export const WARP_OUT_MS = 750;
/** Longest step of its clock, ms, so that the slow frame which draws the new level skips nothing. */
const FRAME_MAX_MS = 40;
/** How long she takes to land after the whirl starts to open, ms. */
const LAND_MS = 380;

/** The arms of the whirl, how far each winds round, in radians, and the points along each of its sides. */
const ARMS = 6;
const TWIST = 2.6;
const ARM_POINTS = 30;
/** Turns of the whirl, and of her, on the way in. */
const WHIRL_TURNS = 1.1;
const HER_TURNS = 2;
/** The streaks of light that rush along the whirl. */
const STREAKS = 36;

const DEEP = 0x2a1650;
const ARM_COLORS = [COLORS.portal, 0x5b2fa6] as const;
const EDGE_COLORS = [COLORS.portalGlow, COLORS.white, COLORS.gold] as const;

const easeIn = (t: number) => t * t * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** Past 1 and back: she lands with a small bounce. */
const easeBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const clamp = (t: number) => Math.min(1, Math.max(0, t));

export interface Warp {
  /** Lies over the world, under the HUD. */
  readonly layer: Container;
  /** She goes in at (x, y) and is pulled to (toX, toY), both in units of the view. */
  enter(her: GraphicsContext, x: number, y: number, toX: number, toY: number): void;
  /** Goes on to the half where the whirl opens. */
  open(): void;
  /** Ends it at once. */
  stop(): void;
  /** True while the level that she left holds still. */
  entering(): boolean;
  on(): boolean;
  /** Moves its clock on to `now`. While `held`, its time stands still. Returns whether it shows or just ended. */
  tick(now: number, held: boolean): boolean;
  draw(viewW: number, viewH: number): void;
  /** Her size as she lands: 1 when no whirl shows. */
  landing(): number;
  destroy(): void;
}

/** With `calm` nothing turns or grows: the view fades to violet and back. */
export function createWarp(calm: boolean): Warp {
  const layer = new Container();
  const whirl = layer.addChild(new Graphics());
  const her = layer.addChild(new Graphics());
  const contexts = [whirl.context, her.context];
  layer.visible = false;
  let phase: 'off' | 'in' | 'out' = 'off';
  let ms = 0;
  let last = 0;
  const from = { x: 0, y: 0 };
  const to = { x: 0, y: 0 };

  function begin(next: 'in' | 'out'): void {
    phase = next;
    ms = 0;
    layer.visible = true;
    her.visible = next === 'in' && !calm;
  }

  function end(): void {
    phase = 'off';
    layer.visible = false;
    whirl.clear();
  }

  /** The arms between the circles `inner` and `outer` round (x, y). They wind tighter toward the middle. */
  function drawArms(x: number, y: number, inner: number, outer: number, spin: number): void {
    const angleAt = (r: number) => spin + TWIST * Math.log((r + 14) / 14);
    for (let arm = 0; arm < ARMS; arm++) {
      const points: number[] = [];
      const side = (shift: number, k: number) => {
        const r = inner + (outer - inner) * (k / ARM_POINTS) ** 1.6;
        const a = angleAt(r) + ((arm + shift) / ARMS) * Math.PI * 2;
        points.push(x + Math.cos(a) * r, y + Math.sin(a) * r);
      };
      for (let k = 0; k <= ARM_POINTS; k++) side(0, k);
      for (let k = ARM_POINTS; k >= 0; k--) side(0.55, k);
      whirl.poly(points).fill(ARM_COLORS[arm % 2]!);
      // A line of light along the front of the arm.
      for (let k = 0; k <= ARM_POINTS; k++) {
        const px = points[2 * k]!;
        const py = points[2 * k + 1]!;
        if (k === 0) whirl.moveTo(px, py);
        else whirl.lineTo(px, py);
      }
      whirl.stroke({ width: 2, color: COLORS.portalGlow, alpha: 0.8 });
    }
  }

  /** Streaks along the rays from (x, y), between two circles. `run` moves them, inward when it falls. */
  function drawStreaks(x: number, y: number, inner: number, outer: number, run: number): void {
    for (let i = 0; i < STREAKS; i++) {
      const a = i * 2.4;
      const way = (((i * 0.37 + run) % 1) + 1) % 1;
      const r = inner + (outer - inner) * way * way;
      const length = 3 + 16 * way;
      const color = EDGE_COLORS[i % EDGE_COLORS.length]!;
      whirl.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r).lineTo(x + Math.cos(a) * (r + length), y + Math.sin(a) * (r + length));
      whirl.stroke({ width: i % 3 === 0 ? 2 : 1, color, alpha: 0.25 + 0.75 * way });
    }
  }

  function drawIn(t: number, viewW: number, viewH: number): void {
    // The middle of the whirl moves to the middle of the view, where the new level opens.
    const slide = easeIn(t);
    const x = to.x + (viewW / 2 - to.x) * slide;
    const y = to.y + (viewH / 2 - to.y) * slide;
    const cover = Math.hypot(viewW, viewH) / 2 + 24;
    const r = PORTAL_MOUTH + (cover - PORTAL_MOUTH) * easeIn(t);
    // Light is pulled in from round the portal before the whirl reaches it.
    drawStreaks(x, y, r, r + 90 * (1 - t) + 20, -3 * t);
    whirl.circle(x, y, r).fill(DEEP);
    drawArms(x, y, 0, r, t * WHIRL_TURNS * Math.PI * 2);
    drawStreaks(x, y, 0, r, -3 * t);
    whirl.circle(x, y, r).stroke({ width: 4, color: COLORS.portal });
    whirl.circle(x, y, r).stroke({ width: 2, color: COLORS.white });
    // She winds into the middle and gets small.
    const pull = clamp(t / 0.85);
    const reach = Math.hypot(from.x - to.x, from.y - to.y) + 12 * Math.sin(pull * Math.PI);
    const a = Math.atan2(from.y - to.y, from.x - to.x) + pull * pull * Math.PI * 2;
    const near = reach * (1 - pull);
    her.position.set(x + Math.cos(a) * near, y + Math.sin(a) * near);
    her.rotation = easeIn(pull) * HER_TURNS * Math.PI * 2;
    her.scale.x = her.scale.y = 1 - easeIn(pull);
  }

  function drawOut(t: number, viewW: number, viewH: number): void {
    const x = Math.floor(viewW / 2);
    const y = Math.floor(viewH / 2);
    const cover = Math.hypot(viewW, viewH) / 2 + 24;
    const hole = cover * easeOut(t) * clamp(t * 6);
    // A ring as wide as the view covers all but the hole.
    if (hole < cover) {
      whirl.circle(x, y, hole + cover / 2).stroke({ width: cover, color: DEEP });
      const spin = (WHIRL_TURNS + t * 0.8) * Math.PI * 2;
      drawArms(x, y, hole, Math.max(cover, hole + 1), spin);
      drawStreaks(x, y, hole, cover, 2 * t);
    }
    whirl.circle(x, y, hole).stroke({ width: 5, color: COLORS.portal });
    whirl.circle(x, y, hole).stroke({ width: 2, color: COLORS.white });
    // A second ring runs after the edge.
    if (t > 0.12) {
      const k = (t - 0.12) / 0.88;
      whirl.circle(x, y, cover * 0.7 * easeOut(k)).stroke({ width: 3, color: COLORS.portalGlow, alpha: 1 - k });
    }
  }

  return {
    layer,
    enter(context, x, y, toX, toY) {
      her.context = context;
      Object.assign(from, { x, y });
      Object.assign(to, { x: toX, y: toY });
      begin('in');
    },
    open: () => begin('out'),
    stop: end,
    entering: () => phase === 'in',
    on: () => phase !== 'off',
    tick(now, held) {
      const passed = Math.min(FRAME_MAX_MS, Math.max(0, now - last));
      last = now;
      if (phase === 'off') return false;
      if (!held) ms += passed;
      if (phase === 'in' && ms >= WARP_IN_MS) begin('out');
      else if (phase === 'out' && ms >= WARP_OUT_MS) end();
      return true;
    },
    draw(viewW, viewH) {
      if (phase === 'off') return;
      whirl.clear();
      const t = ms / (phase === 'in' ? WARP_IN_MS : WARP_OUT_MS);
      if (calm) whirl.rect(0, 0, viewW, viewH).fill({ color: DEEP, alpha: phase === 'in' ? t : 1 - t });
      else if (phase === 'in') drawIn(t, viewW, viewH);
      else drawOut(t, viewW, viewH);
    },
    landing: () => (phase !== 'out' || calm ? 1 : Math.max(0, easeBack(clamp(ms / LAND_MS)))),
    destroy() {
      for (const c of contexts) c.destroy();
    },
  };
}
