// What moves in the night: the two of them, hand in hand, seen from behind as one sprite, and
// the smoke of the chimney.
import { CLEAR, createArt, ellipse, getPixel, pixel, rect, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { BLACK_HAIR, CURLS, FAIR, SNOWS, TAN, blit, fillBetween } from './kit.ts';
import type { CutsceneLayer } from './types.ts';

/** The size of the joint sprite. Its feet stand on its row 37. */
export const WALKER = { width: 31, height: 40 } as const;

const OUTLINE = 0x141c38;
const WHITE = [0x7f95bb, 0xb8c8dc, 0xe4ecf3, 0xffffff] as const;

/** Emily from behind: her curls down her back, the long red dress, and her arm to her wife. */
function emily(art: PixelArt, ox: number, lift: number, pace: number): void {
  const y = (row: number) => row - lift;
  // The skirt sways with her step, and a shoe shows under the hem.
  const sway = pace === 0 ? -1 : pace === 2 ? 1 : 0;
  fillBetween(art, y(17), 35, [[y(17), ox + 3], [y(22), ox + 2], [35, ox + 1 + sway]], [[y(17), ox + 8], [y(22), ox + 9], [35, ox + 10 + sway]], (px, py, first, last) => {
    if (py === 35) return PALETTE.redDark;
    if (px === first) return PALETTE.redLight;
    if (px >= last - 1) return PALETTE.redDark;
    // A fold that moves with the step.
    return px === ox + 5 + sway && py > y(24) ? PALETTE.redDark : PALETTE.red;
  });
  if (pace === 0) rect(art, ox + 2, 36, 3, 1, BLACK_HAIR[1]!);
  else if (pace === 2) rect(art, ox + 8, 36, 3, 1, BLACK_HAIR[1]!);
  else {
    rect(art, ox + 3, 36, 2, 1, BLACK_HAIR[1]!);
    rect(art, ox + 7, 36, 2, 1, BLACK_HAIR[1]!);
  }
  // Her back and her shoulders.
  fillBetween(art, y(10), y(16), [[y(10), ox + 2], [y(12), ox + 2], [y(16), ox + 3]], [[y(10), ox + 9], [y(12), ox + 9], [y(16), ox + 8]], (px, _py, first, last) =>
    px === first ? PALETTE.redLight : px === last ? PALETTE.redDark : PALETTE.red,
  );
  // Her outer arm swings, and her inner arm reaches to her wife's hand.
  const swing = pace === 0 ? 1 : pace === 2 ? -1 : 0;
  for (let j = 0; j < 10; j++) pixel(art, ox + 1 - (j > 5 ? swing : 0), y(11 + j), j === 0 ? PALETTE.red : j > 7 ? FAIR[4]! : FAIR[3]!);
  for (let j = 0; j < 10; j++) pixel(art, ox + 10 + Math.round(j * 0.22), y(11 + j), j === 0 ? PALETTE.redDark : FAIR[3]!);
  // Her head, and her hair in ringlets down to her waist. Her cheek shows: she looks at her wife.
  fillBetween(art, y(1), y(18), [[y(1), ox + 4], [y(2), ox + 3], [y(8), ox + 2], [y(16), ox + 2], [y(18), ox + 3]], [[y(1), ox + 7], [y(2), ox + 8], [y(8), ox + 9], [y(16), ox + 9], [y(18), ox + 8]], (px, py, first, last) => {
    const row = py + lift;
    if (row <= 2) return CURLS[5]!;
    if (px === first) return CURLS[4]!;
    if (px === last) return CURLS[1]!;
    if (row < 8) return row === 4 && px < ox + 7 ? CURLS[4]! : CURLS[3]!;
    // Ringlets: two pixels wide, the turns of each a row lower than its neighbor's.
    const turn = (row + Math.floor((px - ox) / 2) * 2) % 3;
    return turn === 0 ? CURLS[1]! : turn === 1 ? CURLS[4]! : CURLS[3]!;
  });
  vline(art, ox + 9, y(5), 3, FAIR[4]!);
  pixel(art, ox + 9, y(8), 0xffffff);
}

/** Her wife from behind: black hair, the red scarf, the white suit, and black shoes. */
function wife(art: PixelArt, ox: number, lift: number, pace: number): void {
  const y = (row: number) => row - lift;
  // The legs: one is set down behind her and the other lifted, by turns.
  const legs: [number, number][] = pace === 0 ? [[ox + 3, 36], [ox + 6, 34]] : pace === 2 ? [[ox + 3, 34], [ox + 6, 36]] : [[ox + 3, 35], [ox + 6, 35]];
  legs.forEach(([lx, foot], i) => {
    rect(art, lx, y(24), 3, foot - 1 - y(24), (px) => (px === lx + 2 || i === 1 ? WHITE[1] : WHITE[2]));
    rect(art, lx, foot - 1, 3, 2, BLACK_HAIR[1]!);
    if (foot === 36) pixel(art, lx + 1, foot, BLACK_HAIR[3]!);
  });
  // The jacket.
  fillBetween(art, y(12), y(24), [[y(12), ox + 2], [y(13), ox + 1], [y(15), ox + 2], [y(24), ox + 2]], [[y(12), ox + 9], [y(13), ox + 10], [y(15), ox + 9], [y(24), ox + 9]], (px, py, first, last) => {
    if (py === y(24)) return WHITE[1];
    if (px >= last - 1) return WHITE[1];
    if (px === first) return WHITE[3];
    return px === ox + 5 && py > y(18) ? WHITE[1] : py < y(14) ? WHITE[3] : WHITE[2];
  });
  // Her outer arm swings, and her inner arm reaches to Emily's hand.
  const swing = pace === 0 ? -1 : pace === 2 ? 1 : 0;
  for (let j = 0; j < 11; j++) pixel(art, ox + 10 + (j > 5 ? swing : 0), y(13 + j), j > 8 ? TAN[3]! : WHITE[1]);
  for (let j = 0; j < 9; j++) pixel(art, ox + 1 - Math.round(j * 0.34), y(13 + j), WHITE[2]);
  // The scarf: round her neck, and its end down her back, which the wind moves.
  rect(art, ox + 2, y(10), 8, 3, (px, py) => (py === y(10) ? PALETTE.redLight : px > ox + 7 ? PALETTE.redDark : PALETTE.red));
  const blow = pace % 2;
  rect(art, ox + 7, y(13), 2, 5, (px) => (px === ox + 7 ? PALETTE.red : PALETTE.redDark));
  rect(art, ox + 7 + blow, y(18), 2, 2, PALETTE.red);
  pixel(art, ox + 8 + blow * 2, y(20), PALETTE.redDark);
  // Her head: straight black hair to her neck, with a shine from the moon.
  fillBetween(art, y(2), y(9), [[y(2), ox + 3], [y(3), ox + 2], [y(9), ox + 2]], [[y(2), ox + 8], [y(3), ox + 9], [y(9), ox + 9]], (px, py, first) => {
    const row = py + lift;
    if (row === 3 && px > ox + 2 && px < ox + 7) return BLACK_HAIR[4]!;
    if (row === 4 && px === ox + 3) return BLACK_HAIR[4]!;
    if (px === first && row > 4 && row < 8) return TAN[4]!;
    return px > ox + 7 || row > 7 ? BLACK_HAIR[0]! : BLACK_HAIR[1]!;
  });
}

/** One frame of the walk: `pace` 0 and 2 are the two steps, 1 and 3 the moments between them. */
function walkFrame(pace: number): PixelArt {
  const figures = createArt(WALKER.width, WALKER.height);
  const lift = pace % 2;
  emily(figures, 3, lift, pace);
  wife(figures, 18, lift, pace);
  // The two hands, one in the other.
  rect(figures, 14, 20 - lift, 2, 2, FAIR[4]!);
  pixel(figures, 16, 21 - lift, TAN[4]!);
  pixel(figures, 15, 21 - lift, TAN[3]!);

  const art = createArt(WALKER.width, WALKER.height);
  // Their shadow on the snow, away from the moon.
  ellipse(art, 4, 35, 27, 5, SNOWS[1]!);
  // A dark line round them, so that they stand out against the snow and the cabin.
  for (let py = 0; py < art.height; py++) {
    for (let px = 0; px < art.width; px++) {
      if (getPixel(figures, px, py) !== CLEAR) continue;
      if ([getPixel(figures, px - 1, py), getPixel(figures, px + 1, py), getPixel(figures, px, py - 1), getPixel(figures, px, py + 1)].some((c) => c !== CLEAR)) pixel(art, px, py, OUTLINE);
    }
  }
  blit(art, figures, 0, 0);
  return art;
}

/** The four frames of the walk. */
export function walkerFrames(): PixelArt[] {
  return [0, 1, 2, 3].map(walkFrame);
}

/** The lobes of a puff of smoke: how fast each turns round the middle, where it begins, how far out it lies, and its size. */
const LOBES = [
  [0, 0, 0, 0.78],
  [1.9, 0.7, 0.62, 0.6],
  [-1.3, 2.9, 0.7, 0.5],
  [2.6, 4.4, 0.55, 0.45],
  [-2.2, 5.6, 0.8, 0.34],
] as const;

/**
 * The smoke of the chimney: puffs that rise, drift to the right, grow, and thin out. Each puff
 * is a cluster of lobes that turn slowly, light on the side of the moon. Its shape depends only
 * on its age, so the last frame leads into the first.
 */
export function smokeLayer(x: number, y: number): CutsceneLayer {
  const count = 6;
  const width = 44;
  const height = 62;
  const frames: PixelArt[] = [];
  for (let f = 0; f < count; f++) {
    const art = createArt(width, height);
    for (let n = 5; n >= 0; n--) {
      const age = n + f / count;
      const cx = 9 + age * age * 0.55 + Math.sin(age * 1.7) * 2;
      const cy = height - 2 - age * 9.5;
      const r = age > 4.4 ? Math.max(0, (6 - age) * 3.6) : 2.4 + age * 0.95;
      if (r < 0.8) continue;
      const body = age < 1.5 ? SNOWS[3]! : age < 3.4 ? SNOWS[2]! : SNOWS[1]!;
      const lit = age < 1.5 ? SNOWS[4]! : age < 3.4 ? SNOWS[3]! : SNOWS[2]!;
      // An old puff breaks up: its lobes drift apart.
      const apart = age > 3.4 ? 1 + (age - 3.4) * 0.35 : 1;
      for (const [turn, begin, out, size] of LOBES) {
        const angle = age * turn * 0.6 + begin;
        const lx = cx + Math.cos(angle) * r * out * apart;
        const ly = cy + Math.sin(angle) * r * out * 0.75 * apart;
        const lr = r * size;
        if (lr < 0.7) continue;
        for (let py = Math.floor(ly - lr); py <= ly + lr; py++) {
          for (let px = Math.floor(lx - lr); px <= lx + lr; px++) {
            const dx = px + 0.5 - lx;
            const dy = py + 0.5 - ly;
            if (dx * dx + dy * dy > lr * lr) continue;
            // The side toward the moon is lighter.
            const mx = dx + lr * 0.4;
            const my = dy + lr * 0.45;
            pixel(art, px, py, mx * mx + my * my < lr * lr * 0.5 ? lit : body);
          }
        }
      }
    }
    frames.push(art);
  }
  return { name: 'smoke', x: x - 9, y: y - height + 2, frames, beat: 220 };
}
