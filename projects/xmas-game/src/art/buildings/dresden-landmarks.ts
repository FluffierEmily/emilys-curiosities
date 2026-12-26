// The landmarks of Dresden: the Frauenkirche, the Kreuzkirche, and the Semperoper.
import { circle, createArt, getPixel, hash, hline, outline, pixel, polygon, rect, repeat, vline, type PixelArt } from '../canvas.ts';
import {
  balusters,
  BRONZE,
  COPPER,
  DARK_SLATE,
  DARKER,
  door,
  dormer,
  GLASS,
  GLASS_SHINE,
  GLOW,
  GLOW_DARK,
  hood,
  lathe,
  latheBand,
  LIGHTER,
  OLD_STONE,
  opening,
  OUT,
  roof,
  roundTone,
  SAND,
  SAND_FAR,
  SLATE,
  SNOW,
  wall,
  win,
  type Tone,
  type Tones,
} from './dresden-kit.ts';
import { pictureHeight, type BuildingDrawer } from './types.ts';

const t = SAND;

/** The stone dome of the Frauenkirche: a round shoulder, a steep side, and a foot that swings out like a bell. */
function bell(u: number): number {
  if (u < 0.5) return 9 + 24 * Math.sin((u / 0.5) * (Math.PI / 2)) ** 0.75;
  if (u < 0.7) return 33 + (u - 0.5) * 5;
  return 34 + 10 * ((u - 0.7) / 0.3) ** 1.8;
}

/** A pilaster: a lit line with a shaded line at its right. */
function pilaster(art: PixelArt, x: number, y: number, tall: number, tone: Tones = t): void {
  vline(art, x, y, tall, tone.hi);
  vline(art, x + 1, y, tall, tone.dark);
}

/** A cornice of 4 rows: two lit rows, and their shadow on the wall below. */
function cornice(art: PixelArt, x: number, y: number, w: number, tone: Tones = t): void {
  hline(art, x, y, w, tone.hi);
  hline(art, x, y + 1, w, tone.lit);
  hline(art, x, y + 2, w, tone.deep);
  hline(art, x, y + 3, w, tone.shade);
}

/**
 * The Frauenkirche, drawn for 110 by 230 pixels: the body with its four corner towers, the
 * stone bell over it, and the lantern with a gold cross.
 */
