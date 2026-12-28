// The Christmas lights of the suburb: the bulbs of each home, fence, and decoration, as places in its
// picture. The picture shows each bulb as a pixel, and the engine lays a halo that twinkles over it.
import type { PartKind } from '../../game/types.ts';
import { CLEAR, createArt, getPixel, pixel, type PixelArt } from '../canvas.ts';
import type { BuildingSize } from './types.ts';

export interface Bulb {
  x: number;
  y: number;
  color: number;
}

const RED = 0xff4040;
const GREEN = 0x35d96a;
const BLUE = 0x46a0ff;
const GOLD = 0xffc23d;
const WARM = 0xffe08a;
const PINK = 0xff70c0;
const PURPLE = 0xb478ff;
const ICY = 0xa8e4ff;
const ORANGE = 0xff8c3a;

/** The sets of bulbs that the homes of the suburb have bought. */
export const LIGHT_SETS: readonly (readonly number[])[] = [
  [RED, GOLD, GREEN, BLUE],
  [WARM],
  [ICY, BLUE],
  [RED, GREEN],
  [PINK, PURPLE],
  [RED, WARM],
  [GOLD, BLUE],
  [GREEN, GOLD],
  [PURPLE, ICY, PINK],
  [ORANGE, GOLD, RED],
];

/** The lights of a home hang in one of 7 ways. With the 10 sets, 70 styles in a row are all different. */
const LAYOUTS = 7;

export function lightSet(style: number): readonly number[] {
  return LIGHT_SETS[style % LIGHT_SETS.length]!;
}

/** The outline of a star, and of a tree, for a roof. */
const STAR = ['....#....', '...#.#...', '###...###', '.#.....#.', '..#...#..', '.#..#..#.', '.##...##.'];
const TREE = ['....#....', '...#.#...', '..#...#..', '...#.#...', '..#...#..', '.#.....#.', '#########', '....#....'];
const HEART = ['.##...##.', '#..#.#..#', '#...#...#', '#.......#', '.#.....#.', '..#...#..', '...#.#...', '....#....'];

/** The bulbs of a home with a style. The roof is `d` rows tall, its ridge lies a third down, and the front begins at row `d`. */
function homeBulbs({ w, d, rise, style }: BuildingSize): Bulb[] {
  if (style === undefined) return [];
  const colors = lightSet(style);
  const bulbs: Bulb[] = [];
  const add = (x: number, y: number) => bulbs.push({ x: Math.round(x), y: Math.round(y), color: colors[bulbs.length % colors.length]! });
  const ridge = Math.round(d * 0.36);
  const foot = d + rise;
  const eave = () => {
    for (let x = 2; x < w - 1; x += 3) add(x, d + 1 + (x % 2));
  };
  const corners = () => {
    for (let y = d + 5; y < foot - 3; y += 4) for (const x of [2, w - 3]) add(x, y);
  };
  const sign = (rows: string[]) => {
    const left = Math.round(w * 0.5) - 4;
    const top = ridge + 2;
    rows.forEach((row, y) => [...row].forEach((c, x) => c === '#' && add(left + x, top + y)));
  };
  switch (style % LAYOUTS) {
    case 0:
      // Swags below the eave.
      for (let x = 2; x < w - 1; x += 2) add(x, d + 1 + 4 * Math.abs(Math.sin((x * Math.PI) / 12)));
      break;
    case 1:
      // Icicles of light.
      for (let x = 3, k = 0; x < w - 2; x += 4, k++) for (let y = 0; y <= [2, 4, 1][k % 3]!; y++) add(x, d + 1 + 2 * y);
      break;
    case 2:
      // Along every edge of the roof.
      eave();
      for (let x = 2; x < w - 1; x += 4) add(x, ridge - 1);
      for (let y = ridge + 3; y < d - 1; y += 4) for (const x of [1, w - 2]) add(x, y);
      break;
    case 3:
      // To and fro over the front slope of the roof.
      for (let x = 2; x < w - 2; x += 2) {
        const k = (x % 20) / 10;
        add(x, ridge + 3 + (d - ridge - 6) * (k < 1 ? k : 2 - k));
      }
      eave();
      break;
    case 4:
      sign(STAR);
      eave();
      break;
    case 5:
      sign(TREE);
      corners();
      break;
    default:
      sign(HEART);
      eave();
      corners();
  }
  return bulbs;
}

