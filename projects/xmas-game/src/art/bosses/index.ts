// The drawings of the bosses and of the shrines. Two pixels of these are one unit of the world, so
// they are as fine as the canvas can show. Moving parts are pictures of their own: the pieces of the dragon.
//
// Every shape is given in the numbers of a small sketch, and a sheet draws it `k` times as large, with
// the light and the edges in full detail. So the size of a boss is one number.
import * as raw from '../canvas.ts';
import { CLEAR, hash, mix, outline, type Paint, type PixelArt } from '../canvas.ts';

/** Pixels in one unit. */
export const BOSS_DETAIL = 2;

const INK = 0x1c2233;

interface Sheet extends PixelArt {
  /** Pixels of the picture in one of the sketch. */
  k: number;
}

function sheet(width: number, height: number, k: number): Sheet {
  return { ...raw.createArt(width * k, height * k), k };
}

/** A fill reads its place in the sketch. */
const scaled = (paint: Paint, k: number): Paint => (typeof paint === 'number' ? paint : (x, y) => paint(x / k, y / k));

/** From edge to edge, so that rectangles side by side leave no gap. */
function rect(art: Sheet, x: number, y: number, width: number, height: number, paint: Paint): void {
  const { k } = art;
  const left = Math.round(Math.round(x) * k);
  const top = Math.round(Math.round(y) * k);
  raw.rect(art, left, top, Math.round((Math.round(x) + Math.round(width)) * k) - left, Math.round((Math.round(y) + Math.round(height)) * k) - top, scaled(paint, k));
}

const pixel = (art: Sheet, x: number, y: number, color: number): void => rect(art, x, y, 1, 1, color);

function ellipse(art: Sheet, x: number, y: number, width: number, height: number, paint: Paint): void {
  raw.ellipse(art, x * art.k, y * art.k, width * art.k, height * art.k, scaled(paint, art.k));
}

function polygon(art: Sheet, points: [number, number][], paint: Paint): void {
  raw.polygon(art, points.map(([x, y]) => [x * art.k, y * art.k]), scaled(paint, art.k));
}

const filled = (art: Sheet, x: number, y: number): boolean => raw.getPixel(art, Math.floor((x + 0.5) * art.k), Math.floor((y + 0.5) * art.k)) !== CLEAR;

/** Snow on every upper edge between two columns and two rows, 2 to 4 deep. */
function snowOn(art: Sheet, left: number, right: number, top: number, bottom: number, seed: number): void {
  const { k } = art;
  const edges: [number, number][] = [];
  for (let x = Math.floor(left * k); x < right * k; x++) {
    for (let y = Math.floor(top * k); y < bottom * k; y++) {
      if (raw.getPixel(art, x, y) !== CLEAR && raw.getPixel(art, x, y - 1) === CLEAR) edges.push([x, y]);
    }
  }
  for (const [x, y] of edges) raw.rect(art, x, y, 1, Math.round((2 + Math.floor(hash(Math.floor(x / k / 2), seed) * 3)) * k), 0xf6fbff);
}

/** The order in which the pixels of a square of 4 by 4 change from one tone to the next. */
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Tones between two of a list: a smooth ramp with few colors. */
const BETWEEN = 3;
const ramps = new Map<number[], number[]>();
function rampOf(tones: number[]): number[] {
  let ramp = ramps.get(tones);
  if (!ramp) {
    ramp = tones.flatMap((tone, i) => (i === tones.length - 1 ? [tone] : Array.from({ length: BETWEEN }, (_, j) => mix(tone, tones[i + 1]!, j / BETWEEN))));
    ramps.set(tones, ramp);
  }
  return ramp;
}

/** How a material breaks the light, from -1 to 1 for a pixel: hair, the grain of wood, wet skin, or folded paper. */
type Grain = (px: number, py: number) => number;
const hair: Grain = (x, y) => hash(Math.floor((x + y * 0.45) / 1.6), Math.floor((y - x * 0.2) / 7), 21) * 1.5 - 0.75;
const grained: Grain = (x, y) => Math.sin(x * 0.9 + Math.sin(y * 0.07 + Math.floor(x / 9)) * 3) * 0.5 + (hash(x, Math.floor(y / 9), 5) - 0.5) * 0.7;
const wet: Grain = (x, y) => (hash(x >> 1, y >> 1, 9) < 0.07 ? 0.9 : hash((x + 3) >> 2, y >> 2, 4) < 0.12 ? -0.6 : 0);
const grains = new Map<number[], Grain>();

