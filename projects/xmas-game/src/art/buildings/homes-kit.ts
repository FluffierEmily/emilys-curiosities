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

/** The snow on a roof with two slopes: blue-grey, light on the back slope and dark on the front slope. */
export const ROOF_SNOW = { back: 0xdbe5f1, backStreak: 0xcbd8e8, front: 0xa2b2c9, frontStreak: 0x94a5be, ridge: 0x74889f } as const;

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
export const WALL_INSET = 1;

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
 * lies in the light and the front slope in shade, with a bright crest and a dark line between
 * them. The snow has slid off above the front eave, in an uneven line, and a little at the back.
 */
export function ridgeRoof(art: PixelArt, w: number, d: number, ridge: number, look: RoofLook): void {
  const { shingle: s, bare, seed } = look;
  const eave = d - 2;
  /** A bare shingle, `k` rows from an eave. */
  const shingleAt = (px: number, k: number, c: number) => {
    if (k % 3 === 2) return mix(c, s.dark, 0.6);
    return (px + (Math.floor(k / 3) % 2) * 2) % 4 === 0 ? mix(c, s.dark, 0.35) : c;
  };
  rect(art, 0, 0, w, ridge, (px, py) => {
    const edge = 2 + (hash(px >> 2, seed + 7) < 0.4 ? 1 : 0);
    if (py < edge) return shingleAt(px, py + 1, mix(s.base, s.hi, 0.6));
    if (py >= ridge - 2) return SNOW.lit;
    return hash(px >> 3, py, seed) < 0.07 ? ROOF_SNOW.backStreak : ROOF_SNOW.back;
  });
  rect(art, 0, ridge, w, eave - ridge, (px, py) => {
    // The edge of the snow goes in lumps of 4 pixels on a slow wave.
    const lump = Math.floor(hash(px >> 2, seed) * 3) + (hash(px >> 4, seed + 3) < 0.5 ? 0 : 2) - 2;
    const edge = Math.max(ridge + 3, eave - bare + lump);
    if (py === ridge) return ROOF_SNOW.ridge;
    if (py < edge) return hash(px >> 3, py, seed) < 0.07 ? ROOF_SNOW.frontStreak : ROOF_SNOW.front;
    if (py === edge) return SNOW.deep;
    return shingleAt(px, eave - 1 - py, sideTone(s, px / w));
  });
  hline(art, 0, eave, w, look.trim);
  hline(art, 0, eave + 1, w, shade(look.trim, -0.3));
  // The boards along the two gable ends.
  vline(art, 1, 1, eave - 1, look.trim);
  vline(art, w - 2, 1, eave - 1, shade(look.trim, -0.3));
  shadow(art, w - 4, 1, 2, eave - 1, 0.2);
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
