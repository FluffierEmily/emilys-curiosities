// The drawings of the strip mall and the gas station of the suburb. No sign has a letter or a logo.
import type { PartKind } from '../../game/types.ts';
import { checker, createArt, ellipse, hash, hline, line, mix, outline, pixel, polygon, rect, shade, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import {
  BRICK,
  CONCRETE,
  GLASS,
  INK,
  METAL,
  SNOW,
  acUnit,
  box,
  brickPaint,
  flatRoof,
  shadow,
  sideTone,
  tones,
  trashCan,
  vent,
  wallPaint,
  type Tones,
} from './homes-kit.ts';
import { frontTop, pictureHeight, type BuildingDrawer } from './types.ts';

const CREAM = 0xdcd2b8;
const MALL_BRICK = tones(0x8d6f60);
const GROCER_GREEN = tones(0x4f7767);
const GROCER_AWNING = 0xa2584a;
const SHOP_PLUM = tones(0x6b5577);
const SHOP_AWNING = 0x4f6f86;
/** The gas station: a cream band with a teal stripe and an orange line. */
const GAS_CREAM = tones(0xd9d4c4);
const GAS_TEAL = 0x3f7f86;
const GAS_ORANGE = 0xd07a36;
const GAS_WALL = tones(0xc2beb0);
/** The wet roof where the heat of a machine melts the snow. */
const MEMBRANE = 0x717986;
/** Glass with the light of the shop behind it. */
const LIT_GLASS = 0x9dbccb;
const GOODS = [0xb5894a, 0x7f9a6b, 0xa8605a, 0xc9c2a8, 0x6f8fa8];

/** The band over a shop front, with a blank sign in its middle. */
function signBand(art: PixelArt, x: number, y: number, width: number, height: number, t: Tones, sign: number): void {
  rect(art, x, y, width, height, (px) => sideTone(t, (px - x) / width));
  hline(art, x, y, width, t.hi);
  hline(art, x, y + height - 1, width, t.dark);
  const left = Math.round(x + (width - sign) / 2);
  rect(art, left - 1, y + 1, sign + 2, height - 2, t.dark);
  rect(art, left, y + 2, sign, height - 4, CREAM);
  hline(art, left, y + 2, sign, shade(CREAM, -0.2));
  vline(art, left, y + 2, height - 4, shade(CREAM, -0.2));
}

/** An awning in stripes of 4 pixels, with a notched lower edge and its shadow. */
function awning(art: PixelArt, x: number, y: number, width: number, height: number, a: number, b: number): void {
  rect(art, x, y, width, height, (px, py) => {
    const stripe = Math.floor((px - x) / 4) % 2 === 0 ? a : b;
    const c = (px - x) / width > 0.72 ? shade(stripe, -0.12) : stripe;
    return py === y ? shade(c, 0.3) : py >= y + height - 2 ? shade(c, -0.18) : c;
  });
  for (let px = x + 3; px < x + width; px += 4) pixel(art, px, y + height - 1, GLASS.dark);
  shadow(art, x, y + height, width, 1, 0.5);
  shadow(art, x, y + height + 1, width, 1, 0.25);
}

/** A front of glass in panes of about `pane` pixels: each lies back in its metal frame. */
function glassFront(art: PixelArt, x: number, y: number, width: number, height: number, pane: number): void {
  const count = Math.max(1, Math.round(width / pane));
  rect(art, x, y, width, height, (_px, py) => (py >= y + height - 4 ? mix(GLASS.base, GLASS.hi, 0.5) : GLASS.base));
  hline(art, x, y, width, GLASS.dark);
  for (let i = 0; i <= count; i++) {
    const px = Math.round(x + (i * (width - 1)) / count);
    if (i < count) {
      vline(art, px + 1, y, height, GLASS.dark);
      const end = Math.round(x + ((i + 1) * (width - 1)) / count);
      line(art, end - 3, y + 2, end - 6, y + 5, GLASS.hi);
    }
    vline(art, px, y, height, METAL.hi);
  }
}

/** A shelf of goods behind glass: small blocks of muted colors on a board. */
function shelf(art: PixelArt, x: number, y: number, width: number, seed: number): void {
  for (let px = x; px + 2 <= x + width; px += 3) {
    const c = GOODS[Math.floor(hash(px, seed) * GOODS.length)] ?? CREAM;
    rect(art, px, y, 2, 2, mix(c, GLASS.base, 0.3));
  }
  hline(art, x, y + 2, width, GLASS.dark);
}

/** A glass door of two leaves with light behind it. It ends one row above `base`. */
function glassDoor(art: PixelArt, x: number, y: number, width: number, base: number): void {
  const height = base - 1 - y;
  const half = Math.floor(width / 2);
  rect(art, x - 1, y - 1, width + 2, height + 1, METAL.hi);
  rect(art, x, y, width, height, LIT_GLASS);
  rect(art, x, y, width, 2, shade(LIT_GLASS, -0.3));
  vline(art, x, y, height, shade(LIT_GLASS, -0.3));
  vline(art, x + half, y, height, shade(LIT_GLASS, -0.3));
  vline(art, x + half - 1, y, height, METAL.hi);
  line(art, x + half - 3, y + 3, x + 1, y + 7, 0xd4e6ee);
  line(art, x + width - 2, y + 3, x + half + 2, y + 7, 0xd4e6ee);
  pixel(art, x + half - 2, y + Math.floor(height / 2), INK);
  pixel(art, x + half + 1, y + Math.floor(height / 2), INK);
  hline(art, x - 1, base - 1, width + 2, CONCRETE.dark);
}

/** A row of carts pushed into each other: wire baskets, handles, and wheels. `y` is the top of the baskets. */
function carts(art: PixelArt, x: number, y: number, count: number): void {
  rect(art, x - 1, y - 1, count * 3 + 4, 6, INK);
  for (let i = 0; i < count; i++) {
    const cx = x + i * 3;
    rect(art, cx, y, 5, 4, checker(METAL.hi, METAL.lo));
    hline(art, cx, y, 5, PALETTE.white);
    vline(art, cx, y, 4, METAL.dark);
    pixel(art, cx, y - 1, GROCER_AWNING);
  }
  hline(art, x - 1, y - 2, 1, INK);
  for (let i = 0; i <= count; i++) pixel(art, x + i * 3 + 1, y + 5, INK);
}

/** A light in a flat roof: a pane with a frame. */
function skylight(art: PixelArt, x: number, y: number): void {
  rect(art, x - 1, y - 1, 10, 7, INK);
  rect(art, x, y, 8, 5, 0x86a9bd);
  hline(art, x, y, 8, SNOW.lit);
  line(art, x + 5, y + 1, x + 3, y + 3, 0xb9d3e0);
  shadow(art, x + 10, y + 1, 1, 6, 0.2);
}

/** Wet roof without snow round a machine. */
function melt(art: PixelArt, x: number, y: number, width: number, height: number): void {
  ellipse(art, x, y, width, height, SNOW.dark);
  ellipse(art, x + 2, y + 1, width - 4, height - 2, MEMBRANE);
}

/** The band of the gas station: cream with a teal stripe and an orange line. */
function gasBand(art: PixelArt, x: number, y: number, width: number, height: number): void {
  rect(art, x, y, width, height, (px) => sideTone(GAS_CREAM, (px - x) / width));
  hline(art, x, y, width, GAS_CREAM.hi);
  const tall = height >= 8 ? 3 : 2;
  rect(art, x, y + 2, width, tall, (px) => ((px - x) / width > 0.72 ? shade(GAS_TEAL, -0.15) : GAS_TEAL));
  hline(art, x, y + 2 + tall, width, GAS_ORANGE);
  hline(art, x, y + height - 1, width, GAS_CREAM.dark);
}

const grocery: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  const mid = Math.round(w / 2);

  flatRoof(art, w, d, CONCRETE, 3);
  melt(art, Math.round(w * 0.09), 7, 30, 19);
  melt(art, Math.round(w * 0.4), 5, 30, 19);
  melt(art, Math.round(w * 0.7), 10, 30, 19);
  acUnit(art, Math.round(w * 0.09) + 7, 9, 16, 8, 5);
  acUnit(art, Math.round(w * 0.4) + 7, 7, 16, 8, 5);
  acUnit(art, Math.round(w * 0.7) + 7, 12, 16, 8, 5);
  for (let i = 0; i < 3; i++) skylight(art, Math.round(w * 0.2) + i * 14, d - 14);
  vent(art, Math.round(w * 0.34), 14);
  vent(art, Math.round(w * 0.63), 30);
  vent(art, Math.round(w * 0.92), 32);
  vent(art, Math.round(w * 0.06), 34);

  rect(art, 0, f, w, rise, brickPaint(0, w, MALL_BRICK));
  signBand(art, 0, f, w, 11, GROCER_GREEN, Math.round(w * 0.4));
  awning(art, 7, f + 11, w - 14, 6, GROCER_AWNING, CREAM);
  const glassY = f + 17;
  const glassH = rise - 17 - 5;
  glassFront(art, 7, glassY, w - 14, glassH, 15);
  for (let i = 0; i < 9; i++) {
    const px = 7 + Math.round((i * (w - 15)) / 9);
    if (i % 4 === 1) {
      // A blank poster.
      rect(art, px + 4, glassY + 3, 8, 7, i === 1 ? 0xc9a855 : 0xb86a52);
      rect(art, px + 5, glassY + 4, 6, 2, CREAM);
    } else {
      shelf(art, px + 3, glassY + 4, 11, i);
      shelf(art, px + 3, glassY + 8, 11, i + 20);
    }
  }
  rect(art, 7, base - 5, w - 14, 5, (px) => sideTone(CONCRETE, px / w));
  hline(art, 7, base - 5, w - 14, CONCRETE.hi);
  glassDoor(art, mid - 9, glassY + 1, 18, base);

  carts(art, Math.round(w * 0.66), base - 8, 9);
  box(art, 14, base - 14, 9, 13, tones(0x58789a), 0xa9bccb);
  trashCan(art, 27, base - 7);

  outline(art, INK);
  return art;
};

