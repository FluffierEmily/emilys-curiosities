// The shared pieces of the homes, shops, and huts: tones, shadows, walls, roofs, windows, doors.
// Light comes from the upper left in each of them.
import { CLEAR, circle, frame, getPixel, hash, hline, mix, pixel, polygon, rect, shade, vline, type Paint, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';

export const INK = PALETTE.outline;
/** The color that a shadow pulls toward: a cold dark blue. */
const SHADOW = 0x1c2433;

/** The snow on a roof, from the crest in the light to the underside of an edge. */
export const SNOW = {
  lit: PALETTE.white,
  top: PALETTE.drift,
  mid: PALETTE.snow,
  shade: PALETTE.speck,
  dark: PALETTE.whiteShade,
  deep: 0x8fa2bc,
} as const;

/** An icicle. */
export const ICE = 0xcfeaf7;

/** Four tones of one material, from the lit one to the darkest. */
export interface Tones {
  hi: number;
  base: number;
  lo: number;
  dark: number;
}

export function tones(base: number): Tones {
  return { hi: shade(base, 0.22), base, lo: shade(base, -0.16), dark: shade(base, -0.36) };
}

export const GLASS = tones(0x43566c);
export const METAL = tones(0x8e9aaa);
export const CONCRETE = tones(0xa3a29b);
export const BRICK = tones(0x8c5b4d);
/** Cut wood: the end of a log, a board over a window. */
export const CUT = tones(0xc39a63);
/** White paint that has turned grey. */
export const TRIM = 0xd3cfc2;
const LIT: Tones = { hi: PALETTE.goldLight, base: PALETTE.gold, lo: PALETTE.goldDark, dark: PALETTE.goldDark };

/** The roof of the homes: the houses stand this much in from each end of it. */
export const WALL_INSET = 2;

/** Pulls each painted pixel of a region toward a color. */
export function tint(art: PixelArt, x: number, y: number, width: number, height: number, toward: number, amount: number): void {
  const left = Math.round(x);
  const top = Math.round(y);
  for (let py = top; py < top + Math.round(height); py++) {
    for (let px = left; px < left + Math.round(width); px++) {
      const c = getPixel(art, px, py);
      if (c !== CLEAR) pixel(art, px, py, mix(c, toward, amount));
    }
  }
}

/** A shadow on what is painted in a region. */
export function shadow(art: PixelArt, x: number, y: number, width: number, height: number, amount = 0.3): void {
  tint(art, x, y, width, height, SHADOW, amount);
}

/** The shadow of an eave on a front: a dark line and a softer one below it. */
export function eaveShadow(art: PixelArt, x: number, y: number, width: number): void {
  shadow(art, x, y, width, 1, 0.55);
  shadow(art, x, y + 1, width, 1, 0.28);
}

/** The tone of a front at the share `k` of its width: lighter on the left, darker on the right. */
export function sideTone(t: Tones, k: number): number {
  return k < 0.3 ? mix(t.base, t.hi, 0.4) : k < 0.72 ? t.base : mix(t.base, t.lo, 0.7);
}

/** The paint of a front with a dark line every `course` rows, counted from `y`. No lines at 0. */
export function wallPaint(x: number, y: number, width: number, t: Tones, course: number): Paint {
  return (px, py) => {
    const c = sideTone(t, (px - x) / width);
    return course > 0 && (((py - y) % course) + course) % course === course - 1 ? mix(c, t.dark, 0.45) : c;
  };
}

/** The paint of a brick front: courses of 3 rows with joints that alternate. */
export function brickPaint(x: number, width: number, t: Tones): Paint {
  return (px, py) => {
    const c = sideTone(t, (px - x) / width);
    if (py % 3 === 2) return mix(c, t.dark, 0.5);
    return (px + (Math.floor(py / 3) % 2) * 3) % 6 === 0 ? mix(c, t.dark, 0.3) : c;
  };
}

/** Snow with a few streaks of another tone. */
export function snowPaint(base: number, streak: number, seed: number): Paint {
  return (px, py) => (hash(px >> 3, py, seed) < 0.07 ? streak : base);
}

export interface WindowLook {
  trim: number;
  lit: boolean;
  bars: 'cross' | 'rail' | 'none';
}

/** A window with its glass at `x`, `y`: trim round it, a sill, and glass that lies back in the wall. */
export function windowAt(art: PixelArt, x: number, y: number, width: number, height: number, look: WindowLook): void {
  const g = look.lit ? LIT : GLASS;
  rect(art, x - 1, y - 1, width + 2, height + 2, look.trim);
  shadow(art, x - 1, y + height + 1, width + 2, 1, 0.3);
  rect(art, x, y, width, height, g.base);
  if (look.lit) {
    rect(art, x + 2, y + 2, width - 3, height - 3, g.hi);
  } else {
    pixel(art, x + width - 2, y + height - 3, g.hi);
    pixel(art, x + width - 3, y + height - 2, g.hi);
  }
  // The top and the left of the glass lie in the shadow of the frame.
  hline(art, x, y, width, g.dark);
  vline(art, x, y, height, g.dark);
  if (look.bars === 'cross') vline(art, x + Math.floor(width / 2), y, height, look.trim);
  if (look.bars !== 'none') hline(art, x, y + Math.floor(height / 2), width, look.trim);
  hline(art, x - 1, y + height, width + 2, shade(look.trim, 0.3));
}

/** A door of two panels with its leaf at `x`, `y`, and trim at the sides and above. */
export function doorAt(art: PixelArt, x: number, y: number, width: number, height: number, color: number, trim: number): void {
  const t = tones(color);
  const half = Math.floor(height / 2);
  rect(art, x - 1, y - 1, width + 2, height + 1, trim);
  rect(art, x, y, width, height, t.base);
  frame(art, x + 2, y + 2, width - 3, half - 2, t.lo);
  frame(art, x + 2, y + half + 1, width - 3, height - half - 2, t.lo);
  hline(art, x, y, width, t.dark);
  vline(art, x, y, height, t.dark);
  pixel(art, x + width - 2, y + half, PALETTE.gold);
}

/** A small gable over a door: snow on two slopes, a beam below at row `y + height`, and its shadow. */
export function hood(art: PixelArt, cx: number, y: number, half: number, height: number, beam: number): void {
  polygon(
    art,
    [
      [cx - half - 1, y + height],
      [cx, y - 1],
      [cx + half + 1, y + height],
    ],
    INK,
  );
  polygon(
    art,
    [
      [cx - half + 1, y + height],
      [cx, y + 1],
      [cx + half - 1, y + height],
    ],
    (px) => (px < cx ? SNOW.top : SNOW.shade),
  );
  hline(art, cx - half - 1, y + height, 2 * half + 2, beam);
  shadow(art, cx - half, y + height + 1, 2 * half, 1, 0.45);
  shadow(art, cx - half, y + height + 2, 2 * half, 1, 0.2);
}

export interface RoofLook {
  shingle: Tones;
  /** The gutter and the boards at the edge. */
  trim: number;
  /** How wide the strip of bare shingles above an eave is. */
  bare: number;
  seed: number;
}

/**
 * A gable roof from above with its ridge from left to right, at row `ridge`. The back slope
 * lies in the light and the front slope in shade. The snow has slid off above the eave.
 */
export function ridgeRoof(art: PixelArt, w: number, d: number, ridge: number, look: RoofLook): void {
  const { shingle: s, bare, seed } = look;
  const eave = d - 2;
  rect(art, 0, 0, w, ridge, snowPaint(SNOW.top, SNOW.mid, seed));
  hline(art, 0, ridge - 1, w, SNOW.lit);
  rect(art, 0, ridge, w, eave - ridge, (px, py) => {
    const edge = eave - bare + Math.floor(hash(px >> 2, seed) * 3) - 1;
    if (py === ridge) return SNOW.dark;
    if (py < edge) return hash(px >> 3, py, seed) < 0.07 ? SNOW.mid : SNOW.shade;
    if (py === edge) return SNOW.deep;
    const k = eave - 1 - py;
    const c = sideTone(s, px / w);
    if (k % 3 === 2) return mix(c, s.dark, 0.6);
    return (px + (Math.floor(k / 3) % 2) * 2) % 4 === 0 ? mix(c, s.dark, 0.35) : c;
  });
  hline(art, 0, eave, w, look.trim);
  hline(art, 0, eave + 1, w, shade(look.trim, -0.3));
  vline(art, 1, 1, eave - 1, SNOW.lit);
  shadow(art, w - 3, 1, 2, eave - 1, 0.2);
}

/** A place on a roof where the snow has slid off, down to the shingles. */
export interface Slide {
  left: boolean;
  /** Where it begins and ends along the ridge, as shares of the length of the roof. */
  from: number;
  to: number;
  /** How far it reaches from the eave toward the ridge, as a share of the slope. */
  reach: number;
}

/** How many rows the ridge of `peakRoof` lies above its eaves: it rises 1 row each `run` columns. */
export function peakHeight(w: number, run: number): number {
  return Math.ceil(Math.floor((w - 1) / 2) / run);
}

/** How many rows a roof of `peakRoof` lies lower at the column `px` than at its ridge. */
export function peakDrop(w: number, run: number, px: number): number {
  return Math.ceil(Math.floor(Math.abs(px + 0.5 - w / 2)) / run);
}

/**
 * Paints a box that lies on a slope of `peakRoof`, `row` rows from the back edge of the roof:
 * each column begins as much lower as the roof does there. `paint` gets the place in the box.
 */
export function onSlope(
  art: PixelArt,
  w: number,
  run: number,
  x: number,
  row: number,
  width: number,
  height: number,
  paint: (i: number, j: number) => number,
): void {
  for (let i = 0; i < width; i++) {
    const top = row + peakDrop(w, run, x + i);
    for (let j = 0; j < height; j++) pixel(art, x + i, top + j, paint(i, j));
  }
}

/**
 * A gable roof from above with its ridge from back to front: two slopes that meet at the
 * ridge, the left one in the light and the right one in shade. The back and the front edge
 * follow the gable, which is `peakHeight` high, and so does each line across a slope. The
 * corners at the top of the picture stay see-through, and the wall below the front edge must
 * be painted before.
 */
export function peakRoof(art: PixelArt, w: number, d: number, run: number, look: RoofLook & { slides?: Slide[] }): void {
  const { shingle: s, bare, seed } = look;
  const g = peakHeight(w, run);
  const long = d - g;
  const lit = Math.ceil(w / 2) - 1;
  const slope = lit + 1;
  const slides = look.slides ?? [];
  /** How many columns of shingles lie bare above the gutter, at a row of a slope. */
  const bareAt = (left: boolean, v: number): number => {
    let b = bare + (hash(v >> 3, seed, left ? 1 : 2) < 0.4 ? 1 : 0);
    for (const sl of slides) {
      const from = Math.round(sl.from * long);
      const to = Math.round(sl.to * long);
      if (sl.left !== left || v < from || v >= to) continue;
      // The corners of a slide are round, and its side wanders a little.
      const corner = v === from || v === to - 1 ? 2 : v === from + 1 || v === to - 2 ? 1 : 0;
      b = Math.max(b, Math.round(sl.reach * slope) - corner - (hash(v >> 1, seed, 5) < 0.3 ? 1 : 0));
    }
    return b;
  };
  for (let px = 0; px < w; px++) {
    const drop = peakDrop(w, run, px);
    const left = px <= lit;
    const k = left ? px : w - 1 - px;
    const trim = left ? look.trim : shade(look.trim, -0.3);
    for (let v = 0; v < long; v++) {
      const edge = 2 + bareAt(left, v);
      let c: number;
      if (v >= long - 2) {
        // The board along the front edge of the gable.
        c = v === long - 1 ? mix(trim, INK, 0.55) : trim;
      } else if (v < 2) {
        // The back edge: the ends of the shingles, so that no snow lies at the outline.
        c = left ? s.lo : s.dark;
      } else if (k < 2) {
        c = trim;
      } else if (px === lit) {
        c = SNOW.lit;
      } else if (px === lit + 1) {
        c = SNOW.deep;
      } else if (k < edge) {
        const tone = left ? mix(s.base, s.hi, 0.45) : mix(s.base, s.lo, 0.6);
        // The cut face of the snow that lies behind a bare place.
        if (v > 2 && 2 + bareAt(left, v - 1) <= k) c = SNOW.deep;
        else if ((k - 2) % 3 === 2) c = mix(tone, s.dark, 0.6);
        else c = (v + (Math.floor((k - 2) / 3) % 2) * 2) % 4 === 0 ? mix(tone, s.dark, 0.35) : tone;
      } else if (k === edge) {
        c = left ? SNOW.lit : SNOW.deep;
      } else {
        const streak = hash(px >> 2, v, seed) < 0.06;
        if (left) c = streak ? SNOW.mid : px >= lit - 2 ? SNOW.lit : SNOW.top;
        else c = streak ? SNOW.shade : px <= lit + 3 ? mix(SNOW.dark, SNOW.deep, 0.4) : SNOW.dark;
      }
      pixel(art, px, drop + v, c);
    }
    // The shadow of the front edge on the gable wall.
    shadow(art, px, drop + long, 1, 1, 0.55);
    shadow(art, px, drop + long + 1, 1, 1, 0.28);
  }
}

/**
 * A chimney that stands on a roof, `height` tall with its top: a lit top with a dark flue, a
 * cap of snow, a front of stones with a joint every `course` rows, and a shadow to the right.
 */
export function chimney(art: PixelArt, x: number, y: number, width: number, height: number, t: Tones, course: number): void {
  shadow(art, x + width + 1, y + height - 5, 3, 5, 0.22);
  shadow(art, x + width + 4, y + height - 2, 2, 3, 0.22);
  rect(art, x - 1, y - 1, width + 2, height + 2, INK);
  rect(art, x, y, width, 3, t.hi);
  rect(art, x + 1, y + 1, width - 2, 1, INK);
  rect(art, x, y + 3, width, height - 3, (px, py) => {
    const c = px === x ? t.hi : px >= x + width - 2 ? t.lo : t.base;
    const row = py - y - 3;
    if (row % course === course - 1) return mix(c, t.dark, 0.55);
    return (px - x + Math.floor(row / course) * 2) % 4 === 3 ? mix(c, t.dark, 0.3) : c;
  });
  hline(art, x, y + 3, width, t.dark);
  hline(art, x, y, width - 1, SNOW.lit);
}

/**
 * A flat roof from above: the cap of a low wall round it, and a deck of snow that lies lower,
 * with the shadow of the wall at the back and on the left.
 */
export function flatRoof(art: PixelArt, w: number, d: number, cap: Tones, seed: number): void {
  rect(art, 0, 0, w, d, cap.base);
  hline(art, 0, 1, w, cap.hi);
  vline(art, 1, 1, d - 1, cap.hi);
  vline(art, w - 2, 2, d - 2, cap.lo);
  hline(art, 0, d - 1, w, cap.lo);
  rect(art, 3, 3, w - 6, d - 6, snowPaint(SNOW.top, SNOW.mid, seed));
  rect(art, 3, 3, w - 6, 2, SNOW.dark);
  rect(art, 3, 3, 2, d - 6, SNOW.dark);
  hline(art, 5, 5, w - 8, SNOW.shade);
  vline(art, 5, 5, d - 8, SNOW.shade);
  hline(art, 3, 2, w - 6, cap.dark);
  vline(art, 2, 2, d - 5, cap.dark);
}

/** A machine on a flat roof: a lit top with a fan, a front with a grille, and a shadow. */
export function acUnit(art: PixelArt, x: number, y: number, width: number, depth: number, height: number): void {
  shadow(art, x + width + 1, y + 3, 4, depth + height - 1, 0.25);
  shadow(art, x + 3, y + depth + height + 1, width - 2, 2, 0.25);
  rect(art, x - 1, y - 1, width + 2, depth + height + 2, INK);
  rect(art, x, y, width, depth, METAL.hi);
  circle(art, x + 2, y + 1, depth - 2, METAL.dark);
  circle(art, x + 3, y + 2, depth - 4, METAL.base);
  rect(art, x + depth + 2, y + 2, width - depth - 4, depth - 4, METAL.base);
  rect(art, x, y + depth, width, height, (_px, py) => ((py - y - depth) % 2 === 0 ? METAL.lo : METAL.dark));
  vline(art, x, y + depth, height, METAL.base);
  hline(art, x, y, width, SNOW.lit);
}

/** A short pipe with a hood on a flat roof. */
export function vent(art: PixelArt, x: number, y: number): void {
  shadow(art, x + 4, y + 2, 2, 4, 0.25);
  rect(art, x - 1, y - 1, 5, 6, INK);
  rect(art, x, y, 3, 2, METAL.hi);
  rect(art, x, y + 2, 3, 2, METAL.lo);
}

/** A trash can of 4 by 6 pixels with its own outline. */
export function trashCan(art: PixelArt, x: number, y: number): void {
  rect(art, x, y, 4, 6, INK);
  hline(art, x, y, 4, SNOW.top);
  rect(art, x + 1, y + 1, 2, 5, METAL.base);
  vline(art, x + 1, y + 2, 4, METAL.hi);
  hline(art, x + 1, y + 1, 2, METAL.dark);
}

/** A box that stands at a wall, with its own outline: a lit top, a darker right side, and a blank panel. */
export function box(art: PixelArt, x: number, y: number, width: number, height: number, t: Tones, panel: number): void {
  rect(art, x - 1, y - 1, width + 2, height + 1, INK);
  rect(art, x, y, width, height, t.base);
  hline(art, x, y, width, SNOW.top);
  hline(art, x, y + 1, width, t.hi);
  vline(art, x + width - 1, y + 2, height - 2, t.lo);
  rect(art, x + 2, y + 3, width - 4, height - 6, panel);
  hline(art, x + 2, y + 3, width - 4, shade(panel, -0.2));
}