/** The fences of every second style have a string of lights along the top. */
function fenceBulbs({ w, d, rise, style = 0 }: BuildingSize): Bulb[] {
  if (style % 2 === 0) return [];
  const colors = lightSet(style >> 2);
  const along = w > d ? w : d + rise - 6;
  return Array.from({ length: Math.floor((along - 3) / 5) }, (_, i) => ({
    x: w > d ? 3 + i * 5 : 1,
    y: w > d ? 4 + (i % 2) : 3 + i * 5,
    color: colors[i % colors.length]!,
  }));
}

/** The lanterns on the two posts of a gate. */
function gateBulbs({ w, d }: BuildingSize): Bulb[] {
  if (d > w) return [6, d + 2].map((y) => ({ x: 2, y, color: WARM }));
  return [2, w - 3].map((x) => ({ x, y: 1, color: WARM }));
}

/**
 * The figures of the front yards, one a style. A digit is a bulb: 1 and 2 take the colors of the
 * set of the style, 3 is warm white. The other characters are in `decor` in `homes-decor.ts`.
 */
export const FIGURES: readonly (readonly string[])[] = [
  // A reindeer of wire and lights.
  ['3.3.3.......', '.333........', '..3R........', '.3333.......', '.3333.......', '...33.....3.', '..333333333.', '..33.3.3.33.', '..333333333.', '..3.3...3.3.', '..3.3...3.3.', '..3.3...3.3.'],
  // Two candy canes with a string of bulbs between them.
  ['..RWW...WWR..', '.R..R...R..R.', '.W..W...W..W.', '....W...W....', '....R...R....', '....W1.1W....', '....W.2.W....', '....R...R....', '....W...W....', '....W...W....', '....R...R....'],
  // A star on a pole.
  ['.....1.....', '....1Y1....', '....1Y1....', '1111YYY1111', '.1YYYYYYY1.', '..1YYYYY1..', '..1YYYYY1..', '.1YY1.1YY1.', '.11.....11.', '.....m.....', '.....m.....', '.....m.....', '....mmm....'],
  // A tree of ribbon and lights.
  ['....Y....', '....1....', '...1g....', '...gg1...', '..2gg....', '..gg22...', '.g22ggg..', '.2gggg11.', '1ggg11gg.', 'gg11gggg2', '....t....', '...ttt...'],
  // A penguin with a hat and a scarf of lights.
  ['......W...', '...RRRR...', '..WWWWWW..', '..KKKKKK..', '..KKKWKK..', '..KKKKYYY.', '..121212..', '.KKWWWW1K.', '.KWWWWW2K.', '.KWWWWWKK.', '.KKWWWWK..', '..YY.YY...'],
  // The sleigh with a sack.
  ['..........tt....', '.........tTTt...', 'R.......tTTTTt.R', 'RR.....tTTTTTTRR', 'RRRRRRRRRRRRRRRR', '.RYYYYYYYYYYYYR.', '.R1R2R1R2R1R2RR.', '..RRRRRRRRRRRR..', '...y.....y....y.', 'yyyyyyyyyyyyyyy.'],
  // A nutcracker.
  ['..KKKK..', '.KKYYKK.', '.KKKKKK.', '..SSSS..', '..KSKS..', '..WWWW..', '.1RWWR1.', 'RRRYRRRR', 'R.RRYR.R', 'R.RYRR.R', 'S.YYYY.S', '..BBBB..', '..BB.BB.', '..BB.BB.', '.KKK.KKK'],
  // An angel.
  ['....3333....', '.....yy.....', '....SSSS....', '11..SSSS..11', '1111WWWW1111', '.1111WW1111.', '..11WWWW11..', '....WYYW....', '...WWWWWW...', '...WWWWWW...', '..WWWWWWWW..', '..32323232..'],
  // A lawn flamingo with the hat of Santa.
  ['..W.......', '..RR......', '.WWWWW....', '.PKPP.....', 'KP..PP....', '....PP....', '...PP.....', '..PP......', '..PP1P2P..', '..P1PPP1PP', '...PPPPP..', '....t.t...', '....t.t...', '....t.t...'],
  // Santa, blown up by a fan.
  ['....RRR....', '...RRRRW...', '..WWWWWW...', '..SSSSSS...', '..SKSSKS...', '..WWWWWW.RR', 'RRWWWWWWRRW', 'WRRWWWWRRR.', '.RRRWWRRR..', '.KKKKYKKK..', '.RRRRRRRR..', '..RRR.RRR..', '..KKK.KKK..', '.121212121.'],
  // A toy train.
  ['..m...............', '..m....BBBB.......', '.mmm...B33B..T.t..', 'RRRRRR.B33B.GGGGGG', 'R1R2R1RBBBB.G1G2GG', 'RRRRRRRBBBBmGGGGGG', 'yyyyyyyyyyy.yyyyyy', '.KK.KK..KK..KK.KK.', '.KK.KK..KK..KK.KK.'],
  // An arch of lights.
  ['.....121212.....', '...12......12...', '..1..........2..', '.2............1.', '.1............2.', '.2............1.', '.1............2.', '.2............1.', '.1............2.', '.2............1.', '.mm..........mm.'],
];

