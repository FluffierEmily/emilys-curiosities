// The night outside the cabin: the sky with the moon, the hills, the pines in three depths,
// the snow with the path to the door, and all the layers and lights of the scene.
import { circle, createArt, ellipse, getPixel, hash, hline, mix, pixel, rect, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { CENTRE, NIGHT, PINE, SCENE, SNOWS, recolor, stamp } from './kit.ts';
import { CHIMNEY, DOOR, GLOWS, HUT, drawHut, lightOnSnow } from './night-cabin.ts';
import { smokeLayer, walkerFrames, WALKER } from './night-walkers.ts';
import type { CutsceneArt, CutsceneLayer } from './types.ts';

const MOON = { x: 158, y: 151, r: 10 } as const;
const MOON_LIGHT = 0xf6f0d2;
const MOON_SHADE = 0xd3cba6;

/** The colors of a pine: the boughs in shade and in the moonlight, and the snow on them. */
interface PineTones {
  dark: number;
  mid: number;
  snow: number;
  snowLit: number;
}

const FAR: PineTones = { dark: 0x121d3e, mid: 0x18264a, snow: 0x3a4a72, snowLit: 0x566a96 };
const MIDDLE: PineTones = { dark: 0x0b1626, mid: 0x112a34, snow: 0x566a96, snowLit: 0x7f95bb };
const NEAR: PineTones = { dark: PINE[0]!, mid: PINE[1]!, snow: SNOWS[3]!, snowLit: SNOWS[5]! };

/** The upper edge of the far hills, and of the snow field before them. */
const hillY = (px: number) => Math.round(213 + Math.sin(px / 52) * 6 + Math.sin(px / 23 + 2) * 3);
const fieldY = (px: number) => Math.round(231 + Math.sin(px / 47 + 1) * 3 + Math.sin(px / 19) * 1.5);

/** The middle of the path at the row `py`, and half its width: it runs from the door to the lower left. */
/** The row of their feet where the walk begins: on the path, and inside the narrowest view. */
const WALK_FROM = 304;

function pathAt(py: number): { x: number; half: number } {
  const k = (py - HUT.base) / (SCENE - HUT.base);
  return { x: DOOR.x + 8 - k * 78 - k * k * 150, half: 5 + k * 16 };
}

/** A pine with snow on the side of the moon: tiers of boughs, each wider than the one above. */
function pine(art: PixelArt, cx: number, base: number, tall: number, tones: PineTones, seed: number): void {
  const tiers = Math.max(3, Math.round(tall / 10));
  const trunk = Math.max(2, Math.round(tall / 9));
  rect(art, cx - Math.max(1, Math.round(tall / 40)), base - trunk, Math.max(2, Math.round(tall / 20)), trunk, mix(0x2b1b1d, tones.dark, 0.5));
  const wide = tall * 0.26;
  for (let t = 0; t < tiers; t++) {
    const y0 = base - trunk - tall + Math.round((t * tall) / tiers) - (t === 0 ? 0 : Math.round(tall / tiers / 3));
    const y1 = base - trunk - tall + Math.round(((t + 1) * tall) / tiers);
    const half0 = (wide * t) / tiers + 0.5;
    const half1 = (wide * (t + 1.25)) / tiers + 1;
    for (let py = y0; py <= y1 + 1; py++) {
      const k = Math.min(1, (py - y0) / Math.max(1, y1 - y0));
      const half = Math.round(half0 + (half1 - half0) * k);
      for (let px = cx - half; px <= cx + half; px++) {
        // The lower edge hangs in tips.
        if (py > y1 && (px + t + seed) % 3 !== 0) continue;
        if (py === y1 && (px + t + seed) % 4 === 1) continue;
        const u = (px - cx) / (half + 0.5);
        // Snow lies on the upper side of each tier, more of it toward the moon.
        const cover = (y1 - y0) * (u < -0.2 ? 0.62 : u < 0.4 ? 0.42 : 0.2) * (0.8 + hash(px >> 1, t, seed) * 0.4);
        let c: number;
        if (py - y0 < cover && py <= y1) c = u < 0.1 && py - y0 < cover - 1 ? tones.snowLit : tones.snow;
        else c = u > 0.25 || py >= y1 ? tones.dark : tones.mid;
        pixel(art, px, py, c);
      }
    }
  }
  pixel(art, cx, base - trunk - tall - 1, tones.snowLit);
}

/** The sky: four bands with soft edges, stars, and the moon with its ring. */
function drawSky(art: PixelArt): void {
  rect(art, 0, 0, SCENE, 250, (px, py) => {
    const t = py + Math.sin(px / 37) * 4 + Math.sin(px / 13 + 1) * 1.5;
    const d = Math.hypot(px + 0.5 - MOON.x, py + 0.5 - MOON.y);
    // The ring of the moon.
    if (d < MOON.r + 5) return NIGHT[4]!;
    if (d < MOON.r + 13) return NIGHT[3]!;
    if (d < MOON.r + 24 && t > 96) return NIGHT[3]!;
    return t < 56 ? NIGHT[0]! : t < 122 ? NIGHT[1]! : t < 186 ? NIGHT[2]! : NIGHT[3]!;
  });
  for (let n = 0; n < 190; n++) {
    const px = Math.floor(hash(n, 1, 101) * SCENE);
    const py = Math.floor(hash(n, 2, 101) ** 1.3 * 205);
    if (Math.hypot(px - MOON.x, py - MOON.y) < MOON.r + 8) continue;
    const kind = hash(n, 3, 101);
    pixel(art, px, py, kind < 0.18 ? SNOWS[5]! : kind < 0.55 ? SNOWS[3]! : SNOWS[1]!);
    if (kind < 0.05) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) pixel(art, px + dx, py + dy, SNOWS[2]!);
    }
  }
  circle(art, MOON.x - MOON.r, MOON.y - MOON.r, MOON.r * 2, (px, py) => (Math.hypot(px + 0.5 - MOON.x - 3, py + 0.5 - MOON.y - 3) > MOON.r - 1 ? 0xffffff : MOON_LIGHT));
  for (const [dx, dy, size] of [[-4, -3, 4], [2, 2, 5], [-5, 4, 3], [4, -5, 2]] as const) circle(art, MOON.x + dx, MOON.y + dy, size, MOON_SHADE);
}

