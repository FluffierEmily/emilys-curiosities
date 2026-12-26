// The Zwinger: its galleries, its crown gate, and its pavilions.
import { createArt, dome, hash, hline, mix, outline, pixel, rect, snowTop, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import {
  balusters,
  COPPER,
  door,
  GLASS,
  GLOW,
  GLOW_DARK,
  GLOW_LIGHT,
  lathe,
  latheBand,
  opening,
  OUT,
  roof,
  SAND,
  SNOW,
  wall,
  win,
} from './dresden-kit.ts';
import { pictureHeight, type BuildingDrawer } from './types.ts';

const t = SAND;

/** The front of a gallery: tall arched windows between pilasters, on a plinth. Any width. */
function gallery(art: PixelArt, f: number, w: number, rise: number): number[] {
  rect(art, 0, f, w, rise, wall(0, w, t));
  rect(art, 0, f + rise - 6, w, 6, wall(0, w, { ...t, lit: t.base, base: t.shade, shade: t.dark }));
  hline(art, 0, f + rise - 6, w, t.hi);
  const bays = Math.max(1, Math.round((w - 3) / 15));
  const step = (w - 3) / bays;
  const posts: number[] = [];
  for (let i = 0; i <= bays; i++) {
    const px = Math.round(i * step);
    posts.push(px);
    vline(art, px, f + 2, rise - 2, t.hi);
    vline(art, px + 1, f + 2, rise - 2, t.lit);
    vline(art, px + 2, f + 2, rise - 2, t.dark);
    if (i === bays) break;
    const ww = Math.min(9, Math.round(step) - 6);
    const left = Math.round(px + 3 + (step - 3 - ww) / 2);
    win(art, left, f + 7, ww, rise - 16, t, { arch: true, lit: hash(i, w, 5) < 0.22 });
    pixel(art, left + (ww >> 1), f + 6, t.hi);
  }
  hline(art, 0, f, w, t.hi);
  hline(art, 0, f + 1, w, t.lit);
  hline(art, 0, f + 2, w, t.deep);
  hline(art, 0, f + 3, w, t.shade);
  return posts;
}

/** The balustrade at the front edge of the terrace, with a vase over each pilaster. */
function frontRail(art: PixelArt, d: number, w: number, posts: number[]): void {
  hline(art, 0, d - 4, w, SNOW.hi);
  hline(art, 0, d - 3, w, t.lit);
  rect(art, 0, d - 2, w, 2, balusters(t.lit, t.deep));
  for (const px of posts) {
    rect(art, px, d - 7, 3, 7, t.lit);
    vline(art, px + 2, d - 6, 6, t.shade);
    hline(art, px, d - 8, 3, SNOW.hi);
  }
}

/** The dark of an open gateway. */
const GATEWAY = mix(OUT, GLASS, 0.45);

/**
 * Makes the left and the right edge soft from the row `from` down, where a neighbour stands
 * against this drawing: two dark outlines side by side would read as one thick line.
 */
function softSides(art: PixelArt, from: number): void {
  for (let y = Math.max(1, from); y < art.height - 1; y++) {
    pixel(art, 0, y, t.deep);
    pixel(art, art.width - 1, y, t.deep);
  }
}

/** A gallery of the Zwinger: a long low wing with a terrace on top. Other wings stand against its ends. */
const zwingerWall: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  rect(art, 0, 0, w, d, SNOW.base);
  // The balustrade at the back, and its shadow on the snow.
  hline(art, 0, 1, w, SNOW.hi);
  rect(art, 0, 2, w, 2, balusters(t.base, t.dark));
  hline(art, 0, 4, w, SNOW.dark);
  const posts = gallery(art, d, w, rise);
  frontRail(art, d, w, posts);
  outline(art, OUT);
  softSides(art, 1);
  return art;
};

/** Half the width of the onion dome of the crown gate, from its thin neck over its belly to its foot. */
function onion(u: number): number {
  if (u < 0.3) return 2.5 + 4 * (u / 0.3) ** 2;
  if (u < 0.72) return 6.5 + 8.5 * Math.sin(((u - 0.3) / 0.42) * (Math.PI / 2));
  return 15 - 4.5 * ((u - 0.72) / 0.28) ** 2;
}

/** Three lines that make a column: lit, plain, and dark. */
function column(art: PixelArt, x: number, y: number, tall: number): void {
  vline(art, x, y, tall, t.hi);
  vline(art, x + 1, y, tall, t.base);
  vline(art, x + 2, y, tall, t.dark);
}

/** A cornice over a floor: two lit rows and their shadow. */
function ledge(art: PixelArt, x: number, y: number, w: number): void {
  hline(art, x, y, w, t.hi);
  hline(art, x, y + 1, w, t.lit);
  hline(art, x + 1, y + 2, w - 2, t.deep);
}

