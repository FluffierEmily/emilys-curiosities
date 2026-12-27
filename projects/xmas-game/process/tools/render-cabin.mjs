// Renders the two scenes of the ending to PNG files, so that the artist can look at them.
//
// Run from projects/xmas-game:
//   node process/tools/render-cabin.mjs [room|night|all] [output folder]
//
// The output folder is process/art/I-i3/cabin when none is given. For each scene it writes:
//   <scene>-whole.png      the whole scene, 440 by 440, at 3 picture pixels a pixel
//   <scene>-portrait.png   what a phone in portrait sees: 195 by 422 round the centre
//   <scene>-landscape.png  what a phone in landscape sees: 422 by 195 round the centre
//   <scene>-core.png       the middle 176 by 170, at 6 picture pixels a pixel
//   room-couple.png        the four on the couch at 9x, as the end of the push-in shows them
//   <scene>-pushin.png     where the slow push-in on a tall screen ends: 130 by 281
//   <scene>-zoom.png       the heroes of the scene, at 8 picture pixels a pixel
//   <scene>-frames.png     every frame of every layer that moves, and of the walkers
// The layers show their first frame, the walkers are half way, and the lights are at full
// strength with a soft edge.
//
// Node loads the .ts files directly, because they hold only TypeScript that Node can erase.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { canvas, drawArt, paint, png } from './png.mjs';

// An older Node 22 loads .ts files only with a flag: the script then starts itself again with it.
if (!process.features.typescript && !process.execArgv.includes('--experimental-strip-types')) {
  const args = ['--experimental-strip-types', '--no-warnings', fileURLToPath(import.meta.url), ...process.argv.slice(2)];
  process.exit(spawnSync(process.execPath, args, { stdio: 'inherit' }).status ?? 1);
}

const ROOT = new URL('../../', import.meta.url);
const { nightScene, roomScene } = await import(new URL('src/art/cabin/index.ts', ROOT).href);

const SCENES = { room: roomScene, night: nightScene };
/** The box of each scene that holds its heroes: left, top, width, height. */
const ZOOM = { room: [146, 222, 148, 82], night: [150, 180, 150, 110] };
const SHEET_BACK = 0x0f172a;
const SHEET_CELL = 0x3a4358;

/** The color between `a` and `b`, at the share `t` of `b`. */
function mix(a, b, t) {
  const channel = (shift) => Math.round(((a >> shift) & 0xff) + (((b >> shift) & 0xff) - ((a >> shift) & 0xff)) * t) << shift;
  return channel(16) | channel(8) | channel(0);
}

/** The scene as one picture: the first frame of each layer, the walkers half way, and the lights. */
function compose(scene) {
  const c = canvas(scene.width, scene.height, 0x000000);
  for (const layer of scene.layers) drawArt(c, layer.frames[layer.order?.[0] ?? 0], layer.x, layer.y);
  for (const walker of scene.walkers) {
    drawArt(c, walker.frames[0], Math.round((walker.from.x + walker.to.x) / 2), Math.round((walker.from.y + walker.to.y) / 2));
  }
  for (const light of scene.lights) {
    for (let y = Math.floor(light.y - light.halfH); y <= light.y + light.halfH; y++) {
      for (let x = Math.floor(light.x - light.halfW); x <= light.x + light.halfW; x++) {
        if (x < 0 || y < 0 || x >= c.width || y >= c.height) continue;
        const d = ((x - light.x) / light.halfW) ** 2 + ((y - light.y) / light.halfH) ** 2;
        if (d < 1) c.pixels[y * c.width + x] = mix(c.pixels[y * c.width + x], light.color, light.alpha * (1 - d) ** 2);
      }
    }
  }
  return c;
}

/** A box of a picture, as a new picture. */
function cut(c, left, top, width, height) {
  const out = canvas(width, height, 0x000000);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const sx = left + x;
      const sy = top + y;
      if (sx >= 0 && sy >= 0 && sx < c.width && sy < c.height) out.pixels[y * width + x] = c.pixels[sy * c.width + sx];
    }
  }
  return out;
}

