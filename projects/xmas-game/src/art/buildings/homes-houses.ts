// The drawings of the cabin, the ice hut, and the two homes of the suburb.
import type { PartKind } from '../../game/types.ts';
import { circle, createArt, dome, hash, hline, line, mix, outline, pixel, rect, shade, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import {
  BRICK,
  CONCRETE,
  CUT,
  GLASS,
  ICE,
  INK,
  METAL,
  SNOW,
  TRIM,
  WALL_INSET,
  brickPaint,
  chimney,
  doorAt,
  eaveShadow,
  hood,
  onSlope,
  peakDrop,
  peakHeight,
  peakRoof,
  ridgeRoof,
  shadow,
  sideTone,
  snowPaint,
  tint,
  tones,
  trashCan,
  wallPaint,
  windowAt,
  type Tones,
} from './homes-kit.ts';
import { frontTop, pictureHeight, type BuildingDrawer, type BuildingSize } from './types.ts';

const LOG = tones(PALETTE.wood);
const STONE = tones(0x8b9098);
/** The faded cream siding of the colonial, and the faded sage siding of the ranch. */
const CREAM_SIDING = tones(0xbfb394);
const SAGE_SIDING = tones(0x98a691);
const SHUTTER = tones(0x4d605c);
const SLATE = tones(0x5b5f6b);
const BROWN_ROOF = tones(0x6a5548);
const TARP = tones(0x4f78a0);
const GARAGE = tones(0xc4c2b6);
const HUT = tones(0xb39a5c);
const DOOR_RED = 0x7d3a32;
const DOOR_TEAL = 0x4a6a6c;

// ---------------------------------------------------------------------------------------------
// The cabin of the forest.

const cabin: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  const mid = Math.round(w / 2);
  const left = WALL_INSET;
  const wide = w - 2 * WALL_INSET;

  // The logs: 4 rows each, lit on top, with a dark gap below.
  rect(art, left, f, wide, rise, (px, py) => {
    const c = sideTone(LOG, (px - left) / wide);
    const k = (py - f) % 4;
    return k === 0 ? mix(c, LOG.hi, 0.6) : k === 3 ? LOG.dark : c;
  });
  // The corners: the cut ends of the logs of the side walls, at each second log.
  for (let y = f + 4; y < base - 4; y += 8) {
    for (const x of [left + 1, w - left - 5]) {
      rect(art, x, y, 4, 3, CUT.base);
      hline(art, x, y, 4, CUT.hi);
      rect(art, x + 1, y + 1, 2, 1, CUT.lo);
    }
    vline(art, left + 5, y, 3, LOG.dark);
    vline(art, w - left - 6, y, 3, LOG.dark);
  }
  rect(art, left, base - 3, wide, 3, (px, py) => (py === base - 3 ? STONE.hi : (px + py * 3) % 7 === 0 ? STONE.dark : STONE.base));

  // Two windows with warm light, green shutters, and snow on the sill.
  const winY = f + 12;
  for (const x of [9, w - 18]) {
    tint(art, x - 4, winY - 3, 17, 17, PALETTE.gold, 0.2);
    for (const sx of [x - 3, x + 10]) {
      rect(art, sx, winY - 1, 2, 11, (_px, py) => ((py - winY) % 2 === 0 ? PALETTE.pine : PALETTE.pineDark));
    }
    windowAt(art, x, winY, 9, 9, { trim: LOG.dark, lit: true, bars: 'cross' });
    hline(art, x - 1, winY + 9, 11, SNOW.lit);
  }

  // The door with a wreath, under a small gable on two posts, and a stone step.
  const doorY = base - 2 - 17;
  hood(art, mid, doorY - 8, 9, 6, LOG.dark);
  doorAt(art, mid - 5, doorY, 10, 17, DOOR_RED, LOG.dark);
  shadow(art, mid - 5, doorY, 10, 2, 0.3);
  circle(art, mid - 3, doorY + 3, 6, PALETTE.pine);
  circle(art, mid - 1, doorY + 5, 2, shade(DOOR_RED, -0.2));
  pixel(art, mid - 2, doorY + 4, PALETTE.pineLight);
  pixel(art, mid, doorY + 8, PALETTE.red);
  for (const x of [mid - 9, mid + 7]) {
    rect(art, x, doorY - 1, 2, 17, LOG.lo);
    vline(art, x, doorY - 1, 17, LOG.hi);
  }
  // A lantern at the door.
  tint(art, mid + 9, doorY + 1, 5, 6, PALETTE.gold, 0.3);
  pixel(art, mid + 11, doorY + 2, INK);
  pixel(art, mid + 11, doorY + 3, PALETTE.goldLight);
  pixel(art, mid + 11, doorY + 4, PALETTE.gold);
  rect(art, mid - 10, base - 2, 20, 2, STONE.hi);
  hline(art, mid - 9, base - 2, 7, SNOW.top);

  // The roof: thick snow, the back slope in the light and the front slope in shade.
  const ridge = Math.round(d * 0.36);
  rect(art, 0, 0, w, ridge, snowPaint(SNOW.top, SNOW.mid, 2));
  hline(art, 0, ridge - 1, w, SNOW.lit);
  rect(art, 0, ridge, w, d - ridge, (px, py) => {
    if (py === ridge) return SNOW.dark;
    if (py >= d - 6) return SNOW.mid;
    return hash(px >> 3, py, 4) < 0.07 ? SNOW.mid : SNOW.shade;
  });
  // The snow hangs over the eave in lumps, with a dark underside, a shadow, and icicles.
  for (let px = 0; px < w; px++) {
    const lip = f + 1 + Math.floor(hash(px >> 2, 3) * 3);
    vline(art, px, f, lip - f - 1, SNOW.mid);
    pixel(art, px, lip - 1, SNOW.deep);
    shadow(art, px, lip, 1, 1, 0.55);
    shadow(art, px, lip + 1, 1, 1, 0.28);
    if (hash(px, 9) < 0.14 && Math.abs(px - mid) > 12) vline(art, px, lip, 1 + Math.floor(hash(px, 5) * 3), ICE);
  }
  vline(art, 1, 1, d, SNOW.lit);
  shadow(art, w - 3, 1, 2, d, 0.18);

  chimney(art, w - 21, 4, 9, 19, STONE, 3);
  pixel(art, w - 17, 5, PALETTE.carrot);

  outline(art, INK);
  return art;
};

