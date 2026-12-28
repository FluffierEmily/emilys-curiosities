import type { Sprite } from '../sprite.ts';

// The storm of a gust of hail: a cloud of round puffs, seen from above, and the stones that
// fall out of it. The light comes from the upper left. The cloud is a function of its radius,
// because a gust has many sizes.

/** The drawings of one roll of the cloud. */
export const CLOUD_FRAMES = 6;

/** The tones of a puff from the light side to the shade, and the dark edge of the whole cloud: color and opacity. */
const TONES = [
  [0xd3e0ee, 0.55],
  [0x94abc6, 0.5],
  [0x65809f, 0.5],
  [0x3f5875, 0.52],
] as const;
const EDGE = [0x24374f, 0.95] as const;

interface Puff {
  x: number;
  y: number;
  r: number;
}

/** The puffs of the cloud, from the back to the front: the ring, and then the inside in a mixed order, so that whole round puffs show. Those of the ring touch the radius, so that the edge shows the reach. */
function puffsOf(radius: number, frame: number): Puff[] {
  const puffs: Puff[] = [];
  const turn = (frame / CLOUD_FRAMES) * Math.PI * 2;
  const add = (angle: number, away: number, r: number, k: number) => {
    // Each puff swells and wanders on its own beat.
    const beat = turn + k * 2.4;
    puffs.push({
      x: Math.cos(angle) * away + Math.cos(beat) * 1.2,
      y: Math.sin(angle) * away + Math.sin(beat) * 0.8,
      r: r + Math.sin(beat),
    });
  };
  const around = Math.round((radius * Math.PI * 2) / 13);
  for (let k = 0; k < around; k++) {
    const r = 9 + ((k * 5) % 4);
    add((k / around) * Math.PI * 2, radius - r - 1, r, k);
  }
  // The inside: a golden-angle spiral, which spreads evenly at every size.
  const inner = radius - 14;
  const inside = Math.round((inner * inner) / 110);
  const spiral = (k: number, r: number) => add(k * 2.39996, inner * Math.sqrt((k + 0.5) / inside), r, k);
  // Big puffs first, and the small ones on top of them.
  for (let k = 0; k < inside; k += 2) spiral(k, 12 + (k % 3));
  for (let k = 1; k < inside; k += 2) spiral(k, 7 + (k % 3));
  return puffs;
}

/** One drawing of the cloud: premultiplied texels of a square with the side `2 * radius + 1`. */
export function hailCloud(radius: number, frame: number): Uint8Array {
  const side = 2 * radius + 1;
  // 0 is empty. A tone is its place in `TONES` plus 1.
  const tones = new Uint8Array(side * side);
  const paint = (p: Puff, toneOf: (light: number) => number) => {
    const fromY = Math.max(0, Math.ceil(radius + p.y - p.r));
    const toY = Math.min(side - 1, Math.floor(radius + p.y + p.r));
    for (let y = fromY; y <= toY; y++) {
      const dy = (y - radius - p.y) / p.r;
      const half = Math.sqrt(Math.max(0, 1 - dy * dy)) * p.r;
      const toX = Math.min(side - 1, Math.floor(radius + p.x + half));
      for (let x = Math.max(0, Math.ceil(radius + p.x - half)); x <= toX; x++) {
        const dx = (x - radius - p.x) / p.r;
        tones[y * side + x] = toneOf(-dx * 0.5 - dy * 0.85);
      }
    }
  };
  // The ground of the cloud closes the gaps between the puffs.
  paint({ x: 0, y: 0, r: radius - 4 }, () => 4);
  for (const p of puffsOf(radius, frame)) paint(p, (light) => (light > 0.68 ? 1 : light > 0.3 ? 2 : light > -0.4 ? 3 : 4));

  const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < side && y < side && tones[y * side + x] !== 0;
  const texels = new Uint8Array(side * side * 4);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const tone = tones[y * side + x]!;
      if (tone === 0) continue;
      const edge = !filled(x - 1, y) || !filled(x + 1, y) || !filled(x, y - 1) || !filled(x, y + 1);
      const [color, alpha] = edge ? EDGE : TONES[tone - 1]!;
      const at = (y * side + x) * 4;
      texels[at] = Math.round((color >> 16) * alpha);
      texels[at + 1] = Math.round(((color >> 8) & 255) * alpha);
      texels[at + 2] = Math.round((color & 255) * alpha);
      texels[at + 3] = Math.round(255 * alpha);
    }
  }
  return texels;
}

/** The dark edge, the shade, the ice, and the shine of a stone, and the streak of its fall. */
const HAIL_KEY = { d: 0x24374f, s: 0x8fb4d6, i: 0xd6ebfa, W: 0xffffff, t: 0xa9c6e0 };
const stone = (rows: string[], anchorX: number, anchorY: number): Sprite => ({ rows, palette: HAIL_KEY, anchorX, anchorY });

/** A stone in the air, with the streak above it, a small and a big one. It falls a little to the left. */
export const HAIL_FALL = [
  stone(['.....t', '....t.', '....t.', '...t..', '.ddd..', 'dWid..', 'disd..', '.dd...'], 1, 6),
  stone(['.......t', '......t.', '......t.', '.....t..', '.....t..', '.ddddt..', 'dWWiid..', 'dWiisd..', 'diissd..', '.dddd...'], 2, 8),
];
/** The hit: the stone breaks on the ground, and chips fly to all sides, close and then far. */
export const HAIL_HIT = [
  stone(['...W...', '.W...W.', '..dWd..', 'W.WWW.W', '..dWd..'], 3, 4),
  stone(['.W.....W.', '.........', 'W...i...W', '..i...i..', '...sss...'], 4, 4),
];
/** A stone that lies on the ground, a small and a big one. */
export const HAIL_REST = [stone(['.dd.', 'dWid', '.dd.'], 1, 1), stone(['.ddd.', 'dWWid', 'dWisd', '.ddd.'], 2, 2)];
