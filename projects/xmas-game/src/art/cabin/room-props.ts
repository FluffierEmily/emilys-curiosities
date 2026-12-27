// The things round the fireplace wall: the window on the night, the firewood, the Christmas
// tree with its presents, and the trusses of the roof.
import { circle, hash, hline, mix, pixel, polygon, rect, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { BEAM, CAM, INK, NIGHT, PINE, ROOM, SNOWS, project, recolor, stamp, step } from './kit.ts';

/** The glass of the window in the back wall: snow falls behind it. */
export const WINDOW = { x: 146, y: 137, width: 27, height: 37 } as const;
/** The lights of the tree: where each bulb sits, and its color when it is lit. */
export const TREE_LIGHTS: { x: number; y: number; color: number }[] = [];
/** The lights that hang under the far beam. */
export const BEAM_LIGHTS: { x: number; y: number; color: number }[] = [];

const BULBS = [0xffe89a, 0xff7a5c, 0x8fd0ff, 0xffe89a, 0x9be07a] as const;
const CUT = [0x5c3a1c, 0x8a5a2b, 0xb98a52, 0xdcb478] as const;

/** The window in the back wall: pines and a hill under the moon, a wooden frame, and red curtains. */
export function drawWindow(art: PixelArt): void {
  const { x, y, width: w, height: h } = WINDOW;
  // The frame, and the wall in its shade.
  rect(art, x - 3, y - 3, w + 6, h + 7, step(BEAM, 2));
  hline(art, x - 3, y - 3, w + 6, step(BEAM, 4));
  vline(art, x + w + 2, y - 3, h + 7, step(BEAM, 4));
  vline(art, x - 3, y - 3, h + 7, step(BEAM, 1));
  // The night: sky, a far hill, and pines in snow.
  rect(art, x, y, w, h, (px, py) => {
    const row = py - y;
    const hill = 25 + Math.round(Math.sin((px - x) / 9) * 2 + (px - x) / 12);
    if (row >= hill) return row === hill ? SNOWS[4]! : row > hill + 6 ? SNOWS[2]! : SNOWS[3]!;
    return row < 12 ? NIGHT[1]! : row < 20 ? NIGHT[2]! : NIGHT[3]!;
  });
  for (const [sx, sy] of [[5, 3], [11, 8], [23, 3], [24, 11], [13, 2], [8, 13]] as const) pixel(art, x + sx, y + sy, SNOWS[4]!);
  // The moon, low over the trees.
  circle(art, x + 16, y + 5, 6, 0xf6f0d2);
  pixel(art, x + 18, y + 7, 0xd9d2b0);
  pixel(art, x + 19, y + 9, 0xd9d2b0);
  for (const [tx, tall] of [[5, 15], [10, 10], [22, 17], [15, 8]] as const) {
    for (let j = 0; j < tall; j++) {
      const half = Math.floor((j * 0.38) % 3) + Math.floor(j / 4);
      for (let i = -half; i <= half; i++) {
        const py = y + 27 - tall + j + Math.round((tx - 14) / 10);
        if (x + tx + i >= x && x + tx + i < x + w) pixel(art, x + tx + i, py, j % 4 === 0 && i <= 0 ? SNOWS[3]! : i < 0 ? PINE[1]! : PINE[0]!);
      }
    }
  }
  // The cross of the window, the sill with snow outside, and frost in the corners.
  vline(art, x + 13, y, h, step(BEAM, 2));
  hline(art, x, y + 17, w, step(BEAM, 2));
  hline(art, x, y + h - 1, w, SNOWS[5]!);
  hline(art, x + 2, y + h - 2, 9, SNOWS[5]!);
  hline(art, x + 17, y + h - 2, 6, SNOWS[5]!);
  for (const [fx, fy] of [[6, 0], [7, 0], [6, 1], [w - 5, 0], [14, 18], [15, 18], [14, 19], [6, 18]] as const) pixel(art, x + fx, y + fy, SNOWS[3]!);
  rect(art, x - 5, y + h + 3, w + 10, 2, (_px, py) => step(BEAM, py === y + h + 3 ? 5 : 3));
  // The curtains: red, drawn to both sides, with a rod.
  hline(art, x - 5, y - 6, w + 10, step(BEAM, 1));
  for (const side of [0, 1]) {
    const cx = side === 0 ? x - 4 : x + w - 2;
    rect(art, cx, y - 5, 6, h + 4, (px, py) => {
      const fold = (px - cx + (side === 0 ? 0 : 1)) % 3;
      const lit = side === 1 ? 1 : 0;
      if (py > y + h - 6 && (px - cx + py) % 7 === 0) return 0x4d1420;
      return fold === 0 ? 0x4d1420 : fold === 1 ? (lit ? 0xb8433a : 0x8e2a2a) : lit ? 0x8e2a2a : 0x6b1a26;
    });
    // The tie.
    hline(art, cx, y + 22, 6, PALETTE.goldDark);
  }
}

/** The firewood under the window: round ends, lit from the fire. */
export function drawFirewood(art: PixelArt): void {
  const left = 141;
  const foot = 216;
  recolor(art, left - 1, foot, 36, 3, (c) => mix(c, INK, 0.45));
  for (let row = 0; row < 4; row++) {
    const count = 6 - (row > 1 ? row - 1 : 0);
    for (let i = 0; i < count; i++) {
      const lx = left + i * 6 + (row % 2) * 3 + (row > 1 ? (row - 1) * 3 : 0);
      const ly = foot - 6 - row * 5;
      const warm = i >= count - 2 ? 1 : 0;
      circle(art, lx, ly, 6, step(BEAM, 1));
      circle(art, lx + 1, ly + 1, 4, CUT[1 + warm]!);
      pixel(art, lx + 2, ly + 2, CUT[0]!);
      pixel(art, lx + 3, ly + 1, CUT[2 + warm]!);
      pixel(art, lx + 4, ly + 2, CUT[2 + warm]!);
    }
  }
}

/** A wrapped present: a box seen a little from above, with a ribbon round it. */
function present(art: PixelArt, x: number, y: number, w: number, h: number, paper: number, ribbon: number): void {
  recolor(art, x + 2, y + h, w + 2, 2, (c) => mix(c, INK, 0.4));
  rect(art, x, y, w, 3, mix(paper, 0xffffff, 0.25));
  rect(art, x, y + 3, w, h - 3, (px) => (px < x + 2 ? mix(paper, 0xffffff, 0.12) : px >= x + w - 2 ? mix(paper, INK, 0.45) : mix(paper, INK, 0.15)));
  hline(art, x, y + 3, w, mix(paper, INK, 0.35));
  const mid = x + Math.floor(w / 2) - 1;
  rect(art, mid, y, 2, h, (_px, py) => (py < y + 3 ? mix(ribbon, 0xffffff, 0.3) : ribbon));
  stamp(art, mid - 2, y - 2, ['rr..rr', '.rrrr.'], { r: mix(ribbon, 0xffffff, 0.2) });
}

/** The Christmas tree in the right corner, its star, its baubles, and the presents under it. */
export function drawTree(art: PixelArt): void {
  TREE_LIGHTS.length = 0;
  const cx = 285;
  const top = 146;
  const foot = 222;
  // Its shadow on the floor and in the corner behind it.
  recolor(art, cx - 16, foot - 2, 46, 9, (c, px, py) => (Math.abs(px - cx - 8) / 22 + Math.abs(py - foot - 2) / 5 < 1 ? mix(c, INK, 0.5) : c));
  recolor(art, cx + 2, top + 10, 30, foot - top - 10, (c, px, py) => (px - cx < 6 + (py - top) * 0.36 ? mix(c, INK, 0.4) : c));
  // The trunk, and a red skirt round it.
  rect(art, cx - 2, foot - 6, 4, 7, (px) => step(BEAM, px < cx ? 3 : 1));
  for (let py = foot - 1; py < foot + 4; py++) {
    const half = 9 + (py - foot) * 3;
    for (let px = cx - half; px <= cx + half; px++) pixel(art, px, py, px < cx - 2 ? 0xb8433a : (px + py) % 6 === 0 ? 0x4d1420 : 0x8e2a2a);
  }
  hline(art, cx - 18, foot + 4, 37, 0xe8d9b5);

  // Six tiers of boughs, each wider than the one above, lit from the fire on the left.
  const tiers = 6;
  for (let t = 0; t < tiers; t++) {
    const y0 = top + Math.round((t * (foot - 8 - top)) / tiers) - (t === 0 ? 0 : 3);
    const y1 = top + Math.round(((t + 1) * (foot - 8 - top)) / tiers);
    const half0 = 1 + t * 3;
    const half1 = 6 + t * 3.6;
    for (let py = y0; py <= y1 + 2; py++) {
      const k = Math.min(1, (py - y0) / (y1 - y0));
      const half = Math.round(half0 + (half1 - half0) * k);
      for (let px = cx - half; px <= cx + half; px++) {
        // The lower edge hangs in tips.
        if (py > y1 && (px + t * 2) % 4 > 1 - (py - y1 - 1)) continue;
        if (py === y1 && (px + t * 2) % 4 === 3) continue;
        const u = (px - cx) / (half + 0.5);
        const under = t > 0 && py - y0 < 3 && Math.abs(px - cx) < half0 + 2;
        let tone = u < -0.45 ? 4 : u < 0.25 ? 3 : 2;
        if (under) tone = 1;
        else if (py >= y1 - 1 && u < 0.1) tone += 1;
        // Needles: short dark strokes, two pixels each, in rows.
        else if ((py - y0) % 3 === 1 && ((px + t * 3) % 7 === 0 || (px + t * 3) % 7 === 1)) tone -= 1;
        if (Math.abs(u) > 0.9 && u > 0) tone = 1;
        pixel(art, px, py, step(PINE, tone));
      }
    }
  }
  // The star.
  stamp(art, cx - 3, top - 6, ['...y...', '..yYy..', 'yyYWYyy', '.yYYYy.', '.yy.yy.'], { y: PALETTE.gold, Y: PALETTE.goldLight, W: 0xffffff });

  // Tinsel in three bows, baubles, and the unlit bulbs of the lights.
  for (const [ty, half, sag] of [[164, 9, 3], [184, 16, 4], [204, 23, 5]] as const) {
    for (let i = -half; i <= half; i++) {
      const py = ty + Math.round(sag * (1 - (i / half) ** 2)) + Math.round(i * 0.25);
      if ((i + half) % 2 === 0) pixel(art, cx + i, py, i < 0 ? PALETTE.goldLight : PALETTE.goldDark);
    }
  }
  const baubles: [number, number, number][] = [
    [-4, 159, PALETTE.red], [5, 171, 0x3d7fc4], [-9, 177, PALETTE.gold], [2, 186, PALETTE.red], [-14, 194, 0x3d7fc4],
    [11, 196, PALETTE.gold], [-5, 203, PALETTE.red], [16, 209, PALETTE.red], [-19, 211, PALETTE.gold], [6, 212, 0x3d7fc4],
  ];
  for (const [bx, by, color] of baubles) {
    rect(art, cx + bx, by, 3, 3, color);
    pixel(art, cx + bx, by, mix(color, 0xffffff, 0.6));
    pixel(art, cx + bx + 2, by + 2, mix(color, INK, 0.5));
    pixel(art, cx + bx + 2, by, mix(color, INK, 0.2));
  }
  const bulbs: [number, number][] = [
    [0, 155], [-5, 166], [6, 163], [-2, 174], [9, 180], [-11, 185], [3, 193], [-7, 191], [14, 189],
    [-16, 202], [0, 200], [10, 204], [-11, 208], [19, 203], [-3, 210], [-22, 207], [13, 213],
  ];
  bulbs.forEach(([bx, by], i) => {
    const color = BULBS[i % BULBS.length]!;
    pixel(art, cx + bx, by, mix(color, PINE[1]!, 0.55));
    TREE_LIGHTS.push({ x: cx + bx, y: by, color });
  });

  // The presents.
  present(art, 258, 213, 13, 12, 0xb8433a, PALETTE.gold);
  present(art, 298, 216, 12, 10, 0x2f6e3b, 0xe8d9b5);
  present(art, 271, 219, 10, 8, 0xe8d9b5, PALETTE.red);
  present(art, 286, 222, 9, 7, 0x3d7fc4, PALETTE.goldLight);
}

/** The trusses of the roof: a ridge beam, two purlins, and three trusses from the far one to the near one. */
export function drawTrusses(art: PixelArt): void {
  BEAM_LIGHTS.length = 0;
  const p = project;
  const roofAt = (x: number) => ROOM.ridge - (Math.abs(x) / ROOM.halfW) * (ROOM.ridge - ROOM.eave);
  // The beams that run to the fireplace wall: we see them from below, in the light of the fire.
  const along = (x: number, y: number, wide: number, tone: number) => {
    const [a0, ay] = p(x - wide / 2, y, ROOM.depth);
    const [a1] = p(x + wide / 2, y, ROOM.depth);
    const [b0, by] = p(x - wide / 2, y, 0.5);
    const [b1] = p(x + wide / 2, y, 0.5);
    polygon(art, [[a0, ay], [a1, ay], [b1, by], [b0, by]], (_px, py) => step(BEAM, tone - (ay - py) / 30));
    // The side that we see is dark.
    const [c0, cy] = p(x + (x > 0 ? -1 : 1) * (wide / 2), y + 0.2, ROOM.depth);
    const [d0, dy] = p(x + (x > 0 ? -1 : 1) * (wide / 2), y + 0.2, 0.5);
    if (x !== 0) polygon(art, [[x > 0 ? a0 : a1, ay], [c0, cy], [d0, dy], [x > 0 ? b0 : b1, by]], step(BEAM, 1));
  };
  along(0, ROOM.ridge - 0.22, 0.2, 3.6);
  along(-1.25, roofAt(1.25) - 0.16, 0.14, 3);
  along(1.25, roofAt(1.25) - 0.16, 0.14, 3);

  for (const z of [4.2, 2.6, 1.6]) {
    const s = CAM.f / z;
    const far = CAM.f / (z + 0.2);
    const near = Math.min(1, z / 4.2);
    // The rafters under the roof, and the struts from the foot of the king post.
    for (const side of [-1, 1]) {
      polygon(art, [p(side * 2.5, ROOM.eave, z), p(0, ROOM.ridge, z), p(0, ROOM.ridge - 0.26, z), p(side * 2.07, ROOM.eave, z)], step(BEAM, 1 + near));
      polygon(art, [p(side * 2.07, ROOM.eave, z), p(0, ROOM.ridge - 0.26, z), p(0, ROOM.ridge - 0.32, z), p(side * 1.97, ROOM.eave, z)], step(BEAM, 2 + near * 2));
      polygon(art, [p(side * 0.08, 3.95, z), p(side * 1.2, 4.42, z), p(side * 1.34, 4.34, z), p(side * 0.08, 3.8, z)], step(BEAM, 1 + near));
    }
    // The king post.
    const [kx0, ky0] = p(-0.09, ROOM.ridge - 0.2, z);
    const [kx1, ky1] = p(0.09, ROOM.eave + 0.2, z);
    rect(art, Math.round(kx0), Math.round(ky0), Math.round(kx1 - kx0), Math.round(ky1 - ky0), (px) => step(BEAM, px === Math.round(kx0) ? 3 : 1 + near));
    // The tie beam: its dark face toward us, and its underside in the light of the fire.
    const x0 = Math.round(CAM.cx - 2.5 * s);
    const x1 = Math.round(CAM.cx + 2.5 * s);
    const faceTop = Math.round(CAM.vy - (ROOM.eave + 0.22 - CAM.h) * s);
    const faceLow = Math.round(CAM.vy - (ROOM.eave - CAM.h) * s);
    const under = Math.round(CAM.vy - (ROOM.eave - CAM.h) * far);
    rect(art, x0, faceTop, x1 - x0, faceLow - faceTop, (px, py) => {
      if (py === faceTop) return step(BEAM, 1);
      const grain = hash(px >> 4, py >> (z < 2 ? 2 : 1), 61 + Math.round(z * 10)) < 0.18;
      return step(BEAM, (grain ? 1 : 2) + (py > faceLow - 3 ? 1 : 0) - (z < 2 ? 0.6 : 0));
    });
    polygon(art, [[x0, faceLow], [x1, faceLow], [CAM.cx + 2.5 * far, under], [CAM.cx - 2.5 * far, under]], (px) => {
      const d = Math.abs(px - CAM.cx) / (2.5 * s);
      return step(BEAM, 5.2 - d * d * 3 - (z < 4 ? 0.8 : 0));
    });
  }

  // A string of lights hangs in bows under the far beam.
  const sy = Math.round(CAM.vy - (ROOM.eave - CAM.h) * (CAM.f / 4.4)) + 1;
  for (let px = 118; px <= 322; px++) {
    const u = ((px - 118) % 34) / 34;
    const py = sy + Math.round(5 * (1 - (2 * u - 1) ** 2));
    pixel(art, px, py, INK);
    if ((px - 118) % 34 === 0) pixel(art, px, py - 1, INK);
    if ((px - 118) % 8 === 4) {
      const color = BULBS[Math.floor((px - 118) / 8) % BULBS.length]!;
      pixel(art, px, py + 1, mix(color, INK, 0.35));
      BEAM_LIGHTS.push({ x: px, y: py + 1, color });
    }
  }
}
