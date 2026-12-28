// What celebrates a new item: the power surge round her, and the sparkle round the item's banner.
// Every shape follows from the seconds since it began, so a pause holds it and nothing piles up.
import { Graphics, type Container } from 'pixi.js';
import type { Tier } from '../game';
import { COLORS } from './draw';
import { place } from './pool';

/** The colors of what an item throws, by its tier. The first one is the main color. */
export const TIER_COLORS: Record<Tier, readonly [number, number, number]> = {
  common: [COLORS.gold, COLORS.arrow, COLORS.red],
  rare: [COLORS.dash, COLORS.shield, 0x2a5fb0],
  legendary: [COLORS.gold, COLORS.arrow, COLORS.red],
};

/** The colors of what flies round the banner of the open portal. */
export const PORTAL_COLORS = [COLORS.portal, COLORS.portalGlow, COLORS.gold] as const;
/** Seconds of the flash when the portal opens, and of one pulse of the glow after it. Slow enough to be safe for the eye. */
const PORTAL_FLASH = 0.5;
const PORTAL_PULSE = 0.8;
/** The bands of the glow at the edge of the screen, and the width of one, in units. */
const GLOW_BANDS = 5;
const GLOW_WIDTH = 4;

/** Seconds of the whole surge, of the column's rise and of its fall at the end, and of each ring. */
export const SURGE_SECONDS = 1.1;
const COLUMN_RISE = 0.1;
const COLUMN_FALL = 0.45;
const RING_SECONDS = 0.6;
/** The seconds at which the rings of the shock wave start, and how far they reach, in units. */
const RINGS = [
  { from: 0.06, reach: 92, width: 6 },
  { from: 0.18, reach: 66, width: 3 },
];
/** Height of a ring against its width: the wave runs over the ground, seen at a slant. */
const GROUND_SLANT = 0.62;
/** Half the width of the column, and its height, past the top of the tallest view. */
const COLUMN_HALF = 13;
const COLUMN_HEIGHT = 230;
/** Her feet, under her middle, in units. */
const FEET = 6;
/** The bolts round her, and how many times a second they change. */
const BOLTS = 5;
const BOLT_RATE = 14;
/** The motes that shoot up the column. */
const MOTES = 16;

/** Bits of confetti, and the seconds that they fly at most. */
const CONFETTI = 56;
const CONFETTI_SECONDS = 1.3;
const CONFETTI_FALL = 55;
/** The stars that twinkle round the banner, the seconds of one twinkle, and how far out they lie. */
const TWINKLES = 12;
const TWINKLE_SECONDS = 0.7;
const TWINKLE_REACH = 9;

/** A fixed number in [0, 1) for each `n`, so that a frame can be drawn from its time alone. */
function chance(n: number): number {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
}

/** Fast at first, then slower. */
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** A star with arms `size` long, a white heart, and a dark edge, so that it shows on snow. */
function star(g: Graphics, x: number, y: number, size: number, color: number, alpha: number): void {
  if (size > 0) {
    g.rect(x - size - 1, y - 1, 2 * size + 3, 3).rect(x - 1, y - size - 1, 3, 2 * size + 3).fill({ color: COLORS.bannerDark, alpha: 0.7 * alpha });
    g.rect(x - size, y, 2 * size + 1, 1).rect(x, y - size, 1, 2 * size + 1).fill({ color, alpha });
  }
  g.rect(x, y, 1, 1).fill({ color: COLORS.white, alpha });
}

export interface Surge {
  /** The shock wave: it lies on the ground and stays where she took the item. */
  readonly wave: Graphics;
  /** The bolts and the motes, over the bodies. */
  readonly front: Graphics;
  /** Starts it, `delay` seconds after the next draw. */
  start(tier: Tier, delay?: number): void;
  /** Draws the surge at `time`, seconds of the game. */
  draw(time: number): void;
  /** Keeps the light on her in every frame: she is drawn at (x, y), and sorted with the bodies by `depth`. */
  follow(x: number, y: number, depth: number): void;
  /** True while it shows. */
  on(): boolean;
  clear(): void;
  destroy(): void;
}

/**
 * The surge when she takes an item: a column of light on her, a shock wave from her feet, and
 * bolts round her. With `calm` only the column shows, and it fades slowly. The column goes into
 * `bodies`, right behind her, so that she stands in the light and stays clear to see.
 */
