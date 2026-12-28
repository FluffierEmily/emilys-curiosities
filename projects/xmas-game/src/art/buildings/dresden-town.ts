// The town houses, the market stalls, and the Christmas pyramid of Dresden.
import { createArt, ellipse, fitCount, getPixel, hash, hline, outline, pixel, rect, repeat, snowTop, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import {
  BACK,
  chimney,
  DARK_SLATE,
  DARKER,
  door,
  dormer,
  GLOW,
  GLOW_DARK,
  GLOW_LIGHT,
  isSnow,
  LIGHTER,
  OUT,
  PLASTER,
  roof,
  SAND,
  SNOW,
  TILES,
  tones,
  wall,
  win,
  WOOD,
  type Tone,
  type Tones,
} from './dresden-kit.ts';
import { pictureHeight, type BuildingDrawer } from './types.ts';

const SHUTTER = 0x5d7564;

/** The front of one house: two floors of windows over a ground floor with a door and shop windows. */
function house(art: PixelArt, x: number, f: number, w: number, rise: number, t: Tones, seed: number): void {
  rect(art, x, f, w, rise, wall(x, w, t));
  hline(art, x, f, w, t.deep);
  hline(art, x, f + 1, w, t.dark);
  // The style: 0 has light window frames, 1 has shutters, 2 has a ground floor of sandstone.
  const style = Math.floor(hash(seed, 1) * 3);
  const count = Math.max(1, fitCount(w - 2, 4, 3));
  for (const wy of [f + 5, f + 17]) {
    repeat(x + 1, w - 2, 4, count, (left) => {
      if (style === 0) rect(art, left - 1, wy - 1, 6, 10, t.hi);
      if (style === 1) {
        vline(art, left - 1, wy, 8, SHUTTER);
        vline(art, left + 4, wy, 8, SHUTTER);
      }
      win(art, left, wy, 4, 8, t, { lit: hash(left, wy, seed) < 0.5, sill: style !== 0 });
    });
  }
  const ground = style === 2 ? SAND : tones(t.shade);
  rect(art, x, f + 30, w, rise - 30, wall(x, w, ground));
  hline(art, x, f + 28, w, t.hi);
  hline(art, x, f + 29, w, t.dark);
  const slots = Math.max(1, fitCount(w - 2, 8, 2));
  const doorSlot = Math.floor(hash(seed, 2) * slots);
  repeat(x + 1, w - 2, 8, slots, (left, j) => {
    if (j === doorSlot) door(art, left, f + rise - 15, 8, 14, ground, hash(seed, 4) < 0.6);
    else win(art, left, f + 33, 8, 9, ground, { lit: hash(left, seed, 9) < 0.75 });
  });
}

/** Snow along an upper edge: a full row, and a broken row under it. */
function snowEdge(art: PixelArt, x: number, y: number, w: number, seed: number): void {
  hline(art, x, y, w, SNOW.hi);
  for (let px = x; px < x + w; px++) if (hash(px >> 1, y, seed) < 0.45) pixel(art, px, y + 1, SNOW.base);
}

/** Half the width of a cross gable, and the rows of its wall below the gable. */
const GABLE_HALF = 9;
const GABLE_BODY = 7;

/**
 * A cross gable in the front slope of a roof, round the column `cx`: a wall with a window that
 * stands in the plane of the front and ends in a gable, and behind it a small roof with its
 * ridge from back to front, which begins at the row `top` near the ridge of the block.
 */
function crossGable(art: PixelArt, cx: number, top: number, d: number, t: Tones, tile: Tones, lit: boolean): void {
  const half = GABLE_HALF;
  const eave = d - GABLE_BODY;
  const peak = Math.round(half * 0.8);
  for (let py = top; py < eave; py++) {
    // The roof meets the slope behind it in two valleys, so it is pointed at the back.
    const reach = Math.min(half + 1, Math.round((py - top + 1) * 1.3));
    for (let k = 0; k < reach; k++) {
      const valley = reach <= half && k === reach - 1;
      const snowy = k < 1 + (hash(py >> 2, cx) < 0.5 ? 1 : 0);
      pixel(art, cx - 1 - k, py, valley ? tile.deep : snowy ? (k === 0 ? SNOW.hi : SNOW.base) : tile[k % 4 === 3 ? 'lit' : 'hi']);
      pixel(art, cx + k, py, valley ? tile.deep : snowy ? SNOW.dark : tile[k % 4 === 3 ? 'deep' : 'dark']);
    }
  }
  // The wall, and the gable under the snow of the two edges of the roof.
  rect(art, cx - half, eave, half * 2, GABLE_BODY + 2, wall(cx - half, half * 2, t));
  for (let j = 1; j <= peak; j++) {
    const wide = Math.round(((peak - j) / peak) * half);
    hline(art, cx - wide, eave - j, wide * 2, wall(cx - half, half * 2, t));
    hline(art, cx - wide - 1, eave - j, 2, SNOW.hi);
    hline(art, cx + wide - 1, eave - j, 2, SNOW.shade);
  }
  hline(art, cx - half - 1, eave, 2, SNOW.hi);
  hline(art, cx + half - 1, eave, 2, SNOW.shade);
  win(art, cx - 2, eave - 1, 4, 6, t, { lit });
}

/**
 * A block of town houses under one hipped roof. A wide front is several houses, each with its
 * own plaster. A hash of the size chooses the colors and the roof, so that blocks differ: a
 * plain roof of red tiles, one with a cross gable over one house, or a roof of dark slate.
 */
const townHouse: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const seed = Math.floor(hash(w, d, 11) * 997);
  const count = Math.max(1, Math.round(w / 27));
  const cuts: number[] = [];
  for (let i = 1; i < count; i++) cuts.push(Math.round((w * i) / count + (hash(i, seed, 3) - 0.5) * 8));
  const edges = [0, ...cuts, w];

  const pick = hash(seed, 40);
  const slate = pick < 0.22;
  // A cross gable stands over the middle of one house, clear of the hips.
  const clear = (i: number) => {
    const cx = Math.round((edges[i]! + edges[i + 1]!) / 2);
    return edges[i + 1]! - edges[i]! >= GABLE_HALF * 2 + 4 && cx >= GABLE_HALF + 14 && cx <= w - GABLE_HALF - 14;
  };
  const gabled = !slate && pick < 0.62 ? [Math.floor(count / 2), ...edges.keys()].find((i) => i < count && clear(i)) ?? -1 : -1;
  const tiles = slate ? [DARK_SLATE] : TILES;
  const reach = Math.min(w, d) / 2;
  roof(art, 0, 0, w, d, reach, { tiles, courses: 4, snow: 0.3 + hash(seed, 41) * 0.14, ragged: 0.14, seed, cuts, drift: true });
  // The ridge that the chimneys stand on.
  const ridge = Math.round(reach * BACK);

  let last = -1;
  for (let i = 0; i < count; i++) {
    const x0 = edges[i]!;
    const hw = edges[i + 1]! - x0;
    let plaster = Math.floor(hash(i, seed, 5) * PLASTER.length);
    if (plaster === last) plaster = (plaster + 1) % PLASTER.length;
    last = plaster;
    const t = PLASTER[plaster]!;
    house(art, x0, d, hw, rise, t, seed + i * 13);
    if (i === gabled) {
      crossGable(art, x0 + Math.round(hw / 2), ridge + 3, d, t, tiles[Math.floor(hash(i, seed) * tiles.length)]!, hash(i, seed, 42) < 0.5);
    } else {
      // A hipped roof leaves no room for a dormer near its corners.
      repeat(x0, hw, 5, Math.max(1, Math.floor(hw / 13)), (left) => {
        if (left >= 9 && left + 5 <= w - 9) dormer(art, left, d - 9, t, tiles[0]!);
      });
    }
    if (i > 0) chimney(art, x0 + 1, ridge - 4);
  }
  outline(art, OUT);
  // Snow on the upper edge: the block stands clear in front of what lies behind it.
  snowEdge(art, 1, 1, w - 2, seed);
  return art;
};

