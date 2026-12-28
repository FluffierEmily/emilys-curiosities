// What moves in the room: the fire, the picture of the TV, the lights that twinkle, and the
// steam of the two mugs. Each is a layer with a few small frames.
import { createArt, getPixel, mix, pixel, rect, type PixelArt } from '../canvas.ts';
import { copyArt, cutFrames } from './kit.ts';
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

/** The letters of the logo on the TV: SNUG, a streaming service that exists only in this cabin. */
const LOGO: readonly (readonly string[])[] = [
  ['.####', '##...', '##...', '.###.', '...##', '...##', '####.'],
  ['##..#', '###.#', '###.#', '##.##', '##.##', '##..#', '##..#'],
  ['##..#', '##..#', '##..#', '##..#', '##..#', '##..#', '.###.'],
  ['.####', '##...', '##...', '##.##', '##..#', '##..#', '.####'],
];
const LOGO_FRAMES = 30;

/**
 * The picture of the TV: the logo animation of a streaming service, over and over. A star falls
 * in and bursts into a ring of light, the letters rise out of it one by one, a line of gold runs
 * under them, and all of it fades.
 */
export function tvLayer(): CutsceneLayer {
  const { width: w, height: h } = TV_BOX;
  const cx = w / 2;
  const cy = 11;
  const gold = 0xffd25a;
  const mint = 0x7fe3cf;
  const frames: PixelArt[] = [];
  for (let f = 0; f < LOGO_FRAMES; f++) {
    const art = createArt(w, h);
    // How much of the light is left at the end, and how strong the glow behind the logo is.
    const left = f < 26 ? 1 : 1 - (f - 25) / 5;
    const glow = (f < 6 ? 0.1 : Math.max(0.4, 1 - (f - 6) * 0.08)) * left;
    const back = (px: number, py: number) => {
      const d = Math.hypot((px - cx) / 26, (py - cy) / 15);
      return mix(0x14122b, 0x1f7f86, Math.round(Math.max(0, 1 - d) * glow * 6) / 6);
    };
    rect(art, 0, 0, w, h, back);
    const light = (px: number, py: number, color: number, amount = 1) => {
      if (px >= 0 && py >= 0 && px < w && py < h) pixel(art, px, py, mix(getPixel(art, px, py), color, amount * left));
    };
    if (f < 6) {
      // The star falls from the upper left, with a tail.
      const sx = Math.round(4 + (cx - 4) * (f / 5));
      const sy = Math.round(1 + (cy - 1) * (f / 5) ** 2);
      for (let j = 1; j < 7; j++) light(sx - j * 2, sy - Math.round(j * 0.8), gold, 0.7 - j * 0.1);
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const) light(sx + dx, sy + dy, dx || dy ? gold : 0xffffff);
    } else if (f < 13) {
      // The ring of light grows out of the burst.
      const r = (f - 5) * 4;
      for (let n = 0; n < 72; n++) {
        const a = (n / 72) * Math.PI * 2;
        light(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.6), n % 3 === 0 ? gold : mint, 1 - (f - 6) / 8);
      }
    }
    LOGO.forEach((rows, i) => {
      const age = f - 7 - i * 2;
      if (age < 0) return;
      const rise = Math.max(0, 3 - age);
      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          if (row[x] !== '#') continue;
          const px = 10 + i * 7 + x;
          // A shine runs over the letters once.
          const shine = Math.abs(px + y - (f - 17) * 8) < 3;
          light(px, 7 + y + rise, shine ? 0xffffff : mix(0xfff0cf, mint, y / 9), age === 0 ? 0.5 : 1);
        }
      });
    });
    if (f >= 15) {
      const half = Math.min(14, (f - 14) * 4);
      for (let px = cx - half; px < cx + half; px++) light(px, 17, gold);
    }
    frames.push(art);
  }
  // The finished logo stays for a moment, and the screen rests before the next star.
  const order = frames.flatMap((_, i) => (i === 24 ? new Array<number>(8).fill(i) : i === LOGO_FRAMES - 1 ? [i, i, i, i] : [i]));
  return { name: 'tv', x: TV_BOX.x, y: TV_BOX.y, frames, order, beat: 100 };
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