/** Paints a round form of `tones` from dark to light, lit from the upper left, with a rim of cold light at the lower right. */
function lit(cx: number, cy: number, rx: number, ry: number, tones: number[], k: number) {
  const ramp = rampOf(tones);
  const grain = grains.get(tones);
  return (x: number, y: number): number => {
    const nx = (x + 0.5 / k - cx) / rx;
    const ny = (y + 0.5 / k - cy) / ry;
    const flat = Math.min(1, nx * nx + ny * ny);
    const nz = Math.sqrt(1 - flat);
    const px = Math.round(x * k);
    const py = Math.round(y * k);
    let light = 0.34 + 0.62 * (nx * -0.42 + ny * -0.62 + nz * 0.66);
    // Light that the snow throws back from below.
    if (flat > 0.72 && nx * 0.6 + ny * 0.8 > 0.55) light += 0.16;
    if (grain) light += grain(px, py) * 0.09;
    const at = Math.max(0, Math.min(0.999, light)) * (ramp.length - 1);
    const threshold = (DITHER[(py & 3) * 4 + (px & 3)]! + 0.5) / 16;
    return ramp[Math.floor(at) + (at % 1 > 0.25 + threshold * 0.5 ? 1 : 0)]!;
  };
}

function ball(art: Sheet, cx: number, cy: number, rx: number, ry: number, tones: number[]): void {
  ellipse(art, cx - rx, cy - ry, rx * 2, ry * 2, lit(cx, cy, rx, ry, tones, art.k));
}

/** A limb that gets thinner from its first point to its last. */
function limb(art: Sheet, points: [number, number][], from: number, to: number, tones: number[]): void {
  const steps = (points.length - 1) * 14;
  for (let i = 0; i <= steps; i++) {
    const at = (i / steps) * (points.length - 1);
    const k = Math.min(points.length - 2, Math.floor(at));
    const f = at - k;
    const [ax, ay] = points[k]!;
    const [bx, by] = points[k + 1]!;
    const r = from + ((to - from) * i) / steps;
    ball(art, ax + (bx - ax) * f, ay + (by - ay) * f, Math.max(1, r), Math.max(1, r), tones);
  }
}

/** Puts `top` on `art`. */
function stack(art: Sheet, top: PixelArt): void {
  for (let i = 0; i < top.pixels.length; i++) if (top.pixels[i] !== CLEAR) art.pixels[i] = top.pixels[i]!;
}

/** Draws on a layer of its own, gives it a dark line round it, and puts it on the picture. */
function layer(art: Sheet, draw: (l: Sheet) => void, edge = INK): void {
  const l: Sheet = { ...raw.createArt(art.width, art.height), k: art.k };
  draw(l);
  outline(l, edge);
  stack(art, l);
}

const FUR = [0x26304a, 0x39465f, 0x4d5f80, 0x6b83a6, 0x8fa9c6, 0xb9d0e2];
const MANE = [0x8fa9c6, 0xb9d0e2, 0xdcebf5, 0xf6fbff];
const FAR_FUR = FUR.slice(0, 4);
grains.set(FUR, hair).set(FAR_FUR, hair).set(MANE, hair);
const ICE = [0x2f7fc0, 0x55b1e6, 0x92dcfa, 0xd8f6ff];

