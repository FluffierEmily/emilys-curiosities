// Renders the sprites of the art track to PNG files, so that the artist can look at them.
//
// Run from projects/xmas-game:
//   node process/tools/render-sprite.mjs [output folder]
//
// The output folder is process/art/A-i1 when none is given. The script writes:
//   <name>.png  each sprite of src/art/sprites/index.ts at 8 times its size, on the snow of the forest
//   sheet.png   every sprite on one ground line at 3 times its size, which is what a phone shows,
//               with a few more snowmen and a second tree behind them
//
// Node loads the .ts files directly, because they hold only TypeScript that Node can erase.
// No dependency: the PNG is written with node:zlib.
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const ROOT = new URL('../../', import.meta.url);
const { SPRITES } = await import(new URL('src/art/sprites/index.ts', ROOT).href);
const { spriteProblems, spriteRuns } = await import(new URL('src/art/sprite.ts', ROOT).href);
const { FOREST_GROUND, PALETTE } = await import(new URL('src/art/palette.ts', ROOT).href);

/** The size of one sprite pixel in a picture of one sprite, and in the sheet. */
const SINGLE_SCALE = 8;
const SHEET_SCALE = 3;
/** The empty snow round a sprite in its own picture, in sprite pixels. */
const MARGIN = 4;
/** How dark a ground shadow is: like the placeholder shapes of the engine. */
const SHADOW_ALPHA = 0.18;
/** The sheet, in sprite pixels: its height, the width for each sprite, and the ground line of the front row. */
const SHEET = { height: 88, cell: 38, ground: 78 };
/**
 * What stands behind the front row of the sheet, so that it reads like a moment of the game:
 * the name of a sprite, its place across the sheet from 0 to 1, and its ground line.
 * A name that the index does not have is left out.
 */
const BACK_ROW = [
  { name: 'snowman', across: 0.2, ground: 40 },
  { name: 'snowman', across: 0.45, ground: 33 },
  { name: 'snowman', across: 0.75, ground: 52 },
  { name: 'tree', across: 0.87, ground: 42 },
];

/** A picture of `width` by `height` pixels, filled with `color`. */
function canvas(width, height, color) {
  const data = new Uint8Array(width * height * 3);
  for (let i = 0; i < data.length; i += 3) {
    data[i] = color >> 16;
    data[i + 1] = (color >> 8) & 0xff;
    data[i + 2] = color & 0xff;
  }
  return { width, height, data };
}

/** Paints one pixel. A pixel outside the picture is left out. */
function paint(c, x, y, color, alpha = 1) {
  if (x < 0 || y < 0 || x >= c.width || y >= c.height) return;
  const i = (y * c.width + x) * 3;
  const rgb = [color >> 16, (color >> 8) & 0xff, color & 0xff];
  for (let k = 0; k < 3; k++) c.data[i + k] = Math.round(c.data[i + k] * (1 - alpha) + rgb[k] * alpha);
}

/** The first and the last column with a pixel in the lowest three rows of a sprite. */
function baseSpan(sprite) {
  let left = Infinity;
  let right = -Infinity;
  for (const row of sprite.rows.slice(-3)) {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '.') continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  return { left, right };
}

/**
 * Draws a sprite that stands at `x` on the ground line `ground`: its anchor column is at `x`,
 * and its lowest row lies on the line. A soft shadow lies on the ground under its base.
 */
function stand(c, sprite, x, ground) {
  const left = x - sprite.anchorX;
  const top = ground - sprite.rows.length;
  const span = baseSpan(sprite);
  const cx = left + (span.left + span.right + 1) / 2;
  const rx = (span.right - span.left + 1) / 2 + 1;
  const ry = 2;
  for (let py = ground - ry; py < ground + ry; py++) {
    for (let px = Math.floor(cx - rx); px <= Math.ceil(cx + rx); px++) {
      const dx = (px + 0.5 - cx) / rx;
      const dy = (py + 0.5 - ground) / ry;
      if (dx * dx + dy * dy <= 1) paint(c, px, py, PALETTE.outline, SHADOW_ALPHA);
    }
  }
  for (const run of spriteRuns(sprite)) {
    for (let i = 0; i < run.width; i++) paint(c, left + run.x + i, top + run.y, run.color);
  }
}

/** Scatters the specks and the drifts of the forest ground, the same on every run. */
function scatterSnow(c) {
  let seed = 7;
  const next = (n) => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return (seed >> 8) % n;
  };
  const count = Math.round((c.width * c.height) / 260);
  for (let k = 0; k < count; k++) {
    const x = next(c.width);
    const y = next(c.height);
    if (k % 3 === 0) {
      for (let i = 0; i < 4; i++) paint(c, x + i, y, FOREST_GROUND.drift);
      for (let i = 1; i < 3; i++) paint(c, x + i, y - 1, FOREST_GROUND.drift);
    } else {
      for (let i = 0; i < 1 + (k % 2); i++) paint(c, x + i, y, FOREST_GROUND.speck);
    }
  }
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
function png(c, scale) {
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
      const i = (from + Math.floor(x / scale)) * 3;
      lines.set(c.data.subarray(i, i + 3), line + x * 3);
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(lines)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const names = Object.keys(SPRITES);
const problems = names.flatMap((name) => spriteProblems(SPRITES[name]).map((problem) => `${name}: ${problem}`));
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const outDir = new URL(`${process.argv[2] ?? 'process/art/A-i1'}/`, ROOT);
mkdirSync(outDir, { recursive: true });

for (const name of names) {
  const sprite = SPRITES[name];
  const width = sprite.rows[0].length;
  const c = canvas(width + 2 * MARGIN, sprite.rows.length + 2 * MARGIN, FOREST_GROUND.base);
  stand(c, sprite, MARGIN + sprite.anchorX, MARGIN + sprite.rows.length);
  writeFileSync(new URL(`${name}.png`, outDir), png(c, SINGLE_SCALE));
  console.log(`${name}.png: ${width} x ${sprite.rows.length} pixels`);
}

const sheet = canvas(Math.max(4, names.length) * SHEET.cell, SHEET.height, FOREST_GROUND.base);
scatterSnow(sheet);
const front = names.map((name, i) => ({
  name,
  x: Math.round(((i + 0.5) * sheet.width) / names.length),
  ground: SHEET.ground,
}));
const back = BACK_ROW.filter((item) => SPRITES[item.name] !== undefined).map((item) => ({
  name: item.name,
  x: Math.round(item.across * sheet.width),
  ground: item.ground,
}));
// What stands lower on the sheet is drawn in front, as in the game.
for (const item of [...back, ...front].sort((a, b) => a.ground - b.ground)) {
  stand(sheet, SPRITES[item.name], item.x, item.ground);
}
writeFileSync(new URL('sheet.png', outDir), png(sheet, SHEET_SCALE));
console.log(`sheet.png: ${sheet.width * SHEET_SCALE} x ${sheet.height * SHEET_SCALE} pixels`);
