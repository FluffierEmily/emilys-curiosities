// Renders the sprites of the art track to PNG files, so that the artist can look at them.
//
// Run from projects/xmas-game:
//   node process/tools/render-sprite.mjs [output folder]
//   node process/tools/render-sprite.mjs items [output folder]
//   node process/tools/render-sprite.mjs wolf [output folder]
//   node process/tools/render-sprite.mjs effects [output folder]
//
// Without `items`, `wolf`, or `effects`, the script renders the forest set. The output folder is process/art/A-i1
// when none is given. The script writes:
//   <name>.png  each sprite of src/art/sprites/index.ts but the wolf, at 8 times its size, on the snow of the forest
//   sheet.png   every one of these sprites on one ground line at 3 times its size, which is what a phone shows,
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
// With `wolf`, the script renders the poses of the wolf. The output folder is process/art/I-i1
// when none is given. The script writes:
//   <name>.png      each pose at 8 times its size, on the snow of the forest
//   wolf-sheet.png  three bands of ground: the snow of the forest, the cobblestone of Dresden,
//                   and the asphalt of a road. In each band, she, a snowman, and every pose
//                   stand in two rows: at 3 picture pixels for each sprite pixel, which is
//                   what a phone shows, and at 6.
//
// With `effects`, the script renders the effect sprites. The output folder is
// process/art/I-i3/effects when none is given. The script writes:
//   <name>.png         each sprite of src/art/effects/index.ts at 8 times its size, on the snow of the forest
//   effects-sheet.png  three bands of ground: snow, cobblestone, and asphalt. In each band, every
//                      effect lies in two rows: at 8 picture pixels for each sprite pixel, and at 3,
//                      which is what a phone shows.
//   effects-on.png     the same three bands, with the effects where the game shows them, at 6
//                      picture pixels for each sprite pixel and at 3: a snowman under each frame
//                      of the flame, and the three snowballs in flight beside her.
//   drips-on.png       the drops of blood on each kind of enemy. Three blocks side by side: snow,
//                      cobblestone, and asphalt. In each block, a row for the snowman, the elf,
//                      the gingerbread, and the wolf, with one frame of the drops in each of its
//                      three places and a spot of the trail behind it. Above at 6 picture pixels
//                      for each sprite pixel, and below at 3. The elf and the gingerbread are
//                      stand-ins: the engine draws them as shapes, and this script copies them.
//
// Node loads the .ts files directly, because they hold only TypeScript that Node can erase.
// No dependency: the PNG is written with node:zlib.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

// An older Node 22 loads .ts files only with a flag: the script then starts itself again with it.
if (!process.features.typescript && !process.execArgv.includes('--experimental-strip-types')) {
  const args = ['--experimental-strip-types', '--no-warnings', fileURLToPath(import.meta.url), ...process.argv.slice(2)];
  process.exit(spawnSync(process.execPath, args, { stdio: 'inherit' }).status ?? 1);
}

const ROOT = new URL('../../', import.meta.url);
const { SPRITES } = await import(new URL('src/art/sprites/index.ts', ROOT).href);
const { ITEM_ART } = await import(new URL('src/art/items/index.ts', ROOT).href);
const { EFFECT_ART } = await import(new URL('src/art/effects/index.ts', ROOT).href);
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

/** Whether a sprite of the index is a pose of the wolf, which has a sheet of its own. */
const isWolf = (name) => name.startsWith('wolf');
/**
 * The sheet of the wolf. `grounds` are the colors of its bands: the snow, and `cobble` and
 * `road` of `GROUND_COLORS` in src/engine/draw.ts. `scales` are the picture pixels for each
 * sprite pixel in the two rows of a band. `rowHeight`, `ground`, and `gap` are the height of
 * a row, its ground line, and the space between two sprites, in sprite pixels. `shadow` is
 * half the width of the shadow under the wolf, which lies under its anchor in every pose.
 */
const WOLF_SHEET = {
  grounds: [FOREST_GROUND.base, 0xa8a092, 0x5a5d63],
  scales: [3, 6],
  rowHeight: 25,
  ground: 22,
  gap: 4,
  shadow: 8,
};

