// Renders the 12 turns and the 4 runs of her to PNG files, so that the artist can judge the rotation.
//
// Run from projects/xmas-game:
//   node process/tools/render-player.mjs [output folder]
//
// The output folder is process/art/I-i3/player when none is given. The script writes:
//   turns-3x.png   three bands of ground: the snow of the forest, the cobblestone of Dresden,
//                  and the asphalt of a road. In each band, at the left, the 12 turns stand on
//                  a clock face, each at its own direction round the centre. At the right are
//                  the 12 turns in a row, and under them a strip of the turns 0 to 11 and 0
//                  again, side by side with no space, to judge the rotation. 3 picture pixels
//                  for each sprite pixel, which is what a phone shows.
//   turns-8x.png   the same picture at 8 picture pixels for each sprite pixel.
//   detail-a.png   the turns 0 to 6 at 8 times their size, on each of the three grounds.
//   detail-b.png   the turns 6 to 11 and 0, in the same way.
//   back-3x.png    the turns 6 to 11 and 0 once more, at 3 times their size: the half of the
//                  rotation that shows her back, to judge that each step is equally large.
//   run-8x.png     her run to the right, down, left, and up, one below the other, at 8 times
//                  its size: in each row she stands first, and then come the frames of the run.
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
const { PLAYER, PLAYER_RUNS, PLAYER_TURNS } = await import(new URL('src/art/sprites/player.ts', ROOT).href);
const { spriteProblems } = await import(new URL('src/art/sprite.ts', ROOT).href);
const { PALETTE } = await import(new URL('src/art/palette.ts', ROOT).href);

/** The grounds of the bands: the snow, and the middle tones of cobblestone and asphalt. */
const GROUNDS = [PALETTE.snow, 0xa8a092, 0x5a5d63];
/** The picture pixels for each sprite pixel in the two pictures of the sheet, and in a detail picture. */
const SHEET_SCALES = [3, 8];
const DETAIL_SCALE = 8;
/** How far a turn stands from the centre of the clock face, and the empty ground round a sprite, in sprite pixels. */
const CLOCK_RADIUS = 34;
const MARGIN = 3;
/** The space between two sprites of the row. The strip has none. */
const ROW_GAP = 3;
/** The shadow on the ground under her soles: how dark it is, and half its width and half its height. */
const SHADOW = { alpha: 0.18, rx: 6, ry: 2 };

