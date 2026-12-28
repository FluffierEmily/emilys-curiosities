// The four on the couch, seen from behind and above: Emily upright, her wife lying along the
// couch with her head on Emily's lap, and the two cats curled up at their sides.
import { CLEAR, createArt, ellipse, getPixel, mix, pixel, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { BLACK_HAIR, CAT, CURLS, DRESS, FAIR, INK, JACKET, TAN, edgeX, fillBetween, stamp, step, type Ramp } from './kit.ts';

/** The middle of Emily's shoulders, and the middle of her wife's head. */
const EX = 193;
const HEAD = { x: 218, y: 265 } as const;

const BLANKET: Ramp = [0x16203c, 0x21335c, 0x304a7e, 0x4a6aa2, 0x7f9cc6];
/** The light of the fire on an edge that faces it: on cloth, and on dark hair. */
const RIM_CLOTH = 0xf4d6a6;
const RIM_HAIR = 0xc98b4a;
const RIM_FUR = 0xfff0c4;
const CREAM: Ramp = [0x5d6076, 0x8a8782, 0xbfb295, 0xe8d9b5, 0xfff2d0];

/** The upper edge of her wife's body, from her neck to her feet: the row for each column. */
const BODY_TOP: [number, number][] = [
  [227, 264],
  [230, 260],
  [234, 257],
  [240, 256],
  [246, 258],
  [251, 260],
  [256, 258],
  [262, 258],
  [268, 260],
  [272, 263],
  [275, 268],
  [277, 274],
  [279, 283],
];

function bodyTop(x: number): number {
  for (let i = 1; i < BODY_TOP.length; i++) {
    const [x1, y1] = BODY_TOP[i]!;
    const [x0, y0] = BODY_TOP[i - 1]!;
    if (x <= x1) return Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
  }
  return 283;
}

/** Her wife: the white jacket, the red scarf, the blanket, and her head on the lap. */
function drawWife(art: PixelArt): void {
  // The lap: Emily's thighs under the red dress, to the right of her hips.
  fillBetween(art, 263, 283, [[263, 202]], [[263, 218], [266, 225], [269, 227], [272, 228], [280, 228], [283, 227]], (px, py, _first, last) => {
    if (px >= last - 1 && py > 272) return DRESS[1]!;
    if (py < 274) return DRESS[2]!;
    if (py < 280) return px % 9 === 4 ? DRESS[3]! : DRESS[4]!;
    return py < 282 ? DRESS[3]! : DRESS[2]!;
  });

  // Her body: the jacket to the left of the hem of the blanket, the blanket to the right.
  for (let px = 227; px <= 279; px++) {
    const top = bodyTop(px);
    for (let py = top; py <= 283; py++) {
      const depth = py - top;
      const hem = Math.round(256 - (py - 260) * 0.66);
      if (px < hem) {
        // Her back in the white jacket: white where the fire reaches over her side, grey toward us.
        let t = depth === 0 ? 5 : depth < 3 ? 4 : py > 280 ? 1 : depth > 11 ? 2 : 3;
        // The round of her back: a soft shade toward her waist and beside the lap.
        if (px > hem - 4 && depth > 6) t = Math.min(t, 2);
        if (px < 230 && py > 267) t = Math.min(t, 2);
        // The seam down the middle of her back, and the collar beside the scarf.
        if (px === 239 - Math.round((py - 262) * 0.2) && py > 266) t = Math.max(1, t - 1);
        pixel(art, px, py, JACKET[t]!);
      } else if (px <= hem + 1) {
        // The hem: a turned edge, cream, with its shadow on the jacket.
        pixel(art, px, py, px === hem ? JACKET[1]! : step(CREAM, depth < 2 ? 4 : depth < 9 ? 3 : 2));
      } else {
        let t = depth === 0 ? 5 : depth < 3 ? 3 : depth < 12 ? 2 : py > 279 ? 0 : 1;
        // The folds at her waist and behind her knees.
        const fold = px - 261 - Math.round(depth * 0.3);
        const knee = px - 270 + Math.round(depth * 0.2);
        if ((fold === 0 || knee === 0) && depth > 1) t = Math.max(0, t - 2);
        else if ((fold === 1 || knee === 1) && depth > 1 && depth < 12) t = Math.min(4, t + 1);
        if (t === 5) {
          pixel(art, px, py, RIM_CLOTH);
          continue;
        }
        // The plaid: dark bands both ways, and cream lines.
        const u = (((px + Math.round(depth * 0.2) - 250) % 12) + 12) % 12;
        const v = depth % 11;
        const band = (u < 3 ? 1 : 0) + (v >= 5 && v < 8 ? 1 : 0);
        let c = BLANKET[Math.max(0, t + 1 - band)]!;
        if (u === 7 || v === 2) c = step(CREAM, t);
        else if (u === 9 && band === 0) c = t >= 2 ? 0xb8433a : 0x7f1826;
        pixel(art, px, py, c);
      }
    }
  }
  // Her shoulder: a round cap, parted from her back by the seam of the sleeve.
  for (let j = 0; j < 9; j++) {
    const px = 233 + Math.round(Math.sin((j / 8) * Math.PI * 0.5) * 3);
    pixel(art, px, bodyTop(233) + 2 + j, JACKET[1]!);
  }
  // Her arm lies along her side: the sleeve from the shoulder to the cuff, and her hand on her hip.
  for (let px = 236; px <= 259; px++) {
    const top = bodyTop(px) + (px > 252 ? 1 : 0);
    const hand = px > 255;
    const thick = hand ? 3 : px > 250 ? 4 : px > 245 ? 5 : 6;
    for (let j = 0; j < thick; j++) {
      const c = hand ? (j === 0 ? TAN[5]! : j === 1 ? TAN[4]! : TAN[3]!) : j === 0 ? JACKET[5]! : j < thick - 1 ? JACKET[4]! : JACKET[3]!;
      pixel(art, px, top + j, c);
    }
    // The dark line under the arm, and its shadow on what it lies on.
    pixel(art, px, top + thick, hand ? TAN[1]! : JACKET[0]!);
    if (!hand && px < 250) pixel(art, px, top + thick + 1, JACKET[2]!);
    if (px === 255) for (let j = 0; j < thick; j++) pixel(art, px, top + j, JACKET[2]!);
    // The fold at her elbow.
    if (px === 246) for (let j = 2; j < thick; j++) pixel(art, px, top + j, JACKET[2]!);
  }
  pixel(art, 259, bodyTop(259) + 2, TAN[1]!);

  // The scarf round her neck, and its end over her back.
  fillBetween(art, 257, 272, [[257, 228], [259, 227], [270, 227], [272, 228]], [[257, 230], [259, 232], [270, 232], [272, 231]], (px, py, first) => {
    if (py <= 258) return PALETTE.redLight;
    if (px === first || py >= 270) return PALETTE.redDark;
    return (py + px) % 5 === 0 ? PALETTE.redDark : PALETTE.red;
  });
  fillBetween(art, 268, 277, [[268, 231], [277, 234]], [[268, 234], [277, 237]], (px, py, first, last) => {
    if (py === 277) return (px - first) % 2 === 0 ? PALETTE.redDark : CLEAR;
    return px === last ? PALETTE.redDark : px === first ? PALETTE.redLight : PALETTE.red;
  });

  drawWifeHead(art);
}

/** What the letters of her head stand for. */
const HEAD_KEY: Record<string, number> = {
  r: RIM_HAIR,
  K: BLACK_HAIR[0]!,
  k: BLACK_HAIR[1]!,
  s: BLACK_HAIR[3]!,
  g: BLACK_HAIR[3]!,
  G: BLACK_HAIR[4]!,
  T: TAN[5]!,
  t: TAN[4]!,
  n: TAN[3]!,
  d: TAN[2]!,
  e: TAN[1]!,
};

const HEAD_ROWS: readonly string[] = [
  '..............rrrrr.........',
  '...........rrrkkkkkrTT......',
  '.........rrkkkkkkkkktTTT....',
  '........rkkkkgGGkkTTttTTt...',
  '.......rkkkgGkkkkkTetttTt...',
  '.......kkkgkkkkkkkkTddddn...',
  '......kkkkkkkkkkkkkkKdnn....',
  '......kkkkkkkkkkkkkkKdnn....',
  '......kkkkkkkkkkkkkkkKdn....',
  '......kkkkkkkkkkkkkkkKdn....',
  '......KkkkkkkkkkkkkkkkKd....',
  '......KkkkkkkkkkkkkkkkKd....',
  '.......KkkkkkkkkkkkkkkK.....',
  '.......KkkkkkkkkkkkkkK......',
  '........KkkkkkkkkkkkK.......',
  '.........KkkkkkkkkkK........',
];

/**
 * Her head on the lap, seen from behind and above: she lies on her side, her crown toward
 * Emily and her face toward the TV. Her long straight hair sweeps over the lap to a point.
 */
function drawWifeHead(art: PixelArt): void {
  // The sweep of her hair: one mass that leaves the back of her head and curves to the lower left.
  const from = HEAD.y - 1;
  const to = HEAD.y + 16;
  for (let py = from; py <= to; py++) {
    const t = (py - from) / (to - from);
    const middle = HEAD.x - 1.5 - 0.5 * t - 9 * t * t * t;
    const half = 5.2 * (1 - t) ** 0.65 + 0.4;
    const first = Math.round(middle - half);
    const last = Math.round(middle + half);
    for (let px = first; px <= last; px++) {
      // Thin lines of shine run along the strands.
      const across = (px - middle) / half;
      const strand = py > from + 5 && py < to - 2 && (Math.abs(across + 0.4) < 0.5 / half || (Math.abs(across - 0.3) < 0.5 / half && py % 6 !== 0));
      pixel(art, px, py, px === first || px === last ? BLACK_HAIR[0]! : strand ? BLACK_HAIR[3]! : BLACK_HAIR[1]!);
    }
  }
  stamp(art, HEAD.x - 15, HEAD.y - 13, HEAD_ROWS, HEAD_KEY);
}

/** Emily: her back, her long curls, her head a little toward her wife, and her arms. */
function drawEmily(art: PixelArt): void {
  const ex = EX;
  // The red dress: her back, slim at the waist.
  fillBetween(
    art,
    249,
    283,
    [[249, ex - 10], [251, ex - 12], [255, ex - 12], [263, ex - 9], [270, ex - 8], [277, ex - 9], [283, ex - 10]],
    [[249, ex + 9], [251, ex + 11], [255, ex + 11], [263, ex + 8], [270, ex + 7], [277, ex + 9], [283, ex + 11]],
    (px, py, first, last) => {
      if (py === 249 || (py < 252 && (px === first || px === last))) return DRESS[6]!;
      if (px === last) return DRESS[5]!;
      if (px === last - 1) return DRESS[4]!;
      if (px === first) return DRESS[2]!;
      if (px === ex - 1 && py > 270) return DRESS[1]!;
      return px < ex - 4 ? DRESS[2]! : py > 279 ? DRESS[2]! : DRESS[3]!;
    },
  );
  // Her left arm, at her side.
  fillBetween(art, 254, 273, [[254, ex - 14], [262, ex - 15], [273, ex - 14]], [[254, ex - 12], [262, ex - 12], [273, ex - 11]], (px, py, first, last) =>
    py === 254 ? FAIR[5]! : px === first ? FAIR[3]! : px === last ? FAIR[1]! : FAIR[2]!,
  );
  // Her right arm, down to the elbow. The lower arm and the hand are a layer of their own.
  fillBetween(art, 253, 268, [[253, ex + 10], [268, ex + 13]], [[253, ex + 12], [260, ex + 15], [268, ex + 17]], (px, py, first, last) =>
    px === last ? FAIR[5]! : px === first && py > 255 ? FAIR[2]! : FAIR[4]!,
  );

  // Her hair: smooth on her head, then ringlets down to the middle of her back. Her head is
  // turned to the TV, so we see the back of it.
  const hairLeft: [number, number][] = [[228, ex - 2], [229, ex - 4], [230, ex - 5], [231, ex - 6], [233, ex - 7], [236, ex - 8], [241, ex - 8], [245, ex - 6], [247, ex - 6], [251, ex - 9], [256, ex - 10], [264, ex - 10], [268, ex - 9], [272, ex - 8]];
  const hairRight: [number, number][] = [[228, ex + 2], [229, ex + 4], [230, ex + 5], [231, ex + 6], [233, ex + 7], [236, ex + 8], [241, ex + 8], [245, ex + 6], [247, ex + 6], [251, ex + 8], [256, ex + 9], [264, ex + 9], [268, ex + 7], [272, ex + 6]];
  fillBetween(art, 228, 272, hairLeft, hairRight, (px, py, first, last) => {
    if (py >= 246) {
      // Three long curls: each sways from side to side, and is light where it swells toward us.
      const sway = Math.round(Math.sin(py * 0.9 + px * 0.3) * 1.3);
      const across = px - (ex - 10) + sway;
      const col = Math.max(0, Math.min(2, Math.floor(across / 6)));
      const u = across - col * 6;
      const end = 269 + [2, 4, 1][col]!;
      if (py > end || (py > end - 2 && (u < 1 || u > 4))) return CLEAR;
      if (px === last && py < 266) return CURLS[6]!;
      if (u <= 0 || py === end) return CURLS[py > 262 ? 0 : 1]!;
      const swell = Math.sin(py * 0.9 + col * 2.1);
      // The curl on the side of the fire is lighter, and all of them are darker at their ends.
      const lift = (col === 2 ? 1 : 0) - (py > 263 ? 1 : 0);
      if (u >= 2 && u <= 3 && swell > 0.2) return step(CURLS, (swell > 0.8 ? 5 : 4) + lift);
      if (swell < -0.7 && u >= 2) return step(CURLS, 1 + lift);
      return step(CURLS, (u >= 5 ? 2 : 3) + lift);
    }
    // The back of her head: the rim of the fire over the top and down the right, a band of
    // shine below the crown, and waves that run down from the parting.
    if (py === edgeTop(px)) return CURLS[6]!;
    if (px === last) return CURLS[5]!;
    if (px === first) return CURLS[1]!;
    // The shine lies over the round of her head, higher in the middle.
    const round = py - Math.round((px - ex) ** 2 / 14);
    if (round === 233 && Math.abs(px - ex) < 6) return CURLS[5]!;
    if (round === 234 && Math.abs(px - ex) < 7) return CURLS[4]!;
    // Below it the hair falls in soft waves, darker between them.
    const wave = (py + Math.round(Math.abs(px - ex) * 0.5)) % 5;
    if (py > 238) return wave === 0 ? CURLS[1]! : wave < 3 && px > ex ? CURLS[4]! : px > ex + 3 ? CURLS[3]! : CURLS[2]!;
    return px > ex + 3 ? CURLS[3]! : CURLS[2]!;
  });
  // A sliver of her cheek and jaw: her face is lifted to the TV.
  for (let py = 240; py <= 244; py++) pixel(art, edgeX(hairRight, py) + 1, py, py === 244 ? FAIR[2]! : FAIR[4]!);
  function edgeTop(px: number): number {
    for (let py = 228; py < 240; py++) if (px >= edgeX(hairLeft, py) && px <= edgeX(hairRight, py)) return py;
    return 0;
  }
  // The shadow of her hair on her dress.
  for (let py = 262; py <= 276; py++) {
    for (let px = ex - 10; px <= ex + 8; px++) {
      if (getPixel(art, px, py) === DRESS[3] && (getPixel(art, px, py - 1) === CURLS[1] || getPixel(art, px, py - 1) === CURLS[0])) pixel(art, px, py, DRESS[1]!);
    }
  }
}

/** Emily and her wife, on a picture as large as the scene. Nothing of them reaches the back of the couch. */
export function drawCouple(art: PixelArt, backEdge: number): void {
  drawWife(art);
  drawEmily(art);
  for (let py = backEdge; py < art.height; py++) for (let px = 0; px < art.width; px++) art.pixels[py * art.width + px] = CLEAR;
}

/** Where Emily's hand is, from its rest on her wife's hair, and how far a lock is wound round her fingers. */
export interface HandPose {
  dx: number;
  dy: number;
  /** The turn of the lock that she plays with, 0 to 1. Without it she holds none. */
  lock?: number;
}

/** What Emily's hand does: the frames of its layer. */
export const HAND_POSES: readonly HandPose[] = [
  // 0 to 2: the hand on her head, and the lift of a pat.
  { dx: 0, dy: -1 },
  { dx: 0, dy: -4 },
  { dx: -1, dy: -7 },
  // 3 to 5: it strokes over her hair toward her neck.
  { dx: 2, dy: 0 },
  { dx: 4, dy: 1 },
  { dx: 6, dy: 3 },
  // 6 to 9: it winds a lock round the fingers.
  { dx: 0, dy: 1, lock: 0 },
  { dx: 1, dy: -1, lock: 0.25 },
  { dx: 0, dy: -3, lock: 0.5 },
  { dx: -1, dy: -1, lock: 0.75 },
];

/** Three pats, two long strokes, and a lock wound round the fingers twice and let go. */
export const HAND_ORDER: readonly number[] = [
  0, 0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 0,
  3, 3, 4, 4, 5, 5, 5, 1, 0, 3, 3, 4, 4, 5, 5, 5, 1, 0, 0,
  6, 6, 7, 7, 8, 8, 9, 9, 6, 6, 7, 7, 8, 8, 8, 9, 9, 6, 6,
];

/**
 * Emily's lower arm and her hand, with its fingers toward her wife's neck: she pats her head,
 * strokes her hair, and plays with a lock of it.
 */
export function drawHand(art: PixelArt, pose: HandPose): void {
  const elbow = { x: EX + 13, y: 267 };
  const hand = { x: HEAD.x - 8 + pose.dx, y: HEAD.y - 6 + pose.dy };
  // The lower arm, from the elbow up to the wrist: lit on the side of the fire.
  const wrist = { x: hand.x, y: hand.y + 5 };
  const across = wrist.x - elbow.x;
  const down = wrist.y - elbow.y;
  const steps = Math.max(1, Math.abs(across), Math.abs(down));
  for (let n = 0; n <= steps; n++) {
    const px = Math.round(elbow.x + (across * n) / steps);
    const py = Math.round(elbow.y + (down * n) / steps);
    // Four pixels thick: from side to side when it points up, and from top to bottom when it reaches over.
    [FAIR[2]!, FAIR[4]!, FAIR[5]!, FAIR[1]!].forEach((color, k) => {
      if (Math.abs(across) > Math.abs(down)) pixel(art, px, py - 3 + k, k === 0 ? FAIR[5]! : k === 2 ? FAIR[3]! : color);
      else pixel(art, px + k, py, color);
    });
  }
  // The hand: its back, and three fingers that lie on the hair, with the hair between them.
  stamp(art, hand.x, hand.y, ['.hh....', 'mllhhh.', 'mll....', 'mllhhhh', 'dll....', '.dlhhh.'], { h: FAIR[5]!, l: FAIR[4]!, m: FAIR[2]!, d: FAIR[1]! });
  if (pose.lock === undefined) return;
  // The lock: a thick strand from the end of her hair up to the fingers, in a bow that swings.
  const swing = Math.sin(pose.lock * Math.PI * 2) * 1.5;
  const root = { x: HEAD.x - 7, y: HEAD.y + 13 };
  const tip = { x: hand.x + 3, y: hand.y + 5 };
  for (let n = 0; n <= 20; n++) {
    const k = n / 20;
    const px = Math.round(root.x + (tip.x - root.x) * k + Math.sin(k * Math.PI) * (7 + swing));
    const py = Math.round(root.y + (tip.y - root.y) * k);
    pixel(art, px - 1, py, BLACK_HAIR[1]!);
    pixel(art, px, py, BLACK_HAIR[n % 7 === 3 ? 5 : 4]!);
    pixel(art, px + 1, py, BLACK_HAIR[3]!);
    pixel(art, px + 2, py, BLACK_HAIR[0]!);
  }
  const turn = Math.round(pose.lock * 4) % 2;
  for (let j = 0; j < 5; j++) pixel(art, hand.x + 4 + ((j + turn) % 2), hand.y + 1 + j, BLACK_HAIR[j % 2 === 0 ? 4 : 1]!);
}

/** What changes from one frame of a cat to the next. */
export interface CatPose {
  /** The cat has breathed in: its back is one pixel higher. */
  breath?: boolean;
  /** The end of the tail is lifted. */
  tail?: boolean;
  /** The ear toward the camera is turned. */
  ear?: boolean;
}

/**
 * A cat curled up like a shrimp, 24 by 17 pixels: its back toward the fire, its head toward
 * the camera with both ears, and its tail round its body up to its nose. `flip` mirrors it,
 * and `pale` makes the fur lighter: Blue is the lighter one.
 */
export function drawCat(pose: CatPose, flip: boolean, pale: boolean): PixelArt {
  const art = createArt(24, 17);
  const fur: Ramp = pale ? CAT.map((c, i) => (i === 0 ? c : mix(c, 0xfdebc8, 0.22))) : CAT;
  const top = pose.breath ? 2 : 3;
  // The body: stripes run down from the spine.
  ellipse(art, 2, top, 21, 15 - top, (px, py) => {
    const row = py - top;
    const stripe = (px + Math.round(row * 0.4)) % 4 === 0 && row > 0 && row < 8;
    const t = row < 2 ? 4 : row < 6 ? 3 : 2;
    return stripe ? fur[Math.max(1, t - 2)]! : fur[t]!;
  });
  // The tail: along the lower edge, with rings, from the right round to the nose.
  for (let px = 8; px <= 22; px++) {
    const k = (px - 8) / 14;
    const py = Math.round(15 - k * k * 5);
    for (let j = 0; j < 3; j++) {
      const ring = (px + j) % 4 === 0;
      if (px > 20 && j === 0) continue;
      pixel(art, px, py - 1 + j, j === 2 ? fur[1]! : ring ? fur[2]! : j === 0 ? fur[4]! : fur[3]!);
    }
  }
  // The end of the tail lies before the nose, or is lifted.
  if (pose.tail) {
    pixel(art, 8, 14, CLEAR);
    pixel(art, 8, 15, CLEAR);
    pixel(art, 8, 16, CLEAR);
    stamp(art, 6, 11, ['m.', 'lm', '.l'], { m: fur[3]!, l: fur[4]! });
  }
  // The head, tucked in at the lower left.
  stamp(
    art,
    0,
    5,
    [
      '.o...o...',
      'oho.oho..',
      'olmomlmo.',
      'ommdmdmlo',
      'olmlmlmmo',
      'okklkklmo',
      'ollpllmo.',
      '.occclo..',
      '..ooo....',
    ],
    { o: fur[0]!, h: PALETTE.pink, l: fur[4]!, m: fur[3]!, d: fur[2]!, k: fur[0]!, p: PALETTE.pink, c: 0xfdebc8 },
  );
  if (pose.ear) {
    pixel(art, 1, 5, CLEAR);
    pixel(art, 0, 6, CLEAR);
    pixel(art, 2, 5, fur[0]!);
    pixel(art, 1, 6, fur[0]!);
    pixel(art, 2, 6, PALETTE.pink);
  }
  // The edge: light where the fur faces the fire, dark where it faces the camera.
  const edge: [number, number, number][] = [];
  for (let py = 0; py < art.height; py++) {
    for (let px = 0; px < art.width; px++) {
      const c = getPixel(art, px, py);
      if (c === CLEAR) continue;
      if (getPixel(art, px, py - 1) === CLEAR && px > 8) edge.push([px, py, RIM_FUR]);
      else if (getPixel(art, px, py + 1) === CLEAR || getPixel(art, px + 1, py) === CLEAR) edge.push([px, py, c === fur[0] ? c : mix(fur[1]!, INK, 0.3)]);
    }
  }
  for (const [px, py, c] of edge) pixel(art, px, py, c);
  if (!flip) return art;
  const out = createArt(art.width, art.height);
  for (let py = 0; py < art.height; py++) for (let px = 0; px < art.width; px++) out.pixels[py * art.width + px] = getPixel(art, art.width - 1 - px, py);
  return out;
}