/** Frosthorn from the side, facing right. `step` 0 to 3 of its gallop; 4 rears before a run. */
export function stagArt(step: number): PixelArt {
  // Room above for the antlers while it rears.
  const top = 16;
  const art = sheet(112, 104 + top, 1.5);
  const rear = step === 4;
  const lift = top + (rear ? -8 : step % 2 === 0 ? 0 : -2);
  const legs: [number, number][] = rear ? [[-2, 0], [3, 0], [16, -18], [20, -12]] : ([[[-12, 0], [-4, -2], [12, -3], [4, 0]], [[-6, -3], [4, 0], [2, 0], [12, -4]], [[4, 0], [10, -3], [-8, 0], [0, -3]], [[-2, -2], [-10, 0], [6, 0], [-4, 0]]] as [number, number][][])[step % 4]!;
  const hips: [number, number][] = [[28, 66], [36, 68], [62, 66], [70, 64]];
  hips.forEach(([x, y], i) => {
    const [dx, dy] = legs[i]!;
    const far = i % 2 === 1;
    layer(art, (l) => {
      limb(l, [[x, y + lift], [x + dx * 0.3 - 2, y + 13 + (lift + top) / 2], [x + dx, 94 + top + dy]], 6, 2.6, far ? FAR_FUR : FUR);
      rect(l, x + dx - 3, 93 + top + dy, 7, 5, far ? 0x222b3d : 0x2f3a52);
    });
  });
  layer(art, (l) => {
    ball(l, 48, 60 + lift, 29, 15, FUR);
    ball(l, 30, 60 + lift, 14, 14, FUR);
    // The tail.
    limb(l, [[18, 56 + lift], [11, 58 + lift], [8, 66 + lift]], 4, 2, MANE);
  });
  const hx = rear ? 82 : 88;
  const hy = (rear ? 26 : 36) + lift;
  layer(art, (l) => {
    limb(l, [[66, 58 + lift], [74, 48 + lift], [hx - 4, hy + 4]], 13, 7, FUR);
    ball(l, hx, hy + 2, 9, 7.5, FUR);
    limb(l, [[hx + 2, hy + 4], [hx + 13, hy + 9]], 6, 4, FUR);
    rect(l, hx + 14, hy + 7, 4, 4, 0x222b3d);
    polygon(l, [[hx - 8, hy - 2], [hx - 17, hy - 6], [hx - 7, hy - 7]], FUR[2]!);
  });
  // A thick mane of frost over the chest, with icicles.
  layer(art, (l) => {
    for (let i = 0; i < 9; i++) limb(l, [[hx - 10 - i * 2.4, hy + 5 + i * 3], [hx - 11 - i * 2.2, hy + 17 + i * 3 + (i % 3) * 4]], 5, 1, MANE);
  }, 0x50688a);
  // The antlers glow: ice with a bright core.
  layer(art, (l) => {
    for (const [side, tone] of [[-1, ICE.slice(0, 3)], [1, ICE]] as const) {
      const bx = hx - 4 + side * 3;
      const by = hy - 6;
      limb(l, [[bx, by], [bx - 4 + side * 4, by - 12], [bx - 1 + side * 10, by - 25]], 2.6, 1.2, tone);
      limb(l, [[bx - 3 + side * 3, by - 9], [bx + 10 + side * 5, by - 14], [bx + 14 + side * 5, by - 22]], 2, 1, tone);
      limb(l, [[bx - 3 + side * 6, by - 16], [bx - 14 + side * 5, by - 22], [bx - 16 + side * 5, by - 29]], 2, 1, tone);
    }
  }, 0x1d5b96);
  rect(art, hx + 2, hy, 4, 3, 0x7ff1ff);
  rect(art, hx + 3, hy, 2, 2, 0xffffff);
  // Frost on its back.
  snowOn(art, 24, 74, 40 + top, 56 + top, 3);
  return art;
}

const WOOD = [0x1d1326, 0x2f2038, 0x4a3553, 0x674e70, 0x8b7093];
grains.set(WOOD, grained);

/** The Waiting Room: a tall clock of dark wood in ice, with a face that looks at her. `mood` 1 while it is angry. */
export function clockArt(mood: number): PixelArt {
  const art = sheet(84, 116, 1.5);
  layer(art, (l) => {
    // The case, its foot, and the door with the pendulum.
    polygon(l, [[18, 46], [66, 46], [63, 98], [21, 98]], lit(42, 72, 34, 40, WOOD, l.k));
    rect(l, 14, 97, 56, 8, WOOD[2]!);
    rect(l, 10, 104, 64, 7, WOOD[1]!);
  });
  layer(art, (l) => rect(l, 29, 72, 26, 24, 0x0e1424), 0xb58a3c);
  for (let y = 74; y < 90; y++) rect(art, 41, y, 2, 1, 0xd9b45a);
  ball(art, 42, 90, 5, 5, [0x8a6424, 0xd9b45a, 0xffe9a3]);
  layer(art, (l) => ball(l, 42, 36, 35, 33, WOOD));
  layer(art, (l) => ball(l, 42, 36, 30, 28.5, [0xb58a3c, 0xd9b45a, 0xffe9a3]), 0x6b4a1c);
  ball(art, 42, 36, 26, 25, mood ? [0xe9b7ae, 0xf6d3c8, 0xffeae0] : [0xc7d9e8, 0xe6f1f8, 0xffffff]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const long = i % 3 === 0;
    for (let r = long ? 18 : 20; r < 24; r++) rect(art, 42 + Math.cos(a) * r - 1, 36 + Math.sin(a) * (r - 0.5) - 1, long ? 3 : 2, long ? 3 : 2, INK);
  }
  // Tired eyes under heavy brows, and a mouth with no patience.
  for (const side of [-1, 1]) {
    const x = 42 + side * 10;
    ellipse(art, x - 5, 28, 10, 8, INK);
    rect(art, x - 2, 31, 4, 4, mood ? 0xff3b30 : 0x4fc3f7);
    rect(art, x - 1, 31, 2, 2, 0xffffff);
    for (let i = -6; i <= 6; i++) rect(art, x + i, 26 - i * side * (mood ? 0.6 : 0.2), 1, 3, INK);
  }
  for (let i = -8; i <= 8; i++) rect(art, 42 + i, 49 + (mood ? Math.abs(i % 4) - 2 : Math.abs(i) * 0.4 - 1), 1, 2, INK);
  // The horns of the case, and ice that hangs from it.
  layer(art, (l) => {
    for (const side of [-1, 1]) limb(l, [[42 + side * 22, 14], [42 + side * 32, 9], [42 + side * 34, 1]], 4, 1.3, [0x8a6424, 0xd9b45a, 0xffe9a3]);
    ball(l, 42, 5, 4, 4, [0x8a6424, 0xd9b45a, 0xffe9a3]);
  });
  layer(art, (l) => {
    for (let i = 0; i < 11; i++) {
      const x = 14 + i * 5.6;
      const long = 7 + hash(i, 8) * 15;
      const y = 61 - Math.abs(i - 5) * 2;
      polygon(l, [[x - 3, y], [x + 3, y], [x, y + long]], (px) => (px < x ? ICE[3]! : ICE[2]!));
    }
  }, 0x2f7fc0);
  snowOn(art, 10, 74, 6, 26, 5);
  return art;
}

