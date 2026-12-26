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
import { pictureHeight, type BuildingDrawer, type BuildingSize } from './types.ts';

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

/** The rise of a gallery in the level. The piers of the crown gate stand in a row with galleries of this rise. */
const GALLERY_RISE = 34;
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

/**
 * A gallery of the Zwinger: a long low wing with a terrace on top. A wide one shows its long
 * front, and a deep one shows its end and the terrace that runs to the back.
 */
const zwingerWall: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const turned = w < d;
  rect(art, 0, 0, w, d, SNOW.base);
  if (!turned) {
    // The balustrade at the back, and its shadow on the snow.
    hline(art, 0, 1, w, SNOW.hi);
    rect(art, 0, 2, w, 2, balusters(t.base, t.dark));
    hline(art, 0, 4, w, SNOW.dark);
  } else {
    // From the left: the lit rail and its shadow, the walk with trodden snow, the rail of the
    // right side, and the upper edge of the right wall, which is in shade.
    const walk = w - 8;
    rect(art, 4, 0, walk, d, (px, py) => (px === 4 ? SNOW.shade : hash(px, py >> 2, 3) < 0.22 ? SNOW.hi : SNOW.base));
    vline(art, 1, 0, d, t.hi);
    vline(art, 2, 0, d, (_px, py) => (py % 3 === 0 ? t.dark : t.lit));
    vline(art, 3, 0, d, SNOW.dark);
    vline(art, w - 4, 0, d, (_px, py) => (py % 3 === 0 ? t.deep : t.base));
    vline(art, w - 3, 0, d, t.dark);
    vline(art, w - 2, 0, d, (_px, py) => (py % 15 > 8 ? mix(t.deep, OUT, 0.3) : t.deep));
    // The balustrade at the back, and a post with snow now and then.
    hline(art, 1, 1, w - 2, SNOW.hi);
    hline(art, 1, 2, w - 2, balusters(t.base, t.dark));
    hline(art, 4, 3, walk, SNOW.dark);
    for (let y = 5; y < d - 12; y += 15) {
      rect(art, 1, y, 3, 2, SNOW.hi);
      rect(art, 1, y + 2, 3, 2, t.lit);
      pixel(art, 4, y + 3, SNOW.dark);
      rect(art, w - 4, y, 3, 2, SNOW.shade);
      rect(art, w - 4, y + 2, 3, 2, t.deep);
    }
  }
  const posts = gallery(art, d, w, rise);
  frontRail(art, d, w, posts);
  outline(art, OUT);
  if (!turned) softSides(art, 1);
  return art;
};

