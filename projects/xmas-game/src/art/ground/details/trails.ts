// The trails: the prints of who walked, the grooves of what was pulled, and what fell on the way.
import type { Groove, Litter, Walker } from '../../../game/levels/level.ts';
import { roll, walk, type Pen, type Point } from './pen.ts';

interface Gait {
  /** Units from one print to the next, and of a foot from the middle of the way. */
  stride: number;
  gauge: number;
  /** The units of one print: along the way, and across it toward the outside. */
  marks: readonly (readonly [number, number])[];
}

const GAITS: Record<Walker, Gait> = {
  // The sole, a gap, and the heel.
  boot: { stride: 8, gauge: 2.5, marks: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [-2, 0], [-2, 1]] },
  child: { stride: 5, gauge: 1.6, marks: [[0, 0], [1, 0], [1, 1], [0, 1], [-2, 0]] },
  // Two toes side by side.
  deer: { stride: 9, gauge: 1.5, marks: [[0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2]] },
  // The hind feet land side by side in front of the fore feet. One group for each hop.
  rabbit: { stride: 15, gauge: 0, marks: [[3, -2], [4, -2], [5, -2], [3, 2], [4, 2], [5, 2], [0, 0], [-3, 0]] },
  // A fox puts each foot into the line of the one before.
  fox: { stride: 6, gauge: 0.4, marks: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0]] },
  dog: { stride: 6, gauge: 2, marks: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0]] },
  bird: { stride: 5, gauge: 1, marks: [[-1, 0], [0, 0], [1, 0], [1, -1], [1, 1]] },
  gull: { stride: 7, gauge: 1.6, marks: [[-1, 0], [0, 0], [1, 0], [2, 0], [1, -1], [2, -2], [1, 1], [2, 2]] },
};

export function drawPrints(pen: Pen, who: Walker, points: Point[]): void {
  const { stride, gauge, marks } = GAITS[who];
  let next = 0;
  let foot = 1;
  for (const { x, y, ux, uy, along } of walk(points)) {
    if (along < next) continue;
    next += stride * (0.9 + 0.2 * roll(x, y, 1));
    foot = -foot;
    // The wind has filled a print here and there.
    if (roll(x, y, 2) < 0.08) continue;
    const done = new Set<string>();
    for (const [a, c] of marks) {
      const off = foot * (gauge + c);
      const px = Math.round(x + ux * a - uy * off);
      const py = Math.round(y + uy * a + ux * off);
      if (done.has(`${px},${py}`)) continue;
      done.add(`${px},${py}`);
      pen.press(px, py, 0.42);
    }
    // The light comes from the upper left and catches the lower side of a deep print.
    if (who === 'boot' || who === 'child') pen.lift(Math.round(x - uy * foot * gauge) + 1, Math.round(y + ux * foot * gauge) + 2, 0.25);
  }
}

export function drawGroove(pen: Pen, by: Groove, points: Point[]): void {
  const steps = walk(points);
  const length = steps[steps.length - 1]?.along ?? 0;
  const done = new Set<string>();
  /** Calls `paint` for the unit that lies `off` units to the right of the way, once. */
  const beside = (s: (typeof steps)[number], off: number, paint: (x: number, y: number) => void) => {
    const x = Math.round(s.x - s.uy * off);
    const y = Math.round(s.y + s.ux * off);
    if (done.has(`${x},${y}`)) return;
    done.add(`${x},${y}`);
    paint(x, y);
  };
  const press = (depth: number) => (x: number, y: number) => pen.press(x, y, depth);
  const lift = (amount: number) => (x: number, y: number) => pen.lift(x, y, amount);
  for (const s of steps) {
    // Both ends fade out.
    const fade = Math.min(1, (s.along + 4) / 14, (length - s.along + 4) / 14);
    switch (by) {
      case 'sled':
        for (const off of [-4, 4]) beside(s, off, press(0.42 * fade));
        for (const off of [-5, 3]) beside(s, off, lift(0.3 * fade));
        if (Math.floor(s.along) % 3 === 0) for (const off of [-2, 0, 2]) beside(s, off, press(0.08 * fade));
        break;
      case 'ski':
        for (const off of [-2, 2]) beside(s, off, press(0.4 * fade));
        // The poles go in at both sides in turn.
        if (s.along % 26 === 0) for (const d of [0, 1]) beside(s, 7 + d, press(0.4));
        if (s.along % 26 === 13) for (const d of [0, 1]) beside(s, -7 - d, press(0.4));
        break;
      case 'skate':
        beside(s, 0, lift(0.55 * fade));
        break;
      case 'tire':
        for (const off of [-7, -6, -5, 5, 6, 7]) beside(s, off, press((Math.floor(s.along) + Math.abs(off)) % 3 === 0 ? 0.14 * fade : 0.34 * fade));
        break;
      case 'cart':
        for (const off of [-7, 7]) beside(s, off, press(0.4 * fade));
        break;
      case 'drag':
        for (let off = -4; off <= 4; off++) beside(s, off, press((Math.abs(off) === 4 ? 0.3 : 0.1 + 0.14 * roll(off, s.along / 9, 3)) * fade));
        break;
      case 'roll': {
        // The ball grows on its way, and leaves a trough with a lip at both sides.
        const half = 2 + (5 * s.along) / length;
        for (let off = -Math.round(half); off <= half; off++) beside(s, off, press(0.13 + 0.1 * roll(off, s.along / 5, 4)));
        for (const side of [-1, 1]) beside(s, side * (Math.round(half) + 1), side < 0 ? lift(0.5) : press(0.32));
        break;
      }
      case 'skid':
        for (const off of [-6, -5, 5, 6]) beside(s, off, press(0.55 * (1 - s.along / length)));
    }
  }
}