/** The mountains far off: a ridge against the sky, with snow on the side of the moon. */
function drawMountains(art: PixelArt): void {
  const ridge: [number, number][] = [[-10, 206], [38, 178], [66, 190], [98, 172], [132, 196], [196, 204], [262, 192], [300, 170], [326, 180], [352, 158], [392, 184], [420, 174], [452, 200]];
  for (let px = 0; px < SCENE; px++) {
    let i = 1;
    while (ridge[i]![0] < px) i++;
    const [ax, ay] = ridge[i - 1]!;
    const [bx, by] = ridge[i]!;
    const top = Math.round(ay + ((by - ay) * (px - ax)) / (bx - ax));
    const rising = by < ay;
    for (let py = top; py < 230; py++) {
      // Snow on the slopes that face the moon, down to a ragged line.
      const cap = py - top < (rising ? 9 : 3) + ((px * 7 + (px >> 2) * 3) % 5);
      pixel(art, px, py, cap ? (rising ? 0x4a5f92 : 0x2c3f70) : rising ? 0x22346a : 0x1a2852);
    }
  }
}

/** The far hills with their line of small pines, and the pines of the middle distance. */
function drawForest(art: PixelArt): void {
  for (let px = 0; px < SCENE; px++) {
    for (let py = hillY(px); py < 250; py++) pixel(art, px, py, py === hillY(px) ? SNOWS[1]! : SNOWS[0]!);
  }
  for (let px = 2; px < SCENE; px += 5 + Math.floor(hash(px, 1, 111) * 4)) pine(art, px, hillY(px) + 2, 9 + Math.floor(hash(px, 2, 111) * 9), FAR, px);
  const middle: [number, number, number][] = [
    [14, 238, 66], [44, 242, 84], [72, 238, 58], [100, 244, 76], [126, 238, 52], [148, 242, 60], [166, 238, 40],
    [202, 234, 56], [232, 232, 70], [260, 234, 60], [296, 238, 74],
    [322, 238, 56], [344, 242, 78], [368, 238, 62], [392, 244, 86], [418, 240, 60], [436, 244, 72],
  ];
  // The smaller ones stand farther away, so they are drawn first.
  for (const [cx, base, tall] of [...middle].sort((a, b) => a[2] - b[2])) pine(art, cx, base, tall, MIDDLE, cx);
}