// ---------------------------------------------------------------------------------------------
// The hut of an ice fisher on the lake.

const iceHut: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;

  // Painted planks, with the paint worn off near the ice.
  rect(art, 1, f, w - 2, rise, (px, py) => {
    const c = sideTone(HUT, px / w);
    if (px % 4 === 3) return mix(c, HUT.dark, 0.5);
    return py > base - 6 && hash(px >> 1, py, 6) < 0.3 ? mix(c, LOG.lo, 0.6) : c;
  });
  vline(art, 2, f, rise, TRIM);
  vline(art, w - 3, f, rise, shade(TRIM, -0.25));
  // The runners that the hut is pulled on.
  rect(art, 1, base - 2, w - 2, 2, LOG.dark);

  doorAt(art, 6, base - 2 - 13, 8, 13, DOOR_TEAL, TRIM);
  windowAt(art, 18, f + 7, 4, 5, { trim: TRIM, lit: true, bars: 'none' });
  eaveShadow(art, 1, f, w - 2);

  ridgeRoof(art, w, d, Math.round(d * 0.36), { shingle: tones(0x4c515c), trim: LOG.lo, bare: 3, seed: 8 });

  // The stove pipe with its cap.
  const px = w - 8;
  shadow(art, px + 4, 11, 3, 4, 0.25);
  rect(art, px - 2, 2, 7, 4, INK);
  rect(art, px - 1, 6, 5, 9, INK);
  hline(art, px - 1, 3, 5, SNOW.lit);
  hline(art, px - 1, 4, 5, METAL.lo);
  vline(art, px, 6, 8, METAL.hi);
  vline(art, px + 1, 6, 8, METAL.base);
  vline(art, px + 2, 6, 8, METAL.dark);

  outline(art, INK);
  return art;
};