/** The rows of the onion dome of the crown gate. */
const DOME_TALL = 25;

/** The copper dome with its gold ribs and its snow, and the gold crown on it. */
function crownedDome(art: PixelArt, cx: number, foot: number): void {
  const y = foot - DOME_TALL;
  lathe(art, cx, y, DOME_TALL, onion, COPPER);
  for (const u of [0.28, 0.42, 0.56, 0.7]) latheBand(art, cx, y, DOME_TALL, onion, 0.3, 0.86, u, u + 0.04, u < 0.5 ? GLOW : GLOW_DARK);
  latheBand(art, cx, y, DOME_TALL, onion, 0.3, 0.5, 0.08, 0.3, SNOW.hi);
  latheBand(art, cx, y, DOME_TALL, onion, 0.5, 0.58, 0.08, 0.2, SNOW.base);
  // The crown: a band, the arches that swing out over it, their top, and an orb.
  rect(art, cx - 5, y - 3, 10, 5, GLOW);
  rect(art, cx - 7, y - 8, 14, 5, GLOW);
  rect(art, cx - 4, y - 10, 8, 2, GLOW);
  rect(art, cx - 2, y - 13, 4, 3, GLOW);
}

/** The lights and the darks of the crown, which the outline does not touch. */
function crownDetail(art: PixelArt, cx: number, foot: number): void {
  const y = foot - DOME_TALL;
  // The red cap shows between the arches.
  for (const x of [cx - 4, cx + 2]) rect(art, x, y - 6, 2, 3, PALETTE.redDark);
  rect(art, cx + 4, y - 7, 2, 3, GLOW_DARK);
  vline(art, cx - 1, y - 9, 5, GLOW_LIGHT);
  hline(art, cx - 6, y - 7, 2, GLOW_LIGHT);
  // The band, with its stones.
  hline(art, cx - 4, y - 3, 8, GLOW_LIGHT);
  hline(art, cx - 4, y, 8, GLOW_DARK);
  for (const x of [cx - 3, cx, cx + 3]) pixel(art, x, y - 1, PALETTE.red);
  pixel(art, cx - 1, y - 12, GLOW_LIGHT);
}

/** The stone of the foot of the crown gate, and the rows of the foot. */
const FOOT = { ...t, lit: t.base, base: t.shade, shade: t.dark };
const FOOT_ROWS = 6;

/**
 * A pier of the crown gate: a plain block of the stone of its lower floor, with the same foot.
 * The picture of the whole gate lies over the two piers, which show when it turns see-through.
 */
function gatePier(w: number, height: number): PixelArt {
  const art = createArt(w, height);
  rect(art, 0, 0, w, height - FOOT_ROWS, t.base);
  rect(art, 0, height - FOOT_ROWS, w, FOOT_ROWS, FOOT.base);
  hline(art, 0, height - FOOT_ROWS, w, t.hi);
  outline(art, OUT);
  return art;
}

/**
 * The crown gate: a wide lower floor with the dark gateway under a round arch, a narrower
 * upper floor between two terraces, and over it the onion dome with the crown. A narrow part
 * is one of the two piers that it stands on.
 */