/**
 * The two sheets of the effects. `grounds` are the colors of the bands, as in the sheet of
 * the wolf. `scales` and `onScales` are the picture pixels for each sprite pixel in the two
 * rows of a band, in the sheet and in the picture of the effects in their place. `rowHeight`,
 * `ground`, and `gap` are the height of a row, its ground line, and the space between two
 * sprites, in sprite pixels. `trail` is where the spots of blood lie behind a snowman: the
 * name of the spot, and its place from the anchor of the snowman, to the left and down.
 */
const EFFECT_SHEET = {
  grounds: [FOREST_GROUND.base, 0xa8a092, 0x5a5d63],
  scales: [8, 3],
  onScales: [6, 3],
  rowHeight: 20,
  onRowHeight: 26,
  ground: 23,
  gap: 3,
  /** The picture of the drops: the width and the height of the place of one enemy, and where its centre is in it. */
  dripCell: { width: 34, height: 26, x: 19, y: 14 },
  /** Where the spot of the trail lies, from the centre of the enemy. */
  spot: { dx: -13, dy: 7 },
};

/**
 * Stand-ins for the two enemies that the engine draws as shapes, in `elfContext` and
 * `gingerbreadContext` of src/engine/draw.ts: the same sizes and the same colors, as
 * sprites, so that an effect can be looked at on them. The anchor is the centre of the enemy.
 */
const STAND_IN_KEY = { o: PALETTE.outline, W: PALETTE.white, R: PALETTE.red, S: PALETTE.skin, K: PALETTE.hair, e: 0x2e8b3a, n: 0xa0622d };
const ELF_STAND_IN = {
  rows: [
    '.WW......',
    '.WWo.....',
    '..oRo....',
    '..oRRo...',
    '.oRRRo...',
    '.oRRRRo..',
    'oRRRRRRo.',
    '.oSSSSo..',
    '..SSSK...',
    '..SSSS...',
    'oeeeeeeo.',
    'oeeeeeeo.',
    'oeeeeeeo.',
    'oKKKKKKo.',
    'oeeeeeeo.',
    'oeeeeeeo.',
    '.oooooo..',
  ],
  palette: STAND_IN_KEY,
  anchorX: 4,
  anchorY: 11,
};
const GINGERBREAD_STAND_IN = {
  rows: [
    '....ooooo...',
    '...onnnnno..',
    '...onnKnKo..',
    '...onnnnno..',
    '....onnno...',
    'ooooonnnnooo',
    'oWnnnnWnnnWo',
    'oWnnnnnnnnWo',
    'oooonnWnnooo',
    '..onnnnnno..',
    '..onnoonno..',
    '..onnoonno..',
    '...oo..oo...',
  ],
  palette: STAND_IN_KEY,
  anchorX: 6,
  anchorY: 7,
};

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
 * and its lowest row lies on the line. A soft shadow lies on the ground under its base, or
 * under the columns from `span.left` to `span.right` when a span is given.
 * Each sprite pixel is `scale` picture pixels large.
 */