const frauenkirche: BuildingDrawer = (size) => {
  const { w } = size;
  const art = createArt(w, pictureHeight(size));
  const cx = w / 2;
  // The drawing stands on the lower edge.
  const top = pictureHeight(size) - 230;
  const Y = (row: number) => top + row;

  // The two towers at the back, which the dome and the front towers partly hide.
  for (const c of [cx - 35, cx + 35]) {
    rect(art, c - 2, Y(75), 4, 6, GLOW);
    lathe(art, c, Y(80), 12, hood(7), SAND_FAR);
    latheBand(art, c, Y(80), 12, hood(7), 0.3, 0.8, 0.08, 0.45, SNOW.hi);
    lathe(art, c, Y(92), 44, () => 6, SAND_FAR);
    hline(art, c - 7, Y(92), 14, SAND_FAR.hi);
    hline(art, c - 7, Y(93), 14, SAND_FAR.deep);
    opening(art, c - 2, Y(97), 4, 10, GLASS, true, SAND_FAR.deep);
  }

  // The dome. Its foot swings out to the cornice of the body.
  lathe(art, cx, Y(54), 96, bell, t);
  // The snow on its shoulder, and on its foot.
  for (let j = 0; j < 30; j++) {
    const reach = 0.78 - (j / 30) ** 1.25 * 0.72 + (hash(j >> 1, 5) - 0.5) * 0.04;
    latheBand(art, cx, Y(54), 96, bell, j / 96, (j + 1) / 96, 0.04, Math.min(reach, 0.46), SNOW.hi);
    latheBand(art, cx, Y(54), 96, bell, j / 96, (j + 1) / 96, 0.46, reach, SNOW.base);
  }
  // Its two rows of dormers.
  for (const [row, lefts] of [
    [88, [35, 46, 61, 72]],
    [112, [29, 41, 54, 66, 78]],
  ] as [number, number[]][]) {
    for (const left of lefts) {
      win(art, left, Y(row), 3, 4, t, { sill: false });
      hline(art, left - 1, Y(row - 1), 5, left < cx ? t.hi : t.lit);
    }
  }

  // The lantern: a round room with tall openings, under a hood.
  rect(art, cx - 12, Y(50), 24, 2, t.hi);
  hline(art, cx - 12, Y(52), 24, t.deep);
  hline(art, cx - 10, Y(53), 20, t.shade);
  lathe(art, cx, Y(28), 22, () => 8, t);
  for (const left of [cx - 6, cx - 1, cx + 4]) opening(art, left, Y(32), 2, 15, GLASS, false, t.deep);
  lathe(art, cx, Y(15), 13, hood(10), SAND_FAR);
  latheBand(art, cx, Y(15), 13, hood(10), 0.25, 0.7, 0.08, 0.5, SNOW.hi);
  latheBand(art, cx, Y(15), 13, hood(10), 0.7, 0.85, 0.08, 0.3, SNOW.base);
  hline(art, cx - 10, Y(27), 20, t.hi);
  hline(art, cx - 9, Y(28), 18, t.deep);
  // The cross and its orb. They are drawn thick, because the outline takes their edge.
  rect(art, cx - 2, Y(0), 4, 12, GLOW);
  rect(art, cx - 5, Y(3), 10, 4, GLOW);
  circle(art, cx - 3, Y(10), 6, GLOW);

  // The body: a flat front between the round shafts of the two front towers.
  rect(art, 0, Y(150), w, 80, wall(0, w, t));
  rect(art, cx - 19, Y(150), 38, 80, (px) => (px === cx - 19 ? t.hi : px >= cx + 16 ? t.shade : t.lit));
  rect(art, cx + 19, Y(153), 2, 77, t.dark);
  for (const c of [10, w - 10]) {
    lathe(art, c, Y(150), 80, () => 9, t);
    // The open room of the bells, and the hood.
    lathe(art, c, Y(118), 32, () => 8, t);
    opening(art, c - 2, Y(123), 5, 15, GLASS, true, t.deep);
    lathe(art, c, Y(100), 16, hood(9), t);
    latheBand(art, c, Y(100), 16, hood(9), 0.25, 0.7, 0.08, 0.5, SNOW.hi);
    latheBand(art, c, Y(100), 16, hood(9), 0.7, 0.85, 0.08, 0.3, SNOW.base);
    hline(art, c - 9, Y(116), 18, t.hi);
    hline(art, c - 9, Y(117), 18, t.deep);
    rect(art, c - 2, Y(95), 4, 6, GLOW);
    win(art, c - 2, Y(159), 4, 13, t, { arch: true });
    win(art, c - 2, Y(194), 4, 11, t, { arch: true });
  }
  // The cornice of the body, with snow where the dome leaves room.
  cornice(art, 0, Y(150), w);
  hline(art, 19, Y(149), cx - 19, SNOW.hi);
  hline(art, cx, Y(149), cx - 19, SNOW.shade);
  hline(art, 19, Y(188), w - 38, t.hi);
  hline(art, 19, Y(189), w - 38, t.dark);
  for (const x of [20, 33, w - 35, w - 22]) pilaster(art, x, Y(154), 68);
  // The tall windows, the small ones below them, and the door under its gable.
  for (const left of [24, w - 31]) {
    win(art, left, Y(157), 7, 27, t, { arch: true });
    win(art, left, Y(194), 7, 12, t, { arch: true });
    win(art, left, Y(211), 7, 8, t);
  }
  for (const left of [cx - 15, cx - 3, cx + 9]) {
    win(art, left, Y(157), 6, 27, t, { arch: true, lit: left === cx - 3 });
    if (left !== cx - 3) win(art, left, Y(194), 6, 12, t, { arch: true });
  }
  polygon(
    art,
    [
      [cx - 9, Y(206)],
      [cx, Y(199)],
      [cx + 9, Y(206)],
    ],
    t.hi,
  );
  hline(art, cx - 9, Y(206), 18, t.deep);
  pilaster(art, cx - 8, Y(207), 22);
  pilaster(art, cx + 6, Y(207), 22);
  door(art, cx - 5, Y(208), 10, 21, t);
  const plinth = { ...t, lit: t.base, base: t.shade, shade: t.dark };
  rect(art, 0, Y(223), cx - 6, 7, wall(0, w, plinth));
  rect(art, cx + 8, Y(223), cx - 8, 7, wall(0, w, plinth));

  // The old stones, dark among the new ones.
  const stone = new Set([t.lit, t.base, t.shade]);
  for (let i = 0; i < 120; i++) {
    const x = Math.floor(hash(i, 1, 9) * (w - 1));
    const y = Y(56 + Math.floor(hash(i, 2, 9) * 166));
    if (stone.has(getPixel(art, x, y)) && stone.has(getPixel(art, x + 1, y))) hline(art, x, y, 2, OLD_STONE);
  }

  outline(art, OUT);
  return art;
};