/** The figure of a style, and where its left upper corner lies: it stands in the middle of the lower edge. */
export function figureOf({ w, d, rise, style = 0 }: BuildingSize): { rows: readonly string[]; left: number; top: number } {
  const rows = FIGURES[style % FIGURES.length]!;
  return { rows, left: Math.round((w - rows[0]!.length) / 2), top: d + rise - 1 - rows.length };
}

function decorBulbs(size: BuildingSize): Bulb[] {
  const colors = lightSet(size.style ?? 0);
  const { rows, left, top } = figureOf(size);
  return rows.flatMap((row, y) =>
    [...row].flatMap((c, x) => {
      const color = c === '1' ? colors[0]! : c === '2' ? colors[1 % colors.length]! : c === '3' ? WARM : undefined;
      return color === undefined ? [] : [{ x: left + x, y: top + y, color }];
    }),
  );
}

/** The bulbs of each kind of part that has lights, in the picture of the part. */
export const BULBS: Partial<Record<PartKind, (size: BuildingSize) => Bulb[]>> = {
  colonial: homeBulbs,
  ranch: homeBulbs,
  fence: fenceBulbs,
  gate: gateBulbs,
  decor: decorBulbs,
};

/** How far a halo reaches past the picture of its part. */
export const HALO = 2;

/**
 * The halos of the bulbs that are bright in a phase, as a picture `HALO` larger at each side. Every
 * second bulb is bright in each of the two phases. Where two halos meet, the first one counts, so
 * that a dense sign does not turn into one bright spot.
 */
export function haloArt(size: BuildingSize, bulbs: Bulb[], phase: number): PixelArt {
  const art = createArt(size.w + 2 * HALO, size.d + size.rise + 2 * HALO);
  const bright = bulbs.filter((_, i) => i % 2 === phase);
  // The near units of every bulb come before the far ones.
  for (const far of [0, 1, 2]) {
    for (const b of bright) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const [x, y] = [b.x + HALO + dx, b.y + HALO + dy];
          if (Math.round(Math.hypot(dx, dy) - 0.25) === far && getPixel(art, x, y) === CLEAR) pixel(art, x, y, b.color);
        }
      }
    }
  }
  return art;
}

export function paintBulbs(art: PixelArt, bulbs: Bulb[]): void {
  for (const b of bulbs) pixel(art, b.x, b.y, b.color);
}
