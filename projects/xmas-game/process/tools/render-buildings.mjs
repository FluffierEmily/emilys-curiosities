// Renders the buildings of one set to PNG files, so that the artist can look at them.
//
// Run from projects/xmas-game:
//   node process/tools/render-buildings.mjs <dresden|homes|sandyHook> [output folder]
//
// The output folder is process/art/I-i1 when none is given. The script writes:
//   <set>-<kind>-<w>x<d>.png  the most used size of each kind, at 4 picture pixels a unit
//   <set>-sheet.png           every kind and size of the levels, at 3 picture pixels a unit,
//                             each on the ground of its level, with her beside it for scale
// A kind without a drawing is left out.
//
// Node loads the .ts files directly, because they hold only TypeScript that Node can erase.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { canvas, drawArt, drawSprite, paint, png } from './png.mjs';

// An older Node 22 loads .ts files only with a flag: the script then starts itself again with it.
if (!process.features.typescript && !process.execArgv.includes('--experimental-strip-types')) {
  const args = ['--experimental-strip-types', '--no-warnings', fileURLToPath(import.meta.url), ...process.argv.slice(2)];
  process.exit(spawnSync(process.execPath, args, { stdio: 'inherit' }).status ?? 1);
}

const ROOT = new URL('../../', import.meta.url);
const load = (path) => import(new URL(path, ROOT).href);
const { LEVELS } = await load('src/game/levels/index.ts');
const { DRESDEN_ART } = await load('src/art/buildings/dresden.ts');
const { HOMES_ART } = await load('src/art/buildings/homes.ts');
const { SANDY_HOOK_ART } = await load('src/art/buildings/sandy-hook.ts');
const { SPRITES } = await load('src/art/sprites/index.ts');

const SETS = { dresden: DRESDEN_ART, homes: HOMES_ART, sandyHook: SANDY_HOOK_ART };
/** The ground of each level, as the engine paints it. */
const GROUND = { forest: 0xe4ecf3, lake: 0xcde6f6, dresden: 0xa8a092, sandyHook: 0xeef3f6, suburb: 0xe4ecf3 };
const SINGLE_SCALE = 4;
const SHEET_SCALE = 3;
/** The empty ground round a building, in units. */
const MARGIN = 6;
/** The widest sheet, in units: 1980 picture pixels. */
const SHEET_WIDTH = 660;

/** Every kind and size of the levels that the set can draw, with how often each is used. */
function sizes(art) {
  const found = new Map();
  for (const [biome, level] of Object.entries(LEVELS)) {
    for (const part of level.parts) {
      if (!art[part.kind]) continue;
      const size = { w: Math.round(part.halfW * 2), d: Math.round(part.halfH * 2), rise: Math.round(part.rise) };
      const key = `${part.kind} ${size.w} ${size.d} ${size.rise}`;
      const entry = found.get(key) ?? { kind: part.kind, size, ground: GROUND[biome], count: 0 };
      entry.count++;
      found.set(key, entry);
    }
  }
  return [...found.values()].sort((a, b) => a.kind.localeCompare(b.kind) || a.size.w - b.size.w || a.size.d - b.size.d);
}

const [set, outPath = 'process/art/I-i1'] = process.argv.slice(2);
if (!SETS[set]) {
  console.error('Give the set: dresden, homes, or sandyHook.');
  process.exit(1);
}
const outDir = new URL(`${outPath}/`, ROOT);
mkdirSync(outDir, { recursive: true });
const items = sizes(SETS[set]).map((item) => ({ ...item, art: SETS[set][item.kind](item.size) }));
const her = SPRITES.player;
const herWidth = her.rows[0].length;

for (const kind of Object.keys(SETS[set])) {
  const typical = items.filter((i) => i.kind === kind).sort((a, b) => b.count - a.count)[0];
  if (!typical) {
    console.log(`${kind}: no level uses it`);
    continue;
  }
  const { art, size, ground } = typical;
  const c = canvas(art.width + 2 * MARGIN, art.height + 2 * MARGIN, ground);
  drawArt(c, art, MARGIN, MARGIN);
  const name = `${set}-${kind}-${size.w}x${size.d}.png`;
  writeFileSync(new URL(name, outDir), png(c, SINGLE_SCALE));
  console.log(`${name}: rise ${size.rise}`);
}

// The sheet: one cell for each item, with her at its right. A full row wraps.
const rows = [];
let used = Infinity;
for (const item of items) {
  const width = item.art.width + herWidth + 3 * MARGIN;
  if (used + width > SHEET_WIDTH) {
    rows.push({ cells: [], height: 0 });
    used = 0;
  }
  const row = rows[rows.length - 1];
  row.cells.push({ ...item, left: used, width });
  row.height = Math.max(row.height, item.art.height + 2 * MARGIN, her.rows.length + 2 * MARGIN);
  used += width;
}
if (rows.length > 0) {
  const widths = rows.map((r) => r.cells.reduce((sum, cell) => sum + cell.width, 0));
  const sheet = canvas(Math.max(...widths), rows.reduce((sum, r) => sum + r.height, 0), 0x0f172a);
  let top = 0;
  for (const row of rows) {
    for (const cell of row.cells) {
      for (let y = 0; y < row.height; y++) {
        for (let x = 0; x < cell.width; x++) paint(sheet, cell.left + x, top + y, cell.ground);
      }
      const foot = top + row.height - MARGIN;
      drawArt(sheet, cell.art, cell.left + MARGIN, foot - cell.art.height);
      drawSprite(sheet, her, cell.left + 2 * MARGIN + cell.art.width, foot - her.rows.length);
    }
    top += row.height;
  }
  writeFileSync(new URL(`${set}-sheet.png`, outDir), png(sheet, SHEET_SCALE));
  console.log(`${set}-sheet.png: ${sheet.width * SHEET_SCALE} x ${sheet.height * SHEET_SCALE} pixels, ${items.length} sizes`);
} else {
  console.log('No sheet: nothing to draw.');
}