const shop: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;

  flatRoof(art, w, d, CONCRETE, 5);
  melt(art, Math.round(w * 0.5), 6, 26, 17);
  acUnit(art, Math.round(w * 0.5) + 6, 8, 14, 7, 4);
  skylight(art, Math.round(w * 0.15), 12);
  vent(art, Math.round(w * 0.2), 27);
  vent(art, Math.round(w * 0.82), 28);

  rect(art, 0, f, w, rise, brickPaint(0, w, MALL_BRICK));
  signBand(art, 0, f, w, 9, SHOP_PLUM, Math.round(w * 0.5));
  awning(art, 5, f + 9, w - 10, 5, SHOP_AWNING, CREAM);
  const glassY = f + 14;
  glassFront(art, 5, glassY, w - 10, rise - 14 - 5, 15);
  shelf(art, 9, glassY + 4, 10, 3);
  shelf(art, 24, glassY + 4, 10, 4);
  shelf(art, 9, glassY + 8, 10, 5);
  rect(art, 5, base - 5, w - 10, 5, (px) => sideTone(CONCRETE, px / w));
  hline(art, 5, base - 5, w - 10, CONCRETE.hi);
  glassDoor(art, Math.round(w * 0.6), glassY + 1, 10, base);

  // A small pine in a pot by the door.
  const tx = Math.round(w * 0.8);
  polygon(
    art,
    [
      [tx - 1, base - 3],
      [tx + 3, base - 13],
      [tx + 7, base - 3],
    ],
    INK,
  );
  polygon(
    art,
    [
      [tx + 1, base - 4],
      [tx + 3, base - 10],
      [tx + 5, base - 4],
    ],
    PALETTE.pine,
  );
  pixel(art, tx + 2, base - 9, SNOW.top);
  rect(art, tx + 1, base - 3, 4, 2, BRICK.base);

  outline(art, INK);
  return art;
};

