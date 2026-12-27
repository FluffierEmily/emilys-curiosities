// The shared pieces of the two scenes of the ending: the size, the camera of the room, the
// color ramps, and small helpers on top of `canvas.ts`. Pure: no PixiJS and no browser.
import { CLEAR, createArt, getPixel, mix, pixel, type PixelArt } from '../canvas.ts';

/** Both scenes are this many pixels wide and tall, and the middle of the screen is its middle. */
export const SCENE = 440;
export const CENTRE = 220;

/**
 * The camera of the room: it hangs 2.7 m above the floor behind the couch and looks level at
 * the fireplace wall. One point perspective: every line into the room runs to (cx, vy).
 * World units are metres: X to the right, Y up from the floor, Z away from the camera.
 */
export const CAM = { cx: 220, vy: 124, f: 180, h: 2.7 } as const;

/** The room, in metres. */
export const ROOM = { halfW: 2.5, depth: 5.4, eave: 3.7, ridge: 5.2 } as const;

/** Pixels in one metre at the depth `z`. */
export function scaleAt(z: number): number {
  return CAM.f / z;
}

/** The place on the picture of a point of the room. */
export function project(x: number, y: number, z: number): [number, number] {
  const s = CAM.f / z;
  return [CAM.cx + x * s, CAM.vy + (CAM.h - y) * s];
}

/** Colors from the deepest shadow to the brightest light, for one material. */
export type Ramp = readonly number[];

export const WOOD: Ramp = [0x1b1319, 0x2b1b1d, 0x41271f, 0x5c3822, 0x7d4f28, 0xa66d33, 0xcf9647];
export const FLOOR: Ramp = [0x171016, 0x24171a, 0x38211d, 0x4f2f20, 0x6c4226, 0x8f5a2d, 0xb67c3b];
export const BEAM: Ramp = [0x150f15, 0x21161a, 0x33201c, 0x4a2c1f, 0x683f24, 0x93602e, 0xc48a40];
export const STONE: Ramp = [0x1c1b25, 0x2d2b36, 0x44414c, 0x625c63, 0x857c7a, 0xaa9b8a, 0xd2bd9a];
export const COUCH: Ramp = [0x101a1b, 0x182724, 0x223a30, 0x31503d, 0x47694a, 0x6f8c58, 0xa9b56c];
export const DRESS: Ramp = [0x3d0f1e, 0x5e1424, 0x7f1826, 0x9a1b27, 0xd0262b, 0xf0625c, 0xffa07a];
export const CURLS: Ramp = [0x1e1210, 0x2f1b15, 0x45271a, 0x5b3421, 0x7a4a2e, 0xb07a3e, 0xf0c070];
export const FAIR: Ramp = [0x7a4c4a, 0xa8705f, 0xc98f7a, 0xe2b39c, 0xf3d2bd, 0xffe9d2];
export const TAN: Ramp = [0x5a3524, 0x7d4f31, 0x9c6a41, 0xb9804f, 0xd6a072, 0xf0c592];
export const BLACK_HAIR: Ramp = [0x0b090c, 0x16110e, 0x241b1c, 0x35333f, 0x4a5568, 0x8a6a4a];
export const JACKET: Ramp = [0x5a5f7c, 0x8990ab, 0xb4bccf, 0xd9dee9, 0xf6f7fa, 0xffe9bf];
export const CAT: Ramp = [0x4a2412, 0x7a3a14, 0xb9581a, 0xe07a22, 0xf7b267, 0xffd9a0];
export const PINE: Ramp = [0x0c1f1c, 0x143327, 0x1f4f33, 0x2f6e3b, 0x4f9a55, 0x8cc070];
export const NIGHT: Ramp = [0x0a1024, 0x101a33, 0x18264a, 0x243866, 0x3a5488, 0x6c86b4];
export const SNOWS: Ramp = [0x3a4a72, 0x566a96, 0x7f95bb, 0xa9bcd8, 0xcfdcec, 0xf2f6fb];

/** The dark line where two things meet, and the black of the room. */
export const INK = 0x120d14;

/** The color of `ramp` at the light `level`, from 0 to 1. */
export function tone(ramp: Ramp, level: number): number {
  const i = Math.round(Math.max(0, Math.min(1, level)) * (ramp.length - 1));
  return ramp[i]!;
}

/** The color of `ramp` at the step `i`, kept inside the ramp. */
export function step(ramp: Ramp, i: number): number {
  return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(i)))]!;
}

/** Paints `src` on `dst` with its upper left corner at (x, y). See-through pixels are left out. */
export function blit(dst: PixelArt, src: PixelArt, x: number, y: number): void {
  for (let py = 0; py < src.height; py++) {
    for (let px = 0; px < src.width; px++) {
      const c = src.pixels[py * src.width + px]!;
      if (c !== CLEAR) pixel(dst, x + px, y + py, c);
    }
  }
}

/** A copy of a box of `src`. */
export function crop(src: PixelArt, x: number, y: number, width: number, height: number): PixelArt {
  const out = createArt(width, height);
  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) out.pixels[py * width + px] = getPixel(src, x + px, y + py);
  }
  return out;
}

/** A copy of a picture. */
export function copyArt(src: PixelArt): PixelArt {
  return { width: src.width, height: src.height, pixels: src.pixels.slice() };
}

