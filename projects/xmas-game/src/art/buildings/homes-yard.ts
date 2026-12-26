// The drawings of the small things that stand in a yard, in the forest, and on the lake: the
// woodpile, a fallen log, the rowing boat, a picket fence, the swing set, and a park bench.
// The log, the boat, the fence, and the bench lie either way: along the wider side of the base.
import type { PartKind } from '../../game/types.ts';
import { CLEAR, createArt, ellipse, getPixel, hash, hline, line, mix, outline, pixel, rect, shade, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { CUT, INK, METAL, SNOW, shadow, tones } from './homes-kit.ts';
import { frontTop, pictureHeight, type BuildingDrawer, type BuildingSize } from './types.ts';

const BARK = tones(PALETTE.wood);
/** The dark between two logs, and inside a boat. */
const GAP = mix(PALETTE.woodDark, INK, 0.6);
/** The faded red paint of the boat, and the white line below its rim. */
const HULL = tones(0xa24e42);
const HULL_LINE = 0xd9d4c4;
/** The boards inside the boat, and the rim round it. */
const FLOOR = tones(0x7a5b3d);
const RIM = tones(0xb57f48);
/** The weathered boards of a fence and of a bench. */
const FENCE = tones(0xa88c6a);
const BENCH = tones(0x8f6a45);
/** The faded blue tubes of the swing set, and its yellow seats. */
const TUBE = tones(0x4f78a0);
const SEAT = PALETTE.gold;

/** Snow from above: lit toward the upper left, in shade toward the right, with a few streaks. */
function snowAt(px: number, py: number, left: number, top: number, right: number, seed: number): number {
  if (px <= left || py <= top) return SNOW.lit;
  if (px >= right) return SNOW.shade;
  return hash(px >> 2, py, seed) < 0.06 ? SNOW.mid : SNOW.top;
}

/** Small lumps of snow along a row, over what is there: the drift at the foot of a thing. */
function drift(art: PixelArt, y: number, seed: number): void {
  for (let px = 0; px < art.width; px++) {
    const k = hash(px >> 1, seed);
    if (k < 0.75) pixel(art, px, y, k < 0.3 ? SNOW.lit : SNOW.top);
    if (k < 0.3 && getPixel(art, px, y - 1) !== CLEAR) pixel(art, px, y - 1, SNOW.lit);
  }
}

// ---------------------------------------------------------------------------------------------
// The woodpile at the cabin.

/** The cut end of a split log, 5 by 5 pixels: round, lit from the upper left, with its heart. Some are halves. */
function logEnd(art: PixelArt, x: number, y: number, seed: number): void {
  const c = mix(CUT.base, hash(seed, 1) < 0.5 ? CUT.hi : CUT.lo, hash(seed, 2) * 0.7);
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < 5; i++) {
      if ((i === 0 || i === 4) && (j === 0 || j === 4)) continue;
      const lit = j === 0 || (i === 0 && j < 3);
      pixel(art, x + i, y + j, lit ? shade(c, 0.3) : i === 4 || j === 4 ? mix(c, CUT.dark, 0.55) : c);
    }
  }
  const split = hash(seed, 3);
  if (split < 0.3) vline(art, x + 2, y, 5, GAP);
  else if (split < 0.5) hline(art, x, y + 2, 5, GAP);
  else {
    pixel(art, x + 2, y + 2, CUT.dark);
    pixel(art, x + 3, y + 1, mix(c, CUT.dark, 0.3));
    pixel(art, x + 1, y + 3, mix(c, CUT.dark, 0.3));
  }
}

/**
 * Split logs in two rows, their cut ends to the front. Snow lies on the back of the pile, and
 * reaches further toward the front on each second log.
 */
