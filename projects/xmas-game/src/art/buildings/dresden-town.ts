// The town houses, the market stalls, and the Christmas pyramid of Dresden.
import { createArt, ellipse, fitCount, getPixel, hash, hline, outline, pixel, rect, repeat, snowTop, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import {
  BACK,
  chimney,
  court,
  DARKER,
  door,
  dormer,
  FRONT,
  gable,
  GLASS,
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
      win(art, left, wy, 4, 8, t, { lit: hash(left, wy, seed) < 0.25, sill: style !== 0 });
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
    else win(art, left, f + 33, 8, 9, ground, { lit: hash(left, seed, 9) < 0.6 });
  });
}

/** The roof tiles of a row of houses: the three of the kit, an old dark one, and a new light one. */
const ROW_TILES = [...TILES, tones(0x7b4a40), tones(0xba7556)];
/** The rows that show of the wall of a house that stands taller than the one in front of it. */
const STEP = 7;

/** Snow along an upper edge: a full row, and a broken row under it. */
function snowEdge(art: PixelArt, x: number, y: number, w: number, seed: number): void {
  hline(art, x, y, w, SNOW.hi);
  for (let px = x; px < x + w; px++) if (hash(px >> 1, y, seed) < 0.45) pixel(art, px, y + 1, SNOW.base);
}

/**
 * The roofs of a narrow, deep block: several houses one behind the other, each about 30
 * pixels deep, with its own tiles. A ridge runs across the block or along it. Some houses stand
 * taller than the house in front of them and show a strip of their wall over its roof. The
 * house at the front has its eave over the front of the block.
 */
function rowRoofs(art: PixelArt, w: number, d: number, seed: number): void {
  const n = Math.max(2, Math.round(d / 30));
  const ys = [0];
  for (let i = 1; i < n; i++) ys.push(Math.round((d * i) / n + (hash(i, seed, 21) - 0.5) * 6));
  ys.push(d);
  let lastTile = -1;
  let lastAlong = false;
  let stepped = false;
  for (let k = 0; k < n; k++) {
    const y0 = ys[k]!;
    const front = k === n - 1;
    // A ridge along the block ends in a gable, which shows over the next roof.
    const along: boolean = !front && !lastAlong && hash(k, seed, 22) < 0.55;
    const step = !front && (along || hash(k, seed, 23) < 0.4) ? STEP : 0;
    const h = ys[k + 1]! - y0 - step;
    let pick = Math.floor(hash(k, seed, 24) * ROW_TILES.length);
    if (pick === lastTile) pick = (pick + 1) % ROW_TILES.length;
    const tile = ROW_TILES[pick]!;
    lastTile = pick;
    lastAlong = along;
    gable(art, 0, y0, w, h, !along, tile, { courses: 4, snow: along ? 0.36 : 0.3, ragged: 0.16, seed: seed + k });
    hline(art, 0, y0 + h - 1, w, tile.deep);
    // Snow lies on the upper edge of a roof that stands lower than the house behind it.
    if (stepped) snowEdge(art, 0, y0, w, seed + k);
    stepped = step > 0;

    const t = PLASTER[Math.floor(hash(k, seed, 25) * PLASTER.length)]!;
    const mid = Math.round(w / 2);
    if (along) {
      chimney(art, mid - 1, y0 + 5 + Math.floor(hash(k, seed, 26) * Math.max(1, h - 22)));
    } else {
      const ridge = y0 + Math.round((h / 2) * BACK);
      chimney(art, 3 + Math.floor(hash(k, seed, 26) * (w - 10)), ridge - 4);
      if (!front && y0 + h - ridge >= 15) {
        repeat(0, w, 5, hash(k, seed, 27) < 0.5 || w < 40 ? 1 : 2, (left) => dormer(art, left, y0 + h - 10, t, tile));
      }
    }
    if (step > 0) {
      const sy = y0 + h;
      rect(art, 0, sy, w, step, wall(0, w, t));
      if (along) {
        // The gable: the wall rises to the ridge, under the snow of the two edges of the roof.
        const peak = Math.min(Math.round(w * 0.24), h - 12);
        for (let j = 1; j <= peak; j++) {
          const half = Math.round(((peak - j) / peak) * (w / 2 - 1));
          hline(art, mid - half, sy - j, half * 2, wall(0, w, t));
          hline(art, mid - half - 2, sy - j, 2, SNOW.hi);
          hline(art, mid + half, sy - j, 2, SNOW.shade);
        }
        hline(art, mid - 1, sy - peak - 1, 2, SNOW.hi);
        if (peak >= 6) rect(art, mid - 1, sy - Math.round(peak / 2), 2, 2, GLASS);
      } else {
        hline(art, 0, sy, w, t.deep);
      }
      repeat(0, w, 3, Math.max(1, fitCount(w, 3, 5)), (left) => {
        rect(art, left, sy + 2, 3, 4, hash(left, k, seed) < 0.35 ? GLOW : GLASS);
        hline(art, left, sy + 2, 3, t.deep);
        hline(art, left - 1, sy + 6, 5, t.hi);
      });
    }
  }
}