export function createSurge(bodies: Container, calm: boolean): Surge {
  const wave = new Graphics();
  const front = new Graphics();
  const column = bodies.addChild(new Graphics({ visible: false }));
  const contexts = [wave.context, front.context, column.context];
  let colors = TIER_COLORS.common;
  /** Game time of the start. NaN until the first draw after `start`, which also fixes the place of the wave. */
  let since = -Infinity;
  let wait = 0;
  let shown = false;

  function wipe(): void {
    for (const g of [wave, front, column]) g.clear();
    shown = column.visible = false;
  }

  function drawColumn(t: number): void {
    const rise = calm ? 1 : Math.min(1, t / COLUMN_RISE);
    const fall = Math.min(1, (SURGE_SECONDS - t) / COLUMN_FALL);
    const height = COLUMN_HEIGHT * easeOut(rise);
    // It narrows to a thread as it goes. In calm it only fades.
    const wide = calm ? 1 : easeOut(rise) * fall;
    const bands = [
      { half: COLUMN_HALF, color: colors[0], alpha: 0.28 },
      { half: COLUMN_HALF * 0.68, color: colors[1], alpha: 0.35 },
      { half: COLUMN_HALF * 0.4, color: COLORS.white, alpha: 0.75 },
    ];
    // The pool of light at her feet.
    column.ellipse(0, FEET, COLUMN_HALF * 1.7 * wide, COLUMN_HALF * 0.8 * wide).fill({ color: colors[0], alpha: 0.4 * fall });
    column.ellipse(0, FEET, COLUMN_HALF * 1.1 * wide, COLUMN_HALF * 0.5 * wide).fill({ color: COLORS.white, alpha: 0.6 * fall });
    for (const b of bands) {
      const half = Math.max(1, Math.round(b.half * wide));
      column.rect(-half, FEET - height, 2 * half, height).fill({ color: b.color, alpha: b.alpha * fall });
    }
  }

  function drawWave(t: number): void {
    for (const ring of RINGS) {
      const k = (t - ring.from) / RING_SECONDS;
      if (k <= 0 || k >= 1) continue;
      const r = 8 + (ring.reach - 8) * easeOut(k);
      const left = 1 - k;
      wave.ellipse(0, FEET, r, r * GROUND_SLANT).fill({ color: colors[0], alpha: 0.14 * left });
      wave.ellipse(0, FEET, r, r * GROUND_SLANT).stroke({ width: ring.width + 2, color: colors[0], alpha: Math.min(1, 1.5 * left) });
      wave.ellipse(0, FEET, r, r * GROUND_SLANT).stroke({ width: Math.max(1, ring.width / 2), color: COLORS.white, alpha: left });
    }
  }

  function drawFront(t: number): void {
    const left = 1 - t / SURGE_SECONDS;
    // Motes shoot up the column, each as a short streak.
    for (let i = 0; i < MOTES; i++) {
      const age = t - chance(i) * 0.45;
      const life = 0.35 + 0.3 * chance(i + 50);
      if (age <= 0 || age >= life) continue;
      const x = Math.round((chance(i + 100) * 2 - 1) * (COLUMN_HALF + 4));
      const y = Math.round(FEET - age * (90 + 90 * chance(i + 150)));
      front.rect(x, y, 1, 3 + Math.round(4 * chance(i + 200))).fill({ color: i % 2 === 0 ? COLORS.white : colors[i % 3]!, alpha: 1 - age / life });
    }
    // Bolts jump round her: a jagged way outward, new at each beat.
    const beat = Math.floor(t * BOLT_RATE);
    if (left < 0.3) return;
    for (let i = 0; i < BOLTS; i++) {
      const n = beat * BOLTS + i;
      const angle = ((i + chance(n)) / BOLTS) * Math.PI * 2;
      const points: [number, number][] = [];
      for (let k = 0; k <= 4; k++) {
        const r = 9 + k * (3.5 + 2 * chance(n + 300));
        const a = angle + (k === 0 ? 0 : (chance(n * 7 + k) - 0.5) * 0.7);
        points.push([Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r * 0.85)]);
      }
      const trace = () => points.forEach(([x, y], k) => (k === 0 ? front.moveTo(x, y) : front.lineTo(x, y)));
      trace();
      front.stroke({ width: 3, color: colors[0], alpha: 0.7 * left });
      trace();
      front.stroke({ width: 1, color: COLORS.white, alpha: Math.min(1, 1.5 * left) });
    }
  }

  return {
    wave,
    front,
    start(tier, delay = 0) {
      wait = delay;
      colors = TIER_COLORS[tier];
      since = NaN;
    },
    draw(time) {
      if (Number.isNaN(since)) {
        since = time + wait;
        place(wave, front.x, front.y);
      }
      const t = time - since;
      if (t < 0) {
        if (shown) wipe();
        return;
      }
      if (t >= SURGE_SECONDS) {
        if (shown) wipe();
        return;
      }
      wipe();
      shown = column.visible = true;
      drawColumn(t);
      if (calm) return;
      drawWave(t);
      drawFront(t);
    },
    follow(x, y, depth) {
      place(front, x, y);
      place(column, x, y);
      column.zIndex = depth - 0.01;
    },
    on: () => shown,
    clear() {
      since = -Infinity;
      wipe();
    },
    destroy() {
      for (const c of contexts) c.destroy();
    },
  };
}