// ---------------------------------------------------------------------------------------------
// The pieces that the two homes share.

type Shutter = 'on' | 'gone' | 'loose';

/**
 * A shutter of 2 by `height` pixels. One that is gone leaves a strip of fresh paint and two
 * holes. A loose one hangs lower, and its lower half leans to the side `lean`.
 */
function shutter(art: PixelArt, x: number, y: number, height: number, state: Shutter, wall: Tones, lean: number): void {
  if (state !== 'on') {
    rect(art, x, y, 2, height, mix(wall.base, wall.hi, 0.8));
    pixel(art, x, y + 1, wall.dark);
    pixel(art, x + 1, y + height - 2, wall.dark);
  }
  if (state === 'gone') return;
  const top = state === 'loose' ? y + 2 : y;
  for (let i = 0; i < height; i++) {
    const sx = state === 'loose' && i >= height / 2 ? x + lean : x;
    pixel(art, sx, top + i, i % 2 === 1 ? SHUTTER.dark : SHUTTER.hi);
    pixel(art, sx + 1, top + i, i % 2 === 1 ? SHUTTER.dark : SHUTTER.base);
  }
}

interface HouseWindow {
  left?: Shutter;
  right?: Shutter;
  lit?: boolean;
  boarded?: boolean;
}

/** A window of 6 by 8 pixels with two shutters, and the dirt that runs down below its sill. */
function houseWindow(art: PixelArt, x: number, y: number, look: HouseWindow, wall: Tones): void {
  shutter(art, x - 3, y - 1, 10, look.left ?? 'on', wall, -1);
  shutter(art, x + 7, y - 1, 10, look.right ?? 'on', wall, 1);
  windowAt(art, x, y, 6, 8, { trim: TRIM, lit: look.lit === true, bars: 'rail' });
  if (look.boarded === true) {
    rect(art, x, y + 5, 6, 3, CUT.base);
    hline(art, x, y + 5, 6, CUT.lo);
    pixel(art, x + 1, y + 6, CUT.dark);
    pixel(art, x + 4, y + 6, CUT.dark);
  }
  shadow(art, x - 1, y + 10, 1, 4, 0.16);
  shadow(art, x + 6, y + 10, 1, 3, 0.16);
}

/** The front wall of a home: siding with dirt, and a footing. It begins `g` rows higher for a gable. */
function houseWall(art: PixelArt, w: number, f: number, rise: number, g: number, t: Tones, seed: number): void {
  const left = WALL_INSET;
  const wide = w - 2 * WALL_INSET;
  rect(art, left, f - g, wide, rise + g, wallPaint(left, f, wide, t, 3));
  for (let px = left + 2; px < left + wide - 2; px++) {
    if (hash(px, seed) < 0.16) shadow(art, px, f + 2, 1, 3 + Math.floor(hash(px, seed + 1) * rise * 0.5), 0.12);
  }
  // Paint that has peeled off, down to the grey wood.
  for (let i = 0; i < 6; i++) {
    const px = left + 3 + Math.floor(hash(i, seed + 2) * (wide - 9));
    const py = f + 3 + Math.floor(hash(i, seed + 3) * (rise - 12));
    tint(art, px, py, 2 + Math.floor(hash(i, seed + 4) * 3), 2, 0x6f6756, 0.45);
  }
  // The damp at the foot of the wall.
  tint(art, left, f + rise - 7, wide, 4, 0x56634e, 0.16);
  rect(art, left, f + rise - 3, wide, 3, (px, py) => (py === f + rise - 3 ? CONCRETE.hi : px % 6 === 0 ? CONCRETE.lo : CONCRETE.base));
  vline(art, left + 1, f - g, rise + g, t.hi);
}

