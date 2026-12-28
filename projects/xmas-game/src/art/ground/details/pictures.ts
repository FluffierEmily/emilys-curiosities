// The flat things on the ground that have a drawing of their own. Their contrast stays low, so that
// a hazard, a branch, or a treat never hides among them. Nothing here looks like a crack in the ice.
import type { PictureName } from '../../../game/levels/level.ts';
import { mix, shade } from '../../canvas.ts';
import { roll, type Pen } from './pen.ts';

type Drawer = (pen: Pen, x: number, y: number) => void;

/** Calls `paint` for the units of a line of 1 unit between two points. */
function stroke(x0: number, y0: number, x1: number, y1: number, paint: (x: number, y: number, k: number) => void): void {
  const steps = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= steps; i++) paint(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), i);
}

/** Calls `paint` for the units of a ring of 1 unit, once each. */
function ring(x: number, y: number, rx: number, ry: number, paint: (x: number, y: number, angle: number) => void): void {
  const done = new Set<string>();
  const steps = Math.ceil(8 * Math.max(rx, ry));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * 2 * Math.PI;
    const [px, py] = [Math.round(x + rx * Math.cos(a)), Math.round(y + ry * Math.sin(a))];
    if (done.has(`${px},${py}`)) continue;
    done.add(`${px},${py}`);
    paint(px, py, a);
  }
}

/** The place where somebody lay in the snow and moved the arms and the legs. `s` is the size. */
function angel(s: number): Drawer {
  return (pen, x, y) => {
    const body = new Set<string>();
    const add = (cx: number, cy: number, rx: number, ry: number, keep: (dx: number, dy: number) => boolean = () => true) =>
      pen.disc(Math.round(x + cx * s), Math.round(y + cy * s), rx * s, ry * s, (px, py) => {
        if (keep(px - x - cx * s, py - y - cy * s)) body.add(`${px},${py}`);
      });
    add(0, -11, 3, 3.4);
    add(0, -2, 3.6, 7);
    // The two fans of the arms, and the skirt of the legs.
    add(0, -5, 13, 8, (dx, dy) => Math.abs(dy) < Math.abs(dx) * 0.75);
    add(0, 2, 9, 12, (dx, dy) => dy > 0 && Math.abs(dx) < 2 + dy * 0.62);
    for (const key of body) {
      const [px, py] = key.split(',').map(Number) as [number, number];
      const above = !body.has(`${px},${py - 1}`) || !body.has(`${px - 1},${py}`);
      const below = !body.has(`${px},${py + 1}`) || !body.has(`${px + 1},${py}`);
      if (above) pen.press(px, py, 0.5);
      else if (below) pen.lift(px, py, 0.7);
      else pen.press(px, py, 0.17 + 0.07 * roll(Math.atan2(py - y, px - x) * 9, 0, 21));
    }
  };
}

/** A low wall that children built, trodden flat since. It bends round them on the side of the other team: 1 is right. */
function snowFort(side: 1 | -1): Drawer {
  return (pen, x, y) =>
    pen.disc(x, y, 20, 16, (px, py, out) => {
      if ((px - x) * side < -3) return;
      if (out < 0.6) return pen.press(px, py, 0.08);
      const block = (Math.round(Math.atan2(py - y, (px - x) * side) * 7) & 1) === 0;
      if (out < 0.68 || (out > 0.92 && py > y)) pen.press(px, py, 0.55);
      else pen.dab(px, py, block ? 0xfafdff : 0xd6e2ec);
    });
}

const CHALK = [0xe8e4da, 0xe3b3bb, 0xa9c9dd, 0xe5d79b];
/** A line of chalk. The grain of the asphalt shows through it. */
const chalk = (pen: Pen, color: number) => (px: number, py: number) => {
  if (roll(px, py, 31) > 0.18) pen.dab(px, py, color, 0.62);
};

const STAR_TONES = { pale: 0xcfc6b4, sand: 0xb9a888, dark: 0x6f6a68, red: 0x96685c };