/** The hood of the tower of the Kreuzkirche: a thin neck that swells out. */
function ogee(radius: number): (u: number) => number {
  return (u) => (u < 0.3 ? 1.5 + u * 5 : 3 + (radius - 3) * Math.sin(((u - 0.3) / 0.7) * (Math.PI / 2)));
}

/**
 * The tower of the Kreuzkirche: a shaft, a room for the bells with a clock over its opening, a
 * lantern, and a copper hood. The nave stands in front of the shaft, so the clock is high up.
 */
function kreuzTower(w: number, height: number): PixelArt {
  const art = createArt(w, height);
  const cx = w / 2;
  const shaft = height - 63;
  const bells = shaft - 43;
  const lantern = bells - 24;

  // The hood, its tip, and a gold ball.
  circle(art, cx - 3, lantern - 26, 6, GLOW);
  rect(art, cx - 1, lantern - 21, 2, 6, COPPER.dark);
  lathe(art, cx, lantern - 16, 16, ogee(9), COPPER);
  latheBand(art, cx, lantern - 16, 16, ogee(9), 0.35, 0.8, 0.08, 0.4, SNOW.hi);

  // The lantern.
  rect(art, cx - 8, lantern, 16, 22, wall(cx - 8, 16, t));
  opening(art, cx - 3, lantern + 5, 6, 13, GLASS, true, t.deep);
  pilaster(art, cx - 7, lantern + 2, 19);
  pilaster(art, cx + 5, lantern + 2, 19);
  hline(art, cx - 9, lantern, 18, t.hi);
  hline(art, cx - 8, lantern + 1, 16, t.deep);

  // The room of the bells, with a ledge of snow on top.
  rect(art, cx - 12, bells - 3, 24, 3, (px) => (px < cx + 6 ? SNOW.hi : SNOW.shade));
  rect(art, cx - 12, bells, 24, 40, wall(cx - 12, 24, t));
  opening(art, cx - 5, bells + 20, 10, 18, GLASS, true, t.deep);
  for (let y = bells + 24; y < bells + 37; y += 3) hline(art, cx - 4, y, 9, GLASS_SHINE);
  pilaster(art, cx - 10, bells + 3, 36);
  pilaster(art, cx + 8, bells + 3, 36);
  cornice(art, cx - 13, bells, 26);
  // The clock with its two hands.
  circle(art, cx - 6, bells + 5, 12, GLOW_DARK);
  circle(art, cx - 5, bells + 6, 10, 0xe9e2cf);
  vline(art, cx - 1, bells + 7, 5, OUT);
  hline(art, cx - 1, bells + 11, 4, OUT);

  // The gallery round the foot of the room of the bells.
  rect(art, 0, shaft - 5, w, 2, (px) => (px < cx + 9 ? SNOW.hi : SNOW.shade));
  hline(art, 0, shaft - 3, w, t.lit);
  rect(art, 0, shaft - 2, w, 2, balusters(t.lit, t.deep));

  // The shaft: a tall window, and the door.
  rect(art, 0, shaft, w, 63, wall(0, w, t));
  for (const x of [1, w - 4]) {
    vline(art, x, shaft + 3, 60, t.hi);
    vline(art, x + 1, shaft + 3, 60, t.lit);
    vline(art, x + 2, shaft + 3, 60, t.dark);
  }
  cornice(art, 0, shaft, w);
  win(art, cx - 4, shaft + 9, 8, 22, t, { arch: true });
  hline(art, cx - 8, shaft + 36, 16, t.hi);
  hline(art, cx - 8, shaft + 37, 16, t.deep);
  door(art, cx - 5, height - 17, 10, 16, t);
  rect(art, 0, height - 5, cx - 6, 5, t.shade);
  rect(art, cx + 6, height - 5, cx - 6, 5, t.dark);

  outline(art, OUT);
  return art;
}