const PAPER = [0x9a8f7c, 0xc9bda4, 0xeae0c8, 0xfffaf0];

/** A flat face of paper: a slow change of tone away from the crease, fibers, and rows of small print. */
function paper(tone: number, k: number, print: boolean): Paint {
  return (x, y) => {
    const px = Math.round(x * k);
    const py = Math.round(y * k);
    if (print && py % 5 === 0 && hash(px >> 2, py, 3) < 0.62 && hash(px >> 5, py, 8) < 0.7) return mix(tone, 0x4a4438, 0.42);
    const soft = (hash(px >> 1, py >> 1, 6) - 0.5) * 0.08 + Math.sin((x + y) * 0.16) * 0.07;
    return mix(tone, soft > 0 ? 0xffffff : 0x6d6250, Math.abs(soft) * 2.2);
  };
}

/** The head of the paper dragon, facing right. `open` while letters come out. */
export function dragonHeadArt(open: boolean): PixelArt {
  const art = sheet(76, 64, 1.6);
  const jaw = open ? 12 : 2;
  layer(art, (l) => limb(l, [[24, 40], [44, 42 + jaw], [60, 41 + jaw]], 8, 4, PAPER.slice(0, 3)));
  if (open) polygon(art, [[34, 38], [64, 38], [62, 51], [36, 50]], 0x9c2030);
  layer(art, (l) => {
    // A folded head: flat faces that meet in creases.
    polygon(l, [[8, 30], [26, 12], [46, 18], [36, 34]], paper(PAPER[3]!, l.k, true));
    polygon(l, [[8, 30], [36, 34], [30, 46], [12, 44]], paper(PAPER[1]!, l.k, true));
    polygon(l, [[36, 34], [46, 18], [70, 30], [68, 36]], paper(PAPER[2]!, l.k, false));
    polygon(l, [[36, 34], [68, 36], [62, 42], [30, 46]], paper(PAPER[1]!, l.k, false));
  });
  // Teeth of torn paper.
  for (let i = 0; i < 6; i++) polygon(art, [[42 + i * 4, 40], [46 + i * 4, 40], [44 + i * 4, 45]], 0xffffff);
  // Horns and whiskers of red tape, and a stamp as its brow.
  layer(art, (l) => {
    limb(l, [[24, 16], [12, 9], [3, 11]], 3.4, 1, [0x7d1524, 0xb3202f, 0xe8505b]);
    limb(l, [[32, 14], [24, 5], [13, 2]], 3, 1, [0x7d1524, 0xb3202f, 0xe8505b]);
    limb(l, [[62, 40], [70, 48], [66, 58]], 1.6, 1, [0xb3202f, 0xe8505b]);
  }, 0x4d0c18);
  polygon(art, [[40, 22], [54, 24], [52, 31], [42, 29]], INK);
  rect(art, 46, 25, 5, 4, 0xffb300);
  rect(art, 49, 25, 2, 2, 0xffffff);
  rect(art, 66, 30, 2, 2, INK);
  return art;
}

/** A piece of its body: folded letters, smaller toward the tail. `kind` 0 to 2 changes the seal. */
export function dragonBodyArt(size: number, kind: number): PixelArt {
  const w = Math.round(size * 2);
  const art = sheet(w + 6, w + 6, 1.6);
  const m = (w + 6) / 2;
  layer(art, (l) => {
    polygon(l, [[m, 1], [w + 5, m], [m, w + 5], [1, m]], (x, y) => {
      const face = y < m ? (x < m ? PAPER[3]! : PAPER[2]!) : x < m ? PAPER[2]! : PAPER[1]!;
      return (paper(face, l.k, kind !== 0) as (x: number, y: number) => number)(x, y);
    });
  });
  for (const side of [-1, 1]) for (let i = 0; i <= size * 0.6; i++) pixel(art, m + side * i, m - i * 0.66, PAPER[0]!);
  if (kind === 0) ball(art, m, m + 1, size * 0.3, size * 0.3, [0x7d1524, 0xb3202f, 0xe8505b]);
  else for (let i = 0; i < 3; i++) rect(art, m - size * 0.4, m + 2 + i * 3, size * (0.8 - i * 0.2), 1, 0x8d8371);
  return art;
}