/** A front door of 8 by 14 pixels round `cx`, under a small gable on two posts, on a stoop. */
function entry(art: PixelArt, cx: number, base: number, half: number, color: number): void {
  const y = base - 2 - 14;
  hood(art, cx, y - 6, half, 4, shade(TRIM, -0.25));
  doorAt(art, cx - 4, y, 8, 14, color, TRIM);
  shadow(art, cx - 4, y, 8, 1, 0.3);
  vline(art, cx - half, y - 1, 15, TRIM);
  vline(art, cx + half - 1, y - 1, 15, shade(TRIM, -0.25));
  rect(art, cx - half - 1, base - 2, 2 * half + 2, 2, CONCRETE.hi);
  hline(art, cx - half, base - 2, 4, SNOW.top);
}

/** A tarp over a hole in a roof: a cloth with creases, and a brick on two of its corners. */
function tarp(art: PixelArt, x: number, y: number, width: number, height: number): void {
  rect(art, x, y, width, height, TARP.base);
  line(art, x, y + height - 3, x + width - 3, y, TARP.hi);
  line(art, x + 1, y + height - 3, x + width - 2, y, TARP.hi);
  line(art, x + 3, y + height - 1, x + width - 1, y + 3, TARP.lo);
  hline(art, x, y, width, TARP.hi);
  vline(art, x, y, height, TARP.hi);
  vline(art, x + width - 1, y + 1, height - 1, TARP.lo);
  // The lower edge hangs in folds.
  for (let px = x; px < x + width; px++) pixel(art, px, y + height - 1, (px - x) % 4 < 2 ? TARP.dark : TARP.lo);
  shadow(art, x + 1, y + height, width, 1, 0.3);
  rect(art, x, y, 2, 2, BRICK.base);
  rect(art, x + width - 2, y + height - 2, 2, 2, BRICK.lo);
}

/**
 * A patch of newer shingles in the bare strip of a roof. Its courses run across, or upright
 * on a roof with its ridge from back to front. `phase` fits their lines to those of the roof.
 */
function patch(art: PixelArt, x: number, y: number, width: number, height: number, upright: boolean, phase: number): void {
  const t = tones(0x94664a);
  rect(art, x, y, width, height, (px, py) => {
    const along = upright ? py - y : px - x;
    const across = upright ? px - x : py - y;
    if (across % 3 === phase) return t.dark;
    return (along + Math.floor(across / 3) * 2) % 4 === 0 ? t.lo : t.base;
  });
}

/** A garage door: rows of panels with small windows in the top row, a dent, and a streak of rust. */
function garageDoor(art: PixelArt, x: number, y: number, width: number, height: number): void {
  rect(art, x - 1, y - 1, width + 2, height + 1, shade(TRIM, -0.2));
  rect(art, x, y, width, height, (px, py) => {
    const c = sideTone(GARAGE, (px - x) / width);
    const k = (py - y) % 4;
    return k === 3 ? shade(GARAGE.dark, -0.12) : k === 0 ? mix(c, GARAGE.hi, 0.7) : c;
  });
  for (let px = x + 2; px + 3 < x + width; px += 4) rect(art, px, y + 1, 3, 2, GLASS.base);
  tint(art, x + width - 7, y + 4, 5, 3, 0x6f7478, 0.35);
  tint(art, x + 3, y + 5, 1, height - 5, 0x8a5a2b, 0.4);
  hline(art, x, y, width, GARAGE.dark);
  vline(art, x, y, height, GARAGE.dark);
  pixel(art, x + Math.floor(width / 2), y + height - 3, INK);
}

/** A bush with snow on it. */
function bush(art: PixelArt, x: number, y: number, width: number, height: number): void {
  dome(art, x - 1, y - 1, width + 2, height + 1, INK);
  dome(art, x, y, width, height, PALETTE.pineDark);
  dome(art, x, y, width - 2, height - 1, PALETTE.pine);
  dome(art, x + 1, y, width - 3, 2, SNOW.top);
}

/** An antenna on a roof: a mast and two bars. */
function antenna(art: PixelArt, x: number, y: number): void {
  vline(art, x, y, 10, INK);
  hline(art, x - 3, y + 1, 7, INK);
  hline(art, x - 2, y + 3, 5, INK);
}

// ---------------------------------------------------------------------------------------------
// The two-story colonial.