const woodpile: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  const count = Math.max(1, Math.round((w - 2) / 6));
  const logOf = (px: number) => Math.max(0, Math.min(count - 1, Math.floor(((px - 1) * count) / (w - 2))));
  const leftOf = (i: number) => 1 + Math.round((i * (w - 2)) / count);

  // The front: the cut ends, each row half a log beside the one above.
  rect(art, 0, f, w, rise, GAP);
  const rows = Math.max(1, Math.floor((rise - 2) / 6));
  const top = base - 1 - rows * 6;
  for (let r = 0; r < rows; r++) {
    for (let x = r % 2 === 1 ? -2 : 1; x < w - 1; x += 6) logEnd(art, x, top + r * 6, x * 7 + r * 13);
  }

  // The top: the logs from above, and the snow on them with a groove between two logs.
  const joint = Math.round(d * 0.5);
  for (let px = 0; px < w; px++) {
    const i = logOf(px);
    const k = px - leftOf(i);
    const wide = leftOf(i + 1) - leftOf(i) - 1;
    // The end of the snow on a log is round.
    const end = Math.round(d * (i % 2 === 0 ? 0.66 : 0.4)) - (k === 0 || k >= wide - 1 ? 1 : 0);
    for (let py = 0; py <= f; py++) {
      let c: number;
      if (py < end) c = k >= wide && py > 2 && hash(i, py >> 2, 6) < 0.75 ? SNOW.shade : snowAt(px, py, 1, 1, w - 3, 5);
      else if (py === end) c = SNOW.deep;
      else if (k >= wide || py === joint) c = GAP;
      else if (py === f || py === joint - 1) c = BARK.dark;
      else if (hash(px >> 1, py, 9) < 0.05) c = SNOW.top;
      else c = barkAt(k / wide, hash(px, py >> 2, 7));
      pixel(art, px, py, c);
    }
    shadow(art, px, end + 1, 1, 1, 0.4);
  }

  outline(art, INK);
  return art;
};

// ---------------------------------------------------------------------------------------------
// A fallen trunk.

/** The bark of a trunk at the share `k` round it, from the lit side (0) to the side in shade (1). */
function barkAt(k: number, grain: number): number {
  const c = k < 0.22 ? mix(BARK.base, BARK.hi, 0.7) : k < 0.58 ? BARK.base : k < 0.82 ? BARK.lo : BARK.dark;
  return grain < 0.2 ? mix(c, BARK.dark, 0.4) : c;
}

/** The stub of a branch that was cut off: a small cut face in a ring of bark. */
function stub(art: PixelArt, x: number, y: number): void {
  ellipse(art, x, y, 5, 5, BARK.dark);
  ellipse(art, x + 1, y + 1, 3, 3, CUT.base);
  pixel(art, x + 1, y + 1, CUT.hi);
  pixel(art, x + 2, y + 2, CUT.lo);
}

/** The trunk lies from left to right. Its cut end is on the left, and snow lies along its top. */
function logAcross(size: BuildingSize): PixelArt {
  const { w } = size;
  const h = pictureHeight(size);
  const art = createArt(w, h);
  const face = Math.max(4, Math.round(h * 0.32));

  for (let px = Math.floor(face / 2); px < w; px++) {
    // The trunk gets thinner toward the crown, and its far end is round.
    const end = w - 1 - px;
    const round = end === 0 ? 4 : end === 1 ? 2 : end === 2 ? 1 : 0;
    const top = 1 + (px > w * 0.55 ? 1 : 0) + round;
    const bottom = h - round;
    // The snow is deeper in some places, and its lower edge hangs in lumps.
    const deep = Math.max(2, Math.round(h * 0.28 + 1.2 * Math.sin(px * 0.45) + 1.5 * Math.sin(px * 0.13 + 2) + (hash(px >> 1, 3) < 0.35 ? 1 : 0)));
    const snowEnd = top + deep;
    for (let py = top; py < bottom; py++) {
      if (py < snowEnd) pixel(art, px, py, py === snowEnd - 1 && deep > 2 ? SNOW.shade : py <= top + 1 ? SNOW.lit : SNOW.top);
      else pixel(art, px, py, barkAt((py - top) / (bottom - top), hash(px >> 2, py, 3)));
    }
    if (deep > 0) shadow(art, px, snowEnd, 1, 1, 0.3);
  }
  stub(art, Math.round(w * 0.6), Math.round(h * 0.52));

  // The cut end: a narrow face with its rings.
  ellipse(art, 0, 1, face, h - 1, BARK.dark);
  ellipse(art, 1, 2, face - 2, h - 3, CUT.base);
  ellipse(art, 1, 2, face - 3, h - 6, CUT.hi);
  ellipse(art, 2, 5, face - 4, h - 9, CUT.lo);
  ellipse(art, 3, 8, face - 6, h - 15, CUT.base);
  pixel(art, Math.floor(face / 2), Math.round(h / 2), CUT.dark);
  hline(art, 2, 2, face - 4, SNOW.lit);

  outline(art, INK);
  return art;
}