function stand(c, sprite, x, ground, scale = 1, span = baseSpan(sprite)) {
  const left = x - sprite.anchorX * scale;
  const top = ground - sprite.rows.length * scale;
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
  const names = Object.keys(SPRITES).filter((name) => !isWolf(name));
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

/** The wolf: a picture of each pose on snow, and the sheet with all of them on three grounds. */
function renderWolf(outDir) {
  const names = Object.keys(SPRITES).filter(isWolf);
  check(SPRITES);
  // The shadow stays under the anchor, also when the paws are off the ground.
  const shadowOf = (sprite) => ({
    left: sprite.anchorX - WOLF_SHEET.shadow,
    right: sprite.anchorX + WOLF_SHEET.shadow - 1,
  });

  for (const name of names) {
    const sprite = SPRITES[name];
    const width = sprite.rows[0].length;
    const c = canvas(width + 2 * MARGIN, sprite.rows.length + 2 * MARGIN, FOREST_GROUND.base);
    stand(c, sprite, MARGIN + sprite.anchorX, MARGIN + sprite.rows.length, 1, shadowOf(sprite));
    writeFileSync(new URL(`${name}.png`, outDir), png(c, SINGLE_SCALE));
    console.log(`${name}.png: ${width} x ${sprite.rows.length} pixels`);
  }

  // The sheet is built in picture pixels, because its rows have two sizes of pixel.
  const { grounds, scales, rowHeight, ground, gap } = WOLF_SHEET;
  const line = ['player', 'snowman', ...names];
  const unitWidth = line.reduce((sum, name) => sum + SPRITES[name].rows[0].length + gap, gap);
  const bandHeight = scales.reduce((sum, scale) => sum + rowHeight * scale, 0);
  const sheet = canvas(unitWidth * Math.max(...scales), bandHeight * grounds.length, grounds[0]);
  grounds.forEach((color, band) => {
    let top = band * bandHeight;
    for (let y = top; y < top + bandHeight; y++) {
      for (let x = 0; x < sheet.width; x++) paint(sheet, x, y, color);
    }
    for (const scale of scales) {
      let x = gap;
      for (const name of line) {
        const sprite = SPRITES[name];
        const span = isWolf(name) ? shadowOf(sprite) : undefined;
        stand(sheet, sprite, (x + sprite.anchorX) * scale, top + ground * scale, scale, span);
        x += sprite.rows[0].length + gap;
      }
      top += rowHeight * scale;
    }
  });
  writeFileSync(new URL('wolf-sheet.png', outDir), png(sheet, 1));
  console.log(`wolf-sheet.png: ${sheet.width} x ${sheet.height} pixels`);
}

/** Fills the rows from `top` to `top + height` of a picture with one color. */
function band(c, top, height, color) {
  for (let y = top; y < top + height; y++) {
    for (let x = 0; x < c.width; x++) paint(c, x, y, color);
  }
}

/** Draws a sprite with its anchor at the sprite pixel `x`, `y` of a row whose pixels are `scale` picture pixels large. */
function place(c, sprite, x, y, top, scale) {
  draw(c, sprite, (x - sprite.anchorX) * scale, top + (y - sprite.anchorY) * scale, scale);
}

/** The effects: a picture of each on snow, the sheet with all of them, and the picture of them in their place. */
function renderEffects(outDir) {
  const names = Object.keys(EFFECT_ART);
  check(EFFECT_ART);
  check({ player: SPRITES.player, snowman: SPRITES.snowman });
  const { grounds, scales, onScales, rowHeight, onRowHeight, ground, gap, dripCell, spot } = EFFECT_SHEET;

  for (const name of names) {
    const sprite = EFFECT_ART[name];
    const width = sprite.rows[0].length;
    const c = canvas(width + 2 * MARGIN, sprite.rows.length + 2 * MARGIN, FOREST_GROUND.base);
    draw(c, sprite, MARGIN, MARGIN);
    writeFileSync(new URL(`${name}.png`, outDir), png(c, SINGLE_SCALE));
    console.log(`${name}.png: ${width} x ${sprite.rows.length} pixels`);
  }

  // The sheet: every effect in a row, each in the middle of the height of the row.
  const unitWidth = names.reduce((sum, name) => sum + EFFECT_ART[name].rows[0].length + gap, gap);
  const bandHeight = scales.reduce((sum, scale) => sum + rowHeight * scale, 0);
  const sheet = canvas(unitWidth * Math.max(...scales), bandHeight * grounds.length, grounds[0]);
  grounds.forEach((color, i) => {
    let top = i * bandHeight;
    band(sheet, top, bandHeight, color);
    for (const scale of scales) {
      let x = gap;
      for (const name of names) {
        const sprite = EFFECT_ART[name];
        draw(sheet, sprite, x * scale, top + Math.floor((rowHeight - sprite.rows.length) / 2) * scale, scale);
        x += sprite.rows[0].length + gap;
      }
      top += rowHeight * scale;
    }
  });
  writeFileSync(new URL('effects-sheet.png', outDir), png(sheet, 1));
  console.log(`effects-sheet.png: ${sheet.width} x ${sheet.height} pixels`);

  // The effects in their place. A flame lies with its anchor on the anchor of the snowman,
  // and a snowball flies at the height of her hands.
  const { snowman, player } = SPRITES;
  const flames = names.filter((name) => name.startsWith('flame'));
  const drips = names.filter((name) => name.startsWith('drip'));
  const balls = names.filter((name) => name.startsWith('ball'));
  const step = snowman.rows[0].length + 2 * gap;
  const onWidth = (flames.length + 1) * step + balls.length * 12 + 24;
  const onBand = onScales.reduce((sum, scale) => sum + onRowHeight * scale, 0);
  const on = canvas(onWidth * Math.max(...onScales), onBand * grounds.length, grounds[0]);
  grounds.forEach((color, i) => {
    let top = i * onBand;
    band(on, top, onBand, color);
    for (const scale of onScales) {
      const groundLine = top + ground * scale;
      // The anchor of a snowman that stands on the ground line, in sprite pixels of the row.
      const bodyY = ground - (snowman.rows.length - snowman.anchorY);
      let x = gap + snowman.anchorX;
      // A snowman with no effect, to compare.
      stand(on, snowman, x * scale, groundLine, scale);
      x += step;
      for (const name of flames) {
        stand(on, snowman, x * scale, groundLine, scale);
        place(on, EFFECT_ART[name], x, bodyY, top, scale);
        x += step;
      }
      x += 4;
      stand(on, player, x * scale, groundLine, scale);
      x += 4;
      for (const name of balls) {
        x += 12;
        place(on, EFFECT_ART[name], x, ground - 9, top, scale);
      }
      top += onRowHeight * scale;
    }
  });
  writeFileSync(new URL('effects-on.png', outDir), png(on, 1));
  console.log(`effects-on.png: ${on.width} x ${on.height} pixels`);

  // The drops on each kind of enemy. They lie with their anchor on the centre of the enemy,
  // in front of it, and the spot of the trail lies under it.
  const spots = names.filter((name) => name.startsWith('splat'));
  const enemies = [snowman, ELF_STAND_IN, GINGERBREAD_STAND_IN, SPRITES.wolfRunA];
  check({ elf: ELF_STAND_IN, gingerbread: GINGERBREAD_STAND_IN });
  const blockWidth = drips.length * dripCell.width;
  const blockHeight = enemies.length * dripCell.height;
  const big = Math.max(...onScales);
  const dripsOn = canvas(grounds.length * blockWidth * big, onScales.reduce((sum, scale) => sum + blockHeight * scale, 0), grounds[0]);
  let blockTop = 0;
  for (const scale of onScales) {
    grounds.forEach((color, i) => {
      // The blocks of the smaller size lie side by side at the left, on their own ground.
      const left = i * blockWidth * scale;
      const right = i === grounds.length - 1 ? dripsOn.width : left + blockWidth * scale;
      for (let y = blockTop; y < blockTop + blockHeight * scale; y++) {
        for (let x = left; x < right; x++) paint(dripsOn, x, y, color);
      }
      enemies.forEach((enemy, row) => {
        drips.forEach((name, column) => {
          const x = i * blockWidth + column * dripCell.width + dripCell.x;
          const y = row * dripCell.height + dripCell.y;
          place(dripsOn, EFFECT_ART[spots[column % spots.length]], x + spot.dx, y + spot.dy, blockTop, scale);
          place(dripsOn, enemy, x, y, blockTop, scale);
          place(dripsOn, EFFECT_ART[name], x, y, blockTop, scale);
        });
      });
    });
    blockTop += blockHeight * scale;
  }
  writeFileSync(new URL('drips-on.png', outDir), png(dripsOn, 1));
  console.log(`drips-on.png: ${dripsOn.width} x ${dripsOn.height} pixels`);
}

const [first, second] = process.argv.slice(2);
if (first === 'items') renderItems(folder(second ?? 'process/art/A-i2'));
else if (first === 'wolf') renderWolf(folder(second ?? 'process/art/I-i1'));
else if (first === 'effects') renderEffects(folder(second ?? 'process/art/I-i3/effects'));
else renderForest(folder(first ?? 'process/art/A-i1'));
