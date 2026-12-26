// The materials and the shared shapes of the buildings of Dresden.
import { fitCount, getPixel, hash, hline, mix, pixel, rect, repeat, vline, type Paint, type PixelArt } from '../canvas.ts';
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
  /** The depth of a house on the left and the right side. 0 for one house. */
  seg?: number;
  /** How uneven the edge of the snow is. */
  ragged?: number;
  /** The color of the hips and the ridge. Snow when it is left out. */
  hip?: number;
  /** Where a slope bends, as on a mansard roof: 0 at the eave to 1 at the ridge. A light line marks it. */
  kink?: number;
  /** The first row of each wing that crosses the courtyard of a ring, from the left wing to the right. */
  crosses?: number[];
}

// The tone of each slope: left, back, right, front. An inner slope falls to a courtyard.
const OUTER: Tone[] = ['hi', 'lit', 'dark', 'base'];
const INNER: Tone[] = ['dark', 'base', 'hi', 'lit'];
const SNOW_OUTER = [SNOW.base, SNOW.hi, SNOW.dark, SNOW.shade];
const SNOW_INNER = [SNOW.dark, SNOW.shade, SNOW.base, SNOW.hi];

/**
 * A roof seen from above, with four slopes. The ridge lies `reach` pixels inside the eaves.
 * With a `reach` of half the shorter side it is a hipped roof. With less, the roof is a ring
 * round a courtyard, which this function leaves alone. A slope that falls away from the eye
 * looks shorter and one that falls toward it looks longer: so the ridge of the back wing lies
 * near the back, and its inner slope, which falls into the courtyard, is the long one.
 */
export function roof(art: PixelArt, x: number, y: number, w: number, h: number, reach: number, look: RoofLook): void {
  const cuts = look.cuts ?? [];
  const seg = look.seg ?? 0;
  const far = reach * BACK;
  const near = reach * FRONT;
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      const t = py - y + 0.5;
      const b = y + h - py - 0.5;
      const ds = [px - x + 0.5, t <= far ? t / BACK : reach + (t - far) / FRONT, x + w - px - 0.5, b <= near ? b / FRONT : reach + (b - near) / BACK];
      let side = 0;
      for (let i = 1; i < 4; i++) if (ds[i]! < ds[side]!) side = i;
      let m = ds[side]!;
      let next = Infinity;
      for (let i = 0; i < 4; i++) if (i !== side && ds[i]! < next) next = ds[i]!;
      let inner = m > reach;
      let up = inner ? 2 - m / reach : m / reach;
      // Where two slopes meet: a hip on the outside, and a valley on the inside.
      let seam = next - m < 0.8;
      // A wing across the courtyard: it shows where it is higher than the inner slope.
      let crossed = -1;
      if (inner) {
        (look.crosses ?? []).forEach((first, i) => {
          const tc = py - first + 0.5;
          if (tc <= 0 || tc >= reach * 2) return;
          const upCross = (tc <= far ? tc / BACK : (reach * 2 - tc) / FRONT) / reach;
          if (upCross <= up) return;
          seam = up >= 0 && (upCross - up) * reach < 0.8;
          crossed = i;
          side = tc <= far ? 1 : 3;
          inner = false;
          up = upCross;
          m = upCross * reach;
        });
      }
      if (crossed < 0 && m > reach * 2) continue;
      // A flat side has its eave from left to right.
      const flat = side % 2 === 1;
      const along = flat ? px - x : py - y;
      const index = crossed >= 0 ? 200 + crossed : flat ? cuts.filter((c) => c <= px).length : seg > 0 ? 100 + Math.floor(along / seg) : 0;
      const tile = look.tiles[Math.floor(hash(index, crossed >= 0 ? 1 : side, look.seed) * look.tiles.length)]!;
      let tone = (inner ? INNER : OUTER)[side]!;
      if (look.courses > 0 && (flat ? py - y : px - x) % look.courses === 0) tone = DARKER[tone];
      let color = tile[tone];
      const ragged = (hash(flat ? px >> 1 : py >> 1, side, look.seed) - 0.5) * (look.ragged ?? 0.3);
      const snowy = up > 1 - look.snow + ragged;
      if (snowy) color = (inner ? SNOW_INNER : SNOW_OUTER)[side]!;
      else if (look.kink !== undefined && Math.abs(up - look.kink) * reach < 0.6) color = tile[LIGHTER[tone]];
      // The wall between two houses stands a little above the tiles.
      if (crossed < 0 && (flat ? cuts.includes(px) : seg > 0 && along > 0 && along % seg === 0)) color = snowy ? SNOW.dark : tile.deep;
      if (seam) color = inner || crossed >= 0 ? tile.deep : (look.hip ?? SNOW.hi);
      if (Math.abs(m - reach) < 0.55) color = look.hip ?? SNOW.hi;
      if (side === 3 && !inner && (crossed >= 0 ? up * near < 1 : py === y + h - 1)) color = tile.deep;
      pixel(art, px, py, color);
    }
  }
}