/** The trunk lies from back to front. Its cut end faces her, and snow lies along its top. */
function logAlong(size: BuildingSize): PixelArt {
  const { w, d, rise } = size;
  const h = pictureHeight(size);
  const art = createArt(w, h);
  const faceH = Math.min(Math.round(h / 2), rise + Math.round(w * 0.3));
  const faceY = h - faceH;
  /** How much of the snow is left: little where most of it has fallen off, and none near the cut end. */
  const left = (py: number) => Math.min(1, Math.max(0.35, Math.abs(py - d * 0.46) / 5), Math.max(0, (d * 0.94 - py) / 4));

  for (let py = 0; py < h - Math.floor(faceH / 2); py++) {
    const round = py === 0 ? 4 : py === 1 ? 2 : py === 2 ? 1 : 0;
    const inset = (py < d * 0.4 ? 1 : 0) + round;
    const wide = w - 2 * inset;
    // The snow lies along the top of the trunk: a strip that is as wide as there is snow left.
    const mid = inset + wide * 0.44 + 0.5 * Math.sin(py * 0.4);
    const half = py > round ? left(py) * (wide * 0.24 + 0.6 * Math.sin(py * 0.9) + (hash(py >> 1, 3) < 0.35 ? 0.5 : 0)) : 0;
    const from = Math.round(mid - half);
    const to = Math.round(mid + half);
    for (let px = inset; px < w - inset; px++) {
      if (px >= from && px < to) pixel(art, px, py, px === from ? SNOW.lit : px === to - 1 && to - from > 2 ? SNOW.shade : SNOW.top);
      else pixel(art, px, py, barkAt((px - inset) / wide, hash(px, py >> 2, 3)));
    }
    if (to > from) shadow(art, to, py, 1, 1, 0.3);
  }
  stub(art, w - 7, Math.round(d * 0.24));

  // The cut end: the bark round it, the rings, the heart, and a crack.
  const cx = Math.floor(w / 2);
  const cy = faceY + Math.floor(faceH / 2);
  ellipse(art, 0, faceY, w, faceH, BARK.dark);
  ellipse(art, 1, faceY + 1, w - 2, faceH - 2, BARK.lo);
  ellipse(art, 2, faceY + 2, w - 4, faceH - 4, CUT.base);
  ellipse(art, 2, faceY + 2, w - 6, faceH - 6, CUT.hi);
  ellipse(art, 3, faceY + 3, w - 6, faceH - 6, CUT.base);
  ellipse(art, 4, faceY + 4, w - 8, faceH - 8, CUT.lo);
  ellipse(art, 5, faceY + 5, w - 10, faceH - 10, CUT.base);
  pixel(art, cx, cy, CUT.dark);
  line(art, cx + 1, cy + 1, cx + 3, cy + 3, CUT.dark);
  hline(art, Math.round(w * 0.25), faceY + 1, Math.round(w * 0.4), SNOW.lit);

  outline(art, INK);
  return art;
}