const SKIN = [0x33204f, 0x52317a, 0x7a48a3, 0xa66bc4, 0xd79be0];
grains.set(SKIN, wet);

/** Old Barnacle from the front. `mood` 1 while it roars. */
export function krakenArt(mood: number): PixelArt {
  const art = sheet(92, 100, 1.5);
  layer(art, (l) => {
    ball(l, 46, 36, 33, 35, SKIN);
    ball(l, 46, 66, 30, 24, SKIN);
  });
  // Spots, and barnacles that grew there over the years.
  for (let i = 0; i < 26; i++) {
    const x = 18 + hash(i, 1) * 56;
    const y = 6 + hash(i, 2) * 40;
    if (!filled(art, x + 4, y) || !filled(art, x - 4, y)) continue;
    ellipse(art, x - 2, y - 1, 3 + hash(i, 3) * 4, 3, SKIN[i % 2 === 0 ? 1 : 4]!);
  }
  layer(art, (l) => {
    for (const [x, y, r] of [[22, 20, 5], [30, 12, 4], [66, 17, 6], [74, 30, 4], [19, 32, 3]] as const) ball(l, x, y, r, r, [0x8a8375, 0xbdb5a2, 0xe9e2d0]);
  }, 0x5a5547);
  for (const [x, y] of [[22, 20], [30, 12], [66, 17], [74, 30]] as const) rect(art, x - 1, y - 1, 3, 3, INK);
  // Eyes with slits like a goat, and brows that never forgave a sailor.
  for (const side of [-1, 1]) {
    const x = 46 + side * 15;
    layer(art, (l) => ball(l, x, 55, 10, 9, mood ? [0xd83a1e, 0xff8a2a, 0xffd54a] : [0xb98a1c, 0xf2c33a, 0xfff0a0]));
    rect(art, x - 6, 54, 12, 4, INK);
    rect(art, x - 5, 51, 3, 2, 0xffffff);
    for (let i = -11; i <= 11; i++) rect(art, x + i, 45 - i * side * 0.35, 1, 5, SKIN[0]!);
  }
  if (mood) {
    layer(art, (l) => ellipse(l, 34, 70, 24, 16, 0x3b0f22));
    polygon(art, [[40, 70], [52, 70], [46, 79]], 0xe9c46a);
  } else for (let i = -9; i <= 9; i++) rect(art, 46 + i, 73 - Math.abs(i) * 0.25, 1, 2, SKIN[0]!);
  // A scarf of old net with a bell.
  for (let x = 14; x < 80; x++) for (let y = 82; y < 92; y++) if (filled(art, x, y) && ((x + y) % 5 === 0 || (x - y + 100) % 5 === 0)) pixel(art, x, y, 0xcbb98f);
  return art;
}