/** Its long side faces her: the ridge runs from left to right. */
function colonialWide(size: BuildingSize): PixelArt {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  const mid = Math.round(w / 2);

  houseWall(art, w, f, rise, 0, CREAM_SIDING, 21);
  houseWindow(art, 6, f + 5, {}, CREAM_SIDING);
  houseWindow(art, mid - 3, f + 5, { boarded: true, left: 'loose' }, CREAM_SIDING);
  houseWindow(art, w - 12, f + 5, {}, CREAM_SIDING);
  houseWindow(art, 6, f + 22, {}, CREAM_SIDING);
  houseWindow(art, w - 12, f + 22, { lit: true, right: 'gone' }, CREAM_SIDING);
  entry(art, mid, base, 7, DOOR_RED);
  eaveShadow(art, WALL_INSET, f, w - 2 * WALL_INSET);

  ridgeRoof(art, w, d, Math.round(d * 0.36), { shingle: SLATE, trim: TRIM, bare: 10, seed: 5 });
  tarp(art, 8, d - 13, 12, 8);
  chimney(art, w - 14, 3, 6, 14, BRICK, 2);

  outline(art, INK);
  return art;
}

/** A tarp that lies on a slope of a roof with its ridge from back to front, `row` rows from the back edge. */
function slopeTarp(art: PixelArt, w: number, run: number, x: number, row: number, width: number, height: number): void {
  onSlope(art, w, run, x, row, width, height, (i, j) => {
    if (i < 2 && j < 2) return BRICK.base;
    if (i >= width - 2 && j >= height - 2) return BRICK.lo;
    if (j === height - 1) return i % 4 < 2 ? TARP.dark : TARP.lo;
    if (j === 0 || i === 0) return TARP.hi;
    if (i === width - 1) return TARP.lo;
    // Two creases run down the cloth.
    return i - j === 1 ? TARP.hi : i - j === -2 ? TARP.lo : TARP.base;
  });
  for (let i = 0; i < width; i++) shadow(art, x + i, row + peakDrop(w, run, x + i) + height, 1, 1, 0.3);
}

/** Its gable end faces her: the ridge runs from back to front. */
function colonialTurned(size: BuildingSize): PixelArt {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  const run = 2;
  const g = peakHeight(w, run);

  houseWall(art, w, f, rise, g, CREAM_SIDING, 23);
  houseWindow(art, 6, f + 5, {}, CREAM_SIDING);
  houseWindow(art, w - 12, f + 5, { right: 'loose' }, CREAM_SIDING);
  houseWindow(art, w - 12, f + 22, { lit: true, right: 'gone' }, CREAM_SIDING);
  entry(art, 8, base, 5, DOOR_RED);
  // The vent of the attic.
  rect(art, w / 2 - 2, f - 3, 4, 3, shade(TRIM, -0.1));
  hline(art, w / 2 - 2, f - 2, 4, GLASS.dark);

  peakRoof(art, w, d, run, {
    shingle: SLATE,
    trim: TRIM,
    bare: 3,
    seed: 5,
    slides: [{ left: false, from: 0.6, to: 0.88, reach: 0.55 }],
  });
  slopeTarp(art, w, run, 3, Math.round((d - g) * 0.46), 8, 10);
  chimney(art, w - 12, Math.round(d * 0.2), 6, 13, BRICK, 2);

  outline(art, INK);
  return art;
}

const colonial: BuildingDrawer = (size) => (size.w >= size.d ? colonialWide(size) : colonialTurned(size));

// ---------------------------------------------------------------------------------------------
// The one-story ranch.