const log: BuildingDrawer = (size) => (size.w >= size.d ? logAcross(size) : logAlong(size));

// ---------------------------------------------------------------------------------------------
// The rowing boat in the ice.

/** Half the breadth of the hull at the share `t` of its length from the bow, as a share of the full half. */
function hullShare(t: number): number {
  const bow = 0.42;
  return t < bow ? 1 - (1 - t / bow) ** 1.8 : 1;
}

/** The bow points to the back. The stern board is the front of the picture. */
function boatAlong(size: BuildingSize): PixelArt {
  const { w, d, rise } = size;
  const h = pictureHeight(size);
  const art = createArt(w, h);
  const mid = Math.round(w / 2);
  const deck = Math.round(d * 0.17);
  const benches = [Math.round(d * 0.38), Math.round(d * 0.58), Math.round(d * 0.78)];
  /** How much of the breadth the snow fills in each part of the boat, from the bow to the stern. */
  const fill = [0.8, 0.55, 0.3, 0.66];

  for (let py = 0; py < d; py++) {
    const half = Math.max(1, Math.round((w / 2) * hullShare(py / d)));
    const left = mid - half;
    const right = mid + half;
    const part = benches.filter((b) => py >= b).length;
    const bench = benches.find((b) => py >= b && py < b + 3);
    for (let px = left; px < right; px++) {
      const e = Math.min(px - left, right - 1 - px);
      const lit = px < mid;
      const k = (px - left) / (right - left);
      let c: number;
      if (py >= d - 3) c = py === d - 3 ? RIM.hi : py === d - 2 ? RIM.base : RIM.lo;
      else if (e <= 2) c = lit ? (e === 2 ? RIM.base : RIM.hi) : e === 2 ? RIM.lo : RIM.base;
      else if (py < deck) c = px === mid ? RIM.lo : py < deck - 4 || k < 0.5 ? SNOW.top : RIM.base;
      else if (py === deck) c = RIM.dark;
      else if (bench !== undefined) c = py === bench ? CUT.hi : py === bench + 1 ? CUT.base : CUT.lo;
      else {
        const edge = (fill[part] ?? 0) + 0.08 * Math.sin(py * 0.9);
        const drop = bench === undefined && benches.includes(py - 3);
        if (k < edge) c = e === 3 && lit ? SNOW.dark : drop ? SNOW.shade : k > edge - 0.09 ? SNOW.shade : snowAt(px, py, -1, -1, w, 6);
        else if (e === 3) c = lit ? GAP : FLOOR.hi;
        else c = drop ? GAP : py % 4 === 1 ? FLOOR.lo : px === mid ? FLOOR.dark : FLOOR.base;
      }
      pixel(art, px, py, c);
    }
    // Snow lies on the left of the first bench and on the right of the last one.
    if (py === benches[0]) hline(art, left + 3, py, Math.round(half * 0.8), SNOW.lit);
    if (py === benches[2]) hline(art, mid + 1, py, half - 5, SNOW.lit);
  }
  // An oar lies on the benches: its shaft, and its blade toward the stern.
  const ox = Math.round(w * 0.68);
  vline(art, ox, benches[0]! - 4, benches[2]! - benches[0]! + 3, BARK.hi);
  rect(art, ox, benches[2]! - 2, 2, 5, CUT.hi);
  vline(art, ox + 1, benches[2]! - 2, 5, CUT.lo);

  // The stern board: red paint with a white line, narrower toward the keel.
  for (let j = 0; j < rise; j++) {
    const inset = j >= rise - 2 ? 2 : j >= rise - 4 ? 1 : 0;
    hline(art, inset, d + j, w - 2 * inset, (px) => {
      const c = px > w * 0.7 ? HULL.lo : px < w * 0.25 ? HULL.hi : HULL.base;
      return j === 1 ? HULL_LINE : j === 0 ? shade(c, 0.15) : j % 3 === 0 ? mix(c, HULL.dark, 0.6) : c;
    });
  }

  outline(art, INK);
  drift(art, h - 1, 2);
  return art;
}

