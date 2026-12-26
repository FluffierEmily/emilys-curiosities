// Renders the sprites of the art track to PNG files, so that the artist can look at them.
//
// Run from projects/xmas-game:
//   node process/tools/render-sprite.mjs [output folder]
//   node process/tools/render-sprite.mjs items [output folder]
//
// Without `items`, the script renders the forest set. The output folder is process/art/A-i1
// when none is given. The script writes:
//   <name>.png  each sprite of src/art/sprites/index.ts at 8 times its size, on the snow of the forest
//   sheet.png   every sprite on one ground line at 3 times its size, which is what a phone shows,
//               with a few more snowmen and a second tree behind them
//
// With `items`, the script renders the item sprites. The output folder is process/art/A-i2
// when none is given. The script writes:
//   <name>.png  each sprite of src/art/items/index.ts at 8 times its size, on the navy of the menus
//   sheet.png   the items twice. Above, on the navy of the menus, at 6 picture pixels for each
//               item pixel: the size of the album on a phone. Below, on the snow of the forest,
//               at 3 picture pixels for each item pixel, next to her at 6 picture pixels for
//               each of her pixels: the two pixel sizes side by side.
//
// Node loads the .ts files directly, because they hold only TypeScript that Node can erase.
// No dependency: the PNG is written with node:zlib.
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const ROOT = new URL('../../', import.meta.url);
const { SPRITES } = await import(new URL('src/art/sprites/index.ts', ROOT).href);
const { ITEM_ART } = await import(new URL('src/art/items/index.ts', ROOT).href);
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

/** The background of the menus, which is the background of the album. */
const MENU_NAVY = 0x0f172a;
/**
 * The sheet of the items. `album` and `hud` are the picture pixels for each item pixel in
 * the two bands, and `her` is the picture pixels for each of her pixels: twice `hud`, because
 * one pixel of an item is half a pixel of a character. `cell` is the width for each item in
 * the band of the album, in item pixels. `snowHeight` and `ground` are the height of the band
 * of snow and its ground line, in her pixels. `perRow` is the most items in one row: with
 * more items, each band wraps into more rows, and she stands in the first row of snow.
 */
const ITEM_SHEET = { album: 6, hud: 3, her: 6, cell: 40, perRow: 5, snowHeight: 34, ground: 27 };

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

/** Paints one sprite pixel: a square of `scale` by `scale` picture pixels. */
function block(c, x, y, scale, color, alpha = 1) {
  for (let dy = 0; dy < scale; dy++) {
    for (let dx = 0; dx < scale; dx++) paint(c, x + dx, y + dy, color, alpha);
  }
}

