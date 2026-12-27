// A pixel canvas for art that a function draws, such as the buildings. Pure: no PixiJS, no
// React, and no browser. Node loads this file directly for the render script.
//
// Coordinates are pixels: x grows to the right, y grows downward. Every helper rounds to whole
// pixels and leaves out what falls outside the picture.

/** A picture. Each entry of `pixels` is a color as 0xRRGGBB, or -1 for see-through. Rows from the top. */
export interface PixelArt {
  width: number;
  height: number;
  pixels: Int32Array;
}

/** The see-through color. A helper that paints it erases. */
export const CLEAR = -1;

/** What a fill paints: one color, or a color for each pixel. */
export type Paint = number | ((x: number, y: number) => number);

/** A rectangle of one color. */
export interface ArtRect {
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;
}

/** A new picture that is see-through everywhere. */
export function createArt(width: number, height: number): PixelArt {
  const w = Math.round(width);
  const h = Math.round(height);
  return { width: w, height: h, pixels: new Int32Array(w * h).fill(CLEAR) };
}

/** The color of a pixel. Outside the picture it is see-through. */
export function getPixel(art: PixelArt, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= art.width || y >= art.height) return CLEAR;
  return art.pixels[y * art.width + x]!;
}

export function pixel(art: PixelArt, x: number, y: number, paint: Paint): void {
  const px = Math.round(x);
  const py = Math.round(y);
  if (px < 0 || py < 0 || px >= art.width || py >= art.height) return;
  art.pixels[py * art.width + px] = typeof paint === 'number' ? paint : paint(px, py);
}

export function rect(art: PixelArt, x: number, y: number, width: number, height: number, paint: Paint): void {
  const left = Math.round(x);
  const top = Math.round(y);
  const right = Math.min(art.width, left + Math.round(width));
  const bottom = Math.min(art.height, top + Math.round(height));
  for (let py = Math.max(0, top); py < bottom; py++) {
    for (let px = Math.max(0, left); px < right; px++) pixel(art, px, py, paint);
  }
}

/** A line of `length` pixels to the right. */
export function hline(art: PixelArt, x: number, y: number, length: number, paint: Paint): void {
  rect(art, x, y, length, 1, paint);
}

/** A line of `length` pixels downward. */
export function vline(art: PixelArt, x: number, y: number, length: number, paint: Paint): void {
  rect(art, x, y, 1, length, paint);
}

/** The 1-pixel outline of a rectangle, inside it. */
export function frame(art: PixelArt, x: number, y: number, width: number, height: number, paint: Paint): void {
  if (width < 1 || height < 1) return;
  hline(art, x, y, width, paint);
  hline(art, x, y + height - 1, width, paint);
  vline(art, x, y, height, paint);
  vline(art, x + width - 1, y, height, paint);
}

/** A line of 1 pixel from one pixel to another, both of them included. */
export function line(art: PixelArt, x0: number, y0: number, x1: number, y1: number, paint: Paint): void {
  const steps = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)), 1);
  for (let i = 0; i <= steps; i++) {
    pixel(art, Math.round(x0) + ((Math.round(x1) - Math.round(x0)) * i) / steps, Math.round(y0) + ((Math.round(y1) - Math.round(y0)) * i) / steps, paint);
  }
}

/**
 * A filled polygon. The points are corners between pixels, so (0,0) (4,0) (4,4) (0,4) fills
 * 4 by 4 pixels. A pixel is painted when its centre lies inside.
 */
export function polygon(art: PixelArt, points: [number, number][], paint: Paint): void {
  for (let py = 0; py < art.height; py++) {
    const cy = py + 0.5;
    const cuts: number[] = [];
    points.forEach(([ax, ay], i) => {
      const [bx, by] = points[(i + 1) % points.length]!;
      if (ay <= cy !== by <= cy) cuts.push(ax + ((bx - ax) * (cy - ay)) / (by - ay));
    });
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const from = Math.max(0, Math.ceil(cuts[i]! - 0.5 - 1e-9));
      const to = Math.min(art.width - 1, Math.floor(cuts[i + 1]! - 0.5 + 1e-9));
      for (let px = from; px <= to; px++) pixel(art, px, py, paint);
    }
  }
}