/** A box on the screen, in units. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Draws the sparkle round the banner of an item or of the open portal, `t` seconds after it came: confetti bursts out
 * from behind it, and stars twinkle round its edge for as long as it shows. With `calm` nothing
 * flies.
 */
export function drawSparkle(g: Graphics, box: Box, t: number, colors: readonly [number, number, number], calm: boolean): void {
  g.clear();
  const midX = box.x + box.width / 2;
  const midY = box.y + box.height / 2;
  for (let i = 0; !calm && i < CONFETTI; i++) {
    const life = CONFETTI_SECONDS * (0.6 + 0.4 * chance(i + 400));
    if (t >= life) continue;
    const angle = ((i + chance(i)) / CONFETTI) * Math.PI * 2;
    const speed = 0.6 + 0.8 * chance(i + 450);
    // It starts just inside the box, behind the banner, and flies out from there.
    const way = (1 - Math.exp(-4 * t)) / 4;
    const x = Math.round(midX + Math.cos(angle) * (box.width * 0.42 + 130 * speed * way));
    const y = Math.round(midY + Math.sin(angle) * (box.height * 0.42 + 95 * speed * way) + (CONFETTI_FALL * t * t) / 2);
    const alpha = Math.min(1, 2.5 * (1 - t / life));
    const color = i % 7 === 0 ? COLORS.white : colors[i % 3]!;
    if (i % 4 === 0) star(g, x, y, i % 8 === 0 ? 3 : 2, color, alpha);
    // A slip of paper turns as it falls: wide, then tall.
    else if (Math.floor(t * 9 + i) % 2 === 0) g.rect(x, y, 4, 2).fill({ color, alpha });
    else g.rect(x + 1, y - 1, 2, 4).fill({ color, alpha });
  }
  for (let i = 0; i < TWINKLES; i++) {
    // Each star shines at a new place in each of its turns.
    const phase = t / TWINKLE_SECONDS + i / TWINKLES;
    const turn = Math.floor(phase);
    // The first turn of a star starts at its dark end.
    if (turn === 0) continue;
    const n = turn * TWINKLES + i;
    const shine = Math.sin((phase - turn) * Math.PI);
    // A place on the edge of the box, spread evenly, then a little way out.
    const out = 2 + TWINKLE_REACH * chance(n + 500);
    const edge = ((i + chance(n + 600)) / TWINKLES) * 2 * (box.width + box.height);
    let x = box.x - out;
    let y = box.y - out;
    if (edge < box.width) x = box.x + edge;
    else if (edge < box.width + box.height) {
      x = box.x + box.width + out;
      y = box.y + edge - box.width;
    } else if (edge < 2 * box.width + box.height) {
      x = box.x + edge - box.width - box.height;
      y = box.y + box.height + out;
    } else y = box.y + edge - 2 * box.width - box.height;
    star(g, Math.round(x), Math.round(y), Math.round(shine * (i % 3 === 0 ? 3 : 2)), colors[i % 3]!, shine);
  }
}

/** How strong the call of the portal is, 0 to 1, `t` seconds after it opened. It holds still with `calm`. */
export function portalPulse(t: number, calm: boolean): number {
  return calm ? 1 : 0.5 + 0.5 * Math.cos((t / PORTAL_PULSE) * Math.PI * 2);
}

/**
 * Adds the call of the portal to `g`: one purple flash over the whole view, and a glow at its edge
 * that pulses, and fades in the last half second before `seconds`. With `calm` the glow is still and
 * nothing flashes.
 */
export function drawPortalCall(g: Graphics, view: { width: number; height: number }, t: number, seconds: number, calm: boolean): void {
  if (!calm && t < PORTAL_FLASH) {
    g.rect(0, 0, view.width, view.height).fill({ color: COLORS.portalGlow, alpha: 0.7 * (1 - t / PORTAL_FLASH) });
  }
  const strength = Math.max(0, Math.min(1, (seconds - t) / 0.5)) * (0.45 + 0.55 * portalPulse(t, calm));
  for (let i = 0; i < GLOW_BANDS; i++) {
    const at = i * GLOW_WIDTH;
    const color = i === 0 ? COLORS.portalGlow : COLORS.portal;
    const alpha = strength * 0.85 * (1 - i / GLOW_BANDS);
    const w = view.width - 2 * at;
    const h = view.height - 2 * at;
    g.rect(at, at, w, GLOW_WIDTH).rect(at, at + h - GLOW_WIDTH, w, GLOW_WIDTH);
    g.rect(at, at + GLOW_WIDTH, GLOW_WIDTH, h - 2 * GLOW_WIDTH).rect(at + w - GLOW_WIDTH, at + GLOW_WIDTH, GLOW_WIDTH, h - 2 * GLOW_WIDTH);
    g.fill({ color, alpha });
  }
}