const zwingerGate: BuildingDrawer = (size) => {
  const { w } = size;
  const height = pictureHeight(size);
  if (w < 48) return gatePier(w, height);
  const art = createArt(w, height);
  const cx = Math.round(w / 2);
  const low = height - 32;
  const up = low - 24;
  const half = Math.min(13, Math.floor((w - 36) / 2));
  const spring = low + 6 + half;

  // The lower floor, with a niche and a statue on each side of the gateway.
  rect(art, 0, low, w, 32, wall(0, w, t));
  rect(art, 0, height - FOOT_ROWS, w, FOOT_ROWS, wall(0, w, FOOT));
  hline(art, 0, height - FOOT_ROWS, w, t.hi);
  const side = cx - half - 2;
  for (const x of [0, w - side]) {
    const mid = x + Math.round(side / 2);
    opening(art, mid - 3, low + 8, 6, 17, t.dark, true, t.deep);
    rect(art, mid - 1, low + 15, 2, 9, t.hi);
    rect(art, mid - 1, low + 13, 2, 2, t.lit);
    column(art, x + 1, low + 3, 23);
    column(art, x + side - 4, low + 3, 23);
  }
  // The gateway: a ring of light stone round the dark, and the lit side of the wall inside it.
  dome(art, cx - half - 2, low + 4, half * 2 + 4, half + 2, t.hi);
  rect(art, cx - half - 2, spring, half * 2 + 4, height - spring, (px) => (px < cx ? t.hi : t.shade));
  dome(art, cx - half, low + 6, half * 2, half, GATEWAY);
  rect(art, cx - half, spring, half * 2, height - spring, GATEWAY);
  dome(art, cx - half + 2, low + 8, half * 2 - 2, half - 1, OUT);
  rect(art, cx - half + 2, spring + 1, half * 2 - 4, height - spring - 1, OUT);
  rect(art, cx + half - 2, spring, 2, height - spring, t.dark);
  rect(art, cx - 2, low + 3, 4, 4, GLOW);
  pixel(art, cx - 1, low + 4, PALETTE.red);
  ledge(art, 0, low, w);

  // The upper floor: an open arch between columns, and a terrace with a balustrade on each side.
  const wide = Math.min(w - 24, half * 2 + 12);
  const ux = cx - wide / 2;
  rect(art, ux, up, wide, 24, wall(ux, wide, t));
  opening(art, cx - 5, up + 4, 10, 16, GLASS, true, t.deep);
  rect(art, cx - 5, low - 5, 10, 3, balusters(t.lit, t.deep));
  hline(art, cx - 6, low - 6, 12, t.hi);
  for (const x of [ux + 1, cx - 10, cx + 7, ux + wide - 4]) column(art, x, up + 3, 19);
  ledge(art, ux - 1, up - 3, wide + 2);
  for (const [x, tw] of [[0, ux], [ux + wide, w - ux - wide]] as [number, number][]) {
    hline(art, x, low - 6, tw, SNOW.hi);
    hline(art, x, low - 5, tw, t.lit);
    rect(art, x, low - 4, tw, 4, balusters(t.lit, t.deep));
  }
  // A vase on each outer corner of the terraces, and on each corner of the upper floor.
  const vases: [number, number][] = [
    [0, low - 13],
    [w - 4, low - 13],
    [ux, up - 10],
    [ux + wide - 4, up - 10],
  ];
  for (const [x, y] of vases) rect(art, x, y, 4, 8, (px) => (px < x + 2 ? t.lit : t.shade));

  crownedDome(art, cx, up - 3);
  outline(art, OUT);
  crownDetail(art, cx, up - 3);
  snowTop(art, ux - 1, up - 3, wide + 2, 2, SNOW.hi);
  for (const [x, y] of vases) hline(art, x + 1, y, 2, SNOW.hi);
  return art;
};

/** A pavilion of the Zwinger: two floors of sandstone with tall arches, under a hipped roof of green copper. */
const pavilion: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = d;
  const cx = Math.round(w / 2);
  roof(art, 0, 0, w, d, Math.min(w, d) / 2, { tiles: [COPPER], courses: 3, snow: 0.5, ragged: 0.07, seed: 5, kink: 0.42 });
  // The lantern on the ridge, with a gold tip.
  const cy = Math.round(d * 0.38);
  rect(art, cx + 3, cy, 4, 3, SNOW.dark);
  rect(art, cx - 3, cy - 3, 6, 6, (px) => (px === cx - 3 ? COPPER.hi : px >= cx + 1 ? COPPER.dark : COPPER.base));
  hline(art, cx - 3, cy - 3, 6, SNOW.hi);
  hline(art, cx - 3, cy + 2, 6, COPPER.deep);
  rect(art, cx - 1, cy - 7, 2, 4, GLOW);
  vline(art, cx, cy - 6, 3, GLOW_DARK);

  rect(art, 0, f, w, rise, wall(0, w, t));
  for (let y = f + 37; y < f + rise - 4; y += 4) hline(art, 0, y, w, t.shade);
  rect(art, 0, f + rise - 4, w, 4, t.shade);
  hline(art, 0, f + rise - 4, w, t.hi);
  // Three bays, the middle one with the door.
  const side = Math.floor((w - 4) / 3);
  const lefts = [2, 2 + side, w - 2 - side, w - 2];
  for (let i = 0; i < 3; i++) {
    const bw = lefts[i + 1]! - lefts[i]!;
    const ww = bw - 5;
    const left = lefts[i]! + 3;
    win(art, left, f + 7, ww, 21, t, { arch: true, lit: i === 1 });
    if (i === 1) door(art, left, f + rise - 19, ww, 18, t);
    else win(art, left, f + rise - 19, ww, 13, t, { arch: true });
  }
  for (const x of lefts) {
    vline(art, x - 1, f + 3, rise - 3, t.hi);
    vline(art, x, f + 3, rise - 3, t.dark);
  }
  for (const y of [f, f + 31]) {
    hline(art, 0, y, w, t.hi);
    hline(art, 0, y + 1, w, t.lit);
    hline(art, 0, y + 2, w, t.deep);
    hline(art, 0, y + 3, w, t.shade);
  }
  // The gable over the middle bay, with a gold shield.
  dome(art, cx - 7, f - 5, 14, 6, t.lit);
  dome(art, cx - 7, f - 5, 14, 2, SNOW.hi);
  rect(art, cx - 1, f - 3, 2, 3, GLOW);
  outline(art, OUT);
  return art;
};

export const ZWINGER_ART = { zwingerWall, zwingerGate, pavilion };
