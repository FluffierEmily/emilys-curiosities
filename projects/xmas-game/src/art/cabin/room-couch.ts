// What stands between the fire and the camera: the rug, the low table with the two mugs, and
// the couch, seen from behind and above.
import { ellipse, hash, hline, mix, pixel, polygon, rect, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { BEAM, CAM, COUCH, INK, project, recolor, step } from './kit.ts';
import { FIRE, couchShadow } from './room-shell.ts';

/** The couch, in metres: the seat, the arms, and the low back. */
export const SOFA = { half: 1.05, inner: 0.89, back: 2.1, rest: 2.3, front: 3.3, seat: 0.42, arm: 0.6, top: 0.66 } as const;
/** The first row of the top of the back: whoever sits on the couch ends above it. */
export const BACK_EDGE = Math.round(project(0, SOFA.top, SOFA.rest)[1]);
/** Where the steam of each mug starts: the middle of its rim. */
export const MUGS: [number, number][] = [
  [247, 227],
  [259, 227],
];

/** The light of the fire on an edge of the couch that faces it. */
const RIM = 0xd6c47a;

const RUG = { half: 1.72, near: 2.95, far: 4.42 } as const;
const RUG_RED = [0x4d1420, 0x6b1a26, 0x8e2a2a, 0xb8433a, 0xd2603c] as const;
const RUG_CREAM = [0x54493f, 0x7d6d58, 0xa8926f, 0xd2bd92, 0xe8d9b5] as const;

/** The rug: red with a cream border, lit by the fire at its far end. */
export function drawRug(art: PixelArt): void {
  for (let py = 225; py < 300; py++) {
    for (let px = 100; px < 340; px++) {
      const b = (CAM.vy - (py + 0.5)) / CAM.f;
      const z = CAM.h / -b;
      const x = ((px + 0.5 - CAM.cx) / CAM.f) * z;
      if (z < RUG.near || z > RUG.far + 0.07 || Math.abs(x) > RUG.half) continue;
      if (z > RUG.far) {
        // The fringe.
        if (px % 2 === 0) pixel(art, px, py, RUG_CREAM[2]);
        continue;
      }
      const edge = Math.min(RUG.half - Math.abs(x), z - RUG.near, RUG.far - z);
      const d = Math.hypot(x - FIRE.x, (z - FIRE.z) * 1.15);
      const light = (d < 1.1 ? 3 : d < 1.6 ? 2 : d < 2.15 ? 1 : 0) - (couchShadow(x, z) < 1 ? 2 : 0);
      const t = Math.max(0, light);
      let c: number;
      if (edge < 0.07) c = RUG_RED[t];
      else if (edge < 0.2) c = RUG_CREAM[t];
      else if (edge < 0.25) c = RUG_RED[Math.max(0, t - 1)];
      else {
        // A row of small diamonds on the red.
        const u = (((x + 5) * 2.6) % 1) - 0.5;
        const v = ((z * 2.6) % 1) - 0.5;
        c = Math.abs(u) + Math.abs(v) < 0.2 ? RUG_CREAM[Math.max(0, t - 1)] : RUG_RED[t + 1];
      }
      pixel(art, px, py, c);
    }
  }
}

/** The low table to the right, with two mugs and a plate of cookies. */
export function drawTable(art: PixelArt): void {
  const x0 = 0.26;
  const x1 = 1.22;
  const zNear = 3.56;
  const zFar = 4.02;
  const [a0, yFar] = project(x0, 0.4, zFar);
  const [a1] = project(x1, 0.4, zFar);
  const [b0, yNear] = project(x0, 0.4, zNear);
  const [b1] = project(x1, 0.4, zNear);
  const [, yLow] = project(0, 0.33, zNear);
  const [, yFloor] = project(0, 0, zNear);
  // Its shadow on the rug, away from the fire.
  recolor(art, Math.round(b0) + 3, Math.round(yNear) + 2, Math.round(b1 - b0) + 9, 8, (c, px, py) => {
    const k = (py - yNear - 2) / 8;
    return px > b0 + 3 + k * 6 && px < b1 + 4 + k * 10 ? mix(c, INK, 0.5) : c;
  });
  // The legs toward the camera.
  for (const lx of [Math.round(b0) + 1, Math.round(b1) - 3]) {
    rect(art, lx, Math.round(yLow), 2, Math.round(yFloor - yLow), (px) => (px === lx ? step(BEAM, 3) : step(BEAM, 1)));
  }
  polygon(art, [[a0, yFar], [a1, yFar], [b1, yNear], [b0, yNear]], (px, py) => {
    const t = 5.4 - (px - a0) / 22 - (py - yFar) / 14;
    return hash(px >> 3, py, 41) < 0.1 ? step(BEAM, t - 1) : step(BEAM, t);
  });
  hline(art, Math.round(a0) + 1, Math.round(yFar), Math.round(a1 - a0) - 1, step(BEAM, 6));
  rect(art, Math.round(b0), Math.round(yNear), Math.round(b1 - b0), Math.round(yLow - yNear), (_px, py) => (py === Math.round(yNear) ? step(BEAM, 4) : step(BEAM, 2)));

  // The mugs: one red and one cream, each with a handle and dark cocoa.
  const mug = (mx: number, my: number, body: number, shadeOf: number, light: number) => {
    recolor(art, mx + 1, my + 5, 6, 2, (c, px, py) => (px - mx - 1 >= py - my - 5 ? mix(c, INK, 0.4) : c));
    rect(art, mx, my, 4, 5, (px) => (px === mx ? light : px === mx + 3 ? shadeOf : body));
    hline(art, mx, my, 4, mix(light, 0xffffff, 0.3));
    hline(art, mx + 1, my, 2, 0x5c3a1c);
    pixel(art, mx + 4, my + 1, shadeOf);
    pixel(art, mx + 5, my + 2, shadeOf);
    pixel(art, mx + 4, my + 3, shadeOf);
  };
  mug(MUGS[0]![0] - 2, MUGS[0]![1] + 1, PALETTE.red, PALETTE.redDark, PALETTE.redLight);
  mug(MUGS[1]![0] - 2, MUGS[1]![1] + 1, 0xe8d9b5, 0xb09a7c, 0xfff0cc);
  // The plate.
  ellipse(art, 267, 232, 10, 4, (_px, py) => (py === 232 ? 0xfff0cc : 0xc9bd9c));
  hline(art, 269, 233, 3, 0xb9804f);
  hline(art, 272, 233, 3, 0x8a5a2b);
  pixel(art, 270, 232, 0xd6a072);
  pixel(art, 273, 232, 0xb9804f);
}

/** The couch without anyone on it. */
export function drawCouch(art: PixelArt): void {
  const { half, inner, back, rest, front, seat, arm, top } = SOFA;
  const p = project;
  const [sx0, seatFront] = p(-inner, seat, front);
  const [sx1] = p(inner, seat, front);
  const [sx3] = p(-inner, seat, rest);
  const [sx2, seatBack] = p(inner, seat, rest);

  // The seat: lit along its far edge, darker toward the back.
  polygon(art, [[sx0, seatFront], [sx1, seatFront], [sx2, seatBack], [sx3, seatBack]], (px, py) => {
    const row = py - Math.round(seatFront);
    const d = Math.abs(px - CAM.cx) / 60;
    const t = (row === 0 ? 5.6 : row < 3 ? 4.4 : row < 9 ? 3.4 : row < 20 ? 2.8 : 2.2) - d * d * 0.8;
    // The two cushions part in the middle.
    if (px === CAM.cx || px === CAM.cx - 1) return step(COUCH, px === CAM.cx ? 1 : t + 1);
    return step(COUCH, t);
  });

  // The arms: the top, and the side that faces the seat.
  for (const side of [-1, 1] as const) {
    const [o0, armFront] = p(side * half, arm, front);
    const [i0] = p(side * inner, arm, front);
    const [i1, armBack] = p(side * inner, arm, rest);
    const [o1] = p(side * half, arm, rest);
    const [, lowFront] = p(0, seat, front);
    const [, lowBack] = p(0, seat, rest);
    polygon(art, [[i0, armFront], [i0, lowFront], [i1, lowBack], [i1, armBack]], (_px, py) => step(COUCH, py - armFront < 6 ? 3 : 2));
    polygon(art, [[o0, armFront], [i0, armFront], [i1, armBack], [o1, armBack]], (_px, py) => {
      const row = py - Math.round(armFront);
      return row === 0 ? RIM : step(COUCH, row < 3 ? 5 : row < 16 ? 4 : 3);
    });
    // The roll of the arm: a light line along its inner edge, and a dark one under it.
    for (let py = Math.round(armFront) + 1; py < Math.round(armBack); py++) {
      const k = (py - armFront) / (armBack - armFront);
      const ix = Math.round(i0 + (i1 - i0) * k) - (side === -1 ? 1 : 0);
      pixel(art, ix, py, py - armFront < 22 ? RIM : step(COUCH, 5));
      pixel(art, ix + side * -1, py, step(COUCH, 1));
    }
  }

  // The top of the low back: the fire lights its far edge.
  const [t0, edge] = p(-half, top, rest);
  const [t1] = p(half, top, rest);
  const [t2, lip] = p(half, top, back);
  const [t3] = p(-half, top, back);
  const edgeRow = Math.round(edge);
  const lipRow = Math.round(lip);
  polygon(art, [[t0, edge], [t1, edge], [t2, lip], [t3, lip]], (px, py) => {
    const row = py - edgeRow;
    const d = Math.abs(px - CAM.cx) / 70;
    const t = (row === 0 ? 6 : row === 1 ? 4.8 : row < 9 ? 3.6 : 2.8) - d * d * 0.9;
    return row === 0 && d < 1.05 ? RIM : step(COUCH, t);
  });
  // The seams of its three cushions run toward the fire.
  for (const sx of [-0.36, 0.36]) {
    const [u0] = p(sx, top, rest);
    const [u1] = p(sx, top, back);
    for (let py = edgeRow + 1; py < lipRow; py++) {
      const ux = Math.round(u0 + ((u1 - u0) * (py - edgeRow)) / (lipRow - edgeRow));
      pixel(art, ux, py, step(COUCH, 1));
      pixel(art, ux + 1, py, step(COUCH, 4));
    }
  }

  // The back, in shade: three panels, a welt, a wooden foot rail, and two feet.
  const [, floorY] = p(0, 0, back);
  const left = Math.round(t3);
  const right = Math.round(t2);
  const foot = Math.round(floorY);
  rect(art, left, lipRow, right - left, foot - 3 - lipRow, (px, py) => {
    const row = py - lipRow;
    const side = Math.min(px - left, right - 1 - px);
    if (row === 0) return step(COUCH, 2);
    if (row === 3) return INK;
    if (row === 4) return step(COUCH, 1);
    if (side < 2) return INK;
    const seam = (px - left) % 60;
    if (seam === 0 && side > 8) return INK;
    if (seam === 1 && side > 8) return step(COUCH, 1);
    return step(COUCH, row < 22 ? 1 : 0);
  });
  rect(art, left + 1, foot - 3, right - left - 2, 2, (_px, py) => step(BEAM, py === foot - 3 ? 2 : 0));
  for (const lx of [left + 4, right - 8]) {
    rect(art, lx, foot - 1, 4, 3, step(BEAM, 1));
    vline(art, lx, foot - 1, 3, step(BEAM, 3));
  }
  // Its shadow on the boards behind it.
  recolor(art, left - 2, foot + 2, right - left + 4, 3, (c) => mix(c, INK, 0.5));
}

/** The shade on the seat where the four lie and sit on it. Call it after the couch. */
export function drawSeatShade(art: PixelArt): void {
  const blob = (cx: number, cy: number, rx: number, ry: number, amount: number) => {
    recolor(art, cx - rx, cy - ry, rx * 2, ry * 2, (c, px, py) => (((px + 0.5 - cx) / rx) ** 2 + ((py + 0.5 - cy) / ry) ** 2 < 1 && py < BACK_EDGE ? mix(c, INK, amount) : c));
  };
  blob(171, 281, 15, 5, 0.4);
  blob(182, 272, 5, 14, 0.3);
  blob(266, 282, 18, 4, 0.4);
  blob(245, 256, 24, 4, 0.25);
}