/** Road Rage from above, facing right. */
export function truckArt(lights: boolean): PixelArt {
  const art = sheet(100, 72, 1.6);
  const rubber = [0x14161c, 0x23262f, 0x3a3f4b];
  for (const [x, y] of [[8, 2], [62, 2], [8, 52], [62, 52]] as const) {
    layer(art, (l) => rect(l, x, y, 26, 18, (px, py) => (Math.floor((px - x) / 3) % 2 === 0 ? rubber[1]! : rubber[(py - y) % 6 < 3 ? 2 : 0]!)), 0x0b0c10);
  }
  layer(art, (l) => {
    // The bed, the cab, and the hood, in rust and old red.
    const body = (x: number, y: number) => {
      const px = Math.round(x * l.k);
      const py = Math.round(y * l.k);
      const patch = hash(px >> 4, py >> 3, 4) * 0.6 + hash(px >> 2, py >> 2, 7) * 0.4;
      if (patch > 0.74) return [0x5a3020, 0x7d4a2b, 0xa3683a][Math.floor(hash(px, py) * 3)]!;
      if (patch > 0.7) return 0x5f1a1c;
      // Light along the upper side, a shine on the edge of the panel, and a dark lower side.
      const t = (y - 13) / 46 + (DITHER[(py & 3) * 4 + (px & 3)]! / 16 - 0.5) * 0.06;
      if (hash(px, py >> 1, 2) < 0.012) return 0xffb0a0;
      return t < 0.05 ? 0xff8d74 : t < 0.16 ? 0xe35a45 : t < 0.36 ? 0xcc3f36 : t < 0.62 ? 0xb52f2e : t < 0.82 ? 0x96242a : 0x741c26;
    };
    rect(l, 6, 13, 84, 46, body);
    polygon(l, [[90, 14], [97, 20], [97, 52], [90, 58]], body);
    // Rivets, and the seams between the panels.
    for (const x of [38, 64, 88]) for (let y = 15; y < 58; y++) if (y % 6 === 0) raw.rect(l, x * l.k, y * l.k, 1, 1, 0xffc0a8);
    raw.rect(l, 66 * l.k, 14 * l.k, 1, 44 * l.k, 0x5f1a1c);
    raw.rect(l, 66 * l.k, 36 * l.k, 24 * l.k, 1, 0x5f1a1c);
  });
  layer(art, (l) => rect(l, 10, 18, 26, 36, (x) => (x % 5 === 0 ? 0x23262f : 0x3a3f4b)));
  // A wreath with a bow on the bed, and the tires it collected.
  layer(art, (l) => ball(l, 23, 36, 11, 11, [0x1d4d2b, 0x2f7a3f, 0x55a85c]));
  ball(art, 23, 36, 5, 5, [0x23262f, 0x3a3f4b]);
  for (let i = 0; i < 8; i++) rect(art, 23 + Math.cos(i * 0.785) * 8 - 1, 36 + Math.sin(i * 0.785) * 8 - 1, 2, 2, i % 2 ? 0xffd23f : 0xff4040);
  layer(art, (l) => polygon(l, [[40, 17], [62, 20], [62, 52], [40, 55]], (x, y) => (x > 52 ? (y < 34 && x - y > 24 ? 0xd8f1ff : 0x5d8fb5) : 0x9e2a26)));
  // Flames along the hood, spikes at the front, and pipes that smoke.
  for (const [y, s] of [[20, 1], [52, -1]] as const) for (let i = 0; i < 4; i++) polygon(art, [[88 - i * 6, y], [70 - i * 3, y + s * (3 + i * 2)], [88 - i * 6, y + s * (5 + i * 1.5)]], [0xffd23f, 0xff9a2e, 0xff6a1f, 0xffd23f][i]!);
  layer(art, (l) => {
    for (let i = 0; i < 5; i++) polygon(l, [[93, 17 + i * 8], [100, 20 + i * 8], [93, 24 + i * 8]], 0xc9d1dc);
  });
  layer(art, (l) => {
    rect(l, 34, 9, 5, 9, 0xc9d1dc);
    rect(l, 34, 54, 5, 9, 0xc9d1dc);
  });
  for (const y of [17, 49]) {
    layer(art, (l) => ball(l, 90, y + 3, 5, 5, lights ? [0xffe98a, 0xffffff] : [0x8a7a3a, 0xd9c96a]));
  }
  // Angry brows over the lights.
  for (let i = 0; i < 12; i++) {
    rect(art, 82 + i * 0.6, 13 + i, 4, 2, INK);
    rect(art, 82 + i * 0.6, 57 - i, 4, 2, INK);
  }
  return art;
}

const STONE = [0x3d4459, 0x59627b, 0x7f8aa3, 0xaab4c9];
grains.set(STONE, wet);

