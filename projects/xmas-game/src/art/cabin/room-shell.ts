// The empty room: the floor boards, the log walls, and the boards of the roof, each pixel found
// by a ray from the camera, so that every line into the room runs to one point.
import { hash, mix, type PixelArt } from '../canvas.ts';
import { BEAM, CAM, FLOOR, ROOM, WOOD, step } from './kit.ts';

/** The fire, in the room. Everything is lit from here. */
export const FIRE = { x: 0, y: 0.45, z: 4.85 } as const;
/** The couch: the fire throws its shadow toward the camera. */
export const COUCH_BOX = { halfW: 1.05, back: 2.1, front: 3.3 } as const;
/** The moonlight that falls through the two windows onto the floor: each patch leans away from its window. */
const MOON_PATCHES = [
  { x0: -2.28, x1: -1.38, z0: 4.05, z1: 4.95, from: 5.4, lean: 0.35 },
  { x0: 1.3, x1: 2.0, z0: 3.05, z1: 3.9, from: 3.5, lean: -0.35 },
] as const;
const MOON = 0x5f7fc2;

const FLOOR_ID = 0;
const LEFT = 1;
const RIGHT = 2;
const BACK = 3;
const ROOF_L = 4;
const ROOF_R = 5;

const LOG = 0.265;
const BOARD = 0.17;
const BOARD_LENGTH = 1.5;

/** How strong the fire lights a point with the normal (nx, ny, nz): 0 dark, 1 full. */
export function firelight(x: number, y: number, z: number, nx: number, ny: number, nz: number): number {
  const dx = FIRE.x - x;
  const dy = FIRE.y - y;
  const dz = FIRE.z - z;
  const d2 = dx * dx + dy * dy + dz * dz;
  const facing = Math.max(0, (dx * nx + dy * ny + dz * nz) / Math.sqrt(d2));
  return Math.min(1, (0.45 + 0.55 * facing) / (1 + d2 / 4.4));
}

/** 0 in the shadow that the couch throws on the floor, 1 in the light, and between at the edge. */
export function couchShadow(x: number, z: number): number {
  if (z > COUCH_BOX.front) return 1;
  const reach = (COUCH_BOX.halfW * (FIRE.z - z)) / (FIRE.z - COUCH_BOX.front);
  const d = Math.abs(x) - reach;
  return d > 0.1 ? 1 : d > -0.08 ? 0.55 : 0.18;
}