/** The bow points to the left. The side of the hull is the front of the picture. */
function boatAcross(size: BuildingSize): PixelArt {
  const { w, d, rise } = size;
  const h = pictureHeight(size);
  const art = createArt(w, h);
  const benches = [Math.round(w * 0.34), Math.round(w * 0.56), Math.round(w * 0.78)];

  for (let px = 0; px < w; px++) {
    const half = Math.max(1, Math.round((d / 2) * hullShare(px / w)));
    const top = Math.round(d / 2) - half;
    const bottom = Math.round(d / 2) + half;
    const bench = benches.some((b) => px >= b && px < b + 3);
    for (let py = top; py < bottom; py++) {
      const e = Math.min(py - top, bottom - 1 - py);
      let c: number;
      if (px >= w - 3 || e <= 2) c = py < d / 2 ? (e === 2 ? RIM.base : RIM.hi) : e === 2 ? RIM.lo : RIM.base;
      else if (bench) c = CUT.base;
      else if ((py - top) / (bottom - top) < 0.55 + 0.08 * Math.sin(px * 0.3)) c = e === 3 ? SNOW.dark : snowAt(px, py, -1, -1, w - 4, 6);
      else c = px % 5 === 2 ? FLOOR.lo : FLOOR.base;
      pixel(art, px, py, c);
    }
    // The side of the hull: red boards with a white line below the rim.
    for (let j = 0; j < rise; j++) {
      const c = px > w * 0.7 ? HULL.lo : HULL.base;
      pixel(art, px, bottom + j, j === 1 ? HULL_LINE : j === 0 ? shade(c, 0.15) : j % 3 === 0 ? mix(c, HULL.dark, 0.6) : c);
    }
  }

  outline(art, INK);
  drift(art, h - 1, 2);
  return art;
}

const boat: BuildingDrawer = (size) => (size.w > size.d ? boatAcross(size) : boatAlong(size));

// ---------------------------------------------------------------------------------------------
// A picket fence.

/** The fence runs from left to right: pointed boards with snow on each, and two rails behind them. */
function fenceAcross(size: BuildingSize): PixelArt {
  const { w } = size;
  const h = pictureHeight(size);
  const art = createArt(w, h);
  const count = Math.max(1, Math.floor((w - 1) / 5));
  const rails = [2 + Math.round((h - 3) * 0.28), 2 + Math.round((h - 3) * 0.72)];
  /** One board has broken off. */
  const broken = count >= 5 ? Math.floor(count * 0.6) : -1;

  for (let py = 2; py < h; py++) hline(art, 0, py, w, rails.includes(py) ? FENCE.lo : INK);
  for (let i = 0; i < count; i++) {
    const left = 1 + Math.round((i * (w - 1)) / count);
    const wide = Math.round(((i + 1) * (w - 1)) / count) - Math.round((i * (w - 1)) / count) - 1;
    const t = tones(mix(FENCE.base, hash(i, 3) < 0.5 ? FENCE.lo : FENCE.hi, hash(i, 4) * 0.5));
    if (i === broken) {
      // What is left of it: a stump with a splintered top. The rails show above it.
      const stump = Math.round(h * 0.55);
      rect(art, left, 2, wide, stump - 2, (_px, py) => (rails.includes(py) ? FENCE.lo : CLEAR));
      rect(art, left, stump, wide, h - stump, (px) => (px === left ? t.hi : px === left + wide - 1 ? t.lo : t.base));
      pixel(art, left, stump, CLEAR);
      continue;
    }
    hline(art, left + 1, 0, wide - 2, SNOW.lit);
    hline(art, left, 1, wide, SNOW.lit);
    rect(art, left, 2, wide, h - 2, (px, py) => {
      if (py === 2) return px === left + wide - 1 ? SNOW.shade : SNOW.top;
      if (py === 3) return mix(t.base, t.dark, 0.5);
      return px === left ? t.hi : px === left + wide - 1 ? t.lo : t.base;
    });
  }

  outline(art, INK);
  return art;
}