/** Stops the script when her data has a problem, or when the turns do not fit each other. */
function check() {
  const problems = PLAYER_TURNS.flatMap((sprite, k) => spriteProblems(sprite).map((problem) => `turn ${k}: ${problem}`));
  if (PLAYER_TURNS.length !== 12) problems.push(`There are ${PLAYER_TURNS.length} turns, and not 12.`);
  if (PLAYER !== PLAYER_TURNS[3]) problems.push('PLAYER is not the front turn.');
  const first = PLAYER_TURNS[0];
  PLAYER_TURNS.forEach((sprite, k) => {
    if (sprite.rows.length !== first.rows.length) problems.push(`turn ${k}: ${sprite.rows.length} rows, and turn 0 has ${first.rows.length}.`);
    if (sprite.anchorY !== first.anchorY) problems.push(`turn ${k}: the anchor is at row ${sprite.anchorY}, and that of turn 0 is at row ${first.anchorY}.`);
    const soles = sprite.rows.findLastIndex((row) => /[^.]/.test(row));
    if (soles !== sprite.anchorY + 5) problems.push(`turn ${k}: the soles are at row ${soles}, and not 5 rows under the anchor.`);
  });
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
  const ground = y + (sprite.rows.length - sprite.anchorY);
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

/** The most pixels of a turn to the left of its anchor, to the right of it, above it, and under it. */
function reach() {
  const of = (measure) => Math.max(...PLAYER_TURNS.map(measure));
  return {
    left: of((s) => s.anchorX),
    right: of((s) => s.rows[0].length - s.anchorX),
    up: of((s) => s.anchorY),
    down: of((s) => s.rows.length - s.anchorY),
  };
}

/** The sheet: a clock face, a row, and a strip on each ground. */
function sheet() {
  const r = reach();
  const cell = r.left + r.right;
  const clock = { width: 2 * (CLOCK_RADIUS + MARGIN) + cell, height: 2 * (CLOCK_RADIUS + MARGIN) + r.up + r.down };
  const rowWidth = 12 * (cell + ROW_GAP);
  const stripWidth = 13 * cell;
  const c = canvas(clock.width + Math.max(rowWidth, stripWidth) + 2 * MARGIN, clock.height * GROUNDS.length, GROUNDS[0]);
  GROUNDS.forEach((color, band) => {
    const top = band * clock.height;
    fill(c, top, clock.height, color);
    const cx = MARGIN + CLOCK_RADIUS + r.left;
    const cy = top + MARGIN + CLOCK_RADIUS + r.up;
    // What stands lower on the picture is drawn in front, as in the game.
    const round = PLAYER_TURNS.map((sprite, k) => ({
      sprite,
      x: cx + Math.round(CLOCK_RADIUS * Math.cos((k * Math.PI) / 6)),
      y: cy + Math.round(CLOCK_RADIUS * Math.sin((k * Math.PI) / 6)),
    }));
    for (const item of round.sort((a, b) => a.y - b.y)) stand(c, item.sprite, item.x, item.y);

    const left = clock.width + MARGIN;
    const rowY = top + Math.round(clock.height * 0.3);
    PLAYER_TURNS.forEach((sprite, k) => stand(c, sprite, left + k * (cell + ROW_GAP) + r.left, rowY));
    const stripY = top + Math.round(clock.height * 0.72);
    for (let i = 0; i <= 12; i++) stand(c, PLAYER_TURNS[i % 12], left + i * cell + r.left, stripY);
  });
  return c;
}

/** The turns of `list` in a row on each ground, for a close look. */
function detail(list) {
  const r = reach();
  const cell = r.left + r.right + MARGIN;
  const height = r.up + r.down + 2 * MARGIN;
  const c = canvas(list.length * cell + MARGIN, height * GROUNDS.length, GROUNDS[0]);
  GROUNDS.forEach((color, band) => {
    fill(c, band * height, height, color);
    list.forEach((k, i) => stand(c, PLAYER_TURNS[k], MARGIN + i * cell + r.left, band * height + MARGIN + r.up));
  });
  return c;
}

/** Her run in each direction that has one, a row for each, after the standing drawing. */
function runs() {
  const r = reach();
  const cell = r.left + r.right + MARGIN;
  const height = r.up + r.down + 2 * MARGIN;
  const rows = Object.entries(PLAYER_RUNS).map(([k, frames]) => [PLAYER_TURNS[k], ...frames]);
  const c = canvas(rows[0].length * cell + MARGIN, height * rows.length, GROUNDS[0]);
  rows.forEach((row, y) => row.forEach((sprite, i) => stand(c, sprite, MARGIN + i * cell + r.left, y * height + MARGIN + r.up)));
  return c;
}

check();
const outDir = new URL(`${process.argv[2] ?? 'process/art/I-i3/player'}/`, ROOT);
mkdirSync(outDir, { recursive: true });
const write = (name, c, scale) => {
  writeFileSync(new URL(name, outDir), png(c, scale));
  console.log(`${name}: ${c.width * scale} x ${c.height * scale} pixels`);
};
const turns = sheet();
for (const scale of SHEET_SCALES) write(`turns-${scale}x.png`, turns, scale);
write('detail-a.png', detail([0, 1, 2, 3, 4, 5, 6]), DETAIL_SCALE);
write('detail-b.png', detail([6, 7, 8, 9, 10, 11, 0]), DETAIL_SCALE);
write('back-3x.png', detail([6, 7, 8, 9, 10, 11, 0]), SHEET_SCALES[0]);
write('run-8x.png', runs(), DETAIL_SCALE);
