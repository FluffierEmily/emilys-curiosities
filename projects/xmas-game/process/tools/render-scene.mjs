// Renders the whole tile of a level to a PNG: the ground, the buildings in their order from back
// to front, and the obstacles as marks. For the design of a level, where the game shows one view.
//
// Run from projects/xmas-game:
//   node process/tools/render-scene.mjs <forest|lake|dresden|sandyHook|suburb> <output file> [left top width height scale]
//
// The defaults are the whole tile, 1200 by 1200, at 1 picture pixel a unit. The base of each
// building, which blocks her, has a red outline with the word `bases` as the last argument.
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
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
const { expandLevel, LEVEL_SIZE } = await load('src/game/levels/level.ts');
const { BUILDING_ART } = await load('src/art/buildings/index.ts');
const { BULBS, HALO, haloArt } = await load('src/art/buildings/homes-lights.ts');
const { mix } = await load('src/art/canvas.ts');
const { boulderArt, BOULDER_DETAIL, boulderOf } = await load('src/art/boulders.ts');
const { groundArt } = await load('src/art/ground/index.ts');
const { overWave, WATER, waveFrames } = await load('src/art/ground/waves.ts');
const { TILE } = await load('src/art/ground/tile.ts');
const { FOUNTAIN_SIDE, fountainFrames } = await load('src/art/fountain.ts');
const { garlandPoints, litBuilding, bulbColor } = await load('src/art/night/light.ts');
const { SPRITES } = await load('src/art/sprites/index.ts');

const MARK = { tall: 0x2f6d3a, low: 0x8e6a4a, branch: 0xb98a4e };

const wrap = (v) => ((v % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE;

const args = process.argv.slice(2);
const bases = args[args.length - 1] === 'bases' && args.pop() === 'bases';
const [biome, file, left = 0, top = 0, width = LEVEL_SIZE, height = LEVEL_SIZE, scale = 1] = args.map((a, i) => (i < 2 ? a : Number(a)));
if (!LEVELS[biome] || !file) {
  console.error('Give the level and the output file.');
  process.exit(1);
}

const level = expandLevel(LEVELS[biome]);
const c = canvas(width, height, 0);
const ground = groundArt(level);
// The water moves in the game. This is its first frame.
const waves = WATER[biome] && waveFrames(WATER[biome])[0];
for (let y = 0; y < height; y++) {
  // A picture that reaches over an edge of the tile shows the other side.
  for (let x = 0; x < width; x++) {
    const at = wrap(top + y) * LEVEL_SIZE + wrap(left + x);
    const wave = waves ? waves[(wrap(top + y) % TILE) * TILE + (wrap(left + x) % TILE)] : 0;
    paint(c, x, y, overWave(ground.pixels[at], ground.sheer[at], wave));
  }
}
const jet = fountainFrames()[0];
for (const f of level.fountains) drawArt(c, jet, f.x - FOUNTAIN_SIDE / 2 - left, f.y - FOUNTAIN_SIDE / 2 - top);

/** Paints a unit when the picture has it. */
function paintIn(x, y, color) {
  const [px, py] = [Math.round(x), Math.round(y)];
  if (px >= 0 && py >= 0 && px < width && py < height) paint(c, px, py, color);
}

/** Everything that stands, from back to front. */
const things = [];
for (const p of level.parts) {
  const size = { w: Math.round(p.halfW * 2), d: Math.round(p.halfH * 2), rise: Math.round(p.rise), style: p.style };
  const x = Math.round(p.x) - Math.round(p.halfW) - left;
  const foot = Math.round(p.y) + Math.round(p.halfH) - top;
  things.push({
    // A roof that she can walk under hangs over everything.
    y: p.kind === 'gasRoof' ? Infinity : p.y + p.halfH,
    draw: () => {
      if (BUILDING_ART[p.kind]) {
        const art = BUILDING_ART[p.kind](size);
        drawArt(c, level.night ? litBuilding(level, p, art) : art, x, foot - size.d - size.rise);
      }
      // The halos of the Christmas lights, in one phase of their twinkle.
      if (p.style !== undefined) {
        const bulbs = BULBS[p.kind]?.(size) ?? [];
        const halo = haloArt(size, bulbs, 0);
        halo.pixels.forEach((color, at) => {
          const gx = x - HALO + (at % halo.width);
          const gy = foot - size.d - size.rise - HALO + Math.floor(at / halo.width);
          if (color >= 0 && gx >= 0 && gy >= 0 && gx < width && gy < height) paint(c, gx, gy, mix(c.pixels[gy * width + gx], color, 0.34));
        });
        bulbs.forEach((b, i) => i % 2 === 0 && paint(c, x + b.x, foot - size.d - size.rise + b.y, mix(b.color, 0xffffff, 0.6)));
      }
      if (!bases) return;
      for (let i = 0; i < size.w; i++) for (const y of [foot - size.d, foot - 1]) paint(c, x + i, y, 0xff0000);
      for (let i = 0; i < size.d; i++) for (const at of [x, x + size.w - 1]) paint(c, at, foot - 1 - i, 0xff0000);
    },
  });
}
for (const o of level.obstacles) {
  things.push({
    y: o.y,
    draw: () => {
      const tree = biome === 'sandyHook' ? SPRITES.needleTree : SPRITES.tree;
      if (o.look === 'tree' || ((biome === 'forest' || biome === 'sandyHook') && o.kind === 'tall')) {
        drawSprite(c, tree, Math.round(o.x - left) - tree.anchorX, Math.round(o.y - top) - tree.anchorY);
        return;
      }
      const boulder = boulderOf(biome, o);
      if (boulder) {
        // One pixel of every two: the game shows them all.
        const { art, anchorX, anchorY } = boulderArt(biome, boulder.kind, boulder.shape);
        for (let y = 0; y < art.height; y += BOULDER_DETAIL) {
          for (let x = 0; x < art.width; x += BOULDER_DETAIL) {
            const color = art.pixels[y * art.width + x];
            if (color >= 0) paint(c, Math.round(o.x - left) + (x - anchorX) / BOULDER_DETAIL, Math.round(o.y - top) + (y - anchorY) / BOULDER_DETAIL, color);
          }
        }
        return;
      }
      const r = Math.round(o.radius);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) paint(c, Math.round(o.x - left) + x, Math.round(o.y - top) + y, MARK[o.kind]);
    },
  });
}
things.sort((a, b) => a.y - b.y).forEach((t) => t.draw());
for (const [spot, name] of [[level.arrive, 'player'], [level.portal, 'present']]) {
  const s = SPRITES[name];
  drawSprite(c, s, Math.round(spot.x - left) - s.anchorX, Math.round(spot.y - top) - s.anchorY);
}
for (const g of level.garlands) garlandPoints(g, 5).forEach((b, i) => paintIn(b.x - left, b.y - b.z - top, bulbColor(i)));
writeFileSync(resolve(file), png(c, scale));
console.log(`${file}: ${width * scale} x ${height * scale} pixels`);