/** The pixels of the ellipse in the box, down to the row `rows` of the box. */
function ellipseRows(art: PixelArt, x: number, y: number, width: number, height: number, rows: number, paint: Paint): void {
  const left = Math.round(x);
  const top = Math.round(y);
  const rx = Math.round(width) / 2;
  const ry = height / 2;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < rx * 2; i++) {
      const dx = (i + 0.5 - rx) / rx;
      const dy = (j + 0.5 - ry) / ry;
      if (dx * dx + dy * dy <= 1) pixel(art, left + i, top + j, paint);
    }
  }
}

/** A filled ellipse that fills the box. */
export function ellipse(art: PixelArt, x: number, y: number, width: number, height: number, paint: Paint): void {
  ellipseRows(art, x, y, width, height, Math.round(height), paint);
}

/** A filled circle in the box of `size` by `size` pixels. */
export function circle(art: PixelArt, x: number, y: number, size: number, paint: Paint): void {
  ellipse(art, x, y, size, size, paint);
}

/** The upper half of an ellipse that fills the box: flat at the bottom. */
export function dome(art: PixelArt, x: number, y: number, width: number, height: number, paint: Paint): void {
  ellipseRows(art, x, y, width, Math.round(height) * 2, Math.round(height), paint);
}

/**
 * A roof shape in the box: the bottom is `width` wide, and the top is `insetLeft` narrower on
 * the left and `insetRight` narrower on the right. An inset of half the width makes a triangle.
 */
export function trapezoid(
  art: PixelArt,
  x: number,
  y: number,
  width: number,
  height: number,
  insetLeft: number,
  paint: Paint,
  insetRight = insetLeft,
): void {
  polygon(
    art,
    [
      [x + insetLeft, y],
      [x + width - insetRight, y],
      [x + width, y + height],
      [x, y + height],
    ],
    paint,
  );
}

/** A paint that alternates two colors like a checkerboard. */
export function checker(a: number, b: number): Paint {
  return (x, y) => ((x + y) % 2 === 0 ? a : b);
}

/** The color of step `i` of `length` pixels shared evenly among the colors. */
function step(colors: number[], i: number, length: number): number {
  const k = Math.floor((i * colors.length) / length);
  return colors[Math.max(0, Math.min(colors.length - 1, k))]!;
}

/** A paint in bands from left to right: the colors share the columns from `x` on, `width` wide. */
export function shadeX(x: number, width: number, colors: number[]): Paint {
  return (px) => step(colors, px - x, width);
}

/** A paint in bands from top to bottom: the colors share the rows from `y` on, `height` tall. */
export function shadeY(y: number, height: number, colors: number[]): Paint {
  return (_px, py) => step(colors, py - y, height);
}

/** How many items of `item` pixels fit into `width` with at least `gap` pixels round each. */
export function fitCount(width: number, item: number, gap: number): number {
  return Math.max(0, Math.floor((width - gap) / (item + gap)));
}

/**
 * Calls `draw` for `count` items of `item` pixels each, spread evenly from `x` over `width`,
 * with equal gaps between them and at both ends. For windows and columns.
 */
export function repeat(x: number, width: number, item: number, count: number, draw: (left: number, index: number) => void): void {
  const gap = (width - item * count) / (count + 1);
  for (let i = 0; i < count; i++) draw(Math.round(x + gap + i * (item + gap)), i);
}

/**
 * Makes the border pixels of the silhouette dark: each painted pixel that touches a see-through
 * pixel or the edge of the picture. The silhouette does not grow.
 */
