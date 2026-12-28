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
  ROOF_SNOW,
  SNOW,
  TRIM,
  WALL_INSET,
  brickPaint,
  chimney,
  doorAt,
  eaveShadow,
  hood,
  ridgeRoof,
  shadow,
  sideTone,
  snowPaint,
  tint,
  tones,
  wallPaint,
  windowAt,
  type Tones,
} from './homes-kit.ts';
import { BULBS, paintBulbs } from './homes-lights.ts';
import { frontTop, pictureHeight, type BuildingDrawer } from './types.ts';

const LOG = tones(PALETTE.wood);
const STONE = tones(0x8b9098);
/** The faded sidings of the homes. */
const CREAM = tones(0xbfb394);
const SAGE = tones(0x98a691);
const BLUE = tones(0x8499ad);
const CEDAR = tones(0x8d7c68);
const ROSE = tones(0xb79a8d);
const TAN = tones(0xbba67c);
const BARN = tones(0xa07a6c);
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
  wreath(art, mid - 3, doorY + 3, DOOR_RED);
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
  rect(art, 0, 0, w, ridge, snowPaint(ROOF_SNOW.back, ROOF_SNOW.backStreak, 2));
  rect(art, 0, 0, w, 3, LOG.lo);
  rect(art, 0, ridge - 2, w, 2, SNOW.lit);
  rect(art, 0, ridge, w, d - ridge, (px, py) => {
    if (py === ridge) return ROOF_SNOW.ridge;
    // The snow curls over the eave, into the light.
    if (py >= d - 5) return SNOW.shade;
    return hash(px >> 3, py, 4) < 0.07 ? ROOF_SNOW.frontStreak : ROOF_SNOW.front;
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
  vline(art, 1, 3, d - 3, SNOW.lit);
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

  ridgeRoof(art, w, d, Math.round(d * 0.36), { shingle: tones(0x4c515c), trim: LOG.lo, bare: 5, seed: 8 });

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
function shutter(art: PixelArt, x: number, y: number, height: number, state: Shutter, wall: Tones, paint: Tones, lean: number): void {
  if (state !== 'on') {
    rect(art, x, y, 2, height, mix(wall.base, wall.hi, 0.8));
    pixel(art, x, y + 1, wall.dark);
    pixel(art, x + 1, y + height - 2, wall.dark);
  }
  if (state === 'gone') return;
  const top = state === 'loose' ? y + 2 : y;
  for (let i = 0; i < height; i++) {
    const sx = state === 'loose' && i >= height / 2 ? x + lean : x;
    pixel(art, sx, top + i, i % 2 === 1 ? paint.dark : paint.hi);
    pixel(art, sx + 1, top + i, i % 2 === 1 ? paint.dark : paint.base);
  }
}

interface HouseWindow {
  left?: Shutter;
  right?: Shutter;
  lit?: boolean;
  boarded?: boolean;
}

/** A window of 6 by 8 pixels, with two shutters when `paint` is given, and the dirt that runs down below its sill. */
function houseWindow(art: PixelArt, x: number, y: number, look: HouseWindow, wall: Tones, paint?: Tones): void {
  if (paint) {
    shutter(art, x - 3, y - 1, 10, look.left ?? 'on', wall, paint, -1);
    shutter(art, x + 7, y - 1, 10, look.right ?? 'on', wall, paint, 1);
  }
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

/** The front wall of a home: siding with dirt, and a footing. */
function houseWall(art: PixelArt, w: number, f: number, rise: number, t: Tones, seed: number): void {
  const left = WALL_INSET;
  const wide = w - 2 * WALL_INSET;
  rect(art, left, f, wide, rise, wallPaint(left, f, wide, t, 3));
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
  vline(art, left + 1, f, rise, t.hi);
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

/** A patch of newer shingles in the bare strip of a roof, 5 rows down to the eave. */
function patch(art: PixelArt, x: number, y: number, width: number, height: number): void {
  const t = tones(0x94664a);
  rect(art, x, y, width, height, (px, py) => {
    if ((py - y) % 3 === 2) return t.dark;
    return (px - x + Math.floor((py - y) / 3) * 2) % 4 === 0 ? t.lo : t.base;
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

/** A wreath on a door, 6 pixels wide, with a red bow. */
function wreath(art: PixelArt, x: number, y: number, door: number): void {
  circle(art, x, y, 6, PALETTE.pine);
  circle(art, x + 2, y + 2, 2, shade(door, -0.2));
  pixel(art, x + 1, y + 1, PALETTE.pineLight);
  pixel(art, x + 3, y + 5, PALETTE.red);
}

const OLD_BULBS = [PALETTE.red, PALETTE.gold, PALETTE.pineLight, 0x6fa3cf];

/** A string of Christmas lights below an eave: a bulb each 3 pixels, each second one lower. */
function lights(art: PixelArt, x: number, y: number, width: number): void {
  for (let i = 0; x + 1 + i * 3 < x + width - 1; i++) pixel(art, x + 1 + i * 3, y + (i % 2), OLD_BULBS[i % OLD_BULBS.length]!);
}

// ---------------------------------------------------------------------------------------------
// The two-story colonial. Its long side faces her: the ridge runs from left to right.

interface ColonialLook {
  siding: Tones;
  roof: Tones;
  /** None for a home that never had shutters. */
  shutter?: Tones;
  door: number;
  /** How wide the strip of bare shingles above the eave is. */
  bare: number;
  seed: number;
  chimney: 'left' | 'right';
  /** The windows: upper left, upper middle, upper right, lower left, lower right. */
  windows: [HouseWindow, HouseWindow, HouseWindow, HouseWindow, HouseWindow];
  /** What lies on the roof at the end away from the chimney. */
  onRoof?: 'tarp' | 'patch' | 'antenna';
  wreath?: boolean;
  /** A string of lights on a home without a `style`, which has no lights of its own. */
  lights?: boolean;
  bushes?: boolean;
}

/** The four colonials, by style: the width of a base chooses one. */
const COLONIALS: ColonialLook[] = [
  {
    // Faded cream with green shutters: a tarp on the roof and a board over a window.
    siding: CREAM,
    roof: SLATE,
    shutter: tones(0x4d605c),
    door: DOOR_RED,
    bare: 10,
    seed: 21,
    chimney: 'right',
    windows: [{}, { boarded: true, left: 'loose' }, {}, {}, { lit: true, right: 'gone' }],
    onRoof: 'tarp',
  },
  {
    // Weathered blue without shutters: a wreath, and two bushes.
    siding: BLUE,
    roof: BROWN_ROOF,
    door: 0x9a7b3c,
    bare: 8,
    seed: 41,
    chimney: 'left',
    windows: [{ lit: true }, {}, {}, { lit: true }, {}],
    wreath: true,
    bushes: true,
  },
  {
    // Dark weathered cedar with pale shutters: a string of lights, and an antenna.
    siding: CEDAR,
    roof: tones(0x4c5654),
    shutter: tones(0xb9b3a1),
    door: 0x7d3a32,
    bare: 9,
    seed: 57,
    chimney: 'right',
    windows: [{}, { lit: true }, { left: 'loose' }, { lit: true }, {}],
    onRoof: 'antenna',
    lights: true,
  },
  {
    // Dusty rose with brown shutters: a patched roof, a dark house with one board.
    siding: ROSE,
    roof: tones(0x5c5450),
    shutter: tones(0x64463e),
    door: 0x42604c,
    bare: 8,
    seed: 73,
    chimney: 'left',
    windows: [{ left: 'gone' }, {}, { lit: true }, { boarded: true }, {}],
    onRoof: 'patch',
  },
];

/** The style of a home: the levels make each style 2 wider than the one before. */
function styleOf(w: number, first: number, count: number): number {
  return ((Math.round((w - first) / 2) % count) + count) % count;
}

const colonial: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const look = COLONIALS[styleOf(w, 48, COLONIALS.length)]!;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  const mid = Math.round(w / 2);
  const wall = look.siding;

  houseWall(art, w, f, rise, wall, look.seed);
  const places: [number, number][] = [
    [6, f + 5],
    [mid - 3, f + 5],
    [w - 12, f + 5],
    [6, f + 22],
    [w - 12, f + 22],
  ];
  places.forEach(([x, y], i) => houseWindow(art, x, y, look.windows[i]!, wall, look.shutter));
  entry(art, mid, base, 7, look.door);
  if (look.wreath === true) wreath(art, mid - 3, base - 14, look.door);
  if (look.bushes === true) {
    bush(art, 4, base - 5, 10, 4);
    bush(art, w - 14, base - 5, 10, 4);
  }
  eaveShadow(art, WALL_INSET, f, w - 2 * WALL_INSET);
  if (look.lights === true && size.style === undefined) lights(art, WALL_INSET, f + 2, w - 2 * WALL_INSET);

  ridgeRoof(art, w, d, Math.round(d * 0.36), { shingle: look.roof, trim: TRIM, bare: look.bare, seed: look.seed });
  const right = look.chimney === 'right';
  chimney(art, right ? w - 14 : 8, 3, 6, 14, BRICK, 2);
  // The far end of the roof from the chimney.
  const far = right ? 8 : w - 20;
  if (look.onRoof === 'tarp') tarp(art, far, d - 13, 12, 8);
  if (look.onRoof === 'patch') patch(art, far + 2, d - 7, 9, 5);
  if (look.onRoof === 'antenna') antenna(art, far + 4, 2);

  outline(art, INK);
  paintBulbs(art, BULBS.colonial!(size));
  return art;
};

// ---------------------------------------------------------------------------------------------
// The one-story ranch.

interface RanchLook {
  siding: Tones;
  roof: Tones;
  /** The low wall below the windows: brick or stone. */
  foot: Tones;
  door: number;
  bare: number;
  seed: number;
  /** The end that the garage is at. The door and the window follow. */
  garage: 'left' | 'right';
  lit?: boolean;
  /** A board over one pane of the picture window. */
  boarded?: boolean;
  /** The gutter has come off at the end away from the garage. */
  sag?: boolean;
  onRoof?: 'tarp' | 'patch';
  antenna?: boolean;
  wreath?: boolean;
  /** A string of lights on a home without a `style`, which has no lights of its own. */
  lights?: boolean;
  bushes: number;
}

/** The four ranches, by style. */
const RANCHES: RanchLook[] = [
  {
    // Faded sage: a patched roof, an antenna, and a gutter that hangs down.
    siding: SAGE,
    roof: BROWN_ROOF,
    foot: BRICK,
    door: DOOR_TEAL,
    bare: 7,
    seed: 31,
    garage: 'left',
    sag: true,
    onRoof: 'patch',
    antenna: true,
    bushes: 2,
  },
  {
    // Sun-bleached tan with the garage on the right: a lit window and a string of lights.
    siding: TAN,
    roof: SLATE,
    foot: STONE,
    door: DOOR_RED,
    bare: 6,
    seed: 47,
    garage: 'right',
    lit: true,
    lights: true,
    bushes: 1,
  },
  {
    // Faded barn red: a tarp on the roof, a board in the window, and a wreath.
    siding: BARN,
    roof: tones(0x4c5654),
    foot: tones(0x8f8a80),
    door: 0xc9c2ae,
    bare: 7,
    seed: 63,
    garage: 'left',
    boarded: true,
    onRoof: 'tarp',
    wreath: true,
    bushes: 1,
  },
  {
    // Weathered blue with the garage on the right: an antenna, and two bushes.
    siding: BLUE,
    roof: tones(0x5c5450),
    foot: BRICK,
    door: 0x9a7b3c,
    bare: 6,
    seed: 79,
    garage: 'right',
    antenna: true,
    bushes: 2,
  },
];

const ranch: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const look = RANCHES[styleOf(w, 68, RANCHES.length)]!;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  const mirror = look.garage === 'right';
  /** The left edge of a thing that is `width` wide and `u` from the end with the garage. */
  const X = (u: number, width: number) => (mirror ? w - u - width : u);

  houseWall(art, w, f, rise, look.siding, look.seed);
  const footW = w - WALL_INSET - 25;
  const footX = X(25, footW);
  rect(art, footX, base - 6, footW, 6, brickPaint(footX, footW, look.foot));
  hline(art, footX, base - 6, footW, look.foot.hi);
  garageDoor(art, X(5, 18), base - 1 - 12, 18, 12);

  // The front door, its lamp, and a step.
  const doorX = X(28, 8);
  doorAt(art, doorX, base - 2 - 14, 8, 14, look.door, TRIM);
  if (look.wreath === true) wreath(art, doorX + 1, base - 14, look.door);
  rect(art, doorX - 2, base - 2, 12, 2, CONCRETE.hi);
  hline(art, doorX - 2, base - 2, 5, SNOW.top);
  pixel(art, X(38, 1), f + 8, INK);
  pixel(art, X(38, 1), f + 9, PALETTE.gold);

  // The picture window: a large pane between two narrow ones, with a curtain on the left. It
  // stands in the middle of the wall between the door and the far end.
  const wx = X(Math.floor((36 + w) / 2 - 9.5), 19);
  const wy = f + 8;
  windowAt(art, wx, wy, 19, 8, { trim: TRIM, lit: look.lit === true, bars: 'none' });
  vline(art, wx + 3, wy, 8, TRIM);
  vline(art, wx + 15, wy, 8, TRIM);
  if (look.lit === true) {
    rect(art, wx + 4, wy + 1, 2, 7, PALETTE.goldDark);
  } else {
    rect(art, wx + 4, wy + 1, 3, 7, 0x9c9a8c);
    rect(art, wx + 7, wy + 1, 1, 4, 0x9c9a8c);
    line(art, wx + 13, wy + 2, wx + 10, wy + 5, GLASS.hi);
  }
  if (look.boarded === true) {
    rect(art, wx + 16, wy, 3, 8, CUT.base);
    hline(art, wx + 16, wy + 3, 3, CUT.dark);
    vline(art, wx + 16, wy, 8, CUT.lo);
  }
  if (look.bushes >= 1) bush(art, wx + 1, base - 5, 7, 4);
  if (look.bushes >= 2) bush(art, wx + 11, base - 5, 7, 4);
  eaveShadow(art, WALL_INSET, f, w - 2 * WALL_INSET);
  if (look.lights === true && size.style === undefined) lights(art, WALL_INSET, f + 2, w - 2 * WALL_INSET);

  ridgeRoof(art, w, d, Math.round(d * 0.36), { shingle: look.roof, trim: TRIM, bare: look.bare, seed: look.seed });
  if (look.onRoof === 'patch') patch(art, X(24, 8), d - 7, 8, 5);
  if (look.onRoof === 'tarp') tarp(art, X(55, 12), d - 12, 12, 8);
  chimney(art, X(46, 7), 2, 7, 11, BRICK, 2);
  if (look.antenna === true) antenna(art, X(14, 1), 2);
  // Icicles hang over the garage and the door.
  for (let u = 3; u < 38; u++) {
    if (hash(u, look.seed) < 0.12) vline(art, X(u, 1), d, 1 + Math.floor(hash(u, look.seed + 1) * 3), ICE);
  }

  if (look.sag === true) {
    // The gutter sags across the front, down toward the far end, and the bare board shows.
    const from = 40;
    const last = w - WALL_INSET - 1;
    rect(art, X(from, w - from), d - 2, w - from, 2, LOG.dark);
    for (let u = from; u <= last; u++) {
      const y = d - 2 + Math.round(((u - from) * 7) / (last - from));
      pixel(art, X(u, 1), y, TRIM);
      pixel(art, X(u, 1), y + 1, shade(TRIM, -0.3));
      shadow(art, X(u, 1), y + 2, 1, 1, 0.4);
    }
  }

  outline(art, INK);
  paintBulbs(art, BULBS.ranch!(size));
  return art;
};

export const HOUSES_ART: Partial<Record<PartKind, BuildingDrawer>> = { cabin, iceHut, colonial, ranch };