const AWNING_RED = tones(0xb5453c);
const AWNING_WHITE = tones(0xe6dfd0);
const STALL_DARK = 0x4a3020;

/**
 * A market stall: a striped awning with snow, a scalloped edge, warm light, goods on the
 * counter, and a garland. The awning is light at its left end and dark at its right end, and
 * its two ends have a soft edge, because stalls stand side by side.
 */
const stall: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = d;
  const cloth = (px: number) => (Math.floor((px + 1) / 3) % 2 === 0 ? AWNING_RED : AWNING_WHITE);
  const tone = (px: number): Tone => {
    const u = (px + 0.5) / w;
    return u < 0.1 ? 'hi' : u < 0.4 ? 'lit' : u < 0.7 ? 'base' : u < 0.9 ? 'shade' : 'dark';
  };
  const snow = (px: number, lit: boolean) => {
    const u = (px + 0.5) / w;
    return u < 0.4 ? SNOW.hi : u < 0.7 ? (lit ? SNOW.hi : SNOW.base) : u < 0.9 ? (lit ? SNOW.base : SNOW.shade) : SNOW.dark;
  };
  const ridge = Math.round(d * 0.3);

  // The awning: a short back slope and a long front slope, with snow along the ridge.
  rect(art, 0, 0, w, ridge, (px, py) => (py < ridge - 1 ? cloth(px)[LIGHTER[tone(px)]] : snow(px, true)));
  rect(art, 0, ridge, w, d - ridge, (px, py) => {
    if (py < ridge + 1 + (hash(px >> 1, 4) < 0.5 ? 1 : 0)) return snow(px, py === ridge);
    return cloth(px)[py === d - 1 ? DARKER[DARKER[tone(px)]] : tone(px)];
  });

  // The inside, with the light of a lamp. The awning shades its upper part.
  rect(art, 0, f, w, 9, STALL_DARK);
  rect(art, 2, f + 4, w - 4, 5, GLOW);
  hline(art, 2, f + 4, w - 4, GLOW_DARK);
  rect(art, 4, f + 5, w - 8, 3, GLOW_LIGHT);
  // The valance hangs from the dark fold at the end of the slope: two rows of cloth, and a
  // scallop at the end of each stripe.
  rect(art, 0, f, w, 2, (px) => cloth(px)[tone(px)]);
  hline(art, 0, f + 2, w, (px) => ((px + 1) % 3 === 0 ? STALL_DARK : cloth(px)[DARKER[tone(px)]]));
  for (let px = 0; px < w; px += 3) pixel(art, px, f + 3, cloth(px)[DARKER[DARKER[tone(px)]]]);
  // What hangs from the roof, and the goods on the counter.
  for (const x of [5, 11, 17]) vline(art, x + 1, f + 4, 2, x === 11 ? PALETTE.red : PALETTE.wood);
  const goods = [PALETTE.red, PALETTE.pine, PALETTE.wood, PALETTE.redDark, PALETTE.pineLight, PALETTE.woodDark];
  for (let i = 0; i < 6; i++) rect(art, 3 + i * 3 + (i > 2 ? 1 : 0), f + 7, 2, 2, goods[i]!);

  // The counter. The awning throws a scalloped shadow on its upper part.
  rect(art, 0, f + 9, w, rise - 9, wall(0, w, WOOD));
  for (let x = 4; x < w - 1; x += 5) vline(art, x, f + 10, rise - 10, WOOD.dark);
  hline(art, 0, f + 9, w, WOOD.hi);
  hline(art, 0, f + 10, w, WOOD.dark);
  hline(art, 0, f + 11, w, (px) => (px % 3 === 1 ? WOOD.dark : px > w * 0.72 ? WOOD.shade : WOOD.base));
  // The garland.
  hline(art, 1, f + 12, w - 2, (px) => (px % 5 === 2 ? PALETTE.red : px % 2 === 0 ? PALETTE.pine : PALETTE.pineLight));
  hline(art, 1, f + 13, w - 2, (px) => (px % 4 < 2 ? PALETTE.pineDark : WOOD.base));
  // The posts.
  vline(art, 1, f + 4, 5, WOOD.dark);
  vline(art, w - 2, f + 4, 5, WOOD.deep);
  outline(art, OUT);
  // The soft edge of the two ends: the color of what lies beside it, darker.
  for (let y = 1; y < f + rise - 1; y++) {
    const cloths = y < f + 3;
    const white = isSnow(getPixel(art, 1, y));
    pixel(art, 0, y, !cloths ? WOOD.dark : white ? SNOW.shade : AWNING_RED.base);
    pixel(art, w - 1, y, !cloths ? WOOD.deep : white ? SNOW.dark : AWNING_RED.dark);
  }
  return art;
};