/** The nave of the Kreuzkirche: a long hall under a hipped roof of slate, with three tall windows in its front. */
function kreuzNave(w: number, d: number, rise: number): PixelArt {
  const art = createArt(w, d + rise);
  const f = d;
  roof(art, 0, 0, w, d, Math.min(w, d) / 2, { tiles: [DARK_SLATE], courses: 4, snow: 0.4, ragged: 0.14, seed: 3, drift: true });
  for (const x of [Math.round(w / 2) - 10, Math.round(w / 2) + 5]) dormer(art, x, d - 12, t, DARK_SLATE);

  rect(art, 0, f, w, rise, wall(0, w, t));
  rect(art, 0, f + rise - 8, w, 8, wall(0, w, { ...t, lit: t.base, base: t.shade, shade: t.dark }));
  hline(art, 0, f + rise - 8, w, t.hi);
  const lefts = [2, 2 + Math.floor((w - 4) / 3), w - 2 - Math.floor((w - 4) / 3), w - 2];
  for (let i = 0; i < 3; i++) {
    const bw = lefts[i + 1]! - lefts[i]!;
    const left = lefts[i]! + Math.round((bw - 8) / 2) + 1;
    if (i === 1) {
      win(art, left, f + 8, 8, 24, t, { arch: true, lit: true });
      hline(art, left - 3, f + 38, 14, t.hi);
      hline(art, left - 3, f + 39, 14, t.deep);
      door(art, left - 1, f + rise - 19, 10, 18, t);
    } else {
      win(art, left, f + 8, 8, 40, t, { arch: true });
    }
  }
  for (const x of lefts) {
    vline(art, x - 1, f + 3, rise - 3, t.hi);
    vline(art, x, f + 3, rise - 3, t.dark);
  }
  cornice(art, 0, f, w);
  outline(art, OUT);
  return art;
}

/** The Kreuzkirche has two parts of one kind. The narrow one is the tower. */
const kreuzkirche: BuildingDrawer = (size) => (size.w <= 40 ? kreuzTower(size.w, pictureHeight(size)) : kreuzNave(size.w, size.d, size.rise));

/**
 * The Semperoper: a round front of two floors of arches, with the tall doorway in its middle
 * and four bronze animals over it, and the stage house with its gable behind.
 */