/** The onion dome of the crown gate, from its neck to its foot. */
function onion(u: number): number {
  if (u < 0.12) return 1.5 + u * 8;
  if (u < 0.7) return 2.5 + 7 * Math.sin(((u - 0.12) / 0.58) * (Math.PI / 2));
  return 9.5 - 3 * ((u - 0.7) / 0.3) ** 2;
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

/** The copper dome with its gold ribs and its snow, and the gold crown on it. `wide` is 1 for a pier. */
function crownedDome(art: PixelArt, cx: number, foot: number, wide: number): void {
  const shape = (u: number) => onion(u) * wide;
  const y = foot - 22;
  lathe(art, cx, y, 22, shape, COPPER);
  for (const [u, gold] of [[0.4, GLOW], [0.68, GLOW_DARK]] as [number, number][]) latheBand(art, cx, y, 22, shape, 0.2, 0.75, u, u + 0.06 / wide, gold);
  if (wide > 1) latheBand(art, cx, y, 22, shape, 0.2, 0.75, 0.54, 0.54 + 0.06 / wide, GLOW);
  latheBand(art, cx, y, 22, shape, 0.15, 0.45, 0.08, 0.34, SNOW.hi);
  latheBand(art, cx, y, 22, shape, 0.45, 0.55, 0.08, 0.22, SNOW.base);
  // The crown: a band, four arches, and an orb.
  const half = wide > 1 ? 5 : 4;
  rect(art, cx - half, y - 4, half * 2, 4, GLOW);
  rect(art, cx - half - 1, y - 7, half * 2 + 2, 3, GLOW);
  rect(art, cx - 2, y - 9, 4, 3, GLOW);
}

/** The lights and the darks of the crown, which the outline does not touch. */
function crownDetail(art: PixelArt, cx: number, foot: number, wide: number): void {
  const y = foot - 22;
  const half = wide > 1 ? 5 : 4;
  hline(art, cx - half + 1, y - 1, half * 2 - 2, GLOW_DARK);
  vline(art, cx + half - 2, y - 4, 3, GLOW_DARK);
  vline(art, cx + half - 1, y - 6, 2, GLOW_DARK);
  hline(art, cx - half + 1, y - 4, half * 2 - 3, GLOW_LIGHT);
  pixel(art, cx - 2, y - 6, OUT);
  pixel(art, cx + 1, y - 6, OUT);
  if (wide > 1) {
    pixel(art, cx - 4, y - 6, PALETTE.red);
    pixel(art, cx + 3, y - 6, PALETTE.red);
  }
  pixel(art, cx - 1, y - 8, GLOW_LIGHT);
}

/** A pier of the crown gate: two floors of sandstone, an onion dome of copper with gold ribs, and a crown. */
function gatePier(size: BuildingSize): PixelArt {
  const { w, d } = size;
  const height = pictureHeight(size);
  const art = createArt(w, height);
  const cx = w / 2;
  const low = height - 32;
  const up = low - 24;

  // The lower floor: a niche with a statue between two columns.
  rect(art, 0, low, w, 32, wall(0, w, t));
  opening(art, cx - 4, low + 6, 8, 20, t.dark, true, t.deep);
  rect(art, cx - 1, low + 14, 2, 10, t.hi);
  rect(art, cx - 1, low + 12, 2, 2, t.lit);
  rect(art, 0, height - 6, w, 6, t.shade);
  hline(art, 0, height - 6, w, t.hi);
  // The upper floor: an open arch over a balustrade.
  rect(art, 1, up, w - 2, 24, wall(1, w - 2, t));
  opening(art, cx - 4, up + 4, 8, 16, GLASS, true, t.deep);
  rect(art, cx - 4, low - 5, 8, 3, balusters(t.lit, t.deep));
  hline(art, cx - 5, low - 6, 10, t.hi);
  column(art, 1, low + 3, 23);
  column(art, w - 4, low + 3, 23);
  column(art, 2, up + 3, 19);
  column(art, w - 5, up + 3, 19);
  ledge(art, 0, low, w);
  ledge(art, 0, up - 3, w);

  crownedDome(art, cx, up - 3, 1);
  outline(art, OUT);
  crownDetail(art, cx, up - 3, 1);
  snowTop(art, 0, up - 3, w, 2, SNOW.hi);
  snowTop(art, 0, low, 1, 2, SNOW.hi);
  softSides(art, height - d - GALLERY_RISE);
  return art;
}

/**
 * The whole crown gate, for a part that spans the passage: a wide lower floor with the dark
 * gateway under a round arch, a narrower upper floor between two terraces, and over it the
 * onion dome with the crown.
 */
function crownGate(size: BuildingSize): PixelArt {
  const { w, d } = size;
  const height = pictureHeight(size);
  const art = createArt(w, height);
  const cx = Math.round(w / 2);
  const low = height - 32;
  const up = low - 24;
  const half = Math.min(13, Math.floor((w - 36) / 2));
  const spring = low + 6 + half;

  // The lower floor, with a niche and a statue on each side of the gateway.
  rect(art, 0, low, w, 32, wall(0, w, t));
  rect(art, 0, height - 6, w, 6, wall(0, w, { ...t, lit: t.base, base: t.shade, shade: t.dark }));
  hline(art, 0, height - 6, w, t.hi);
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
    // A vase on the outer corner.
    const vx = x === 0 ? 1 : w - 4;
    rect(art, vx, low - 12, 3, 6, t.lit);
    vline(art, vx + 2, low - 11, 5, t.shade);
    hline(art, vx, low - 13, 3, SNOW.hi);
  }

  crownedDome(art, cx, up - 3, 1.4);
  outline(art, OUT);
  crownDetail(art, cx, up - 3, 1.4);
  snowTop(art, ux - 1, up - 3, wide + 2, 2, SNOW.hi);
  softSides(art, height - d - GALLERY_RISE);
  return art;
}

/** The crown gate. A narrow part is one of its two piers, and a wide part is the whole gate. */
const zwingerGate: BuildingDrawer = (size) => (size.w >= 48 ? crownGate(size) : gatePier(size));

/** A pavilion of the Zwinger: two floors of sandstone with tall arches, under a hipped roof of green copper. */
const pavilion: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = d;
  const cx = Math.round(w / 2);
  roof(art, 0, 0, w, d, Math.min(w, d) / 2, { tiles: [COPPER], courses: 3, snow: 0.5, ragged: 0.07, seed: 5, hip: COPPER.hi, kink: 0.42 });
  // The lantern on the ridge, with a gold tip.
  const cy = Math.round(w >= d ? d * 0.38 : d * 0.45);
  rect(art, cx + 1, cy, 4, 2, SNOW.dark);
  rect(art, cx - 2, cy - 2, 4, 4, COPPER.dark);
  hline(art, cx - 2, cy - 2, 3, COPPER.lit);
  rect(art, cx - 1, cy - 5, 2, 3, GLOW);
  pixel(art, cx, cy - 4, GLOW_DARK);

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
