// What a wide screen sees at the sides, and a tall screen below: the bookshelf on the left
// wall, the window and the bench on the right wall, the side table with its lantern, the throw
// over the back of the couch, and the basket behind it.
import { ellipse, hash, hline, mix, pixel, polygon, rect, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { BEAM, CAM, INK, NIGHT, PINE, SNOWS, project, recolor, stamp, step } from './kit.ts';
import { SOFA } from './room-couch.ts';

/** A box inside the glass of the window in the right wall: snow falls behind it. */
export const SIDE_WINDOW = { x: 339, y: 148, width: 23, height: 42 } as const;

const SPINES = [0x7f1826, 0x2f6e3b, 0x304a7e, 0xa66d33, 0xc0a987, 0x5c3822, 0x8e2a2a, 0x1f4f33, 0x6c4226, 0x4a6aa2] as const;

/** The world place of a pixel on a wall that stands at `x` and runs into the room. */
function onWall(px: number, py: number, x: number): { z: number; y: number } {
  const s = (px + 0.5 - CAM.cx) / x;
  return { z: CAM.f / s, y: CAM.h - (py + 0.5 - CAM.vy) / s };
}

/** The bookshelf on the left wall: five shelves of books, lighter toward the fire. */
export function drawBookshelf(art: PixelArt): void {
  const face = -2.18;
  const z0 = 2.7;
  const z1 = 3.92;
  const tall = 2.05;
  const p = project;
  // The end toward the camera, and the top.
  polygon(art, [p(-2.5, tall, z0), p(face, tall, z0), p(face, 0, z0), p(-2.5, 0, z0)], (px) => step(BEAM, px % 7 === 0 ? 0 : 1));
  polygon(art, [p(-2.5, tall, z0), p(face, tall, z0), p(face, tall, z1), p(-2.5, tall, z1)], step(BEAM, 3));
  const [x0] = p(face, 0, z0);
  const [x1] = p(face, 0, z1);
  for (let px = Math.round(x0); px < Math.round(x1); px++) {
    for (let py = 140; py < 310; py++) {
      const { z, y } = onWall(px, py, face);
      if (y < 0 || y > tall || z < z0 || z > z1) continue;
      const light = 0.5 + (z - z0) * 0.32;
      const shelf = Math.floor((y - 0.06) / 0.4);
      const inShelf = y - 0.06 - shelf * 0.4;
      let c: number;
      if (z < z0 + 0.05 || z > z1 - 0.05 || y < 0.06 || inShelf > 0.355 || y > tall - 0.03) {
        // The boards: lit on their edge toward the fire.
        c = step(BEAM, 2 + light * 2.4);
      } else {
        // Books of different width and height, and here and there a gap.
        const slot = Math.floor((z - z0) / 0.052 + hash(shelf, 3, 71) * 3);
        const kind = hash(slot, shelf, 72);
        const height = 0.2 + hash(slot, shelf, 73) * 0.13;
        const gap = hash(Math.floor(slot / 5), shelf, 74) < 0.22 && slot % 5 > 2;
        if (gap || inShelf > height) c = step(BEAM, 0.6);
        else {
          const spine = SPINES[Math.floor(kind * SPINES.length)]!;
          const band = inShelf > height - 0.05 && inShelf < height - 0.025 && kind > 0.4;
          c = mix(band ? PALETTE.goldDark : spine, INK, 0.62 - light * 0.42);
        }
      }
      pixel(art, px, py, c);
    }
  }
  // A dark line where one book ends and the next begins, and under each shelf.
  for (let px = Math.round(x0); px < Math.round(x1) - 1; px++) {
    for (let py = 140; py < 310; py++) {
      const a = onWall(px, py, face);
      const b = onWall(px + 1, py, face);
      if (a.y < 0.1 || a.y > tall - 0.05 || a.z < z0 + 0.05 || b.z > z1 - 0.05) continue;
      const shelf = Math.floor((a.y - 0.06) / 0.4);
      const shift = hash(shelf, 3, 71) * 3;
      if (Math.floor((a.z - z0) / 0.052 + shift) !== Math.floor((b.z - z0) / 0.052 + shift) && a.y - 0.06 - shelf * 0.4 < 0.2) pixel(art, px, py, step(BEAM, 0.4));
    }
  }
  // Its shadow on the floor.
  const [fx0, fy0] = p(face, 0, z0);
  const [fx1, fy1] = p(face, 0, z1);
  polygon(art, [[fx0, fy0], [fx1, fy1], [fx1 + 4, fy1 + 1], [fx0 + 9, fy0 + 2]], step(BEAM, 0));
}

/** The right wall: a window on the night with the same frame and red curtains as the other, and a chest under it. */
export function drawRightWall(art: PixelArt): void {
  const wall = 2.5;
  const z0 = 2.95;
  const z1 = 4.05;
  const y0 = 1.2;
  const y1 = 2.3;
  for (let px = 318; px < 392; px++) {
    for (let py = 126; py < 236; py++) {
      const { z, y } = onWall(px, py, wall);
      const u = (z - z0) / (z1 - z0);
      const v = (y - y0) / (y1 - y0);
      if (u < -0.14 || u > 1.14 || v < -0.16 || v > 1.17) continue;
      let c: number;
      const curtain = (u > -0.1 && u < 0.17) || (u > 0.83 && u < 1.1);
      if (v > 1.12) c = step(BEAM, 1);
      else if (curtain && v > -0.1) {
        // The curtains: red, in folds, each held by a tie. The one toward the fire is lighter.
        const fold = (((px + Math.floor(py / 9)) % 3) + 3) % 3;
        const lit = u > 0.5 ? 1 : 0;
        if (v > 0.4 && v < 0.46) c = PALETTE.goldDark;
        else c = fold === 0 ? 0x4d1420 : fold === 1 ? (lit ? 0xb8433a : 0x8e2a2a) : lit ? 0x8e2a2a : 0x6b1a26;
      } else if (v < -0.07) {
        // The sill.
        if (u < -0.1 || u > 1.1) continue;
        c = step(BEAM, v > -0.12 ? 5 : 3);
      } else if (u < -0.07 || u > 1.07 || v > 1.07) continue;
      else if (u < 0 || u > 1 || v < 0 || v > 1) c = step(BEAM, u > 1 || v > 1 ? 4 : 2);
      else if (Math.abs(u - 0.5) < 0.035 || Math.abs(v - 0.5) < 0.035) c = step(BEAM, 2);
      else {
        // The night: three pines with snow on them against the sky, a far hill, and snow on the sill.
        c = v > 0.62 ? NIGHT[1]! : NIGHT[2]!;
        if (v < 0.3 + Math.sin(u * 5) * 0.04) c = v > 0.26 + Math.sin(u * 5) * 0.04 ? SNOWS[4]! : SNOWS[2]!;
        for (const [mid, tip, half] of [[0.3, 0.84, 0.13], [0.55, 0.62, 0.1], [0.74, 0.9, 0.12]] as const) {
          if (v < 0.2 || v > tip || Math.abs(u - mid) > (half * (tip - v)) / (tip - 0.2)) continue;
          c = u < mid && Math.floor(v * 11) % 3 === 0 ? SNOWS[3]! : u < mid ? PINE[1]! : PINE[0]!;
        }
        if (v < 0.06) c = SNOWS[5]!;
      }
      pixel(art, px, py, c);
    }
  }

  // The chest under the window: planks, two iron bands, a lid, and a brass lock, lit by the fire.
  const p = project;
  const bx = 2.02;
  const top = 0.52;
  const b0 = 3.05;
  const b1 = 3.95;
  const band = (z: number) => Math.abs(z - b0 - 0.17) < 0.035 || Math.abs(z - b1 + 0.17) < 0.035;
  // Its shadow on the floor.
  const [sx0, sy0] = p(bx, 0, b0);
  const [sx1, sy1] = p(bx, 0, b1);
  polygon(art, [[sx0, sy0], [sx1, sy1], [sx1 - 6, sy1 + 1], [sx0 - 12, sy0 + 3]], step(BEAM, 0));
  const lidY = Math.round(p(bx, top - 0.13, b0)[1]);
  polygon(art, [p(bx, top, b0), p(wall, top, b0), p(wall, 0, b0), p(bx, 0, b0)], (px, py) =>
    py === lidY ? step(BEAM, 0) : step(BEAM, (px - Math.round(sx0)) % 6 === 5 ? 1 : 2),
  );
  polygon(art, [p(bx, top, b0), p(bx, top, b1), p(bx, 0, b1), p(bx, 0, b0)], (px, py) => {
    const { z, y } = onWall(px, py, bx);
    const light = 3.4 + (z - b0) * 1.6;
    if (band(z)) return 0x2d2b36;
    if (Math.abs(z - (b0 + b1) / 2) < 0.045 && y > top - 0.24 && y < top - 0.08) return y > top - 0.16 ? PALETTE.goldLight : PALETTE.goldDark;
    if (y > top - 0.03) return step(BEAM, light + 1.4);
    if (y < top - 0.115 && y > top - 0.15) return step(BEAM, 0.6);
    if (y < 0.05) return step(BEAM, 1);
    return step(BEAM, ((z - b0) / 0.15) % 1 < 0.1 ? light - 1.4 : light);
  });
  polygon(art, [p(bx, top, b0), p(wall, top, b0), p(wall, top, b1), p(bx, top, b1)], (px, py) => {
    // The lid, seen from above.
    const s = (py + 0.5 - CAM.vy) / (CAM.h - top);
    const z = CAM.f / s;
    return band(z) ? 0x44414c : step(BEAM, 4.6 + (z - b0) * 1.2 - (px - sx0 > 26 ? 1 : 0));
  });
}

/** The side table to the left of the couch: a lantern with a candle, and two books. */
export function drawSideTable(art: PixelArt): { x: number; y: number } {
  const [cx, topY] = project(-1.52, 0.56, 2.95);
  const [, floorY] = project(-1.52, 0, 2.95);
  const x = Math.round(cx);
  const y = Math.round(topY);
  recolor(art, x - 16, Math.round(floorY) - 3, 30, 8, (c, px, py) => (Math.abs(px - x + 3) / 14 + Math.abs(py - floorY - 1) / 4 < 1 ? mix(c, INK, 0.5) : c));
  rect(art, x - 1, y + 4, 3, Math.round(floorY) - y - 5, (px) => step(BEAM, px === x + 1 ? 4 : 2));
  hline(art, x - 6, Math.round(floorY) - 1, 13, step(BEAM, 2));
  ellipse(art, x - 14, y - 5, 28, 10, (px, py) => step(BEAM, py < y - 3 ? 5 : px > x ? 4.4 : 3.6));
  hline(art, x - 13, y + 3, 26, step(BEAM, 2));
  hline(art, x - 10, y + 4, 20, step(BEAM, 1));
  // Two books, and the lantern.
  rect(art, x - 11, y - 3, 10, 3, (_px, py) => (py === y - 3 ? 0x4a6aa2 : py === y - 2 ? 0xe8d9b5 : 0x304a7e));
  rect(art, x - 10, y - 6, 9, 3, (_px, py) => (py === y - 6 ? 0xb8433a : py === y - 5 ? 0xe8d9b5 : 0x7f1826));
  stamp(
    art,
    x + 2,
    y - 14,
    ['..kkk..', '.kkkkk.', '.k.w.k.', '.kwyWk.', '.kyYyk.', '.kyYyk.', '.kwyWk.', 'kkkkkkk', '.kkkkk.'],
    { k: 0x1c1b25, w: 0xffc060, y: 0xffe89a, Y: 0xffffff, W: 0xff9440 },
  );
  pixel(art, x + 5, y - 15, 0x44414c);
  return { x: x + 5, y: y - 9 };
}

/** The knitted throw that hangs over the back of the couch at its left. */
export function drawThrow(art: PixelArt): void {
  const [x0, edge] = project(-0.92, SOFA.top, SOFA.rest);
  const [x1] = project(-0.42, SOFA.top, SOFA.rest);
  const [b0, lip] = project(-0.92, SOFA.top, SOFA.back);
  const [b1] = project(-0.42, SOFA.top, SOFA.back);
  const knit = (px: number, py: number, light: number): number => {
    const row = (py + Math.floor(px / 2)) % 4;
    const base = light > 1 ? 0xe8d9b5 : light > 0 ? 0xbfb295 : 0x8a8782;
    return row === 0 ? mix(base, INK, 0.25) : base;
  };
  // Over the top of the back, and down the back of the couch, with a red band and a fringe.
  polygon(art, [[x0, edge], [x1, edge], [b1, lip], [b0, lip]], (px, py) => (py === Math.round(edge) ? 0xfff2d0 : knit(px, py, 2)));
  const low = Math.round(lip) + 24;
  for (let px = Math.round(b0); px < Math.round(b1); px++) {
    const sway = Math.round(Math.sin((px - b0) / 6) * 1.5);
    for (let py = Math.round(lip); py < low + sway; py++) {
      const down = py - Math.round(lip);
      const band = low + sway - py;
      const c = band > 4 && band < 8 ? (band === 6 ? 0x8e2a2a : 0x6b1a26) : knit(px, py, down < 2 ? 1 : 0);
      pixel(art, px, py, px === Math.round(b0) || px === Math.round(b1) - 1 ? mix(c, INK, 0.35) : c);
    }
    if (px % 2 === 0) for (let j = 0; j < 3; j++) pixel(art, px, low + sway + j, 0x8a8782);
  }
  recolor(art, Math.round(b1), Math.round(lip) + 1, 3, 23, (c) => mix(c, INK, 0.3));
}

/** Behind the couch, in its shadow: a basket of wool, a ball of yarn that has rolled away, and a toy mouse. */
export function drawBehind(art: PixelArt): void {
  const [bx, by] = project(-0.42, 0, 1.78);
  const x = Math.round(bx);
  const foot = Math.round(by);
  recolor(art, x - 28, foot - 6, 60, 12, (c, px, py) => (Math.abs(px - x) / 28 + Math.abs(py - foot) / 6 < 1 ? mix(c, INK, 0.55) : c));
  // The basket: woven, wider at the top.
  for (let py = foot - 24; py <= foot; py++) {
    const k = (foot - py) / 24;
    const half = Math.round(18 + k * 6);
    for (let px = x - half; px <= x + half; px++) {
      const weave = (Math.floor((px - x + 40) / 3) + Math.floor((py - foot + 40) / 2)) % 2 === 0;
      const side = px > x + half - 4 ? -1 : px < x - half + 3 ? -0.5 : 0;
      pixel(art, px, py, step(BEAM, (weave ? 3 : 2) + side + (k > 0.9 ? 1 : 0)));
    }
  }
  ellipse(art, x - 24, foot - 30, 49, 12, step(BEAM, 1));
  for (let px = x - 24; px <= x + 24; px++) {
    const dy = Math.round(Math.sqrt(Math.max(0, 1 - ((px - x) / 24.5) ** 2)) * 6);
    pixel(art, px, foot - 24 - dy, step(BEAM, 4));
    pixel(art, px, foot - 24 + dy, step(BEAM, px % 3 === 0 ? 3 : 4));
  }
  // Wool in it: three balls, and two needles.
  const ball = (cx: number, cy: number, size: number, light: number, dark: number) => {
    ellipse(art, cx, cy, size, size, (px, py) => ((px - cx + (py - cy) * 2) % 4 === 0 ? dark : py < cy + size / 3 ? light : mix(light, dark, 0.5)));
  };
  ball(x - 18, foot - 36, 14, 0x8e2a2a, 0x4d1420);
  ball(x - 4, foot - 38, 15, 0xbfb295, 0x8a8782);
  ball(x + 9, foot - 34, 12, 0x304a7e, 0x16203c);
  for (let i = 0; i < 16; i++) {
    pixel(art, x + 6 + i, foot - 36 - i, 0x9a8a72);
    pixel(art, x - 2 + Math.round(i * 0.5), foot - 40 - i, 0x9a8a72);
  }
  // The ball that rolled away, with its thread, and the mouse.
  const [rx, ry] = project(0.5, 0, 1.72);
  const yarnX = Math.round(rx);
  const yarnY = Math.round(ry);
  recolor(art, yarnX - 2, yarnY - 3, 18, 5, (c) => mix(c, INK, 0.4));
  ball(yarnX, yarnY - 13, 13, 0x8e2a2a, 0x4d1420);
  for (let i = 0; i < 46; i++) {
    const px = yarnX - i;
    const py = yarnY - 2 + Math.round(Math.sin(i / 5) * 2 - i * 0.12);
    pixel(art, px, py, i % 9 === 8 ? 0x4d1420 : 0x8e2a2a);
  }
  const [mx, my] = project(0.98, 0, 1.9);
  stamp(art, Math.round(mx) - 6, Math.round(my) - 7, ['..o..o......', '.ogoogo.....', '.ogggggoo...', 'oggkgggggo..', 'pggggggggoo.', '.oggggggo..o', '..oooooo...o', '..........o.'], {
    o: 0x24171a,
    g: 0x625c63,
    k: 0x120d14,
    p: PALETTE.pink,
  });
  vline(art, Math.round(mx) + 6, Math.round(my) - 2, 1, 0x24171a);
}