/** The snow field: drifts with a light crest and a shade under it, the path, and the footprints. */
function drawSnow(art: PixelArt): void {
  for (let px = 0; px < SCENE; px++) {
    for (let py = fieldY(px); py < SCENE; py++) {
      // Lighter in the clearing, darker far off and toward the camera, along soft edges.
      let t = 3;
      if (py < fieldY(px) + 7 + Math.sin(px / 29) * 2) t = 2;
      if (py > 356 + Math.sin(px / 53) * 10 + Math.sin(px / 21) * 4) t = 2;
      if (py > 414 + Math.sin(px / 47 + 2) * 8) t = 1;
      pixel(art, px, py, py === fieldY(px) ? SNOWS[3]! : SNOWS[t]!);
    }
  }
  // The drifts: each a long low mound, with the moon on its crest and its own shade below.
  for (let n = 0; n < 46; n++) {
    const cy = 240 + Math.floor(hash(n, 1, 121) ** 0.8 * 196);
    const depth = (cy - 230) / 210;
    const cx = Math.floor(hash(n, 2, 121) * SCENE);
    const half = Math.round(14 + depth * 34 + hash(n, 3, 121) * 22);
    const tall = 2 + depth * 4;
    for (let px = cx - half; px <= cx + half; px++) {
      const u = (px - cx) / half;
      const arc = Math.sqrt(1 - u * u);
      const top = Math.round(cy - tall * arc);
      if (top <= fieldY(Math.max(0, Math.min(SCENE - 1, px))) + 2) continue;
      const here = getPixel(art, px, top);
      const at = SNOWS.indexOf(here);
      if (at < 1) continue;
      if (u < 0.55) pixel(art, px, top, SNOWS[Math.min(5, at + 1)]!);
      // The shade lies under the crest, on the side away from the moon.
      const deep = Math.round(tall * 0.9 * arc * (u > -0.3 ? 1 : 0.4));
      for (let j = 1; j <= deep; j++) if (getPixel(art, px + 2, top + j) === here) pixel(art, px + 2, top + j, SNOWS[at - 1]!);
    }
  }
  // The path: snow that is trodden down, one step darker than the snow beside it.
  for (let py = HUT.base + 3; py < SCENE; py++) {
    const { x, half } = pathAt(py);
    const ragged = Math.round((hash(py >> 1, 4, 122) - 0.5) * 2);
    for (let px = Math.round(x - half) + ragged; px <= Math.round(x + half) + ragged; px++) {
      const at = SNOWS.indexOf(getPixel(art, px, py));
      if (at > 0) pixel(art, px, py, SNOWS[at - 1]!);
    }
  }
  // Their footprints: two rows, up to where the walk begins.
  for (let n = 0; n < 60; n++) {
    const py = SCENE - 3 - n * 4 - Math.floor(n * n * 0.01);
    if (py < WALK_FROM + 2) break;
    const { x, half } = pathAt(py);
    const side = n % 2 === 0 ? -1 : 1;
    for (const who of [-0.42, 0.38]) {
      const px = Math.round(x + who * half + side * (1 + half * 0.1));
      const size = half > 13 ? 3 : 2;
      rect(art, px, py, size, 2, SNOWS[0]!);
      hline(art, px, py + 2, size, SNOWS[4]!);
    }
  }
}

/** The pines that stand near, at both sides, with their shadows on the snow. */
function drawNearPines(art: PixelArt): void {
  const near: [number, number, number][] = [
    [96, 262, 92], [30, 284, 146], [350, 266, 88], [402, 290, 156], [436, 330, 120], [-2, 350, 120],
  ];
  for (const [cx, base, tall] of near) {
    // The shadow lies to the lower right, away from the moon.
    const rx = tall * 0.36;
    const ry = tall * 0.085;
    recolor(art, Math.round(cx - 4), Math.round(base - ry), Math.round(rx * 2 + 8), Math.round(ry * 2 + 6), (c, px, py) => {
      const u = (px - cx - rx * 0.78) / rx;
      const v = (py - base - ry * 0.4 - u * ry * 0.5) / ry;
      const at = SNOWS.indexOf(c);
      return u * u + v * v < 1 && at > 1 ? SNOWS[at - 1]! : c;
    });
    pine(art, cx, base, tall, NEAR, cx + 7);
  }
}