export interface GableLook {
  /** The rows, or the columns, of a course of tiles. 0 for none. */
  courses: number;
  /** How much of each slope the snow covers, from the ridge down: 0 to 1. */
  snow: number;
  /** How uneven the edge of the snow is. */
  ragged: number;
  seed: number;
}

/**
 * A roof of two slopes, seen from above. With `cross` the ridge runs from left to right: a lit
 * back slope and a longer front slope, with a light left end and a shaded right end. Without
 * it the ridge runs from the back to the front: a lit left slope and a shaded right one.
 */
export function gable(art: PixelArt, x: number, y: number, w: number, h: number, cross: boolean, tile: Tones, look: GableLook): void {
  const reach = cross ? h / 2 : w / 2;
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      const a = cross ? (py - y + 0.5) / BACK : px - x + 0.5;
      const b = cross ? (y + h - py - 0.5) / FRONT : x + w - px - 0.5;
      const side = cross ? (a < b ? 1 : 3) : a <= b ? 0 : 2;
      const m = Math.min(a, b);
      let tone = OUTER[side]!;
      if (look.courses > 0 && (cross ? py - y : px - x) % look.courses === 0) tone = DARKER[tone];
      if (cross && px - x < 2) tone = LIGHTER[tone];
      if (cross && x + w - px <= 3) tone = DARKER[tone];
      const ragged = (hash(cross ? px >> 1 : py >> 1, side, look.seed) - 0.5) * look.ragged;
      let color = m / reach > 1 - look.snow + ragged ? SNOW_OUTER[side]! : tile[tone];
      if (Math.abs(m - reach) < 0.55) color = SNOW.hi;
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

/**
 * A courtyard seen from above: its ground with snow, and the wall of the wing behind it, which
 * is the only wall that shows. The light comes from the upper left, so the left wing and the
 * back wing throw their shadow into the yard, and the right part of the ground is bright.
 */
export function court(art: PixelArt, x: number, y: number, w: number, h: number, t: Tones, seed: number): void {
  const tall = Math.max(4, Math.min(Math.round(h * 0.5), 20));
  rect(art, x, y, w, tall, (px) => (px - x < 6 ? t.dark : t.shade));
  hline(art, x, y, w, t.deep);
  hline(art, x, y + 1, w, t.deep);
  hline(art, x, y + 2, w, t.dark);
  repeat(x + 2, w - 4, 3, fitCount(w - 4, 3, 3), (left) => {
    for (let wy = y + 4; wy + 5 <= y + tall; wy += 7) win(art, left, wy, 3, 4, t, { sill: false, lit: hash(left, wy, seed) < 0.3 });
  });
  const top = y + tall;
  const deep = h - tall;
  rect(art, x, top, w, deep, (px, py) => {
    // The shadow lies along the left wing and along the foot of the wall.
    const edge = Math.min((px - x) / 6, (py - top) / 3) + (hash(px >> 1, py >> 1, seed) - 0.5) * 0.3;
    if (edge < 1) return SNOW.dark;
    if (edge < 1.6) return SNOW.shade;
    return px - x > w * 0.5 && py - top > deep * 0.35 ? SNOW.hi : SNOW.base;
  });
  // A door in the wall, and the path that feet have trodden from it.
  if (tall >= 12 && w >= 14) {
    const dx = x + Math.round(w * 0.28);
    rect(art, dx, top - 5, 3, 5, DOOR_LIGHT);
    hline(art, dx, top - 5, 3, t.deep);
    vline(art, dx + 2, top - 4, 4, DOOR);
    for (let py = top; py < y + h; py++) hline(art, dx + (hash(py >> 2, 7, seed) < 0.4 ? 1 : 0), py, 2, py - top < 3 ? SNOW.shade : SNOW.dark);
  }
  // A small fir in the yard, with snow on it.
  if (w >= 18 && deep >= 13) {
    const fx = x + Math.round(w * 0.56);
    const fy = top + Math.round(deep * 0.42);
    rect(art, fx + 3, fy + 4, 4, 2, SNOW.shade);
    pixel(art, fx + 2, fy, SNOW.hi);
    hline(art, fx + 1, fy + 1, 3, SNOW.hi);
    hline(art, fx + 1, fy + 2, 3, PALETTE.pine);
    pixel(art, fx + 1, fy + 2, SNOW.base);
    hline(art, fx, fy + 3, 5, PALETTE.pine);
    hline(art, fx, fy + 3, 2, PALETTE.pineLight);
    hline(art, fx, fy + 4, 5, PALETTE.pineDark);
    pixel(art, fx + 2, fy + 5, PALETTE.woodDark);
  }
}
