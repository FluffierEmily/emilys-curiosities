// Renders her 4 turns and her run to PNG files, so that the artist can judge them.
//
// Run from projects/xmas-game:
//   node process/tools/render-player.mjs [output folder]
//
// The output folder is process/art/player when none is given. The script writes run-2x.png, at
// about the size that a phone shows, and run-5x.png for a close look. Both show three bands of ground:
// the snow of the forest, the cobblestone of Dresden, and the asphalt of a road. Each band has a
// row for right, down, left, and up: first she stands, and then come the frames of the run.
//
// Node loads the .ts files directly, because they hold only TypeScript that Node can erase.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { canvas, drawSprite, paint, png } from './png.mjs';

// An older Node 22 loads .ts files only with a flag: the script then starts itself again with it.
if (!process.features.typescript && !process.execArgv.includes('--experimental-strip-types')) {
  const args = ['--experimental-strip-types', '--no-warnings', fileURLToPath(import.meta.url), ...process.argv.slice(2)];
  process.exit(spawnSync(process.execPath, args, { stdio: 'inherit' }).status ?? 1);
}

const ROOT = new URL('../../', import.meta.url);
const { PLAYER_RUNS, PLAYER_TURNS } = await import(new URL('src/art/sprites/player.ts', ROOT).href);
const { spriteProblems } = await import(new URL('src/art/sprite.ts', ROOT).href);
const { PALETTE } = await import(new URL('src/art/palette.ts', ROOT).href);

/** A row for each direction: she stands, and then the frames of her run. */
const ROWS = PLAYER_TURNS.map((turn, k) => [turn, ...PLAYER_RUNS[k]]);
/** The grounds of the bands: the snow, and the middle tones of cobblestone and asphalt. */
const GROUNDS = [PALETTE.snow, 0xa8a092, 0x5a5d63];
/** The picture pixels for each sprite pixel in the two pictures. */
const SCALES = [2, 5];
/** The empty ground round a sprite, in sprite pixels. */
const MARGIN = 3;
/** The shadow on the ground under her soles: how dark it is, and half its width and half its height. */
const SHADOW = { alpha: 0.18, rx: 10, ry: 3 };

/** Stops the script when her data has a problem, or when a drawing does not fit the others. */
function check() {
  const first = PLAYER_TURNS[0];
  const problems = ROWS.flatMap((row, k) =>
    row.flatMap((sprite, i) => {
      const found = spriteProblems(sprite);
      if (sprite.rows.length !== first.rows.length) found.push(`${sprite.rows.length} rows, and the first turn has ${first.rows.length}.`);
      if (sprite.anchorY !== first.anchorY) found.push(`the anchor is at row ${sprite.anchorY}, and that of the first turn is at row ${first.anchorY}.`);
      const soles = sprite.rows.findLastIndex((r) => /[^.]/.test(r));
      // A foot that comes towards the viewer lands up to 2 rows under the ground line of her middle.
      if (soles < sprite.anchorY + 9 || soles > sprite.anchorY + 13) found.push(`the soles are at row ${soles}, and the ground is 11 rows under the anchor.`);
      return found.map((problem) => `turn ${k}, drawing ${i}: ${problem}`);
    }),
  );
  if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
}

/** Mixes `color` into the pixel at `x` and `y`. */
function blend(c, x, y, color, alpha) {
  if (x < 0 || y < 0 || x >= c.width || y >= c.height) return;
  const under = c.pixels[y * c.width + x];
  let mixed = 0;
  for (const shift of [16, 8, 0]) {
    const value = Math.round(((under >> shift) & 0xff) * (1 - alpha) + ((color >> shift) & 0xff) * alpha);
    mixed |= value << shift;
  }
  c.pixels[y * c.width + x] = mixed;
}

/** Draws a turn with its anchor at `x` and `y`, on a soft shadow under its soles. */
function stand(c, sprite, x, y) {
  const ground = y + 12;
  for (let dy = -SHADOW.ry; dy < SHADOW.ry; dy++) {
    for (let dx = -SHADOW.rx; dx <= SHADOW.rx; dx++) {
      const u = dx / SHADOW.rx;
      const v = (dy + 0.5) / SHADOW.ry;
      if (u * u + v * v <= 1) blend(c, x + dx, ground + dy - 1, PALETTE.outline, SHADOW.alpha);
    }
  }
  drawSprite(c, sprite, x - sprite.anchorX, y - sprite.anchorY);
}

/** Fills the rows from `top` to `top + height` with `color`. */
function fill(c, top, height, color) {
  for (let y = top; y < top + height; y++) {
    for (let x = 0; x < c.width; x++) paint(c, x, y, color);
  }
}

/** Every row on each ground. */
function sheet() {
  const { rows, anchorX, anchorY } = PLAYER_TURNS[0];
  const cell = rows[0].length + MARGIN;
  const height = rows.length + 2 * MARGIN;
  const band = height * ROWS.length;
  const c = canvas(ROWS[0].length * cell + MARGIN, band * GROUNDS.length, GROUNDS[0]);
  GROUNDS.forEach((color, g) => {
    fill(c, g * band, band, color);
    ROWS.forEach((row, y) =>
      row.forEach((sprite, i) => stand(c, sprite, MARGIN + i * cell + anchorX, g * band + y * height + MARGIN + anchorY)),
    );
  });
  return c;
}

check();
const outDir = new URL(`${process.argv[2] ?? 'process/art/player'}/`, ROOT);
mkdirSync(outDir, { recursive: true });
const picture = sheet();
for (const scale of SCALES) {
  writeFileSync(new URL(`run-${scale}x.png`, outDir), png(picture, scale));
  console.log(`run-${scale}x.png: ${picture.width * scale} x ${picture.height * scale} pixels`);
}