/** The fence runs from back to front: the top of each board with its snow, and the last board from the front. */
function fenceAlong(size: BuildingSize): PixelArt {
  const { w, d } = size;
  const h = pictureHeight(size);
  const art = createArt(w, h);
  const tone = (px: number, t: { hi: number; base: number; lo: number }) => (px <= 1 ? t.hi : px >= w - 2 ? t.lo : t.base);

  rect(art, 0, 0, w, d, (px, py) => {
    const k = (d - 1 - py) % 5;
    if (k === 0) return INK;
    if (k <= 2) return k === 1 ? tone(px, { hi: FENCE.base, base: FENCE.lo, lo: FENCE.dark }) : tone(px, { hi: FENCE.hi, base: FENCE.base, lo: FENCE.lo });
    return k === 4 ? tone(px, { hi: SNOW.lit, base: SNOW.lit, lo: SNOW.top }) : tone(px, { hi: SNOW.top, base: SNOW.top, lo: SNOW.shade });
  });
  // The last board, from the front: its snow, and the ends of the two rails.
  rect(art, 0, d, w, h - d, (px, py) => {
    const j = py - d;
    if (j === 0) return tone(px, { hi: SNOW.lit, base: SNOW.lit, lo: SNOW.top });
    if (j === 1) return tone(px, { hi: SNOW.top, base: SNOW.top, lo: SNOW.shade });
    if (j === 2) return mix(FENCE.base, FENCE.dark, 0.5);
    return tone(px, FENCE);
  });

  outline(art, INK);
  return art;
}

const fence: BuildingDrawer = (size) => (size.w >= size.d ? fenceAcross(size) : fenceAlong(size));

// ---------------------------------------------------------------------------------------------
// The swing set of the playground. It has no outline pass: each tube is drawn with its dark edge.

/** A tube from one pixel to another, 3 pixels thick: a line of paint between two dark lines. */
function tube(art: PixelArt, x0: number, y0: number, x1: number, y1: number, color: number): void {
  for (const dx of [-1, 1]) line(art, x0 + dx, y0, x1 + dx, y1, INK);
  line(art, x0, y0, x1, y1, color);
  hline(art, x1 - 1, y1 + 1, 3, INK);
}

/** A swing: two chains from the bar at row `from`, and a seat with snow on it. */
function swing(art: PixelArt, cx: number, from: number, seat: number): void {
  for (const side of [-3, 3]) {
    for (let py = from; py < seat; py++) pixel(art, cx + side, py, (py - from) % 2 === 0 ? METAL.dark : INK);
  }
  const x = cx - 3;
  rect(art, x, seat, 7, 4, INK);
  hline(art, x + 1, seat + 1, 5, SNOW.lit);
  hline(art, x + 1, seat + 2, 5, SEAT);
  pixel(art, x + 5, seat + 2, PALETTE.goldDark);
}