function ranchWide(size: BuildingSize): PixelArt {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  const right = w - WALL_INSET;

  houseWall(art, w, f, rise, 0, SAGE_SIDING, 31);
  rect(art, 25, base - 6, right - 25, 6, brickPaint(25, right - 25, BRICK));
  hline(art, 25, base - 6, right - 25, BRICK.hi);
  garageDoor(art, 5, base - 1 - 12, 18, 12);

  // The front door, its lamp, and a step.
  doorAt(art, 28, base - 2 - 14, 8, 14, DOOR_TEAL, TRIM);
  rect(art, 26, base - 2, 12, 2, CONCRETE.hi);
  hline(art, 26, base - 2, 5, SNOW.top);
  pixel(art, 38, f + 8, INK);
  pixel(art, 38, f + 9, PALETTE.gold);

  // The picture window: a large pane between two narrow ones, with a curtain on the left.
  const wx = 42;
  const wy = f + 8;
  windowAt(art, wx, wy, 19, 8, { trim: TRIM, lit: false, bars: 'none' });
  vline(art, wx + 3, wy, 8, TRIM);
  vline(art, wx + 15, wy, 8, TRIM);
  rect(art, wx + 4, wy + 1, 3, 7, 0x9c9a8c);
  rect(art, wx + 7, wy + 1, 1, 4, 0x9c9a8c);
  line(art, wx + 13, wy + 2, wx + 10, wy + 5, GLASS.hi);
  bush(art, 44, base - 5, 7, 4);
  bush(art, 54, base - 5, 7, 4);
  eaveShadow(art, WALL_INSET, f, w - 2 * WALL_INSET);

  const ridge = Math.round(d * 0.36);
  ridgeRoof(art, w, d, ridge, { shingle: BROWN_ROOF, trim: TRIM, bare: 6, seed: 9 });
  patch(art, 24, d - 7, 8, 5, false, 2);
  chimney(art, 46, 2, 7, 11, BRICK, 2);
  antenna(art, 14, 2);
  for (let px = 3; px < 38; px++) {
    if (hash(px, 13) < 0.12) vline(art, px, d, 1 + Math.floor(hash(px, 14) * 3), ICE);
  }

  // The gutter has come off on the right: it sags across the front, and the bare board shows.
  const from = 40;
  rect(art, from, d - 2, w - from, 2, LOG.dark);
  for (let px = from; px < right; px++) {
    const y = d - 2 + Math.round(((px - from) * 7) / (right - 1 - from));
    pixel(art, px, y, TRIM);
    pixel(art, px, y + 1, shade(TRIM, -0.3));
    shadow(art, px, y + 2, 1, 1, 0.4);
  }

  outline(art, INK);
  return art;
}

function ranchTurned(size: BuildingSize): PixelArt {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  const run = 2;
  const g = peakHeight(w, run);
  const long = d - g;

  houseWall(art, w, f, rise, g, SAGE_SIDING, 33);
  garageDoor(art, 4, base - 1 - 12, 14, 12);
  trashCan(art, 19, base - 7);
  pixel(art, 10, f + 4, INK);
  pixel(art, 10, f + 5, PALETTE.gold);
  rect(art, w / 2 - 2, f - 3, 4, 3, shade(TRIM, -0.1));
  hline(art, w / 2 - 2, f - 2, 4, GLASS.dark);
  // A pipe of the gutter hangs loose at the corner.
  line(art, w - 4, f + 2, w - 6, f + 11, shade(TRIM, -0.1));

  peakRoof(art, w, d, run, {
    shingle: BROWN_ROOF,
    trim: TRIM,
    bare: 1,
    seed: 9,
    slides: [
      { left: true, from: 0.5, to: 0.74, reach: 0.62 },
      { left: false, from: 0.72, to: 0.92, reach: 0.5 },
    ],
  });
  // A patch of newer shingles where the snow has slid off.
  const newer = tones(0x94664a);
  onSlope(art, w, run, 3, Math.round(long * 0.56), 4, 8, (i, j) => (i % 3 === 2 ? newer.dark : (j + i) % 4 === 0 ? newer.lo : newer.base));
  chimney(art, w - 11, Math.round(d * 0.3), 6, 11, BRICK, 2);
  antenna(art, 7, Math.round(d * 0.12));

  outline(art, INK);
  return art;
}

const ranch: BuildingDrawer = (size) => (size.w >= size.d ? ranchWide(size) : ranchTurned(size));

export const HOUSES_ART: Partial<Record<PartKind, BuildingDrawer>> = { cabin, iceHut, colonial, ranch };