export const PICTURES: Record<PictureName, Drawer> = {
  // The snow has melted round old ash. The burnt ends of the logs lie in it, flat.
  campfire(pen, x, y) {
    pen.disc(x, y, 19, 14, (px, py, out) => {
      if (out < 0.62 + 0.3 * roll(px >> 1, py >> 1, 41)) pen.dab(px, py, out < 0.55 ? 0x8d8274 : 0xa99e8e, 0.75);
    });
    pen.disc(x, y, 9, 7, (px, py, out) => {
      if (out < 0.75 + 0.3 * roll(px, py, 42)) pen.dab(px, py, roll(px, py, 43) < 0.35 ? 0x8f8b88 : 0x64605f, 0.85);
    });
    for (const [ax, ay, bx, by] of [[-8, -3, 1, 1], [7, -4, 0, 0], [-1, 7, 0, 1]] as const) {
      stroke(x + ax, y + ay, x + bx, y + by, (px, py, k) => {
        pen.dab(px, py, k < 3 ? 0x6b503a : 0x433b37);
        pen.dab(px, py + 1, 0x38312e);
      });
    }
  },
  // Cut level with the snow, with sawdust round it.
  stump(pen, x, y) {
    pen.disc(x, y, 11, 8, (px, py, out) => roll(px, py, 44) > 0.35 + out * 0.5 && pen.dab(px, py, 0xd9c49a, 0.7));
    pen.disc(x, y, 5, 4, (px, py, out) => pen.dab(px, py, out > 0.82 ? 0x7a5a3c : out > 0.55 ? 0xc9a673 : out > 0.3 ? 0xb8925f : 0xd2b382));
  },
  angel: angel(1),
  smallAngel: angel(0.82),
  // Two people have walked its outline.
  heart(pen, x, y) {
    const done = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const t = (i / 400) * 2 * Math.PI;
      const px = Math.round(x + 1.35 * 16 * Math.sin(t) ** 3);
      const py = Math.round(y - 1.25 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
        const key = `${px + dx},${py + dy}`;
        if (done.has(key)) continue;
        done.add(key);
        pen.press(px + dx, py + dy, roll(px >> 2, py >> 2, 45) < 0.25 ? 0.2 : 0.36);
      }
    }
  },
  carrot: (pen, x, y) => pen.rows(x, y, ['g....', '.ccd.', '..ccd', '....c'], { g: 0x5c8a5e, c: 0xd98a45, d: 0xb96f38 }),
  coal: (pen, x, y) => pen.rows(x, y, ['k....', '.....', '...kk', '...k.'], { k: 0x4c5058 }),
  // Where a snowman stood: a round place of hard snow.
  packedSnow(pen, x, y) {
    pen.disc(x, y, 13, 9, (px, py, out) => (out > 0.86 ? (py < y ? pen.press(px, py, 0.34) : pen.lift(px, py, 0.8)) : pen.press(px, py, 0.1 + 0.08 * roll(px >> 1, py >> 1, 46))));
  },
  // The wings of an owl brushed the snow as it took a mouse.
  wingPrint(pen, x, y) {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 7; k++) {
        const a = -0.55 + k * 0.23;
        stroke(x + side * 3, y + k * 0.4, x + side * (5 + 17 * Math.cos(a)), y + 13 * Math.sin(a) - 2, (px, py, i) => (i + k) % 5 !== 0 && pen.press(px, py, 0.34 - i * 0.008));
      }
    }
    pen.disc(x, y, 3, 4, (px, py) => pen.press(px, py, 0.32));
  },
  // The warm body of a deer has melted a hollow, with dry grass on its floor.
  bed(pen, x, y) {
    pen.disc(x, y, 11, 7, (px, py, out) => {
      if (out > 0.85) return py < y ? pen.press(px, py, 0.4) : pen.lift(px, py, 0.7);
      if (roll(px, py, 47) < 0.3) pen.dab(px, py, 0xa89a76, 0.6);
      else pen.press(px, py, 0.22);
    });
  },

  // Swept ice with its lines, and the snow that the shovels pushed to the sides.
  rink(pen, x, y) {
    const [hw, hh] = [43, 22];
    for (let dy = -hh - 3; dy <= hh + 3; dy++) {
      for (let dx = -hw - 3; dx <= hw + 3; dx++) {
        // How far a unit lies outside the round-cornered field.
        const out = Math.hypot(Math.max(0, Math.abs(dx) - hw + 12), Math.max(0, Math.abs(dy) - hh + 12)) - 12;
        const [px, py] = [x + dx, y + dy];
        if (out > 3) continue;
        if (out > 0) {
          const heap = roll(px >> 2, py >> 2, 48) * 3.4;
          if (out < heap) pen.dab(px, py, dy > 0 && out < 1.5 ? 0xd5e2ec : 0xf2f7fa, 0.92);
          continue;
        }
        pen.dab(px, py, 0xd9eefa, 0.5);
        const spot = Math.hypot(dx, dy);
        if (dx === 0 || (spot > 8 && spot < 9)) pen.dab(px, py, 0xc4808c, 0.5);
        else if (Math.abs(dx) === 15 || Math.abs(dx) === 16) pen.dab(px, py, 0x5f8fc4, 0.45);
        else if (Math.abs(dx) === 37 || (Math.abs(dx) > 32 && Math.abs(dx) < 37 && Math.abs(dy) === 5)) pen.dab(px, py, 0xc4808c, 0.5);
      }
    }
  },
  // The shadow of a fish that swims below.
  fish: (pen, x, y) => {
    const left = roll(x, y, 49) < 0.5;
    const rows = ['.....fff....', 'f..ffffffff.', 'ffffffffffff', 'f..ffffffff.', '......ff....'];
    pen.rows(x, y, left ? rows.map((r) => [...r].reverse().join('')) : rows, { f: 0x5f86a4 }, 0.42);
  },
  fishBone: (pen, x, y) => pen.rows(x, y, ['b...b.b.b.bb.', 'bbbbbbbbbbbkb', 'b...b.b.b.bb.'], { b: 0xb3bfca, k: 0x7d8894 }),
  // Air that froze on its way up.
  bubbles(pen, x, y) {
    for (let k = 0; k < 9; k++) {
      const [px, py] = [x + (roll(x + k, y, 50) - 0.5) * 22, y + (roll(x, y + k, 51) - 0.5) * 16];
      if (k % 3 === 0) ring(px, py, 2, 2, (rx, ry) => pen.lift(rx, ry, 0.35));
      else pen.lift(px, py, 0.42);
    }
  },

  // A star of colored stones in the paving.
  mosaicStar(pen, x, y) {
    const r = 34;
    pen.disc(x, y, r, r, (px, py, out) => {
      const [dx, dy] = [px - x, py - y];
      const d = out * r;
      const angle = Math.atan2(dy, dx);
      let tone: number | null = null;
      if (d > r - 2 || (d > r - 6 && d < r - 4)) tone = STAR_TONES.dark;
      else if (d > r - 4) tone = (Math.round((angle * r) / 4) & 1) === 0 ? STAR_TONES.pale : STAR_TONES.red;
      else {
        // Four long rays lie over four short ones. Each is light on one side and dark on the other.
        for (const [turn, long, light, dark] of [[0, 27, STAR_TONES.pale, STAR_TONES.dark], [Math.PI / 4, 19, STAR_TONES.sand, STAR_TONES.red]] as const) {
          const sector = ((((angle - turn) % (Math.PI / 2)) + Math.PI * 0.75) % (Math.PI / 2)) - Math.PI / 4;
          const [along, off] = [d * Math.cos(sector), d * Math.sin(sector)];
          if (tone === null && Math.abs(off) < (long - along) * 0.3) tone = off < 0 ? light : dark;
        }
      }
      if (tone === null) return;
      // Small stones, each with a shade of its own, and the snow of the plaza in some joints.
      pen.dab(px, py, shade(tone, (roll(px >> 1, py >> 1, 52) - 0.5) * 0.22), 0.68);
    });
  },
  manhole(pen, x, y) {
    pen.disc(x, y, 6, 5, (px, py, out) => pen.dab(px, py, out > 0.8 ? 0x4b4e53 : (px + py) % 3 === 0 ? 0x55585d : 0x6b6e72, 0.85));
  },
  grate(pen, x, y) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) pen.dab(x + dx, y + dy, Math.abs(dy) === 3 || dx % 2 !== 0 ? 0x5f6367 : 0x303338, 0.85);
  },
  // A paper bag with a candle in it. The light round it comes from `src/art/night`.
  candle: (pen, x, y) => pen.rows(x, y, ['pop', 'oyo', 'oyo', 'pop'], { p: 0xc98a4a, o: 0xf0b25a, y: 0xffe89a }),

  // The ribs of a wooden ship on the bottom, half under the sand.
  wreck(pen, x, y) {
    const half = (t: number) => 15 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.92)) ** 0.7;
    for (let dx = -52; dx <= 52; dx++) {
      const t = (dx + 52) / 104;
      const bend = dx * 0.22;
      for (let dy = -17; dy <= 17; dy++) if (Math.abs(dy) < half(t)) pen.dab(x + dx, y + bend + dy, 0x5b87a0, 0.2);
      for (const side of [-1, 1]) if (roll(dx >> 3, side, 53) > 0.22) pen.dab(x + dx, y + bend + side * half(t), 0x47606b, 0.6);
      for (const k of [0, 1]) if (roll(dx >> 4, 7, 54) > 0.15) pen.dab(x + dx, y + bend + k, 0x4a5f66, 0.6);
      if ((dx + 52) % 9 > 1) continue;
      const broken = roll(dx >> 2, 3, 55);
      for (let dy = -Math.floor(half(t)); dy <= half(t); dy++) if (Math.abs(dy) > broken * 9 - 2) pen.dab(x + dx, y + bend + dy, 0x4d6974, 0.55);
    }
  },
  // The old landing place of the Coast Guard.
  helipad(pen, x, y) {
    const worn = (px: number, py: number) => roll(px, py, 56) > 0.3 && pen.dab(px, py, 0xd9dcdc, 0.6);
    for (const r of [13, 14]) ring(x, y, r, r, worn);
    for (let k = -6; k <= 6; k++) for (const w of [0, 1]) {
      worn(x - 5 + w, y + k);
      worn(x + 4 + w, y + k);
      if (Math.abs(k) < 4) worn(x + k, y + w);
    }
  },
  horseshoeCrab: (pen, x, y) => pen.rows(x, y, ['.aaa...', 'aabba..', 'abbbbcc', 'aabba..', '.aaa...'], { a: 0x8a7350, b: 0x9f8761, c: 0x7b6545 }, 0.85),
  // A bed of grass that bends with the tide.
  eelgrass(pen, x, y) {
    for (let k = 0; k < 46; k++) {
      const [px, py] = [x + (roll(x, k, 57) - 0.5) * 58 * (0.4 + 0.6 * roll(k, y, 58)), y + (roll(y, k, 59) - 0.5) * 30];
      const length = 4 + Math.floor(roll(k, x, 60) * 5);
      for (let i = 0; i < length; i++) pen.dab(px + Math.round(Math.sin(i / 3 + y) * 1.5), py - i, i % 4 === 3 ? 0x6fa38f : 0x558f80, 0.42);
    }
  },
  // Where a dog dug.
  sandCircle(pen, x, y) {
    pen.disc(x, y, 7, 5, (px, py, out) => (out > 0.7 ? (py > y ? pen.lift(px, py, 0.3) : pen.press(px, py, 0.3)) : pen.press(px, py, 0.26)));
    pen.disc(x + 10, y + 3, 6, 3, (px, py) => roll(px, py, 61) < 0.5 && pen.lift(px, py, 0.22));
  },

  // The lines of a summer long ago, worn into the grass.
  diamond(pen, x, y) {
    const side = 58;
    const soil = (px: number, py: number, most: number) => {
      if (roll(px >> 1, py >> 1, 62) * 0.5 + roll(px, py, 63) * 0.5 < most) pen.dab(px, py, 0xb09468, 0.72);
    };
    // Home plate is below, and the four ways between the bases are a square on its corner.
    for (let dy = -side - 8; dy <= side + 8; dy++) {
      for (let dx = -side - 8; dx <= side + 8; dx++) {
        const edge = Math.abs(Math.abs(dx) + Math.abs(dy) - side) / Math.SQRT2;
        if (edge < 5) soil(x + dx, y + dy, 0.95 - edge * 0.09);
      }
    }
    pen.disc(x, y, 9, 8, (px, py, out) => soil(px, py, 0.85 - out * 0.35));
    for (const [dx, dy] of [[0, side], [side, 0], [0, -side], [-side, 0]] as const) {
      pen.disc(x + dx, y + dy, 11, 9, (px, py, out) => soil(px, py, 0.9 - out * 0.4));
      pen.rows(x + dx, y + dy, dy === side ? ['wwwww', 'wwwww', '.www.', '..w..'] : ['..w..', '.www.', 'wwwww', '.www.', '..w..'], { w: 0xe2ddd0 }, 0.75);
    }
  },
  hopscotch(pen, x, y) {
    const box = (dx: number, dy: number, color: number) => {
      for (let k = 0; k <= 8; k++) for (const [ax, ay] of [[k, 0], [k, 8], [0, k], [8, k]] as const) chalk(pen, color)(x + dx + ax, y + dy + ay);
    };
    [[-4, 24], [-4, 16], [-8, 8], [0, 8], [-4, 0], [-8, -8], [0, -8], [-4, -16]].forEach(([dx, dy], k) => box(dx!, dy!, CHALK[k % 4]!));
    ring(x, y - 21, 5, 4, chalk(pen, CHALK[1]!));
  },
  chalkSun(pen, x, y) {
    ring(x, y, 6, 6, chalk(pen, CHALK[3]!));
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      stroke(x + 8 * Math.cos(a), y + 8 * Math.sin(a), x + 12 * Math.cos(a), y + 12 * Math.sin(a), chalk(pen, CHALK[3]!));
    }
    for (const [dx, dy] of [[-2, -1], [2, -1], [-2, 2], [-1, 3], [0, 3], [1, 3], [2, 2]] as const) chalk(pen, CHALK[0]!)(x + dx, y + dy);
  },
  chalkFlower(pen, x, y) {
    for (let k = 0; k < 5; k++) ring(x + 5 * Math.cos(k * 1.257), y + 5 * Math.sin(k * 1.257), 3, 3, chalk(pen, CHALK[1]!));
    stroke(x, y + 8, x + 1, y + 18, chalk(pen, CHALK[2]!));
  },
  // Points to the right.
  lotArrow(pen, x, y) {
    const paint = (px: number, py: number) => roll(px, py, 64) > 0.2 && pen.dab(px, py, 0xd9dcdc, 0.62);
    for (let dx = -10; dx <= 10; dx++) {
      const half = dx < 3 ? 1 : 5 - (dx - 3) * 0.7;
      for (let dy = -Math.floor(half); dy <= half; dy++) paint(x + dx, y + dy);
    }
  },
  oil(pen, x, y) {
    pen.disc(x, y, 7, 5, (px, py, out) => out < 0.6 + 0.4 * roll(px >> 1, py >> 1, 65) && pen.dab(px, py, 0x3f4249, 0.4));
    pen.disc(x + 7, y + 4, 2, 2, (px, py) => pen.dab(px, py, 0x3f4249, 0.35));
  },
  // A hole in the road that was filled.
  tarPatch(pen, x, y) {
    for (let dy = -6; dy <= 6; dy++) for (let dx = -10; dx <= 10; dx++) pen.dab(x + dx, y + dy, (under) => mix(under, 0x3c3e44, Math.abs(dx) === 10 || Math.abs(dy) === 6 ? 0.6 : 0.3));
  },
  snowFortEast: snowFort(1),
  snowFortWest: snowFort(-1),
  mitten: (pen, x, y) => pen.rows(x, y, ['.aa..', 'aaa.a', 'aaaaa', '.aaa.', '.bbb.'], { a: 0x8f6fa8, b: 0xe2dcea }),
  bone: (pen, x, y) => pen.rows(x, y, ['b.....b', 'bbbbbbb', 'b.....b'], { b: 0xd9cfb8 }),
};
