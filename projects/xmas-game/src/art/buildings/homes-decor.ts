// The Christmas figures of the front yards, and the open gates of the fences.
import type { PartKind } from '../../game/types.ts';
import { CLEAR, createArt, getPixel, hline, pixel, rect, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { INK, METAL, SNOW } from './homes-kit.ts';
import { BULBS, figureOf, paintBulbs } from './homes-lights.ts';
import { FENCE_PAINT } from './homes-yard.ts';
import { pictureHeight, type BuildingDrawer, type BuildingSize } from './types.ts';

const KEY: Record<string, number> = {
  W: PALETTE.white,
  R: PALETTE.red,
  Y: PALETTE.gold,
  y: PALETTE.goldDark,
  K: PALETTE.hair,
  S: PALETTE.skin,
  P: PALETTE.pink,
  B: 0x3d7fc4,
  G: PALETTE.pineLight,
  g: PALETTE.pine,
  T: PALETTE.wood,
  t: PALETTE.woodDark,
  m: METAL.base,
};

/** A dark line round what is painted, outside it, so that a thin figure stays whole. */
function rim(art: PixelArt): void {
  const edge: [number, number][] = [];
  for (let y = 0; y < art.height; y++) {
    for (let x = 0; x < art.width; x++) {
      if (getPixel(art, x, y) !== CLEAR) continue;
      if ([[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => getPixel(art, x + dx!, y + dy!) !== CLEAR)) edge.push([x, y]);
    }
  }
  for (const [x, y] of edge) pixel(art, x, y, INK);
}

const decor: BuildingDrawer = (size) => {
  const art = createArt(size.w, pictureHeight(size));
  const { rows, left, top } = figureOf(size);
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      const color = KEY[c];
      if (color !== undefined) pixel(art, left + x, top + y, color);
    }),
  );
  paintBulbs(art, BULBS.decor!(size));
  rim(art);
  return art;
};

/** The width of a post in a fence that runs away from her: that of the fence. */
const SIDE_POST = 4;

/** An open gate in a fence that runs away from her: a post with a lantern at each end, and a leaf that is swung open to the right. */
function sideGate(size: BuildingSize): PixelArt {
  const { w, d, rise, style = 0 } = size;
  const art = createArt(w, pictureHeight(size));
  const t = FENCE_PAINT[style % FENCE_PAINT.length]!;
  // The leaf hangs on the near post, and shows its boards to her.
  const [leaf, foot] = [d + 3, d + rise - 1];
  rect(art, SIDE_POST - 1, leaf, w - SIDE_POST + 1, foot - leaf, INK);
  rect(art, SIDE_POST, leaf + 1, w - SIDE_POST - 1, foot - leaf - 2, (x) => (x % 3 === 0 ? t.dark : t.base));
  hline(art, SIDE_POST, leaf + 1, w - SIDE_POST - 1, SNOW.lit);
  for (const top of [0, d - 4]) {
    // Low posts, so that the way between them shows.
    rect(art, 0, top + 5, SIDE_POST, rise - 1, INK);
    rect(art, 1, top + 9, SIDE_POST - 2, rise - 6, t.base);
    hline(art, 1, top + 8, SIDE_POST - 2, SNOW.lit);
  }
  paintBulbs(art, BULBS.gate!(size));
  return art;
}

/** A gate that stands open: a post with a lantern at each side, and beside it a leaf that is swung away from her. */
const gate: BuildingDrawer = (size) => {
  if (size.d > size.w) return sideGate(size);
  const { w, style = 0 } = size;
  const h = pictureHeight(size);
  const art = createArt(w, h);
  const t = FENCE_PAINT[style % FENCE_PAINT.length]!;
  for (const right of [false, true]) {
    const at = (x: number, wide: number) => (right ? w - x - wide : x);
    rect(art, at(0, 5), 3, 5, h - 3, INK);
    rect(art, at(1, 3), 4, 3, h - 5, t.base);
    vline(art, at(1, 3), 4, h - 5, t.hi);
    hline(art, at(1, 3), 4, 3, SNOW.lit);
    // The lantern.
    rect(art, at(1, 3), 0, 3, 3, INK);
    // The leaf, seen nearly from its end: two boards and a rail.
    rect(art, at(5, 3), 5, 3, h - 7, INK);
    vline(art, at(6, 1), 6, h - 9, t.lo);
    hline(art, at(5, 2), 5, 2, SNOW.top);
  }
  paintBulbs(art, BULBS.gate!(size));
  return art;
};

export const DECOR_ART: Partial<Record<PartKind, BuildingDrawer>> = { decor, gate };
