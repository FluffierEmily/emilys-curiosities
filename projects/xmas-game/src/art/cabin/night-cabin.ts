// The log cabin of the night scene, seen from the front and a little from the right: the front
// wall with the door, the side wall in shade, the snowy roof, and the chimney.
import { hash, hline, line, mix, pixel, polygon, rect, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { PINE, SNOWS, STONE, WOOD, recolor, stamp, step } from './kit.ts';

/** The front wall, and how far the side wall runs back: to the right and up. */
export const HUT = { x0: 178, x1: 282, top: 214, base: 258, backX: 34, backY: 22, rise: 29 } as const;
/** The door: the two walk to it. */
export const DOOR = { x: 206, y: 221, width: 17, height: 37 } as const;
/** The mouth of the chimney: the smoke rises from here. */
export const CHIMNEY = { x: 268, y: 158 } as const;
/** The windows that glow, for the lights of the scene: the middle of each. */
export const GLOWS: [number, number][] = [
  [191, 235],
  [250, 235],
  [300, 222],
];

const MOONLIT = 0x4a6aa2;
const NIGHT_SHADE = 0x141c38;
const WARM = 0xffc45a;
const DOOR_WOOD = [0x4a2018, 0x6b2f22, 0x8a4030] as const;

/** A log wall color at the step `t`, under the moon: `shadeOf` is how far it lies in shade. */
function log(t: number, shadeOf: number): number {
  return mix(mix(step(WOOD, t), MOONLIT, 0.22), NIGHT_SHADE, shadeOf);
}

/** A window with warm light, a cross, a frame, and snow on its sill. */
function litWindow(art: PixelArt, x: number, y: number, w: number, h: number): void {
  rect(art, x - 1, y - 1, w + 2, h + 2, log(1, 0.2));
  rect(art, x, y, w, h, (px, py) => {
    // Brighter low in the window, where the fire is, and a curtain at each side.
    if (px < x + 2 || px >= x + w - 2) return py < y + h - 3 ? 0xd9722e : WARM;
    return py > y + h * 0.55 ? 0xffe89a : WARM;
  });
  vline(art, x + Math.floor(w / 2), y, h, log(1, 0.2));
  hline(art, x, y + Math.floor(h / 2), w, log(1, 0.2));
  hline(art, x - 2, y + h + 1, w + 4, SNOWS[5]!);
  hline(art, x - 1, y + h + 2, w + 2, SNOWS[3]!);
}

/** The warm light of a window or the door on the snow below it. */
export function lightOnSnow(art: PixelArt, x: number, y: number, w: number, reach: number, lean: number): void {
  recolor(art, x - reach, y, w + reach * 2 + Math.abs(lean), reach, (c, px, py) => {
    const k = (py - y) / reach;
    const left = x - k * reach * 0.5 + k * lean;
    const right = x + w + k * reach * 0.5 + k * lean;
    if (px < left || px > right) return c;
    return mix(c, 0xffe2a0, k < 0.35 ? 0.6 : k < 0.7 ? 0.4 : 0.2);
  });
}

/** The cabin. */
export function drawHut(art: PixelArt): void {
  const { x0, x1, top, base, backX, backY, rise } = HUT;
  const ridgeY = top - backY / 2 - rise;
  const apexX = x1 + backX / 2;
  const lift = (px: number) => Math.round(((px - x1) * backY) / backX);

  // The shadow of the cabin on the snow, to the right, away from the moon.
  polygon(art, [[x1, base], [x1 + backX, base - backY], [x1 + backX + 46, base - backY + 14], [x1 + 40, base + 16], [x0 + 30, base + 5]], SNOWS[1]!);

  // The side wall, in shade: logs that run back, a gable, and a small lit window.
  for (let px = x1; px < x1 + backX; px++) {
    const up = lift(px);
    const roofLine = px <= apexX ? top - ((px - x1) * (top - ridgeY)) / (apexX - x1) : ridgeY + ((px - apexX) * (top - backY - ridgeY)) / (x1 + backX - apexX);
    for (let py = Math.round(roofLine); py < base - up; py++) {
      const row = (((py + up - top) % 4) + 4) % 4;
      const t = row === 0 ? 4 : row === 3 ? 1 : 3;
      pixel(art, px, py, py >= base - up - 3 ? mix(step(STONE, row === 0 ? 4 : 3), NIGHT_SHADE, 0.5) : log(t, 0.5));
    }
  }
  for (let v = 0; v < 13; v++) {
    for (let u = 11; u < 23; u++) {
      const px = x1 + u;
      const py = top + 9 + v - lift(px);
      const frameOf = u === 11 || u === 22 || v === 0 || v === 12 || u === 17 || v === 6;
      pixel(art, px, py, frameOf ? log(1, 0.5) : v > 7 ? 0xffe89a : WARM);
    }
  }
  // The ends of the logs of the front wall stand out at the corner.
  for (let py = top + 2; py < base - 4; py += 8) {
    rect(art, x1 - 1, py, 3, 3, mix(0xc39a63, MOONLIT, 0.3));
    pixel(art, x1, py + 1, mix(0x8a5a2b, MOONLIT, 0.3));
  }

  // The front wall: logs four rows tall, each lit on top, with a stone foot.
  rect(art, x0, top, x1 - x0, base - top, (px, py) => {
    const row = (py - top) % 4;
    if (py >= base - 3) return mix(step(STONE, py === base - 3 ? 5 : (px + py * 3) % 7 === 0 ? 2 : 4), MOONLIT, 0.25);
    const knot = hash(px >> 3, (py - top) >> 2, 91) < 0.07 && row === 1;
    return log(row === 0 ? 5 : row === 3 ? 1 : knot ? 3 : 4, px > x1 - 8 ? 0.12 : 0);
  });
  for (let py = top + 5; py < base - 4; py += 8) {
    rect(art, x0 - 1, py, 3, 3, mix(0xc39a63, MOONLIT, 0.3));
    pixel(art, x0, py + 1, mix(0x8a5a2b, MOONLIT, 0.3));
  }
  // The shadow of the eave on the wall.
  recolor(art, x0, top, x1 - x0, 5, (c, _px, py) => mix(c, NIGHT_SHADE, py < top + 3 ? 0.5 : 0.25));

  // The windows, with green shutters.
  for (const [wx, ww] of [[185, 12], [240, 20]] as const) {
    const wy = 228;
    for (const sx of [wx - 4, wx + ww + 1]) rect(art, sx, wy - 1, 3, 16, (_px, py) => mix(py % 2 === 0 ? PINE[3]! : PINE[2]!, MOONLIT, 0.25));
    litWindow(art, wx, wy, ww, 14);
  }

  // The door: planks, a frame, a small window that glows, the wreath, and a lantern beside it.
  const { x: dx, y: dy, width: dw, height: dh } = DOOR;
  rect(art, dx - 2, dy - 2, dw + 4, dh + 2, log(1, 0.25));
  rect(art, dx, dy, dw, dh, (px, py) => ((px - dx) % 4 === 3 ? DOOR_WOOD[0] : py < dy + 2 ? DOOR_WOOD[0] : px < dx + 8 ? DOOR_WOOD[2] : DOOR_WOOD[1]));
  hline(art, dx, dy + dh - 9, dw, DOOR_WOOD[0]);
  rect(art, dx + 13, dy + 20, 2, 3, PALETTE.gold);
  pixel(art, dx + 13, dy + 20, PALETTE.goldLight);
  // The wreath: a ring of pine with a red bow and berries.
  stamp(
    art,
    dx + 3,
    dy + 5,
    ['...gGGg....', '.gGGgGGGg..', '.GGg..gGGg.', 'gGg....gGG.', 'GGg....gGg.', 'gGG....gGG.', '.GGg..gGg..', '.gGGrRGGg..', '..grRRRrg..', '...rR.Rr...', '...r...r...'],
    { g: PINE[2]!, G: PINE[4]!, r: PALETTE.redDark, R: PALETTE.red },
  );
  for (const [bx, by] of [[4, 6], [10, 7], [4, 11], [11, 10]] as const) pixel(art, dx + bx, dy + by, PALETTE.redLight);
  // The lantern.
  stamp(art, dx + dw + 5, dy + 8, ['.kkk.', 'kkkkk', '.yYy.', '.YWY.', '.yYy.', 'kkkkk'], { k: 0x1c1b25, y: WARM, Y: 0xffe89a, W: 0xffffff });
  recolor(art, dx + dw + 2, dy + 5, 11, 14, (c) => (c === 0x1c1b25 || c === WARM || c === 0xffe89a || c === 0xffffff ? c : mix(c, WARM, 0.22)));
  // The step, with snow on it.
  rect(art, dx - 5, base - 2, dw + 10, 4, (_px, py) => (py === base - 2 ? SNOWS[5]! : py === base - 1 ? SNOWS[4]! : mix(step(STONE, 3), MOONLIT, 0.3)));

  // The roof: thick snow, bright along the ridge under the moon, with a lip over the eave.
  const eave = top + 2;
  const e0 = x0 - 6;
  const e1 = x1 + 5;
  const r0 = x0 + backX / 2 - 6;
  const r1 = apexX + 5;
  polygon(art, [[r0, ridgeY - 2], [r1, ridgeY - 2], [e1, eave], [e0, eave]], (px, py) => {
    const k = (py - (ridgeY - 2)) / (eave - ridgeY + 2);
    // Short crests of drifted snow, a little lighter than the snow round them.
    const crest = (py - ridgeY) % 7 === 3 && hash(px >> 4, py, 95) < 0.5 && (px >> 1) % 8 < 6;
    const t = k < 0.1 ? 5 : k < 0.5 ? 4 : 3;
    return SNOWS[Math.min(5, t + (crest ? 1 : 0))]!;
  });
  // The lip of snow over the eave: lumps, a dark underside, and icicles.
  for (let px = e0; px < e1; px++) {
    const lump = Math.floor(hash(px >> 2, 5, 92) * 3);
    for (let j = 0; j <= lump + 1; j++) pixel(art, px, eave + j, j === lump + 1 ? SNOWS[1]! : SNOWS[4]!);
    if (hash(px, 9, 93) < 0.16 && Math.abs(px - (DOOR.x + 8)) > 12) vline(art, px, eave + lump + 2, 1 + Math.floor(hash(px, 7, 94) * 3), 0xcfeaf7);
  }
  // The edge of the roof over the gable: the thickness of the snow, in shade.
  polygon(art, [[e1, eave], [r1, ridgeY - 2], [r1 + 2, ridgeY - 1], [e1 + 2, eave + 3]], SNOWS[2]!);
  polygon(art, [[r1, ridgeY - 2], [r1 + 2, ridgeY - 1], [x1 + backX + 5, top - backY + 3], [x1 + backX + 3, top - backY + 1]], SNOWS[3]!);
  hline(art, r0, ridgeY - 3, r1 - r0 + 1, SNOWS[5]!);
  // The dark wood of the rake under the snow, on the gable.
  line(art, x1 + 2, top + 2, apexX + 2, ridgeY + 3, log(0, 0.6));
  line(art, x1 + 2, top + 3, apexX + 2, ridgeY + 4, log(0, 0.6));

  // The chimney: stone, with a cap of snow and its shade on the right.
  const cx = CHIMNEY.x - 6;
  const cy = CHIMNEY.y;
  rect(art, cx, cy, 13, 30, (px, py) => {
    const stone = (py + (((px - cx) >> 2) % 2) * 2) % 5 === 0 || (px - cx + ((py / 5) | 0) * 3) % 7 === 0;
    const t = px > cx + 9 ? 2 : px < cx + 2 ? 5 : 4;
    return mix(step(STONE, stone ? t - 2 : t), MOONLIT, 0.3);
  });
  rect(art, cx - 1, cy - 2, 15, 3, (px, py) => (py === cy ? SNOWS[2]! : px > cx + 10 ? SNOWS[3]! : SNOWS[5]!));
  rect(art, cx + 3, cy - 3, 7, 1, 0x1c1b25);
  // The snow of the roof lies against its foot.
  for (let px = cx - 2; px < cx + 15; px++) pixel(art, px, cy + 30 - (px < cx + 2 || px > cx + 11 ? 0 : 1), SNOWS[5]!);
  recolor(art, cx + 13, cy + 8, 10, 24, (c, px, py) => (px - cx - 13 < (py - cy - 8) * 0.4 && c !== SNOWS[1] ? mix(c, SNOWS[1]!, 0.6) : c));
}