/**
 * A block of town houses. A wide front is several houses, each with its own plaster. A large
 * block has a ring of roofs round a courtyard, a small one has a hipped roof, and a narrow,
 * deep one has a row of roofs. A hash of the size chooses the colors, so that blocks differ.
 */
const townHouse: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const seed = Math.floor(hash(w, d, 11) * 997);
  const count = Math.max(1, Math.round(w / 27));
  const cuts: number[] = [];
  for (let i = 1; i < count; i++) cuts.push(Math.round((w * i) / count + (hash(i, seed, 3) - 0.5) * 8));
  const edges = [0, ...cuts, w];

  const ring = w >= 60 && d >= 70;
  const row = !ring && d >= w * 1.25;
  // The ridge that the chimneys of the front stand on. None for a row of roofs.
  let ridge = -1;
  if (row) {
    rowRoofs(art, w, d, seed);
  } else {
    const reach = ring ? Math.max(10, Math.min(14, Math.round(Math.min(w, d) * 0.15))) : Math.min(w, d) / 2;
    const crosses: number[] = [];
    if (ring) {
      const left = reach * 2 - 1;
      const top = reach * 2 - 1;
      const bottom = d - reach * 2 + 1;
      const yard = (from: number, to: number, k: number) => {
        court(art, left, from, w - left * 2, to - from, PLASTER[(seed + k * 3) % PLASTER.length]!, seed + k);
      };
      if (bottom - top >= 68) {
        // A long courtyard has a wing across it, so that it is two yards.
        const first = Math.round(d / 2 - reach + (hash(seed, 31) - 0.5) * 8);
        crosses.push(first);
        yard(top, first + 1, 0);
        yard(first + reach * 2 - 1, bottom, 1);
      } else {
        yard(top, bottom, 0);
      }
    }
    roof(art, 0, 0, w, d, reach, { tiles: TILES, courses: 4, snow: 0.4, ragged: 0.16, seed, cuts, seg: 27, crosses });
    ridge = ring ? d - Math.round(reach * FRONT) : Math.round(d * 0.38);
    for (const first of crosses) chimney(art, Math.round(w * 0.5) + 2, first + Math.round(reach * BACK) - 4);
    if (ring) {
      // Chimneys on the two side wings, where one house ends.
      for (let y = 27; y < d - reach * 2 - 8; y += 27) {
        if (y > reach * 2 && hash(y, seed, 32) < 0.7) chimney(art, hash(y, seed, 33) < 0.5 ? reach - 2 : w - reach - 2, y + 2);
      }
    }
  }

  let last = -1;
  for (let i = 0; i < count; i++) {
    const x0 = edges[i]!;
    const hw = edges[i + 1]! - x0;
    let pick = Math.floor(hash(i, seed, 5) * PLASTER.length);
    if (pick === last) pick = (pick + 1) % PLASTER.length;
    last = pick;
    const t = PLASTER[pick]!;
    house(art, x0, d, hw, rise, t, seed + i * 13);
    // A hipped roof leaves no room for a dormer near its corners.
    const inset = row ? 3 : 9;
    repeat(x0, hw, 5, Math.max(1, Math.floor(hw / 13)), (left) => {
      if (left >= inset && left + 5 <= w - inset) dormer(art, left, d - 9, t, TILES[0]!);
    });
    if (i > 0 && ridge > 4) chimney(art, x0 + 1, ridge - 4);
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