/**
 * Paints rows of characters, one character a pixel. `key` gives the color of each character.
 * A character without a color is left out. `flip` mirrors the rows.
 */
export function stamp(art: PixelArt, x: number, y: number, rows: readonly string[], key: Record<string, number>, flip = false): void {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = key[row[flip ? row.length - 1 - i : i]!];
      if (c !== undefined) pixel(art, x + i, y + j, c);
    }
  });
}

/** Changes each painted pixel of a box: `change` gets the color and gives the new one. */
export function recolor(art: PixelArt, x: number, y: number, width: number, height: number, change: (c: number, px: number, py: number) => number): void {
  const left = Math.max(0, Math.round(x));
  const top = Math.max(0, Math.round(y));
  const right = Math.min(art.width, Math.round(x) + Math.round(width));
  const bottom = Math.min(art.height, Math.round(y) + Math.round(height));
  for (let py = top; py < bottom; py++) {
    for (let px = left; px < right; px++) {
      const c = art.pixels[py * art.width + px]!;
      if (c !== CLEAR) art.pixels[py * art.width + px] = change(c, px, py);
    }
  }
}

/** Pulls each painted pixel of a box toward a color. */
export function tint(art: PixelArt, x: number, y: number, width: number, height: number, toward: number, amount: number): void {
  recolor(art, x, y, width, height, (c) => mix(c, toward, amount));
}

/**
 * The smallest box that holds every pixel in which one of `frames` differs from `base`, and
 * the frames cut to that box: a layer as small as what moves in it.
 */
export function cutFrames(base: PixelArt, frames: PixelArt[]): { x: number; y: number; frames: PixelArt[] } {
  let left = base.width;
  let top = base.height;
  let right = -1;
  let bottom = -1;
  for (const f of frames) {
    for (let py = 0; py < base.height; py++) {
      for (let px = 0; px < base.width; px++) {
        if (f.pixels[py * base.width + px] === base.pixels[py * base.width + px]) continue;
        if (px < left) left = px;
        if (px > right) right = px;
        if (py < top) top = py;
        if (py > bottom) bottom = py;
      }
    }
  }
  if (right < 0) return { x: 0, y: 0, frames: frames.map(() => createArt(1, 1)) };
  return { x: left, y: top, frames: frames.map((f) => crop(f, left, top, right - left + 1, bottom - top + 1)) };
}

/** The x of an edge at the row `y`: straight between the points [y, x], which go downward. */
export function edgeX(points: readonly (readonly [number, number])[], y: number): number {
  if (y <= points[0]![0]) return points[0]![1];
  for (let i = 1; i < points.length; i++) {
    const [y1, x1] = points[i]!;
    const [y0, x0] = points[i - 1]!;
    if (y <= y1) return Math.round(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0));
  }
  return points[points.length - 1]![1];
}

/**
 * Fills a shape row by row, from the row `top` to the row `bottom`, between a left and a right
 * edge. The paint also gets the first and the last x of its row, for a light along an edge.
 */
export function fillBetween(
  art: PixelArt,
  top: number,
  bottom: number,
  left: readonly (readonly [number, number])[],
  right: readonly (readonly [number, number])[],
  paint: (px: number, py: number, first: number, last: number) => number,
): void {
  for (let py = top; py <= bottom; py++) {
    const first = edgeX(left, py);
    const last = edgeX(right, py);
    for (let px = first; px <= last; px++) {
      // A see-through paint leaves the pixel as it is.
      const c = paint(px, py, first, last);
      if (c !== CLEAR) pixel(art, px, py, c);
    }
  }
}

/** The smallest box round the painted pixels of a picture, and the picture cut to it. */
export function trim(art: PixelArt): { x: number; y: number; art: PixelArt } {
  let left = art.width;
  let top = art.height;
  let right = -1;
  let bottom = -1;
  for (let py = 0; py < art.height; py++) {
    for (let px = 0; px < art.width; px++) {
      if (art.pixels[py * art.width + px] === CLEAR) continue;
      if (px < left) left = px;
      if (px > right) right = px;
      if (py < top) top = py;
      if (py > bottom) bottom = py;
    }
  }
  if (right < 0) return { x: 0, y: 0, art: createArt(1, 1) };
  return { x: left, y: top, art: crop(art, left, top, right - left + 1, bottom - top + 1) };
}

/** Pictures of one size, cut to the smallest box that holds the painted pixels of all of them. */
export function sameBox(arts: PixelArt[]): { x: number; y: number; frames: PixelArt[] } {
  let left = Infinity;
  let top = Infinity;
  let right = -1;
  let bottom = -1;
  for (const art of arts) {
    const box = trim(art);
    if (box.art.width === 1 && box.art.pixels[0] === CLEAR) continue;
    left = Math.min(left, box.x);
    top = Math.min(top, box.y);
    right = Math.max(right, box.x + box.art.width - 1);
    bottom = Math.max(bottom, box.y + box.art.height - 1);
  }
  if (right < 0) return { x: 0, y: 0, frames: arts.map(() => createArt(1, 1)) };
  return { x: left, y: top, frames: arts.map((art) => crop(art, left, top, right - left + 1, bottom - top + 1)) };
}
