// The materials and the shared shapes of the buildings of Dresden.
import { getPixel, hash, hline, mix, pixel, rect, vline, type Paint, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';

/** The tones of one material, from the lightest to the darkest. */
export interface Tones {
  hi: number;
  lit: number;
  base: number;
  shade: number;
  dark: number;
  deep: number;
}
export type Tone = keyof Tones;

export const OUT = PALETTE.outline;

/** The tones of a material: warm in the light, and cool in the shade. */
export function tones(base: number): Tones {
  return {
    hi: mix(base, 0xfff6e0, 0.42),
    lit: mix(base, 0xfff6e0, 0.2),
    base,
    shade: mix(base, OUT, 0.17),
    dark: mix(base, OUT, 0.35),
    deep: mix(base, OUT, 0.6),
  };
}

export const DARKER: Record<Tone, Tone> = { hi: 'lit', lit: 'base', base: 'shade', shade: 'dark', dark: 'deep', deep: 'deep' };
export const LIGHTER: Record<Tone, Tone> = { hi: 'hi', lit: 'hi', base: 'lit', shade: 'base', dark: 'shade', deep: 'dark' };

/** Sandstone, and the darker sandstone of what stands further back. */
export const SAND = tones(0xc6b28c);
export const SAND_FAR = tones(0xab9a7c);
/** An old stone in a wall, blackened by time. */
export const OLD_STONE = 0x8a7a62;
export const COPPER = tones(0x6a9f88);
export const SLATE = tones(0x657080);
/** The dark slate of a roof. Its lit slopes stay dark, so that they do not shine like glass. */
const DARK = tones(0x555963);
export const DARK_SLATE: Tones = { ...DARK, hi: DARK.lit, lit: mix(DARK.base, DARK.lit, 0.5) };
export const BRONZE = tones(0x55695f);
export const WOOD = tones(0xa98457);
/** Red roof tiles. A block of houses mixes them. */
export const TILES = [tones(0xa2553f), tones(0x8f4e3c), tones(0xae6449)];
/** The plaster of the town houses. */
export const PLASTER = [0xd6c7a2, 0xc9a66e, 0xc49a8a, 0xa6b398, 0xa2aeb9, 0xd0cbc0, 0xc79d7c, 0xb6a3ad].map(tones);
export const SNOW = { hi: PALETTE.drift, base: PALETTE.snow, shade: PALETTE.speck, dark: PALETTE.whiteShade };
/** Whether a color is one of the tones of the snow. */
export function isSnow(color: number): boolean {
  return (Object.values(SNOW) as number[]).includes(color);
}
export const GLASS = 0x323e58;
export const GLASS_SHINE = 0x52628a;
/** A window with light behind it. */
export const GLOW = PALETTE.gold;
export const GLOW_LIGHT = PALETTE.goldLight;
export const GLOW_DARK = PALETTE.goldDark;
export const DOOR = 0x4f3828;
export const DOOR_LIGHT = 0x76563a;

/** A front that the light meets from the left: a lit left edge, and a shaded right part. */
export function wall(x: number, w: number, t: Tones): Paint {
  return (px) => {
    const u = (px - x + 0.5) / w;
    return u < 0.07 ? t.lit : u < 0.72 ? t.base : t.shade;
  };
}

/** Balusters: posts of 2 pixels with a gap of 1 pixel. */
export function balusters(light: number, gap: number): Paint {
  return (px) => (px % 3 === 0 ? gap : light);
}

/**
 * A hole in a wall, filled with `fill`. Its top and its left edge are `edge`, the shadow of
 * the wall, so that it lies deeper. An arch keeps the wall in its upper corners.
 */
export function opening(art: PixelArt, x: number, y: number, w: number, h: number, fill: Paint, arch: boolean, edge: number): void {
  const corners: [number, number][] =
    !arch || w < 3
      ? []
      : w < 7
        ? [
            [x, y],
            [x + w - 1, y],
          ]
        : [
            [x, y],
            [x + 1, y],
            [x, y + 1],
            [x + w - 1, y],
            [x + w - 2, y],
            [x + w - 1, y + 1],
          ];
  const kept = corners.map(([cx, cy]) => getPixel(art, cx, cy));
  rect(art, x, y, w, h, fill);
  hline(art, x, y, w, edge);
  vline(art, x, y, h, edge);
  if (corners.length > 2) pixel(art, x + 1, y + 1, edge);
  corners.forEach(([cx, cy], i) => pixel(art, cx, cy, kept[i]!));
}

/** A window that lies deeper than the wall, with a light sill. A lit one glows warm. */
export function win(
  art: PixelArt,
  x: number,
  y: number,
  w: number,
  h: number,
  t: Tones,
  o: { arch?: boolean; lit?: boolean; sill?: boolean; bars?: boolean } = {},
): void {
  opening(art, x, y, w, h, o.lit ? GLOW : GLASS, o.arch ?? false, t.deep);
  if (o.lit && w >= 4 && h >= 5) rect(art, x + 2, y + 2, w - 3, h - 3, GLOW_LIGHT);
  if (!o.lit && w >= 4 && h >= 5) vline(art, x + w - 1, y + 2, h - 2, GLASS_SHINE);
  const bar = o.lit ? GLOW_DARK : mix(GLASS, t.base, 0.45);
  if (o.bars !== false && w >= 5) vline(art, x + (w >> 1), y + 1, h - 1, bar);
  if (o.bars !== false && h >= 10) hline(art, x + 1, y + Math.round(h * 0.38), w - 1, bar);
  if (o.sill !== false) hline(art, x - 1, y + h, w + 2, t.hi);
}

/** A wooden door of two leaves. */
export function door(art: PixelArt, x: number, y: number, w: number, h: number, t: Tones, arch = true): void {
  opening(art, x, y, w, h, DOOR_LIGHT, arch, t.deep);
  vline(art, x + (w >> 1), y + 1, h - 1, DOOR);
  vline(art, x + w - 1, y + 2, h - 2, DOOR);
  if (h >= 12) hline(art, x + 1, y + Math.round(h * 0.3), w - 1, DOOR);
  pixel(art, x + (w >> 1) - 1, y + Math.round(h * 0.6), GLOW);
}

/** The tone of a round shape at `u` of its width, with the light from the left. */
export function roundTone(u: number): Tone {
  return u < 0.1 ? 'base' : u < 0.32 ? 'hi' : u < 0.54 ? 'lit' : u < 0.74 ? 'base' : u < 0.9 ? 'shade' : 'dark';
}

/** The left and the right end of row `j` of a turned shape. */
function latheRow(cx: number, h: number, half: (t: number) => number, j: number): [number, number] {
  const hw = half((j + 0.5) / h);
  return [Math.round(cx - hw), Math.round(cx + hw)];
}

/**
 * A turned shape, such as a dome or a round tower: `half` gives half its width from the top
 * (0) to the bottom (1). The left is lit and the right is in shade.
 */
export function lathe(art: PixelArt, cx: number, y: number, h: number, half: (t: number) => number, t: Tones): void {
  for (let j = 0; j < h; j++) {
    const [left, right] = latheRow(cx, h, half, j);
    for (let px = left; px < right; px++) pixel(art, px, y + j, t[roundTone((px - left + 0.5) / (right - left))]);
  }
}

/** Paints a part of a turned shape: the rows from `t0` to `t1`, and of each row from `u0` to `u1` of its width. */
export function latheBand(
  art: PixelArt,
  cx: number,
  y: number,
  h: number,
  half: (t: number) => number,
  t0: number,
  t1: number,
  u0: number,
  u1: number,
  paint: Paint,
): void {
  for (let j = Math.round(t0 * h); j < Math.round(t1 * h); j++) {
    const [left, right] = latheRow(cx, h, half, j);
    for (let px = left; px < right; px++) {
      const u = (px - left + 0.5) / (right - left);
      if (u >= u0 && u < u1) pixel(art, px, y + j, paint);
    }
  }
}

/** A cap that swells like a bell, `radius` wide at its foot, with a short point on top. */
export function hood(radius: number): (t: number) => number {
  return (t) => (t < 0.2 ? 1.5 : 1.5 + (radius - 1.5) * Math.sin(((t - 0.2) / 0.8) * (Math.PI / 2)));
}

/** How much shorter the back slope of a roof looks than it is, and how much longer the front slope. */
export const BACK = 0.76;
export const FRONT = 1.24;

export interface RoofLook {
  /** The tiles. A roof of several houses mixes them. */
  tiles: Tones[];
  /** The rows of a course of tiles. 0 for none. */
  courses: number;
  /** How much of each slope the snow covers, from the ridge down: 0 to 1. */
  snow: number;
  seed: number;
  /** Where one house ends and the next begins, from left to right. */
  cuts?: number[];
  /** How uneven the edge of the snow is. */
  ragged?: number;
  /**
   * The snow lies along the ridge and has slid down from it: far on the back slope and on the
   * left one, which are lit, and less on the other two, with an uneven lower edge. Without
   * this the snow covers the same share of each slope.
   */
  drift?: boolean;
  /** Where a slope bends, as on a mansard roof: 0 at the eave to 1 at the ridge. A light line marks it. */
  kink?: number;
}

// The tone of each slope: left, back, right, front.
const SLOPE: Tone[] = ['hi', 'lit', 'dark', 'base'];
const SLOPE_SNOW = [SNOW.base, SNOW.hi, SNOW.dark, SNOW.shade];
/** How much further the snow of a drift reaches down each slope. */
const DRIFT = [1.2, 2, 0.55, 0.8];

/**
 * A hipped roof seen from above. The ridge lies `reach` pixels inside the eaves: half the
 * shorter side. A slope that falls away from the eye looks shorter and one that falls toward
 * it looks longer: so the ridge lies nearer to the back than to the front.
 */
export function roof(art: PixelArt, x: number, y: number, w: number, h: number, reach: number, look: RoofLook): void {
  const cuts = look.cuts ?? [];
  const far = reach * BACK;
  const near = reach * FRONT;
  /** The slope that a pixel lies on, how far up it lies there (0 to 1), and how near the next slope is. */
  const place = (px: number, py: number) => {
    const t = py - y + 0.5;
    const b = y + h - py - 0.5;
    const ds = [px - x + 0.5, t <= far ? t / BACK : reach + (t - far) / FRONT, x + w - px - 0.5, b <= near ? b / FRONT : reach + (b - near) / BACK];
    let side = 0;
    for (let i = 1; i < 4; i++) if (ds[i]! < ds[side]!) side = i;
    let next = Infinity;
    for (let i = 0; i < 4; i++) if (i !== side && ds[i]! < next) next = ds[i]!;
    return { side, m: ds[side]!, next };
  };
  const snowyAt = (px: number, py: number) => {
    const { side, m } = place(px, py);
    const along = side % 2 === 1 ? px : py;
    // The edge of the snow goes in soft lumps of 4 pixels, on a slow wave where it has drifted.
    let ragged = (hash(along >> 2, side, look.seed) - 0.5) * (look.ragged ?? 0.3);
    if (look.drift === true) ragged += (hash(along >> 4, side + 4, look.seed) - 0.5) * 0.2;
    return m / reach > 1 - look.snow * (look.drift === true ? DRIFT[side]! : 1) + ragged;
  };
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      const { side, m, next } = place(px, py);
      // A flat side has its eave from left to right. An end slope has the tiles of the house at that end.
      const flat = side % 2 === 1;
      const index = flat ? cuts.filter((c) => c <= px).length : side === 0 ? 0 : cuts.length;
      const tile = look.tiles[Math.floor(hash(index, look.seed) * look.tiles.length)]!;
      let tone = SLOPE[side]!;
      if (look.courses > 0 && (flat ? py - y : px - x) % look.courses === 0) tone = DARKER[tone];
      let color = tile[tone];
      const snowy = snowyAt(px, py);
      if (snowy) color = SLOPE_SNOW[side]!;
      else if (look.kink !== undefined && Math.abs(m / reach - look.kink) * reach < 0.6) color = tile[LIGHTER[tone]];
      // The wall between two houses stands a little above the tiles.
      if (flat && cuts.includes(px)) color = snowy ? SNOW.dark : tile.deep;
      // Where two slopes meet, a hip or the ridge: snow in the snow, and light tiles below it.
      if (next - m < 0.8 || Math.abs(m - reach) < 0.55) color = snowy ? SNOW.hi : tile.lit;
      // The lower edge of the snow on the front slope is thick: its underside is dark.
      else if (snowy && side === 3 && look.drift === true && !snowyAt(px, py + 1)) color = SNOW.dark;
      if (side === 3 && py === y + h - 1) color = tile.deep;
      pixel(art, px, py, color);
    }
  }
}

/** A dormer on a front slope: 5 pixels wide and 6 tall, with snow on its little roof. */
export function dormer(art: PixelArt, x: number, y: number, t: Tones, tile: Tones): void {
  hline(art, x + 1, y, 3, SNOW.hi);
  hline(art, x, y + 1, 5, SNOW.base);
  rect(art, x, y + 2, 5, 4, t.lit);
  rect(art, x + 1, y + 2, 3, 3, GLASS);
  hline(art, x + 1, y + 2, 3, t.deep);
  vline(art, x + 4, y + 2, 4, t.shade);
  vline(art, x + 5, y + 2, 4, tile.deep);
}

/** A chimney: 3 pixels wide and 5 tall, with snow on top and a shadow to the right, on tiles or on snow. */
export function chimney(art: PixelArt, x: number, y: number): void {
  const snow = isSnow(getPixel(art, x + 3, y + 4));
  rect(art, x, y, 3, 5, 0xb5a892);
  hline(art, x, y, 3, SNOW.hi);
  vline(art, x + 2, y + 1, 4, 0x756c62);
  rect(art, x + 3, y + 3, 2, 2, snow ? SNOW.dark : TILES[1]!.deep);
}