/** Draws a sprite with its upper left corner at `left` and `top`, each sprite pixel `scale` picture pixels large. */
function draw(c, sprite, left, top, scale = 1) {
  for (const run of spriteRuns(sprite)) {
    for (let i = 0; i < run.width; i++) block(c, left + (run.x + i) * scale, top + run.y * scale, scale, run.color);
  }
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
 * Each sprite pixel is `scale` picture pixels large.
 */
function stand(c, sprite, x, ground, scale = 1) {
  const left = x - sprite.anchorX * scale;
  const top = ground - sprite.rows.length * scale;
  const span = baseSpan(sprite);
  // The shadow, in sprite pixels from the left of the sprite and from the ground line.
  const cx = (span.left + span.right + 1) / 2;
  const rx = (span.right - span.left + 1) / 2 + 1;
  const ry = 2;
  for (let py = -ry; py < ry; py++) {
    for (let px = Math.floor(cx - rx); px <= Math.ceil(cx + rx); px++) {
      const dx = (px + 0.5 - cx) / rx;
      const dy = (py + 0.5) / ry;
      if (dx * dx + dy * dy <= 1) block(c, left + px * scale, ground + py * scale, scale, PALETTE.outline, SHADOW_ALPHA);
    }
  }
  draw(c, sprite, left, top, scale);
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

/** Copies the picture `from` into `c`, each of its pixels `scale` picture pixels large, with its upper left corner at `left` and `top`. */
function paste(c, from, left, top, scale = 1) {
  for (let y = 0; y < from.height; y++) {
    for (let x = 0; x < from.width; x++) {
      const i = (y * from.width + x) * 3;
      const color = (from.data[i] << 16) | (from.data[i + 1] << 8) | from.data[i + 2];
      block(c, left + x * scale, top + y * scale, scale, color);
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

/** Stops the script when a sprite of the list has a problem in its data. */
function check(sprites) {
  const problems = Object.keys(sprites).flatMap((name) =>
    spriteProblems(sprites[name]).map((problem) => `${name}: ${problem}`),
  );
  if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
}

/** The output folder, which the script makes when it is not there. */
function folder(path) {
  const outDir = new URL(`${path}/`, ROOT);
  mkdirSync(outDir, { recursive: true });
  return outDir;
}

/** The forest set: a picture of each sprite on snow, and the sheet with all of them. */
function renderForest(outDir) {
  const names = Object.keys(SPRITES);
  check(SPRITES);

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
}

/** The items: a picture of each item on navy, and the sheet with the two sizes. */
function renderItems(outDir) {
  const names = Object.keys(ITEM_ART);
  check(ITEM_ART);
  check({ player: SPRITES.player });

  for (const name of names) {
    const sprite = ITEM_ART[name];
    const width = sprite.rows[0].length;
    const c = canvas(width + 2 * MARGIN, sprite.rows.length + 2 * MARGIN, MENU_NAVY);
    draw(c, sprite, MARGIN, MARGIN);
    writeFileSync(new URL(`${name}.png`, outDir), png(c, SINGLE_SCALE));
    console.log(`${name}.png: ${width} x ${sprite.rows.length} pixels`);
  }

  // The sheet is built in picture pixels, because its sprites have three sizes of pixel.
  const { album, hud, her, cell, perRow, snowHeight, ground } = ITEM_SHEET;
  const columns = Math.min(names.length, perRow);
  const rowCount = Math.ceil(names.length / columns);
  const albumHeight = rowCount * cell * album;
  const snow = canvas((columns * cell * album) / her, rowCount * snowHeight, FOREST_GROUND.base);
  scatterSnow(snow);
  const sheet = canvas(snow.width * her, albumHeight + snow.height * her, MENU_NAVY);
  paste(sheet, snow, 0, albumHeight, her);

  // The band of the album: each item in the middle of its cell.
  names.forEach((name, i) => {
    const sprite = ITEM_ART[name];
    const left = (i % columns) * cell + (cell - sprite.rows[0].length) / 2;
    const top = Math.floor(i / columns) * cell + (cell - sprite.rows.length) / 2;
    draw(sheet, sprite, left * album, top * album, album);
  });

  // The band of snow: she stands at the left of its first row, and the items lie on the
  // ground line of their row.
  const groundLine = (row) => albumHeight + (row * snowHeight + ground) * her;
  const herCell = cell * album * 0.75;
  stand(sheet, SPRITES.player, Math.round(herCell / 2), groundLine(0), her);
  const step = (sheet.width - herCell) / columns;
  names.forEach((name, i) => {
    const sprite = ITEM_ART[name];
    const left = Math.round(herCell + ((i % columns) + 0.5) * step - (sprite.rows[0].length * hud) / 2);
    draw(sheet, sprite, left, groundLine(Math.floor(i / columns)) - sprite.rows.length * hud, hud);
  });

  writeFileSync(new URL('sheet.png', outDir), png(sheet, 1));
  console.log(`sheet.png: ${sheet.width} x ${sheet.height} pixels`);
}

const [first, second] = process.argv.slice(2);
if (first === 'items') renderItems(folder(second ?? 'process/art/A-i2'));
else renderForest(folder(first ?? 'process/art/A-i1'));
