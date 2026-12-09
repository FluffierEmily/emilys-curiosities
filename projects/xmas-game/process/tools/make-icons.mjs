// Writes the icons of the installed app into `public/`: the present sprite, scaled up by a
// whole number, on the navy of the menus. Also writes the favicon: the same sprite as an SVG
// with no background, in a square of 16, so one sprite pixel is one pixel of a browser tab. Run from `projects/xmas-game` after the present
// sprite changes: node process/tools/make-icons.mjs
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const ROOT = new URL('../../', import.meta.url);
const { SPRITES } = await import(new URL('src/art/sprites/index.ts', ROOT).href);
const { spriteRuns } = await import(new URL('src/art/sprite.ts', ROOT).href);

const NAVY = 0x0f172a;
/** The file, its side in pixels, and the size of one sprite pixel. A maskable icon keeps the sprite in the middle. */
const ICONS = [
  ['pwa-192x192.png', 192, 9],
  ['pwa-512x512.png', 512, 24],
  ['maskable-icon-512x512.png', 512, 18],
  ['apple-touch-icon-180x180.png', 180, 8],
];

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

function png(side, pixels) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(side, 0);
  header.writeUInt32BE(side, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8 bits a channel, RGB
  const raw = Buffer.alloc(side * (side * 3 + 1));
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) raw.writeUIntBE(pixels[y * side + x], y * (side * 3 + 1) + 1 + x * 3, 3);
  }
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([signature, chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const sprite = SPRITES.present;
for (const [file, side, scale] of ICONS) {
  const pixels = new Uint32Array(side * side).fill(NAVY);
  const left = Math.floor((side - sprite.rows[0].length * scale) / 2);
  const top = Math.floor((side - sprite.rows.length * scale) / 2);
  for (const run of spriteRuns(sprite)) {
    for (let y = 0; y < scale; y++) {
      const row = (top + run.y * scale + y) * side + left + run.x * scale;
      pixels.fill(run.color, row, row + run.width * scale);
    }
  }
  writeFileSync(new URL(`public/${file}`, ROOT), png(side, pixels));
  console.log(`public/${file}`);
}

// The favicon. The sprite sits in the middle of the square, on whole pixels.
const SIDE = 16;
const dx = Math.floor((SIDE - sprite.rows[0].length) / 2);
const dy = Math.floor((SIDE - sprite.rows.length) / 2);
const hex = (color) => `#${color.toString(16).padStart(6, '0')}`;
const rects = spriteRuns(sprite)
  .map((run) => `<rect x="${run.x + dx}" y="${run.y + dy}" width="${run.width}" height="1" fill="${hex(run.color)}"/>`)
  .join('');
writeFileSync(
  new URL('public/favicon.svg', ROOT),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIDE} ${SIDE}" shape-rendering="crispEdges">${rects}</svg>
`,
);
console.log('public/favicon.svg');
