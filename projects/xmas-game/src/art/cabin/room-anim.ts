// What moves in the room: the fire, the picture of the TV, the lights that twinkle, and the
// steam of the two mugs. Each is a layer with a few small frames.
import { circle, createArt, getPixel, hline, mix, pixel, rect, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { copyArt, cutFrames, stamp } from './kit.ts';
import { MUGS } from './room-couch.ts';
import { FIREBOX, TV_BOX } from './room-hearth.ts';
import type { CutsceneLayer } from './types.ts';

const FLAME = [0xc4381c, 0xf07a22, 0xffc84a, 0xfff3b0] as const;

/** The tongues of the fire: where each stands on the logs, how tall and how wide it is. */
const TONGUES = [
  { x: 9, tall: 11, wide: 4, phase: 0.0 },
  { x: 15, tall: 17, wide: 5, phase: 1.7 },
  { x: 21, tall: 14, wide: 4.5, phase: 3.4 },
  { x: 27, tall: 9, wide: 3.5, phase: 5.0 },
] as const;
const FIRE_FRAMES = 6;

/** The fire: flames on the logs, see-through round them. */
export function fireLayer(): CutsceneLayer {
  const frames: PixelArt[] = [];
  const foot = 19;
  for (let f = 0; f < FIRE_FRAMES; f++) {
    const art = createArt(FIREBOX.width - 4, 22);
    const turn = (f / FIRE_FRAMES) * Math.PI * 2;
    // From the outer flame to the white core: each smaller and lower than the one before.
    FLAME.forEach((color, layer) => {
      const share = [1, 0.74, 0.5, 0.26][layer]!;
      for (const t of TONGUES) {
        const tall = (t.tall + Math.sin(turn * 2 + t.phase) * 2.2 + Math.sin(turn + t.phase * 2) * 1.2) * share;
        const lean = Math.sin(turn + t.phase) * 1.6;
        for (let j = 0; j < tall; j++) {
          const k = j / tall;
          const half = t.wide * share * (1 - k) ** 0.75 * (0.75 + 0.25 * Math.sin(k * 5 + turn + t.phase));
          const mid = t.x + lean * k * k * 2;
          for (let px = Math.round(mid - half); px <= Math.round(mid + half - 0.5); px++) pixel(art, px, foot - j, color);
        }
      }
    });
    // Sparks.
    for (let n = 0; n < 3; n++) {
      const rise = (f * 3 + n * 7) % 18;
      const px = 8 + ((n * 9 + Math.round(Math.sin(turn + n) * 2) + 22) % 20);
      if (rise > 9) pixel(art, px, foot - 8 - rise + 6, n === 1 ? FLAME[2] : FLAME[1]);
    }
    // The embers under the flames glow by turns.
    for (let px = 5; px < 30; px += 3) if ((px + f) % 2 === 0) pixel(art, px, foot + 1, FLAME[2]);
    frames.push(art);
  }
  return { name: 'fire', x: FIREBOX.x + 2, y: FIREBOX.y + FIREBOX.height - 4 - 6 - foot, frames, beat: 120 };
}

/** The picture of the TV: a cartoon of a snowman who waves on a snowy hill at night. */
export function tvLayer(): CutsceneLayer {
  const { width: w, height: h } = TV_BOX;
  const frames: PixelArt[] = [];
  for (let f = 0; f < 4; f++) {
    const art = createArt(w, h);
    rect(art, 0, 0, w, h, (_px, py) => (py < 7 ? 0x27407e : py < 13 ? 0x3558a2 : 0x4a76c4));
    // The moon and a few stars, one of which twinkles.
    circle(art, 6, 2, 7, 0xfff6c8);
    pixel(art, 10, 4, 0xe6d99a);
    pixel(art, 8, 6, 0xe6d99a);
    for (const [sx, sy] of [[18, 3], [26, 6], [40, 2], [44, 8], [32, 1]] as const) pixel(art, sx, sy, 0xdfe9ff);
    if (f % 2 === 0) pixel(art, 26, 5, 0xdfe9ff);
    // The far hill with a small cabin, and the near hill.
    for (let px = 0; px < w; px++) {
      const far = 15 - Math.round(Math.sin((px + 6) / 11) * 2.5);
      const near = 20 - Math.round(Math.sin((px - 20) / 15) * 2);
      for (let py = far; py < h; py++) pixel(art, px, py, py === far ? 0xdbe8f5 : 0xa9c2e6);
      for (let py = near; py < h; py++) pixel(art, px, py, py === near ? 0xffffff : py > near + 3 ? 0xcfdff2 : 0xeef5fc);
    }
    stamp(art, 4, 8, ['...ww....', '..wwww...', '.wwwwww..', 'wwwwwwww.', '.bbbbbb..', '.byybbb..', '.byybdb..'], { w: 0xffffff, b: 0x8a5a2b, y: 0xffd25a, d: 0x5c3a1c });
    for (const [tx, ty] of [[17, 9], [21, 11]] as const) {
      stamp(art, tx, ty, ['..w..', '.wgg.', '.ggg.', 'wgggg', 'ggggg', '..t..'], { w: 0xffffff, g: 0x2f6e3b, t: 0x5c3a1c });
    }
    // The snowman: his arm waves, and his head nods with it.
    const nod = f === 1 || f === 2 ? 1 : 0;
    circle(art, 28, 15, 10, 0xffffff);
    circle(art, 29, 10, 8, 0xffffff);
    circle(art, 30 + nod, 5, 6, 0xffffff);
    for (const [bx, by, bw] of [[36, 21, 2], [35, 14, 2], [35, 8 , 1]] as const) rect(art, bx - 1, by - 2, bw, 3, 0xc5d6ee);
    rect(art, 30 + nod, 2, 6, 3, 0x1c2433);
    hline(art, 29 + nod, 5, 8, 0x1c2433);
    hline(art, 30 + nod, 4, 6, PALETTE.red);
    pixel(art, 31 + nod, 7, 0x1c2433);
    pixel(art, 34 + nod, 7, 0x1c2433);
    hline(art, 29 + nod, 8, 3, PALETTE.carrot);
    hline(art, 29, 10, 8, PALETTE.red);
    rect(art, 35, 11, 2, 4, PALETTE.redDark);
    for (const by of [13, 16]) pixel(art, 32, by, 0x1c2433);
    // His arms: sticks. The right one waves.
    stamp(art, 23, 11, ['k....', '.kk..', '...kk'], { k: 0x5c3a1c });
    if (f === 0 || f === 3) stamp(art, 37, 9, ['...k', '..k.', 'kk..'], { k: 0x5c3a1c });
    else if (f === 1) stamp(art, 37, 6, ['..k', '..k', '.k.', 'k..'], { k: 0x5c3a1c });
    else stamp(art, 37, 6, ['.k.k', '..k.', '.k..', 'k...'], { k: 0x5c3a1c });
    // Snow falls.
    for (let n = 0; n < 12; n++) {
      const px = (n * 11 + 3 + (f % 2)) % w;
      const py = (n * 7 + f * 3) % (h - 3);
      pixel(art, px, py, 0xffffff);
    }
    frames.push(art);
  }
  return { name: 'tv', x: TV_BOX.x, y: TV_BOX.y, frames, beat: 650 };
}

/**
 * Lights that twinkle: in each frame some bulbs glow with a soft cross of light round them,
 * and the rest are as dim as the picture has them. `period` frames, and each bulb is off in one.
 */
export function twinkleLayer(name: string, base: PixelArt, bulbs: { x: number; y: number; color: number }[], period: number, beat: number, glow = 0.3): CutsceneLayer {
  const frames: PixelArt[] = [];
  for (let f = 0; f < period; f++) {
    const art = copyArt(base);
    bulbs.forEach((bulb, i) => {
      const state = (i * 2 + f) % period;
      if (state === 0) return;
      const bright = state === 1 ? 0.55 : 1;
      pixel(art, bulb.x, bulb.y, mix(getPixel(base, bulb.x, bulb.y), state === 2 ? mix(bulb.color, 0xffffff, 0.45) : bulb.color, bright));
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        pixel(art, bulb.x + dx, bulb.y + dy, mix(getPixel(base, bulb.x + dx, bulb.y + dy), bulb.color, glow * bright));
      }
    });
    frames.push(art);
  }
  return { name, ...cutFrames(base, frames), beat };
}

/** The steam of the two mugs: thin wisps that rise and bend. */
export function steamLayer(base: PixelArt): CutsceneLayer {
  const count = 6;
  const frames: PixelArt[] = [];
  for (let f = 0; f < count; f++) {
    const art = copyArt(base);
    MUGS.forEach(([mx, my], m) => {
      // Two puffs a mug, one half a turn behind the other.
      for (const lag of [0, count / 2]) {
        const age = (f + lag + m * 2) % count;
        const rise = 1 + age * 2;
        for (let j = 0; j < 5; j++) {
          const py = my - rise - j;
          const px = mx + Math.round(Math.sin((py + m * 3) * 0.8) * 1.3);
          const strength = 0.62 * (1 - age / (count + 1)) * (j === 0 || j === 4 ? 0.55 : 1);
          pixel(art, px, py, mix(getPixel(base, px, py), 0xf4ead8, strength));
        }
      }
    });
    frames.push(art);
  }
  return { name: 'steam', ...cutFrames(base, frames), beat: 260 };
}