const gasShop: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;

  flatRoof(art, w, d, CONCRETE, 7);
  melt(art, Math.round(w * 0.12), 6, 26, 16);
  acUnit(art, Math.round(w * 0.12) + 6, 8, 14, 7, 4);
  vent(art, Math.round(w * 0.6), 10);
  vent(art, Math.round(w * 0.8), 22);

  rect(art, 0, f, w, rise, wallPaint(0, f, w, GAS_WALL, 4));
  vline(art, 1, f, rise, GAS_WALL.hi);
  gasBand(art, 0, f, w, 7);
  shadow(art, 0, f + 7, w, 1, 0.4);
  const glassX = Math.round(w * 0.3);
  const glassW = Math.round(w * 0.48);
  rect(art, glassX - 1, f + 9, glassW + 2, 13, METAL.hi);
  glassFront(art, glassX, f + 10, glassW, 11, 13);
  shelf(art, glassX + 3, f + 14, 9, 2);
  rect(art, glassX + 28, f + 12, 7, 6, 0xc9a855);
  rect(art, glassX + 29, f + 13, 5, 2, CREAM);
  glassDoor(art, glassX + 14, f + 10, 10, base);
  rect(art, 0, base - 2, w, 2, CONCRETE.base);

  // A chest for bags of ice, and a trash can.
  box(art, 6, base - 12, 14, 11, tones(0xb9c6cf), 0x7fa3bd);
  trashCan(art, Math.round(w * 0.86), base - 7);

  outline(art, INK);
  return art;
};