const semperoper: BuildingDrawer = (size) => {
  const { w } = size;
  const height = pictureHeight(size);
  const art = createArt(w, height);
  const cx = w / 2;
  // How far the round front lies back at a column: 0 in the middle.
  const sag = (x: number) => Math.round(12 * (1 - Math.sqrt(Math.max(0, 1 - ((x + 0.5 - cx) / (cx + 3)) ** 2))));
  const top = height - 57;

  // The stage house: a roof of two slopes under snow, a gable, and a wall with blind arches.
  const sx = Math.round(w * 0.22);
  const sw = w - 2 * sx;
  const pitch = 10 / (cx - sx);
  polygon(
    art,
    [
      [sx, 14],
      [cx, 4],
      [cx, 0],
      [sx, 7],
    ],
    (px, py) => (14 - (px - sx) * pitch - py < 3 ? SLATE.lit : SNOW.hi),
  );
  polygon(
    art,
    [
      [cx, 4],
      [sx + sw, 14],
      [sx + sw, 7],
      [cx, 0],
    ],
    (px, py) => (4 + (px - cx) * pitch - py < 3 ? SLATE.dark : SNOW.shade),
  );
  polygon(
    art,
    [
      [sx, 14],
      [cx, 4],
      [sx + sw, 14],
    ],
    t.lit,
  );
  polygon(
    art,
    [
      [sx + 9, 13],
      [cx, 7],
      [sx + sw - 9, 13],
    ],
    t.shade,
  );
  rect(art, sx, 14, sw, 18, wall(sx, sw, t));
  repeat(sx + 3, sw - 6, 8, 5, (left) => win(art, left, 19, 8, 8, t, { arch: true, sill: false }));
  pilaster(art, sx + 1, 17, 14);
  pilaster(art, sx + sw - 3, 17, 14);
  cornice(art, sx, 14, sw);

  // The upper ring of the hall, which stands back behind the roof of the arcades.
  const ring = top - 20;
  const sag2 = (x: number) => Math.round(7 * (1 - Math.sqrt(Math.max(0, 1 - ((x + 0.5 - cx) / (cx - 8)) ** 2))));
  for (let x = 10; x < w - 10; x++) {
    const rt = ring - sag2(x);
    const tone = roundTone((x - 9.5) / (w - 20));
    const snow = x < w * 0.38 ? SNOW.hi : x < w * 0.7 ? SNOW.base : SNOW.shade;
    for (let j = 0; j < 5; j++) pixel(art, x, rt - 5 + j, j === 4 ? SLATE[tone] : snow);
    for (let y = rt; y < top - sag(x) - 9; y++) pixel(art, x, y, t[y === rt ? LIGHTER[tone] : y === rt + 1 ? 'deep' : tone]);
  }
  for (let k = 2; k <= 5; k++) {
    for (const left of [cx - 2 - 9 * k, cx - 1 + 9 * k]) win(art, left, ring - sag2(left + 1) + 4, 3, 5, t, { sill: false });
  }

  // The round front and the roof over it, column by column.
  for (let x = 0; x < w; x++) {
    const ft = top - sag(x);
    const tone = roundTone((x + 0.5) / w);
    for (let j = 0; j < 9; j++) {
      const snowy = j < 4 + (hash(x >> 1, 7) < 0.5 ? 1 : 0);
      const snow = x < w * 0.35 ? SNOW.hi : x < w * 0.72 ? SNOW.base : SNOW.shade;
      pixel(art, x, ft - 9 + j, snowy ? snow : SLATE[x % 6 === 0 ? DARKER[tone] : tone]);
    }
    pixel(art, x, ft - 1, SLATE.deep);
    for (let j = 0; j < 57; j++) {
      let k: Tone = tone;
      if (j === 0 || j === 27 || j === 52) k = LIGHTER[tone];
      else if (j === 2 || j === 29) k = 'deep';
      else if (j === 3 || j === 28 || j > 52 || (j > 30 && j % 5 === 4)) k = DARKER[tone];
      pixel(art, x, ft + j, t[k]);
    }
  }
  // Five bays on each side of the doorway: a lit window over a dark arch.
  for (let i = 0; i < 5; i++) {
    for (const bx of [1 + 10 * i, w - 11 - 10 * i]) {
      const ft = top - sag(bx + 5);
      const tone = roundTone((bx + 5) / w);
      vline(art, bx, ft + 4, 23, t[LIGHTER[tone]]);
      vline(art, bx + 1, ft + 4, 23, t[DARKER[tone]]);
      win(art, bx + 3, ft + 7, 6, 17, t, { arch: true, lit: true });
      win(art, bx + 3, ft + 34, 6, 18, t, { arch: true, sill: false });
    }
  }

  // The doorway: a tall lit niche over the door, and the bronze animals on top.
  const pt = top - 12;
  rect(art, cx - 9, pt, 18, height - pt, (px) => (px < cx - 7 ? t.hi : px >= cx + 6 ? t.shade : t.lit));
  cornice(art, cx - 10, pt, 20);
  win(art, cx - 5, pt + 7, 10, 30, t, { arch: true, lit: true });
  hline(art, cx - 9, pt + 40, 18, t.hi);
  hline(art, cx - 9, pt + 41, 18, t.dark);
  door(art, cx - 5, height - 25, 10, 24, t);
  rect(art, cx - 7, pt - 3, 14, 3, t.lit);
  rect(art, cx - 7, pt - 7, 14, 4, BRONZE.base);
  rect(art, cx - 7, pt - 9, 3, 2, BRONZE.base);
  rect(art, cx + 4, pt - 9, 3, 2, BRONZE.base);
  rect(art, cx - 2, pt - 12, 4, 5, BRONZE.base);

  outline(art, OUT);
  hline(art, cx - 6, pt - 6, 12, BRONZE.lit);
  hline(art, cx - 6, pt - 5, 12, BRONZE.base);
  for (const x of [cx - 6, cx - 4, cx + 3, cx + 5]) vline(art, x, pt - 8, 2, x < cx ? BRONZE.hi : BRONZE.lit);
  vline(art, cx - 1, pt - 11, 5, BRONZE.hi);
  vline(art, cx, pt - 11, 5, BRONZE.base);
  return art;
};

export const LANDMARK_ART = { frauenkirche, kreuzkirche, semperoper };