export function outline(art: PixelArt, color: number): void {
  const edge: number[] = [];
  for (let y = 0; y < art.height; y++) {
    for (let x = 0; x < art.width; x++) {
      if (getPixel(art, x, y) === CLEAR) continue;
      const open = [getPixel(art, x - 1, y), getPixel(art, x + 1, y), getPixel(art, x, y - 1), getPixel(art, x, y + 1)];
      if (open.includes(CLEAR)) edge.push(y * art.width + x);
    }
  }
  for (const i of edge) art.pixels[i] = color;
}

/** A number from 0 to under 1 that is fixed for a place. Use it where a drawing needs variation. */
export function hash(x: number, y: number, seed = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Lays snow on the upper edges in a region. An upper edge is a painted pixel with a see-through
 * pixel above it, or a painted pixel in the top row of the region. So a region that starts at
 * the edge of a roof puts snow on that edge. The snow is 1 or 2 pixels deep, and it covers only
 * painted pixels. Call it after `outline`, or before it to keep a dark line round the snow.
 */
export function snowTop(art: PixelArt, x: number, y: number, width: number, height: number, color: number): void {
  const left = Math.max(0, Math.round(x));
  const top = Math.max(0, Math.round(y));
  const right = Math.min(art.width, Math.round(x) + Math.round(width));
  const bottom = Math.min(art.height, Math.round(y) + Math.round(height));
  const edges: [number, number][] = [];
  for (let py = top; py < bottom; py++) {
    for (let px = left; px < right; px++) {
      if (getPixel(art, px, py) !== CLEAR && (py === top || getPixel(art, px, py - 1) === CLEAR)) edges.push([px, py]);
    }
  }
  for (const [px, py] of edges) {
    pixel(art, px, py, color);
    // Pairs of columns share a depth, so that the snow does not look like noise.
    if (hash(px >> 1, py) < 0.5 && py + 1 < bottom && getPixel(art, px, py + 1) !== CLEAR) pixel(art, px, py + 1, color);
  }
}

/** The color between `a` (at 0) and `b` (at 1). */
export function mix(a: number, b: number, t: number): number {
  const channel = (shift: number) => {
    const from = (a >> shift) & 0xff;
    return Math.round(from + (((b >> shift) & 0xff) - from) * Math.max(0, Math.min(1, t))) << shift;
  };
  return channel(16) | channel(8) | channel(0);
}

/** A lighter color (amount above 0, up to 1 for white) or a darker one (below 0, down to -1 for black). */
export function shade(color: number, amount: number): number {
  return mix(color, amount > 0 ? 0xffffff : 0x000000, Math.abs(amount));
}

/**
 * The picture as few rectangles, for a drawing layer: runs of one color in a row, joined with
 * the run above when it has the same place, width, and color.
 */
export function artRects(art: PixelArt): ArtRect[] {
  const rects: ArtRect[] = [];
  let above = new Map<number, ArtRect>();
  for (let y = 0; y < art.height; y++) {
    const row = new Map<number, ArtRect>();
    let x = 0;
    while (x < art.width) {
      const color = getPixel(art, x, y);
      let end = x + 1;
      while (end < art.width && getPixel(art, end, y) === color) end++;
      if (color !== CLEAR) {
        const over = above.get(x);
        if (over && over.width === end - x && over.color === color) {
          over.height++;
          row.set(x, over);
        } else {
          const next = { x, y, width: end - x, height: 1, color };
          rects.push(next);
          row.set(x, next);
        }
      }
      x = end;
    }
    above = row;
  }
  return rects;
}

/** The picture as bytes for a texture: red, green, blue, and alpha for each pixel. */
export function artTexels(art: PixelArt): Uint8Array<ArrayBuffer> {
  const texels = new Uint8Array(art.pixels.length * 4);
  // A plain loop: the ground of a level has over a million pixels.
  for (let i = 0; i < art.pixels.length; i++) {
    const color = art.pixels[i]!;
    if (color === CLEAR) continue;
    texels[i * 4] = color >> 16;
    texels[i * 4 + 1] = (color >> 8) & 255;
    texels[i * 4 + 2] = color & 255;
    texels[i * 4 + 3] = 255;
  }
  return texels;
}