/** The pump: a lit top, an orange head, a dark screen, an orange body with a black hose, and its kerb. */
const gasPump: BuildingDrawer = (size) => {
  const { w } = size;
  const height = pictureHeight(size);
  const art = createArt(w, height);
  const top = 2;
  const panel = tones(0xd7d8d6);
  const body = tones(GAS_ORANGE);

  rect(art, 0, top, w, 3, METAL.hi);
  rect(art, 0, top + 3, w, 3, body.base);
  hline(art, 0, top + 3, w, body.hi);
  hline(art, 0, top + 6, w, METAL.dark);
  // The screen in its white panel.
  rect(art, 0, top + 7, w, 5, panel.base);
  vline(art, 1, top + 7, 5, panel.hi);
  rect(art, 1, top + 8, w - 3, 3, 0x1f2a36);
  pixel(art, 2, top + 9, 0x9fd6ec);
  // The body, darker to the right and at its foot.
  rect(art, 0, top + 12, w, height - top - 16, (px) => (px < 2 ? body.base : body.lo));
  hline(art, 0, top + 12, w, body.dark);
  hline(art, 0, height - 5, w, body.dark);
  // The hose hangs at the right side, with the nozzle in its holder.
  vline(art, w - 2, top + 8, 9, PALETTE.hair);
  pixel(art, w - 3, top + 16, PALETTE.hair);
  rect(art, w - 3, top + 13, 1, 2, PALETTE.hair);
  rect(art, 0, height - 4, w, 4, CONCRETE.base);
  hline(art, 0, height - 4, w, CONCRETE.hi);

  outline(art, INK);
  return art;
};

/**
 * The roof over the pumps, seen from above: the slab and its front edge. Below the edge only
 * the two front posts are painted, because she walks there.
 */
const gasRoof: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const edge = 8;
  const base = d + rise;
  const sheet = tones(0xaab3bd);

  flatRoof(art, w, d, tones(0xc0c5ca), 11);
  // The snow has slid off the front of the slab: ribbed metal sheets show there.
  const snowEnd = (px: number) => Math.round(d * 0.6 + 2.5 * Math.sin(px / 8) + 2 * Math.sin(px / 21 + 1));
  rect(art, 3, 5, w - 6, d - 8, (px, py) => {
    const from = snowEnd(px);
    if (py < from) return art.pixels[py * art.width + px] ?? SNOW.top;
    if (py === from) return SNOW.deep;
    return px % 6 === 0 ? sheet.dark : px % 6 === 1 ? sheet.hi : sideTone(sheet, px / w);
  });
  shadow(art, 3, snowEnd(3) + 1, 2, d - 4 - snowEnd(3), 0.25);
  // The seams of the sheets show through the snow.
  for (let px = 24; px < w - 8; px += 24) vline(art, px, 6, snowEnd(px) - 6, SNOW.shade);
  gasBand(art, 0, d, w, edge);
  vline(art, 1, d, edge, GAS_CREAM.hi);

  // The posts stand at the ends of the edge, clear of the outer pumps.
  for (const x of [2, w - 6]) {
    rect(art, x, d + edge, 4, rise - edge, (px) => (px < x + 2 ? METAL.hi : METAL.lo));
    shadow(art, x, d + edge, 4, 2, 0.4);
    rect(art, x - 1, base - 4, 6, 4, CONCRETE.base);
    hline(art, x - 1, base - 3, 6, CONCRETE.hi);
  }

  outline(art, INK);
  return art;
};

export const SHOPS_ART: Partial<Record<PartKind, BuildingDrawer>> = { grocery, shop, gasShop, gasPump, gasRoof };