/** Every frame of every moving layer in a row, on the place of the scene that it covers. */
function framesSheet(scene, whole) {
  const rows = [];
  for (const layer of scene.layers) {
    if (layer.frames.length > 1) rows.push({ name: layer.name, frames: layer.frames, x: layer.x, y: layer.y });
  }
  scene.walkers.forEach((walker, i) => {
    rows.push({ name: `walker ${i}`, frames: walker.frames, x: Math.round((walker.from.x + walker.to.x) / 2), y: Math.round((walker.from.y + walker.to.y) / 2) });
  });
  if (rows.length === 0) return null;
  const pad = 3;
  const width = Math.max(...rows.map((r) => r.frames.reduce((sum, f) => sum + f.width + 2 * pad + 1, 1)));
  const height = rows.reduce((sum, r) => sum + r.frames[0].height + 2 * pad + 1, 1);
  const sheet = canvas(width, height, SHEET_BACK);
  let top = 1;
  for (const row of rows) {
    let left = 1;
    for (const frame of row.frames) {
      // Behind each frame lies the scene, so that a see-through frame shows what it sits on.
      for (let y = 0; y < frame.height + 2 * pad; y++) {
        for (let x = 0; x < frame.width + 2 * pad; x++) {
          const sx = row.x - pad + x;
          const sy = row.y - pad + y;
          const inside = sx >= 0 && sy >= 0 && sx < whole.width && sy < whole.height;
          paint(sheet, left + x, top + y, inside ? whole.pixels[sy * whole.width + sx] : SHEET_CELL);
        }
      }
      drawArt(sheet, frame, left + pad, top + pad);
      left += frame.width + 2 * pad + 1;
    }
    console.log(`  ${row.name}: ${row.frames.length} frames of ${row.frames[0].width} x ${row.frames[0].height} at ${row.x},${row.y}`);
    top += row.frames[0].height + 2 * pad + 1;
  }
  return sheet;
}

const [which = 'all', outPath = 'process/art/I-i3/cabin'] = process.argv.slice(2);
const names = which === 'all' ? Object.keys(SCENES) : [which];
if (names.some((name) => !SCENES[name])) {
  console.error('Give the scene: room, night, or all.');
  process.exit(1);
}
const outDir = new URL(`${outPath}/`, ROOT);
mkdirSync(outDir, { recursive: true });

for (const name of names) {
  const start = performance.now();
  const scene = SCENES[name]();
  const took = performance.now() - start;
  const again = performance.now();
  SCENES[name]();
  const bytes = [...scene.layers, ...scene.walkers].reduce((sum, item) => sum + item.frames.reduce((s, f) => s + f.pixels.byteLength, 0), 0);
  console.log(`${name}: ${scene.width} x ${scene.height}, ${scene.layers.length} layers, ${scene.lights.length} lights, ${(bytes / 1e6).toFixed(2)} MB`);
  console.log(`  drawn in ${took.toFixed(0)} ms, and again in ${(performance.now() - again).toFixed(0)} ms`);
  const whole = compose(scene);
  const { centreX: cx, centreY: cy } = scene;
  writeFileSync(new URL(`${name}-whole.png`, outDir), png(whole, 3));
  // The engine keeps the view inside the scene, so a view near an edge is pushed back in.
  const view = (w, h) => cut(whole, Math.max(0, Math.min(scene.width - w, Math.round(cx - w / 2))), Math.max(0, Math.min(scene.height - h, Math.round(cy - h / 2))), w, h);
  writeFileSync(new URL(`${name}-portrait.png`, outDir), png(view(195, 422), 3));
  writeFileSync(new URL(`${name}-landscape.png`, outDir), png(view(422, 195), 3));
  writeFileSync(new URL(`${name}-core.png`, outDir), png(view(176, 170), 6));
  writeFileSync(new URL(`${name}-pushin.png`, outDir), png(view(130, 281), 4));
  writeFileSync(new URL(`${name}-zoom.png`, outDir), png(cut(whole, ...ZOOM[name]), 8));
  // The four on the couch, as large as the push-in shows them at its end: 9 screen pixels a pixel.
  if (name === 'room') writeFileSync(new URL(`${name}-couple.png`, outDir), png(cut(whole, 155, 224, 130, 62), 9));
  // The scene without the moving layers lies behind the frames of the sheet.
  const still = compose({ ...scene, layers: scene.layers.filter((l) => l.frames.length === 1), walkers: [], lights: [] });
  const sheet = framesSheet(scene, still);
  if (sheet) writeFileSync(new URL(`${name}-frames.png`, outDir), png(sheet, 4));
}