/** A Christmas pyramid: three tiers with figures, candles on their shoulders, and a rotor on top. */
const pyramid: BuildingDrawer = (size) => {
  const { w } = size;
  const height = pictureHeight(size);
  const art = createArt(w, height);
  const cx = w / 2;
  const inside = 0x4a3424;

  // The rotor, seen from below its rim: blades in turn light and dark.
  ellipse(art, 0, 0, w, 6, (px) => ((px >> 1) % 2 === 0 ? WOOD.hi : WOOD.dark));
  rect(art, cx - 1, 2, 2, 2, PALETTE.red);
  rect(art, cx - 1, 6, 2, height - 50, WOOD.dark);

  // The tiers from the top: the half width and the height of each. The base takes the rest.
  const base = height - 9;
  const tiers: [number, number][] = [
    [4, 11],
    [6, 12],
    [8, 12],
  ];
  let y = base - 35;
  const shoulders: [number, number][] = [];
  tiers.forEach(([hw, h], k) => {
    rect(art, cx - hw, y, hw * 2, h, inside);
    rect(art, cx - hw, y, hw * 2, 2, WOOD.hi);
    hline(art, cx - hw, y + 2, hw * 2, WOOD.shade);
    vline(art, cx - hw + 1, y + 3, h - 3, WOOD.lit);
    vline(art, cx + hw - 2, y + 3, h - 3, WOOD.shade);
    pixel(art, cx - hw + 2, y + 3, WOOD.base);
    pixel(art, cx + hw - 3, y + 3, WOOD.dark);
    // The figures: a head and a coat.
    const coats = [PALETTE.red, PALETTE.white, PALETTE.pineLight, PALETTE.gold];
    for (let i = 0; i <= k; i++) {
      const fx = Math.round(cx - 1 + (i - k / 2) * 4);
      rect(art, fx, y + h - 5, 2, 4, coats[(i + k) % coats.length]!);
      rect(art, fx, y + h - 7, 2, 2, PALETTE.skin);
    }
    hline(art, cx - hw, y + h - 1, hw * 2, WOOD.base);
    if (k > 0) shoulders.push([cx - hw, y], [cx + hw - 1, y]);
    y += h;
  });
  shoulders.push([0, base], [w - 1, base]);

  rect(art, 0, base, w, 9, wall(0, w, WOOD));
  hline(art, 0, base, w, WOOD.hi);
  hline(art, 1, base + 3, w - 2, (px) => (px % 4 === 1 ? PALETTE.red : px % 2 === 0 ? PALETTE.pine : PALETTE.pineLight));
  hline(art, 1, base + 4, w - 2, (px) => (px % 3 === 0 ? PALETTE.pineDark : WOOD.base));

  outline(art, OUT);
  snowTop(art, 0, base - 35, w, 35, SNOW.hi);
  // The candles come last, so that their flames stay bright.
  for (const [sx, sy] of shoulders.slice(0, -2)) {
    pixel(art, sx, sy - 1, PALETTE.red);
    pixel(art, sx, sy - 2, GLOW_LIGHT);
  }
  return art;
};

export const TOWN_ART = { townHouse, stall, pyramid };
