// A small canvas of numbers, and its PNG file, for the render scripts.
// No dependency: the PNG is written with node:zlib.
import { Buffer } from 'node:buffer';
import { crc32, deflateSync } from 'node:zlib';

/** A picture of `width` by `height` units, filled with `color`. */
export function canvas(width, height, color) {
  return { width, height, pixels: new Int32Array(width * height).fill(color) };
}

export function paint(c, x, y, color) {
  if (x >= 0 && y >= 0 && x < c.width && y < c.height) c.pixels[y * c.width + x] = color;
}

/** Paints a building with its upper left corner at `left` and `top`. See-through pixels are left out. */
export function drawArt(c, art, left, top) {
  for (let y = 0; y < art.height; y++) {
    for (let x = 0; x < art.width; x++) {
      const color = art.pixels[y * art.width + x];
      if (color >= 0) paint(c, left + x, top + y, color);
    }
  }
}

/** Paints a sprite at one unit a pixel, with its upper left corner at `left` and `top`. */
export function drawSprite(c, sprite, left, top) {
  sprite.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = sprite.palette[row[x]];
      if (color !== undefined) paint(c, left + x, top + y, color);
    }
  });
}

/** One chunk of a PNG file: its length, its type, its data, and the checksum of type and data. */
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, sum]);
}

/** The picture as a PNG file, each pixel `scale` times as large. */
export function png(c, scale) {
  const width = c.width * scale;
  const height = c.height * scale;
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  // 8 bits for each of red, green, and blue. No compression choice, no filter choice, no interlace.
  header.set([8, 2, 0, 0, 0], 8);
  // Each line starts with one byte for its filter: 0, which is no filter.
  const lines = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const line = y * (width * 3 + 1) + 1;
    const from = Math.floor(y / scale) * c.width;
    for (let x = 0; x < width; x++) {
      lines.writeUIntBE(c.pixels[from + Math.floor(x / scale)], line + x * 3, 3);
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(lines)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