/** The looks of each kind of litter: small pictures with the key of `LITTER_COLORS`. */
const LITTER: Record<Litter, readonly (readonly string[])[]> = {
  needles: [['n'], ['nn'], ['n.', '.m'], ['.n', 'm.'], ['m']],
  berries: [['r'], ['r.', '.r'], ['m.', '.r']],
  leaves: [['l'], ['lk'], ['k'], ['l.', 'kl']],
  straw: [['sss'], ['s..', '.ss'], ['..s', 'ss.'], ['t', 's'], ['tt']],
  sprigs: [['.m.', 'mnm', '..m'], ['m.m', '.nm', 'r..'], ['nm', '.n']],
  confetti: [['g'], ['w'], ['r'], ['.g.', 'ggg', '.g.']],
  shells: [['hh', 'hp'], ['p'], ['h'], ['.h.', 'hph'], ['ph']],
  seaweed: [['vv.', '.vvv'], ['.vv', 'vv.'], ['v', 'v'], ['vuv', '.v.'], ['uv']],
  reeds: [['e.', 'e.', '.e'], ['.e', 'e.', 'e.'], ['e.e', 'e.e', '.e.'], ['e', 'e']],
  planks: [['bbbbbb', 'cccccc'], ['bb..', 'cbb.', '.ccb'], ['bbb'], ['b', 'b', 'c']],
  pocks: [['x']],
};
const LITTER_COLORS: Record<string, number> = {
  n: 0x4f7a58, m: 0x3a6146, r: 0xa8434a, l: 0xb0824a, k: 0x94683f, s: 0xcdb277, t: 0xb3965c, g: 0xd9b45a, w: 0xe9e6dc,
  h: 0xf3e9da, p: 0xd9a898, v: 0x6d7048, u: 0x858452, e: 0xa89a76, b: 0x9a8468, c: 0x73604a,
};

export function drawLitter(pen: Pen, of: Litter, points: Point[], spread: number, count: number): void {
  const way = points.length > 1 ? walk(points) : [{ x: points[0]![0], y: points[0]![1] }];
  const [sx, sy] = points[0]!;
  for (let k = 0; k < count; k++) {
    const seed = Math.round(sx * 7 + sy * 13) + k * 31;
    const on = way[Math.floor(roll(seed, 0, 11) * way.length)]!;
    const angle = roll(seed, 1, 12) * 2 * Math.PI;
    const out = roll(seed, 2, 13) ** 1.3 * spread;
    const [x, y] = [Math.round(on.x + Math.cos(angle) * out), Math.round(on.y + Math.sin(angle) * out)];
    if (of === 'pocks') {
      // A snowball that missed.
      pen.disc(x, y, 2, 2, (px, py) => pen.press(px, py, 0.3));
      pen.lift(x + 2, y + 1, 0.5);
      continue;
    }
    const looks = LITTER[of];
    pen.rows(x, y, looks[Math.floor(roll(seed, 3, 14) * looks.length)]!, LITTER_COLORS, 0.72);
  }
}
