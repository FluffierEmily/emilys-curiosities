// The fireplace wall: the stone chimney, the firebox, the hearth, the mantel with its garland
// and stockings, the wreath, and the frame of the TV.
import { getPixel, hash, hline, mix, pixel, polygon, rect, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { BEAM, INK, PINE, STONE, project, recolor, stamp, step, type Ramp } from './kit.ts';

/** The chimney stands 0.4 m out of the back wall. */
const FRONT = 5.0;
const HALF = 1.12;
const NECK = 0.78;

/** The picture of the TV: the box that the layer `tv` fills. */
export const TV_BOX = { x: 196, y: 139, width: 48, height: 26 } as const;
/** The opening of the firebox: the layer `fire` lies inside it. */
export const FIREBOX = { x: 200, y: 189, width: 40, height: 29 } as const;
/** Where the garland carries a light, for the layer that makes them twinkle. */
export const GARLAND_LIGHTS: [number, number][] = [];

const TV_GLOW = 0x6c9ad8;
const EMBER = 0xff8a3c;

/**
 * A wall of rough stones where `inside` is true. `level` gives the light of a stone at its
 * middle, as a step of the ramp.
 */
export function stoneWall(
  art: PixelArt,
  box: { x: number; y: number; width: number; height: number },
  inside: (x: number, y: number) => boolean,
  level: (x: number, y: number) => number,
  ramp: Ramp = STONE,
  seed = 0,
): void {
  let top = box.y;
  let row = 0;
  while (top < box.y + box.height) {
    const tall = 5 + Math.floor(hash(row, 1, seed) * 3);
    let left = box.x - Math.floor(hash(row, 2, seed) * 8);
    let n = 0;
    while (left < box.x + box.width) {
      const wide = 7 + Math.floor(hash(row, n, seed + 3) * 7);
      const t = level(left + wide / 2, top + tall / 2) + (hash(row, n, seed + 4) - 0.5) * 1.3;
      for (let py = top; py < top + tall; py++) {
        for (let px = left; px < left + wide; px++) {
          if (px < box.x || px >= box.x + box.width || py >= box.y + box.height || !inside(px, py)) continue;
          const i = px - left;
          const j = py - top;
          const corner = (i === 0 || i === wide - 2) && (j === 0 || j === tall - 2);
          const mortar = i === wide - 1 || j === tall - 1 || corner;
          const c = mortar ? step(ramp, t - 2.6) : j === 0 || i === 0 ? step(ramp, t + 1) : j === tall - 2 ? step(ramp, t - 1) : step(ramp, t);
          pixel(art, px, py, c);
        }
      }
      left += wide;
      n++;
    }
    top += tall;
    row++;
  }
}

/** One stocking that hangs from (x, y): a cuff, a leg, and a foot that points to `side`. */
function stocking(art: PixelArt, x: number, y: number, small: boolean, sock: number, sockDark: number, cuff: number, side: 1 | -1): void {
  const rows = small
    ? ['..h..', 'ccccc', 'ccccc', '.sss.', '.ssd.', '.ssd.', '.sssss', '.dssss']
    : ['..h...', 'cccccc', 'cccccc', 'kccccc', '.ssss.', '.ssss.', '.sssd.', '.sssd.', '.sssss..', '.sssssss', '.dssssss', '..ddsss.'];
  stamp(art, side === 1 ? x : x - (small ? 1 : 2), y - 1, rows, { c: cuff, k: mix(cuff, sockDark, 0.4), s: sock, d: sockDark, h: 0x2b1b1d }, side === -1);
  // The shadow that the fire throws up behind it is left out: the stocking hangs free.
}

/** The chimney and all that hangs on it. Call it after the shell and before the things in front. */
export function drawHearth(art: PixelArt): void {
  GARLAND_LIGHTS.length = 0;
  const s = 180 / FRONT;
  const [, floorY] = project(0, 0, FRONT);
  const xOf = (x: number) => Math.round(220 + x * s);
  const yOf = (y: number) => Math.round(124 + (2.7 - y) * s);
  const left = xOf(-HALF);
  const right = xOf(HALF);
  const neckL = xOf(-NECK);
  const neckR = xOf(NECK);
  const shoulderTop = yOf(3.3);
  const shoulderLow = yOf(2.95);
  const roofY = (px: number) => yOf(5.2 - (Math.abs(px + 0.5 - 220) / s) * 0.6);

  /** Whether a pixel belongs to the front of the chimney. */
  const inChimney = (px: number, py: number): boolean => {
    if (py >= floorY || py < roofY(px)) return false;
    if (py >= shoulderLow) return px >= left && px < right;
    if (py >= shoulderTop) {
      // The shoulders step in.
      const k = (shoulderLow - py) / (shoulderLow - shoulderTop);
      const inset = Math.round(((neckL - left) * Math.ceil(k * 3)) / 3);
      return px >= left + inset && px < right - inset;
    }
    return px >= neckL && px < neckR;
  };

  // The shadow of the chimney on the log wall beside it.
  recolor(art, left - 5, 30, right - left + 10, floorY - 30 - 6, (c, px, py) => {
    const edge = py >= shoulderLow ? (px < left ? left - px : px - right + 1) : py >= shoulderTop ? 99 : px < neckL ? neckL - px : px - neckR + 1;
    if (inChimney(px, py) || edge > 5 || edge < 1 || py < roofY(px)) return c;
    return mix(c, INK, edge <= 2 ? 0.55 : 0.3);
  });

  const fireX = 220;
  const fireY = FIREBOX.y + 16;
  const tvY = TV_BOX.y + TV_BOX.height / 2;
  stoneWall(
    art,
    { x: left, y: 30, width: right - left, height: floorY - 30 },
    inChimney,
    (px, py) => {
      // Warm round the firebox, a little light round the TV, and dark up under the roof.
      const d = Math.hypot((px - fireX) * 0.8, py - fireY) / 40;
      const warm = 3.4 / (1 + d * d);
      const up = py < tvY ? Math.max(0, 1.6 - (tvY - py) / 26) : 1.6;
      return 1.3 + warm * (py > 176 ? 1 : 0.55) + up * 0.5;
    },
  );
  // The side of the chimney away from the middle is a little darker, for its round.
  recolor(art, left, shoulderLow, 3, floorY - shoulderLow, (c) => mix(c, INK, 0.25));
  recolor(art, right - 3, shoulderLow, 3, floorY - shoulderLow, (c) => mix(c, INK, 0.25));

  // The hearth: a slab of stone on the floor before the firebox.
  const slabZ = 4.52;
  const [slabL, slabFront] = project(-1.3, 0.1, slabZ);
  const [slabR] = project(1.3, 0.1, slabZ);
  const [, slabFloor] = project(0, 0, slabZ);
  const [backL, slabBack] = project(-1.3, 0.1, FRONT);
  const [backR] = project(1.3, 0.1, FRONT);
  // Its shadow on the floor, and the slab.
  rect(art, Math.round(slabL) - 1, Math.round(slabFloor), Math.round(slabR - slabL) + 2, 1, step(STONE, 0));
  const slabTop = Math.round(slabBack);
  const slabEdge = Math.round(slabFront);
  for (let py = slabTop; py < slabEdge; py++) {
    const k = (py - slabTop) / (slabEdge - slabTop);
    const x0 = Math.round(backL + (slabL - backL) * k);
    const x1 = Math.round(backR + (slabR - backR) * k);
    for (let px = x0; px < x1; px++) {
      const d = Math.abs(px - 220) / 40;
      const joint = (px - 220 + 400) % 17 === Math.round(k * 3) || (py === slabTop + 5 && (px + 3) % 34 < 17);
      const t = 5.6 - d * d * 2.4 - k * 0.8;
      pixel(art, px, py, joint ? step(STONE, t - 2) : step(STONE, t));
    }
  }
  rect(art, Math.round(slabL), slabEdge, Math.round(slabR - slabL), Math.round(slabFloor) - slabEdge, (px) => step(STONE, 2.2 - Math.abs(px - 220) / 50));
  hline(art, Math.round(slabL), slabEdge, Math.round(slabR - slabL), (px) => step(STONE, 4.4 - Math.abs(px - 220) / 30));

  // The firebox: an arched hole, dark soot, warm sides, and its floor.
  const { x: fx, y: fy, width: fw, height: fh } = FIREBOX;
  const archOf = (px: number) => {
    const u = (px + 0.5 - (fx + fw / 2)) / (fw / 2);
    return fy + Math.round(8 * (1 - Math.sqrt(Math.max(0, 1 - u * u))));
  };
  for (let px = fx; px < fx + fw; px++) {
    for (let py = archOf(px); py < fy + fh; py++) {
      const inL = px - fx;
      const inR = fx + fw - 1 - px;
      const depth = Math.min(inL, inR);
      // The inner sides run back toward the middle, and the back wall is sooty brick.
      let c: number;
      if (py >= fy + fh - 3 + Math.min(2, depth / 2)) c = mix(0x3a1c12, EMBER, 0.25 - depth * 0.01);
      else if (depth < 4) c = mix(0x4a2414, 0x7a3a18, (py - fy) / fh);
      else c = (py + (((px - fx) >> 2) % 2) * 2) % 4 === 0 || ((px - fx) % 8 === ((py >> 2) % 2) * 4 && py % 4 !== 0) ? 0x1a0d0c : mix(0x2a1410, 0x4a2012, Math.max(0, 1 - Math.abs(px - 220) / 12) * ((py - fy) / fh));
      pixel(art, px, py, c);
    }
    // The stones of the arch glow on their inner edge.
    pixel(art, px, archOf(px) - 1, mix(getPixel(art, px, archOf(px) - 1), EMBER, 0.5));
    pixel(art, px, archOf(px) - 2, mix(getPixel(art, px, archOf(px) - 2), EMBER, 0.2));
  }
  for (let py = fy + 7; py < fy + fh; py++) {
    for (const px of [fx - 1, fx + fw]) pixel(art, px, py, mix(getPixel(art, px, py), EMBER, 0.5));
    for (const px of [fx - 2, fx + fw + 1]) pixel(art, px, py, mix(getPixel(art, px, py), EMBER, 0.2));
  }
  // The keystone.
  rect(art, 217, fy - 5, 6, 5, step(STONE, 5));
  hline(art, 217, fy - 5, 6, step(STONE, 6));
  vline(art, 222, fy - 5, 5, step(STONE, 3));
  hline(art, 217, fy - 1, 6, mix(step(STONE, 5), EMBER, 0.5));
  // The grate and the logs: the fire burns on them.
  const grate = fy + fh - 4;
  for (const px of [207, 232]) {
    vline(art, px, grate - 7, 10, INK);
    pixel(art, px, grate - 8, 0x4a4650);
  }
  hline(art, 207, grate + 1, 26, INK);
  rect(art, 208, grate - 3, 21, 4, (px, py) => (py === grate - 3 ? 0x7a3a18 : (px + py) % 5 === 0 ? 0xff8a3c : 0x3a1c12));
  rect(art, 213, grate - 6, 18, 3, (px, py) => (py === grate - 6 ? 0x8a4a1c : (px + py * 2) % 6 === 0 ? 0xffb347 : 0x4a2414));
  rect(art, 208, grate - 3, 2, 4, (px, py) => (px === 208 && py > grate - 3 ? 0xc39a63 : 0x8a5a2b));
  rect(art, 229, grate - 6, 2, 3, (px, py) => (px === 230 && py > grate - 6 ? 0xc39a63 : 0x8a5a2b));

  // The mantel: a thick beam, seen a little from above.
  const [mL, mTopBack] = project(-1.36, 1.32, FRONT);
  const [mR] = project(1.36, 1.32, FRONT);
  const [fL, mTopFront] = project(-1.36, 1.32, 4.76);
  const [fR] = project(1.36, 1.32, 4.76);
  const [, mLow] = project(0, 1.18, 4.76);
  const top = Math.round(mTopBack);
  const face = Math.round(mTopFront);
  const low = Math.round(mLow);
  polygon(art, [[mL, top], [mR, top], [fR, face], [fL, face]], mix(step(BEAM, 4), TV_GLOW, 0.3));
  rect(art, Math.round(fL), face, Math.round(fR - fL), low - face, (px, py) => {
    const d = Math.abs(px + 0.5 - 220) / 40;
    const t = 4.4 - d * d * 0.9;
    if (py === low - 1) return step(BEAM, t + 2);
    if (py === face) return step(BEAM, t - 1);
    return hash(px >> 3, py, 31) < 0.12 ? step(BEAM, t - 1) : step(BEAM, t);
  });
  for (const px of [Math.round(fL), Math.round(fR) - 1]) vline(art, px, face, low - face, step(BEAM, 2));
  // The mantel shades the stones right under it only at its ends, where the fire does not reach.
  for (const [bx, dir] of [[Math.round(fL) + 3, 1], [Math.round(fR) - 7, -1]] as const) {
    rect(art, bx, low, 4, 5, (px, py) => step(BEAM, py === low ? 2 : px === (dir === 1 ? bx : bx + 3) ? 3 : 4));
    pixel(art, dir === 1 ? bx + 3 : bx, low + 4, step(BEAM, 1));
  }

  // The stockings hang over the stones on both sides of the fire: two large and two small.
  const cream = 0xf6e9d0;
  stocking(art, 181, low, false, PALETTE.red, PALETTE.redDark, cream, 1);
  stocking(art, 191, low, true, 0xe07a22, 0xb9581a, cream, 1);
  stocking(art, 243, low, true, 0xe07a22, 0xb9581a, cream, -1);
  stocking(art, 252, low, false, cream, 0xcbb9a0, PALETTE.red, -1);

  // The frame of the TV, and the light that it throws on the stones round it.
  const tv = { x: TV_BOX.x - 2, y: TV_BOX.y - 2, width: TV_BOX.width + 4, height: TV_BOX.height + 5 };
  recolor(art, tv.x - 5, tv.y - 4, tv.width + 10, tv.height + 6, (c, px, py) => {
    const dx = Math.max(tv.x - px, px - (tv.x + tv.width - 1), 0);
    const dy = Math.max(tv.y - py, py - (tv.y + tv.height - 1), 0);
    const d = Math.max(dx, dy);
    return d === 0 ? c : mix(c, TV_GLOW, d <= 2 ? 0.3 : 0.14);
  });
  rect(art, tv.x, tv.y, tv.width, tv.height, 0x0d0e16);
  hline(art, tv.x + 1, tv.y, tv.width - 2, 0x35333f);
  vline(art, tv.x, tv.y + 1, tv.height - 2, 0x24222c);
  rect(art, TV_BOX.x, TV_BOX.y, TV_BOX.width, TV_BOX.height, 0x18264a);
  pixel(art, tv.x + tv.width - 4, tv.y + tv.height - 2, 0x4fd08a);
  // Its shadow under it.
  recolor(art, tv.x + 1, tv.y + tv.height, tv.width - 2, 2, (c) => mix(c, INK, 0.45));

  // The garland lies on the mantel and hangs down in three bows between its lights.
  const gy = top - 1;
  for (let px = Math.round(fL) + 1; px < Math.round(fR) - 1; px++) {
    const u = (px - fL) / (fR - fL);
    const sag = Math.round(Math.abs(Math.sin(u * Math.PI * 3)) * 3);
    const thick = 3 + (hash(px >> 1, 3, 9) < 0.5 ? 1 : 0);
    for (let j = 0; j < thick; j++) {
      const py = gy - 2 + sag + j;
      const t = j === 0 ? 4 : j === thick - 1 ? 1 : hash(px, j, 12) < 0.4 ? 3 : 2;
      pixel(art, px, py, step(PINE, t));
    }
    if (hash(px, 5, 14) < 0.3) pixel(art, px, gy - 3 + sag, step(PINE, 3));
  }
  for (let n = 0; n < 9; n++) {
    const px = Math.round(fL + 5 + (n * (fR - fL - 10)) / 8);
    const u = (px - fL) / (fR - fL);
    const py = gy - 1 + Math.round(Math.abs(Math.sin(u * Math.PI * 3)) * 3);
    if (n % 2 === 0) {
      pixel(art, px, py, PALETTE.goldDark);
      GARLAND_LIGHTS.push([px, py]);
    } else {
      pixel(art, px, py, PALETTE.red);
      pixel(art, px, py + 1, PALETTE.redDark);
    }
  }

  // The wreath over the TV: a ring of pine with berries and a red bow.
  const wx = 220;
  // It hangs high enough that a wide screen, which sees from row 123 on, does not cut it.
  const wy = 108;
  for (let py = wy - 12; py <= wy + 12; py++) {
    for (let px = wx - 12; px <= wx + 12; px++) {
      const dx = px + 0.5 - wx;
      const dy = py + 0.5 - wy;
      const r = Math.hypot(dx, dy) + (hash(px >> 1, py >> 1, 21) - 0.5) * 1.6;
      if (r < 5.2 || r > 10.8) continue;
      const lit = dy > 2 ? 1 : 0;
      const t = r > 9.6 || r < 6.2 ? 1 : hash(px, py, 22) < 0.3 ? 3 + lit : 2 + lit;
      pixel(art, px, py, step(PINE, t));
    }
  }
  for (const [bx, by] of [[-8, -3], [-5, 6], [7, -5], [8, 4], [-2, -8], [3, 8]] as const) pixel(art, wx + bx, wy + by, PALETTE.red);
  stamp(art, wx - 4, wy + 6, ['rR.Rr', 'RRdRR', 'rR.Rr', '.d.d.', '.d.d.'], { R: PALETTE.red, r: PALETTE.redLight, d: PALETTE.redDark });
}