const swingSet: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const h = pictureHeight(size);
  const art = createArt(w, h);
  // The bar lies over the middle of the base, `rise` above the ground.
  const bar = Math.max(1, Math.round(d / 2) - 2);
  const lean = Math.max(1, Math.min(3, Math.floor(w / 10)));
  const apexL = lean + 1;
  const apexR = w - 2 - lean;
  const back = Math.min(h - 3, rise + 1);

  // The legs at the back, then the swings, then the legs at the front and the bar over them all.
  line(art, apexL + 1, bar + 3, apexL + lean + 1, back, INK);
  line(art, apexR - 1, bar + 3, apexR - lean - 1, back, INK);
  const seat = h - 1 - Math.round(d / 2) - 9;
  const swings = w >= 30 ? [0.35, 0.65] : [0.5];
  swings.forEach((k, i) => {
    if (seat > bar + 5) swing(art, Math.round((w - 1) * k), bar + 3, seat + i);
  });
  tube(art, apexL, bar + 1, apexL - lean, h - 2, TUBE.hi);
  tube(art, apexR, bar + 1, apexR + lean, h - 2, TUBE.base);
  // The brace of each frame, between its two legs.
  const brace = Math.round((bar + back) / 2) + 2;
  hline(art, apexL - 1, brace, lean + 1, INK);
  hline(art, apexR - lean + 1, brace, lean + 1, INK);

  rect(art, apexL - 2, bar - 1, apexR - apexL + 5, 4, INK);
  hline(art, apexL - 1, bar, apexR - apexL + 3, SNOW.lit);
  hline(art, apexL - 1, bar + 1, apexR - apexL + 3, (px) => (px < w * 0.3 ? TUBE.hi : px > w * 0.72 ? TUBE.lo : TUBE.base));
  return art;
};

// ---------------------------------------------------------------------------------------------
// A park bench without a back.

/** The bench stands from left to right: slats from above, an iron frame at each end, and snow on its left. */
function benchAcross(size: BuildingSize): PixelArt {
  const { w, d } = size;
  const h = pictureHeight(size);
  const art = createArt(w, h);

  rect(art, 0, 0, w, d + 1, (px, py) => {
    if (px === 1 || px === w - 2) return METAL.dark;
    if (py === d) return BENCH.dark;
    const k = (py - 1) % 3;
    const c = px > w * 0.72 ? mix(BENCH.base, BENCH.lo, 0.6) : BENCH.base;
    return k === 0 ? mix(c, BENCH.hi, 0.8) : k === 1 ? c : BENCH.dark;
  });
  for (let py = 1; py < d - 1; py++) {
    const end = Math.round(w * 0.56 + 1.5 * Math.sin(py * 1.3)) + (hash(py, 2) < 0.4 ? 1 : 0);
    for (let px = 2; px < end; px++) pixel(art, px, py, px === end - 1 ? SNOW.shade : snowAt(px, py, 2, 1, w, 4));
    shadow(art, end, py, 1, 1, 0.3);
  }
  // Two legs. The ground shows between them.
  for (const x of [1, w - 4]) {
    rect(art, x, d + 1, 3, h - d - 1, INK);
    vline(art, x + 1, d + 1, h - d - 2, METAL.base);
  }

  outline(art, INK);
  return art;
}

/** The bench stands from back to front: slats from above, snow on its back half, and its end with two legs. */
function benchAlong(size: BuildingSize): PixelArt {
  const { w, d } = size;
  const h = pictureHeight(size);
  const art = createArt(w, h);

  rect(art, 0, 0, w, d + 1, (px, py) => {
    if (py === 1 || py === d - 1) return METAL.dark;
    if (py === d) return BENCH.dark;
    const k = (px - 1) % 2;
    if (px === w - 2) return BENCH.lo;
    return k === 0 ? (px === 1 ? BENCH.hi : BENCH.base) : BENCH.dark;
  });
  const from = Math.round(d * 0.14);
  for (let px = 1; px < w - 2; px++) {
    const end = Math.round(d * 0.58 + 1.2 * Math.sin(px * 1.7)) + (hash(px, 2) < 0.4 ? 1 : 0);
    for (let py = from; py < end; py++) pixel(art, px, py, py === end - 1 ? SNOW.shade : snowAt(px, py, 1, from, w - 3, 4));
    shadow(art, px, end, 1, 1, 0.3);
  }
  for (const x of [0, w - 2]) rect(art, x, d + 1, 2, h - d - 1, INK);

  outline(art, INK);
  return art;
}

const bench: BuildingDrawer = (size) => (size.w >= size.d ? benchAcross(size) : benchAlong(size));

export const YARD_ART: Partial<Record<PartKind, BuildingDrawer>> = { woodpile, log, boat, fence, swingSet, bench };