/** What a tall screen sees below: a snowman beside the path, and two young firs. */
function drawForeground(art: PixelArt): void {
  const sx = 262;
  const sy = 372;
  ellipse(art, sx - 6, sy - 3, 34, 8, SNOWS[1]!);
  circle(art, sx - 10, sy - 20, 21, (px, py) => (px - sx + (py - sy + 10) > 9 ? SNOWS[2]! : px - sx + (py - sy + 10) < -8 ? SNOWS[5]! : SNOWS[4]!));
  circle(art, sx - 8, sy - 33, 16, (px, py) => (px - sx + (py - sy + 25) > 7 ? SNOWS[2]! : px - sx + (py - sy + 25) < -6 ? SNOWS[5]! : SNOWS[4]!));
  circle(art, sx - 6, sy - 43, 12, (px, py) => (px - sx + (py - sy + 37) > 5 ? SNOWS[2]! : px - sx + (py - sy + 37) < -4 ? SNOWS[5]! : SNOWS[4]!));
  // He looks at the cabin: we see his hat, his scarf, and his arms from behind.
  rect(art, sx - 5, sy - 49, 10, 6, 0x1c1b25);
  hline(art, sx - 7, sy - 43, 14, 0x1c1b25);
  hline(art, sx - 5, sy - 45, 10, PALETTE.redDark);
  hline(art, sx - 6, sy - 34, 12, PALETTE.red);
  hline(art, sx - 5, sy - 33, 11, PALETTE.redDark);
  rect(art, sx + 3, sy - 33, 3, 7, (px) => (px === sx + 3 ? PALETTE.red : PALETTE.redDark));
  stamp(art, sx - 17, sy - 34, ['k.k......', '.kk......', '..kkk....', '.....kkkk'], { k: 0x2b1b1d });
  stamp(art, sx + 8, sy - 36, ['......k.k', '.....kk..', '..kkkk...', 'kk.......'], { k: 0x2b1b1d });
  for (const [cx, base, tall] of [[150, 398, 44], [318, 418, 58], [196, 436, 36]] as const) {
    ellipse(art, cx - 4, base - 3, Math.round(tall * 0.6), 7, SNOWS[1]!);
    pine(art, cx, base, tall, NEAR, cx);
  }
}

/** One star that twinkles: a layer of three by three pixels. */
function starLayer(name: string, x: number, y: number, sky: PixelArt, order: number[]): CutsceneLayer {
  const dim = createArt(3, 3);
  const bright = createArt(3, 3);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) dim.pixels[j * 3 + i] = bright.pixels[j * 3 + i] = getPixel(sky, x - 1 + i, y - 1 + j);
  dim.pixels[4] = SNOWS[3]!;
  bright.pixels[4] = 0xffffff;
  for (const i of [1, 3, 5, 7]) bright.pixels[i] = SNOWS[3]!;
  return { name, x: x - 1, y: y - 1, frames: [dim, bright], order, beat: 300 };
}

/**
 * The night: the cabin in a clearing under the moon. The two walk hand in hand from the lower
 * left to the door, as one sprite in `walkers`.
 */
export function nightScene(): CutsceneArt {
  const base = createArt(SCENE, SCENE);
  drawSky(base);
  drawMountains(base);
  const sky = { width: base.width, height: base.height, pixels: base.pixels.slice() };
  drawForest(base);
  drawSnow(base);
  drawHut(base);
  // The light of the windows and of the door on the snow.
  lightOnSnow(base, 184, HUT.base + 1, 14, 16, -5);
  lightOnSnow(base, 239, HUT.base + 1, 22, 20, -6);
  lightOnSnow(base, DOOR.x + 2, HUT.base + 2, 12, 9, -3);
  drawNearPines(base);
  drawForeground(base);

  const still = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  return {
    width: SCENE,
    height: SCENE,
    // The view stands a little to the right, so that the gable has air on a tall screen.
    centreX: CENTRE + 12,
    centreY: CENTRE,
    layers: [
      { name: 'night', x: 0, y: 0, frames: [base] },
      smokeLayer(CHIMNEY.x, CHIMNEY.y - 3),
      starLayer('starA', 205, 146, sky, [...still, 1, 1, 0, 1]),
      starLayer('starB', 284, 139, sky, [0, 0, 0, 1, 1, ...still, 0, 0]),
      starLayer('starC', 246, 96, sky, [...still, 0, 0, 0, 0, 1, 1, 1, 0]),
    ],
    walkers: [{ frames: walkerFrames(), beat: 170, from: { x: Math.round(pathAt(WALK_FROM).x - WALKER.width / 2), y: WALK_FROM - WALKER.height }, to: { x: DOOR.x + 8 - Math.round(WALKER.width / 2), y: HUT.base + 2 - WALKER.height } }],
    lights: [
      ...GLOWS.map(([x, y], i) => ({ x, y, halfW: i === 1 ? 30 : 22, halfH: i === 1 ? 26 : 20, color: 0xffb54a, alpha: 0.26, flicker: i === 1 ? 0.3 : 0.15 })),
      // The lantern at the door, and the moon.
      { x: DOOR.x + DOOR.width + 7, y: DOOR.y + 11, halfW: 16, halfH: 16, color: 0xffc45a, alpha: 0.3, flicker: 0.2 },
      { x: MOON.x, y: MOON.y, halfW: 40, halfH: 40, color: 0xbfd0f0, alpha: 0.14, flicker: 0 },
    ],
    snow: [{ x: 0, y: 0, width: SCENE, height: SCENE }],
  };
}