/** A shrine: a stone foot under a lantern with a star, or under a horned mask. `state` 0 asleep, 1 awake, 2 done. */
export function shrineArt(kind: 'survival' | 'battle', state: number): PixelArt {
  const art = sheet(52, 80, 1);
  const glow = kind === 'survival' ? [0x1f6fb2, 0x58c4f5, 0xd8f6ff] : [0x8c1526, 0xf0443e, 0xffd0a0];
  const light = state === 2 ? [0x4a5063, 0x6b7387, 0x8d96aa] : state === 1 ? [glow[1]!, glow[2]!, 0xffffff] : glow;
  layer(art, (l) => {
    rect(l, 4, 68, 44, 9, (_x, y) => STONE[y < 71 ? 3 : 1]!);
    rect(l, 9, 60, 34, 9, (_x, y) => STONE[y < 63 ? 3 : 2]!);
    polygon(l, [[17, 34], [35, 34], [38, 61], [14, 61]], lit(26, 48, 14, 16, STONE, l.k));
  });
  for (let i = 0; i < 3; i++) rect(art, 22, 42 + i * 6, 8, 2, light[1]!);
  if (kind === 'survival') {
    layer(art, (l) => {
      rect(l, 13, 30, 26, 5, 0xd9b45a);
      rect(l, 15, 11, 22, 20, light[0]!);
      polygon(l, [[11, 12], [26, 1], [41, 12]], 0xd9b45a);
    });
    const star: [number, number][] = Array.from({ length: 10 }, (_, i) => [26 + Math.sin((i / 10) * Math.PI * 2) * (i % 2 ? 4 : 9), 21 - Math.cos((i / 10) * Math.PI * 2) * (i % 2 ? 4 : 9)]);
    polygon(art, star, light[2]!);
    rect(art, 15, 11, 1, 20, 0x8a6424);
    rect(art, 36, 11, 1, 20, 0x8a6424);
  } else {
    layer(art, (l) => {
      for (const side of [-1, 1]) limb(l, [[26 + side * 9, 16], [26 + side * 19, 13], [26 + side * 21, 2]], 4.4, 1, [0x4a3a30, 0x8b7355, 0xd9c7a0]);
      polygon(l, [[13, 12], [39, 12], [36, 29], [26, 38], [16, 29]], lit(26, 22, 14, 14, [0x2b2230, 0x46364a, 0x6b5468], l.k));
    });
    for (const side of [-1, 1]) polygon(art, [[26 + side * 3, 23], [26 + side * 10, 18], [26 + side * 9, 24]], light[2]!);
    for (let i = 0; i < 5; i++) polygon(art, [[19 + i * 3, 29], [22 + i * 3, 29], [20.5 + i * 3, 33]], 0xe9e2d0);
  }
  snowOn(art, 4, 48, 58, 72, 9);
  return art;
}

/** A golden key, for the field and the screen. */
export function keyArt(): PixelArt {
  const art = sheet(28, 14, 1);
  const gold = [0xb07a1c, 0xf2c14e, 0xfff0a8];
  layer(art, (l) => {
    ball(l, 7, 7, 6, 6, gold);
    rect(l, 12, 5, 14, 4, gold[1]!);
    rect(l, 19, 8, 3, 5, gold[1]!);
    rect(l, 23, 8, 3, 4, gold[1]!);
  }, 0x5b3a0c);
  for (let y = 4; y < 10; y++) for (let x = 4; x < 10; x++) if ((x - 6.5) ** 2 + (y - 6.5) ** 2 < 6) pixel(art, x, y, CLEAR);
  rect(art, 13, 5, 11, 1, gold[2]!);
  return art;
}

/** The locked present: dark violet paper, gold bands, and a padlock. */
export function lockedPresentArt(): PixelArt {
  const art = sheet(44, 42, 1);
  const gold = [0xb07a1c, 0xf2c14e, 0xfff0a8];
  layer(art, (l) => {
    rect(l, 5, 16, 34, 24, (x, y) => ((x + y * 2) % 9 === 0 ? 0x9b6fd0 : y < 20 ? 0x3c2560 : x > 30 ? 0x482c74 : 0x5a3891));
    rect(l, 3, 12, 38, 8, (_x, y) => (y < 14 ? 0x9b6fd0 : 0x6d47a8));
  });
  layer(art, (l) => {
    rect(l, 18, 12, 8, 28, (x) => gold[x < 20 ? 2 : 1]!);
    rect(l, 5, 30, 34, 4, gold[1]!);
    for (const side of [-1, 1]) ball(l, 22 + side * 8, 7, 7, 5, gold);
    ball(l, 22, 9, 4, 4, gold);
  }, 0x5b3a0c);
  layer(art, (l) => {
    for (let a = 0; a <= 20; a++) ellipse(l, 20 + Math.cos(Math.PI + (a / 20) * Math.PI) * 4, 20 + Math.sin(Math.PI + (a / 20) * Math.PI) * 5, 3, 3, 0xc9d1dc);
    rect(l, 14, 22, 16, 13, (x) => (x < 20 ? 0xe6ebf2 : 0xaab4c9));
  });
  rect(art, 20, 26, 4, 3, INK);
  rect(art, 21, 28, 2, 4, INK);
  return art;
}

/** A soft white light of `size` pixels as alpha steps, for a glow that the engine tints. */
export function glowBytes(size: number): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2);
      // Few steps, so that it looks like pixel art and not like a blur.
      const a = d >= 1 ? 0 : Math.ceil((1 - d) ** 1.5 * 7 + (((x + y) & 1) - 0.5) * 0.5) / 7;
      out.fill(Math.round(Math.max(0, Math.min(1, a)) * 255), (y * size + x) * 4, (y * size + x) * 4 + 4);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// What the bosses throw. The snow is bright, so each has a dark edge, a full color, and a white heart.
// ---------------------------------------------------------------------------

