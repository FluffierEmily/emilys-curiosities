// Writes every boulder in the rock of each biome, on one sheet, as a PNG.
// Run from projects/xmas-game:
//   node process/tools/render-boulders.mjs <output file> [scale]
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canvas, drawArt, paint, png } from './png.mjs';

// An older Node 22 loads .ts files only with a flag: the script then starts itself again with it.
if (!process.features.typescript && !process.execArgv.includes('--experimental-strip-types')) {
  const args = ['--experimental-strip-types', '--no-warnings', fileURLToPath(import.meta.url), ...process.argv.slice(2)];
  process.exit(spawnSync(process.execPath, args, { stdio: 'inherit' }).status ?? 1);
}

const load = (path) => import(new URL(`../../${path}`, import.meta.url).href);
const { BOULDER_BLOCKS, BOULDER_DETAIL, boulderArt, ROCKS } = await load('src/art/boulders.ts');
const { SPRITES } = await load('src/art/sprites/index.ts');

const [file, scale = 3] = process.argv.slice(2);
if (!file) {
  console.error('Give the output file.');
  process.exit(1);
}
const GROUND = { forest: 0xe4ecf3, lake: 0xbcd6e8, sandyHook: 0xd9c9a3 };
const shapes = Object.entries(BOULDER_BLOCKS).flatMap(([kind, all]) => all.map((_, shape) => [kind, shape]));
const biomes = Object.keys(ROCKS);
const start = performance.now();
const rows = biomes.map((biome) => shapes.map(([kind, shape]) => boulderArt(biome, kind, shape)));
console.log(`${rows.flat().length} boulders in ${Math.round(performance.now() - start)} ms`);
const PAD = 6;
const widths = shapes.map((_, i) => rows[0][i].art.width + PAD);
const above = Math.max(...rows[0].map((b) => b.anchorY)) + PAD;
const row = above + Math.max(...rows[0].map((b) => b.art.height - b.anchorY)) + PAD;
const c = canvas(60 + widths.reduce((a, b) => a + b, 0), row * biomes.length, 0);
rows.forEach((row_, r) => {
  for (let y = r * row; y < (r + 1) * row; y++) for (let x = 0; x < c.width; x++) paint(c, x, y, GROUND[biomes[r]] ?? 0xffffff);
  // She stands at the left, for the size.
  const her = SPRITES.player;
  her.rows.forEach((line, y) => {
    for (let x = 0; x < line.length * BOULDER_DETAIL; x++) {
      const color = her.palette[line[Math.floor(x / BOULDER_DETAIL)]];
      if (color !== undefined) for (let k = 0; k < BOULDER_DETAIL; k++) paint(c, 8 + x, r * row + above + (y - her.anchorY) * BOULDER_DETAIL + k, color);
    }
  });
  let left = 60;
  row_.forEach((b, i) => {
    drawArt(c, b.art, left, r * row + above - b.anchorY);
    left += widths[i];
  });
});
writeFileSync(resolve(file), png(c, Number(scale)));