/** Paints the six faces of the room on the whole picture. */
export function drawShell(art: PixelArt): void {
  const { width: w, height: h } = art;
  const n = w * h;
  const surf = new Uint8Array(n);
  /** What a dark line parts: a board, a log. */
  const part = new Int32Array(n);
  const toneAt = new Int8Array(n);
  /** Where in the round of a log, or the grain of a board: 0 to 1. */
  const along = new Float32Array(n);
  const cool = new Float32Array(n);
  const k = (ROOM.ridge - ROOM.eave) / ROOM.halfW;
  const slope = Math.hypot(ROOM.halfW, ROOM.ridge - ROOM.eave);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const i = py * w + px;
      const a = (px + 0.5 - CAM.cx) / CAM.f;
      const b = (CAM.vy - (py + 0.5)) / CAM.f;
      // The nearest face that the ray meets.
      let z: number = ROOM.depth;
      let s: number = BACK;
      if (b < 0 && CAM.h / -b < z) {
        z = CAM.h / -b;
        s = FLOOR_ID;
      }
      if (a < 0 && ROOM.halfW / -a < z) {
        z = ROOM.halfW / -a;
        s = LEFT;
      }
      if (a > 0 && ROOM.halfW / a < z) {
        z = ROOM.halfW / a;
        s = RIGHT;
      }
      const roofL = (ROOM.ridge - CAM.h) / (b - a * k);
      if (a <= 0 && roofL > 0 && roofL < z && CAM.h + b * roofL >= ROOM.eave - 1e-6) {
        z = roofL;
        s = ROOF_L;
      }
      const roofR = (ROOM.ridge - CAM.h) / (b + a * k);
      if (a > 0 && roofR > 0 && roofR < z && CAM.h + b * roofR >= ROOM.eave - 1e-6) {
        z = roofR;
        s = ROOF_R;
      }
      const x = a * z;
      const y = CAM.h + b * z;
      surf[i] = s;

      if (s === FLOOR_ID) {
        const board = Math.floor(x / BOARD);
        const shift = hash(board, 7) * BOARD_LENGTH;
        const piece = Math.floor((z + shift) / BOARD_LENGTH);
        const cz = (piece + 0.5) * BOARD_LENGTH - shift;
        const cx = (board + 0.5) * BOARD;
        const d2 = (cx - FIRE.x) ** 2 + (cz - FIRE.z) ** 2;
        let level = (1.1 / (1 + d2 / 3.4)) * couchShadow(cx, cz);
        // Dark toward the camera.
        level *= Math.min(1, 0.35 + cz / 3.6);
        part[i] = board * 64 + piece;
        toneAt[i] = Math.round(1 + level * 5 + (hash(board, piece, 3) - 0.5) * 0.7);
        along[i] = x / BOARD - board;
        for (const patch of MOON_PATCHES) {
          const mx = x - (patch.from - z) * patch.lean;
          if (z <= patch.z0 || z >= patch.z1 || mx <= patch.x0 || mx >= patch.x1) continue;
          // The cross of the window lies in the patch as two dark bars.
          const u = (mx - patch.x0) / (patch.x1 - patch.x0);
          const v = (z - patch.z0) / (patch.z1 - patch.z0);
          cool[i] = Math.abs(u - 0.5) < 0.05 || Math.abs(v - 0.5) < 0.06 ? 0 : 1;
        }
      } else if (s === BACK || s === LEFT || s === RIGHT) {
        const log = Math.floor(y / LOG);
        const cy = (log + 0.5) * LOG;
        // The light steps along a log at places that differ from log to log.
        const run = s === BACK ? x : z;
        const stepLength = s === BACK ? 0.7 : 0.85;
        const shift = hash(log, s, 11) * stepLength;
        const piece = Math.floor((run + shift) / stepLength);
        const mid = (piece + 0.5) * stepLength - shift;
        let level: number;
        if (s === BACK) {
          const d = Math.hypot(mid - FIRE.x, (cy - 1.1) * 0.8);
          level = 0.62 / (0.75 + d * d * 0.55);
        } else {
          level = firelight(s === LEFT ? -ROOM.halfW : ROOM.halfW, cy, mid, s === LEFT ? 1 : -1, 0, 0) * 1.5;
          level *= Math.min(1, 0.4 + mid / 4.2);
        }
        // Darker up under the roof.
        level *= cy > 2.4 ? Math.max(0.35, 1 - (cy - 2.4) * 0.38) : 1;
        part[i] = log;
        toneAt[i] = Math.round(1 + level * 5 + (hash(log, piece, s) - 0.5) * 0.3);
        along[i] = y / LOG - log;
      } else {
        const side = s === ROOF_L ? x + ROOM.halfW : ROOM.halfW - x;
        const up = (side / ROOM.halfW) * slope;
        const board = Math.floor(up / 0.3);
        const piece = Math.floor((z + hash(board, s, 5) * 1.6) / 1.6);
        const level = 0.55 / (1 + (ROOM.depth - z) * 0.5) + 0.08;
        part[i] = board * 64 + piece;
        toneAt[i] = Math.round(level * 5 + (hash(board, piece, s + 20) - 0.5) * 0.8);
        along[i] = up / 0.3 - board;
      }
    }
  }

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const i = py * w + px;
      const s = surf[i]!;
      const t = toneAt[i]!;
      const right = px + 1 < w ? i + 1 : i;
      const below = py + 1 < h ? i + w : i;
      const above = py > 0 ? i - w : i;
      const left = px > 0 ? i - 1 : i;
      let c: number;
      if (s === FLOOR_ID) {
        const edge = (surf[right] === s && part[right] !== part[i]) || (surf[below] === s && part[below] !== part[i] && (part[below]! >> 6) === (part[i]! >> 6));
        c = step(FLOOR, edge ? t - 2 : t);
        // A light line beside each gap, on the side of the fire, where the light is strong.
        if (!edge && t >= 4 && surf[left] === s && part[left] !== part[i] && px < CAM.cx) c = step(FLOOR, t + 1);
        if (!edge && t >= 4 && px >= CAM.cx && px + 2 < w && surf[i + 2] === s && part[i + 2] !== part[i] && part[right] === part[i]) c = step(FLOOR, t + 1);
        if (cool[i]! > 0) c = mix(c, MOON, edge ? 0.3 : 0.5);
        // The wall stands on the floor: a dark line along its foot.
        if (surf[above] !== s || surf[left] !== s || surf[right] !== s) c = step(FLOOR, t - 2);
      } else if (s === BACK || s === LEFT || s === RIGHT) {
        const v = along[i]!;
        const gap = s === BACK ? surf[below] === s && part[below] !== part[i] : v < 0.1;
        const shadeOf = gap ? -3 : v < 0.3 ? -1 : v < 0.62 ? 1 : v < 0.86 ? 0 : -1;
        c = step(WOOD, Math.max(gap ? 0 : 1, t + shadeOf));
      } else {
        const edge = part[right] !== part[i] || (surf[below] === s && part[below] !== part[i]) || surf[right] !== s;
        c = step(BEAM, edge ? t - 2 : t);
      }
      art.pixels[i] = c;
    }
  }
}