const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'] as const;
const STROKES: Record<string, [number, number][]> = {
  I: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  V: [[0, 0], [0, 1], [0, 2], [1, 3], [1, 4], [2, 2], [2, 1], [2, 0]],
  X: [[0, 0], [2, 0], [0, 1], [2, 1], [1, 2], [0, 3], [2, 3], [0, 4], [2, 4]],
};

/** A picture of something that flies, 2 pixels to a unit. What points somewhere points right. `n` picks the numeral. */
export function bulletArt(kind: 'icicle' | 'ornament' | 'tick' | 'numeral' | 'letter' | 'ink' | 'drop' | 'bubble' | 'spark' | 'tire', n = 0): PixelArt {
  const side = kind === 'tire' ? 28 : kind === 'bubble' || kind === 'numeral' ? 26 : 20;
  const art = sheet(side, side, 1);
  const m = side / 2;
  if (kind === 'icicle') layer(art, (l) => polygon(l, [[1, m - 3], [6, m - 5], [19, m], [6, m + 5], [1, m + 3]], (_x, y) => (y < m - 1 ? 0xffffff : y < m + 1 ? 0x8fe3ff : 0x3a9ade)), 0x0d3f7a);
  if (kind === 'ornament') {
    layer(art, (l) => ball(l, m, m + 1, 7, 7, [0x8c1526, 0xd0262b, 0xff5a50]));
    layer(art, (l) => rect(l, m - 2, 1, 4, 4, 0xf2c14e));
    rect(art, m - 4, m - 3, 3, 3, 0xffffff);
  }
  if (kind === 'tick') {
    layer(art, (l) => polygon(l, [[m, 2], [m + 7, m], [m, 18], [m - 7, m]], (x, y) => (Math.abs(x - m) + Math.abs(y - m) < 4 ? 0xffffff : y < m ? 0xffd75e : 0xf29a1f)), 0x5b2a08);
  }
  if (kind === 'numeral') {
    layer(art, (l) => ball(l, m, m, 11, 11, [0xb58a3c, 0xffe9a3, 0xffffff]), 0x5b2a08);
    const text = ROMAN[n % 12]!;
    const widths = [...text].map((c) => (c === 'I' ? 2 : 4));
    let x = Math.round(m - widths.reduce((a, b) => a + b, -1) / 2);
    [...text].forEach((c, i) => {
      for (const [px, py] of STROKES[c]!) rect(art, x + px, m - 4 + Math.round(py * 1.6), 1, 2, INK);
      x += widths[i]!;
    });
  }
  if (kind === 'letter') {
    layer(art, (l) => rect(l, 1, 4, 18, 13, (_x, y) => (y < 13 ? 0xfffaf0 : 0xeae0c8)), 0x7d1524);
    for (let i = 0; i < 8; i++) for (const x of [2 + i, 17 - i]) rect(art, x, 5 + Math.round(i * 0.7), 1, 1, 0x9a8f7c);
    ball(art, m, m + 1, 3, 3, [0xb3202f, 0xe8303c]);
  }
  if (kind === 'ink') {
    layer(art, (l) => ball(l, m, m, 8, 7, [0x2a1250, 0x5a2a9a, 0x9b5de5]), 0x12062b);
    rect(art, m - 4, m - 4, 3, 2, 0xf0dcff);
  }
  if (kind === 'drop') {
    layer(art, (l) => {
      polygon(l, [[1, m], [10, m - 6], [10, m + 6]], 0x27b3c9);
      ball(l, 12, m, 6, 6, [0x0f7f9c, 0x27b3c9, 0x8ff2ee]);
    }, 0x073b52);
    rect(art, 12, m - 3, 3, 3, 0xffffff);
  }
  if (kind === 'bubble') {
    layer(art, (l) => ball(l, m, m, 11.5, 11.5, [0xe06ac0, 0xf59ad8, 0xffc9ec]), 0x7a1f66);
    ball(art, m, m, 7, 7, [0xffc9ec, 0xffe6f7]);
    rect(art, m - 7, m - 6, 4, 3, 0xffffff);
  }
  if (kind === 'spark') {
    layer(art, (l) => polygon(l, [[1, m], [11, m - 5], [18, m], [11, m + 5]], (x) => (x > 12 ? 0xffffff : x > 8 ? 0xffe066 : 0xff7a1f)), 0x8c1c0c);
  }
  if (kind === 'tire') {
    layer(art, (l) => ball(l, m, m, 13, 13, [0x14161c, 0x23262f, 0x4b515f]), 0xff5a1f);
    ball(art, m, m, 6, 6, [0x8d96aa, 0xc9d1dc, 0xffffff]);
    rect(art, m - 1, m - 6, 2, 12, 0x23262f);
    rect(art, m - 6, m - 1, 12, 2, 0x23262f);
  }
  return art;
}
