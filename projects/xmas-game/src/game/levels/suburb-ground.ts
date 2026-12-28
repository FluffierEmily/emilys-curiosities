import { blob, line, poly, rect } from './level.ts';
import type { GroundArea, Shape } from './level.ts';

// ---------------------------------------------------------------------------
// The open ground of the suburb, and the paint on its asphalt. Only the picture: nothing here
// blocks her or changes how she walks.
// ---------------------------------------------------------------------------

type Pt = [number, number];
/** A line of white paint: see `Level.paint`. */
type Paint = { width: number; points: Pt[] };

/** A place on a road, with the unit direction of the road there. */
interface RoadSpot {
  x: number;
  y: number;
  tx: number;
  ty: number;
}

/** The width of a sidewalk. The mailboxes stand at its back edge, and no fence stands on it. */
export const PAVEMENT_W = 8;

/** A smooth curve through the points, for a path that people have walked. */
function winding(points: Pt[], steps = 6): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)]!, points[i]!, points[i + 1]!, points[Math.min(points.length - 1, i + 2)]!];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const on = (axis: 0 | 1) =>
        b[axis] + 0.5 * t * (c[axis] - a[axis] + t * (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis] + t * (3 * (b[axis] - c[axis]) + d[axis] - a[axis])));
      out.push([on(0), on(1)]);
    }
  }
  return [...out, points[points.length - 1]!];
}

/** An entrance from a street to a lot: a strip of asphalt that is wider at the street. */
export function apron(from: Pt, to: Pt, width: number): Shape {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [nx, ny] = [-(to[1] - from[1]) / len, (to[0] - from[0]) / len];
  const side = ([x, y]: Pt, off: number): Pt => [x + nx * off, y + ny * off];
  return poly([side(from, width / 2), side(to, width / 2 + 9), side(to, -width / 2 - 9), side(from, -width / 2)]);
}

/** A crosswalk: bars along the way of the road, side by side from curb to curb. */
export function crosswalk({ x, y, tx, ty }: RoadSpot, roadW: number): Paint[] {
  const bars = Math.floor((roadW - 4) / 8);
  return Array.from({ length: bars }, (_, k) => {
    const off = (k - (bars - 1) / 2) * 8;
    const [cx, cy] = [x - ty * off, y + tx * off];
    return { width: 4, points: [[cx - tx * 5, cy - ty * 5], [cx + tx * 5, cy + ty * 5]] };
  });
}

/** A stop line across the right half of a road, for a driver on the way `way` along it. */
export function stopLine({ x, y, tx, ty }: RoadSpot, roadW: number, way: 1 | -1): Paint {
  const at = (off: number): Pt => [x - ty * way * off, y + tx * way * off];
  return { width: 3, points: [at(3), at(roadW / 2 - 4)] };
}

/** The lines between the spaces of a row of parked cars: one more than there are spaces. A car stands on `y` and rises behind it. */
export function stalls(x0: number, y: number, step: number, count: number): Paint[] {
  return Array.from({ length: count + 1 }, (_, k) => {
    const x = x0 + (k - 0.5) * step;
    return { width: 1.5, points: [[x, y - 20], [x, y + 8]] };
  });
}

/** A curbed island of dead grass in a parking lot, with round ends. */
export function island(x: number, y: number): GroundArea {
  return { kind: 'deadLawn', shape: line(12, [x, y - 16], [x, y + 4]) };
}

/** Rough ground under thin snow, wherever no yard is: x, y, radius, stretch, and turn of each patch. */
const FIELDS: [number, number, number, number, number][] = [
  [110, 70, 62, 1.6, -0.3],
  [380, 45, 44, 2.4, 0.1],
  [790, 85, 60, 2, 0.1],
  [1040, 80, 66, 1.9, -0.1],
  [490, 210, 60, 1, 0.4],
  [470, 350, 62, 1, 0],
  [700, 380, 50, 1.4, 0],
  [1115, 360, 52, 1.5, 0],
  [540, 440, 60, 0.6, 0.1],
  [770, 625, 40, 2.4, 0.3],
  [1010, 632, 40, 2.4, -0.2],
  [250, 690, 70, 1, 0.5],
  [500, 640, 44, 0.8, 0],
  [420, 780, 60, 1.7, 0.1],
  [90, 830, 74, 1.1, 0.4],
  [380, 950, 50, 1.1, 0],
  [80, 960, 60, 1.2, -0.4],
  [90, 1110, 76, 1.2, 0.2],
  [330, 1125, 66, 1.8, 0.1],
  [560, 1010, 46, 0.7, 0],
  [710, 900, 60, 0.7, 0],
];
export const fields: GroundArea[] = FIELDS.map(([x, y, r, stretch, turn], i) => ({ kind: 'field', shape: blob(x, y, r, 301 + i, stretch, turn) }));

/** Snow that a plow pushed to the sides of a lot: x, y, radius, stretch, and turn of each heap. */
const HEAPS: [number, number, number, number, number][] = [
  // The lot of the strip mall.
  [606, 412, 15, 1.7, 0.7],
  [1180, 416, 16, 1.6, -0.8],
  [1186, 520, 9, 2.6, 1.6],
  [862, 604, 9, 4, 0],
  [978, 603, 8, 3.4, 0.05],
  // The forecourt of the gas station.
  [282, 594, 13, 1.6, -0.7],
  [286, 748, 15, 1.8, 0.7],
  [400, 751, 8, 4.5, 0],
  [477, 746, 12, 1.5, -0.8],
];
export const heaps: GroundArea[] = HEAPS.map(([x, y, r, stretch, turn], i) => ({ kind: 'snow', shape: blob(x, y, r, 341 + i, stretch, turn) }));

/** The outline of the park: a round-cornered field with a side that no one ever drew with a ruler. */
function parkOutline(): Pt[] {
  return Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * 2 * Math.PI;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    // Between an ellipse and a rectangle, with slow waves.
    const r = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** (-1 / 5) * (1 + 0.025 * Math.sin(3 * a + 1) + 0.022 * Math.sin(7 * a) + 0.012 * Math.sin(13 * a + 2));
    return [945 + 232 * c * r, 997 + 160 * s * r];
  });
}

/** Patches of the park where the grass is greener, worn, or still under snow. */
const PARK_PATCHES: [GroundArea['kind'], number, number, number, number, number][] = [
  ['grass', 800, 930, 62, 1.3, 0.6],
  ['grass', 1080, 930, 66, 1.2, -0.5],
  ['grass', 930, 1080, 60, 2, 0.1],
  ['grass', 1110, 1090, 44, 1.2, 0.4],
  ['patchyLawn', 1030, 1040, 40, 1.5, 0.5],
  ['patchyLawn', 830, 1095, 34, 1.7, -0.3],
  ['snow', 760, 875, 15, 1.9, 0.4],
  ['snow', 1140, 880, 17, 1.6, -0.5],
  ['snow', 1010, 1110, 13, 2.1, 0.2],
  ['snow', 765, 1070, 16, 1.5, 0.9],
  ['snow', 1125, 1035, 12, 1.8, -0.2],
  ['snow', 1030, 860, 11, 2.4, 0.1],
  ['snow', 870, 965, 10, 1.9, -0.4],
];

const PATH_W = 11;
/** The round path of the park, past each of its benches. Its ends thin out under the sand of the playground. */
const LOOP: Pt[] = [[940, 926], [880, 922], [842, 960], [830, 1024], [868, 1086], [940, 1143], [1022, 1094], [1050, 1024], [1038, 960], [1000, 922], [940, 926]];

/** Paths that lead somewhere: round the park, out to the side street, and through the yards to the dead end. */
export const park: GroundArea[] = [
  { kind: 'tiredLawn', shape: poly(parkOutline()) },
  ...PARK_PATCHES.map(([kind, x, y, r, stretch, turn], i): GroundArea => ({ kind, shape: blob(x, y, r, 371 + i, stretch, turn) })),
  { kind: 'path', shape: line(PATH_W, ...winding(LOOP)) },
  { kind: 'path', shape: line(PATH_W, ...winding([[570, 996], [630, 994], [716, 996], [770, 1004], [832, 1005]])) },
  // Out of the right edge, and in again at the left one, where the circle of the dead end is near.
  { kind: 'path', shape: line(PATH_W, ...winding([[1048, 1005], [1095, 1009], [1150, 1016], [1200, 1008]])) },
  { kind: 'path', shape: line(PATH_W - 2, ...winding([[0, 1008], [55, 1014], [110, 992], [165, 966], [205, 957], [250, 948], [290, 930]])) },
  // The sand of the playground.
  { kind: 'sand', shape: blob(940, 907, 30, 391, 1.5) },
];

/** The way on foot to the home that stands in the second row. */
export const backPath: GroundArea = { kind: 'path', shape: line(9, ...winding([[150, 724], [205, 716], [244, 680], [252, 610], [262, 530]])) };

/** The walk along the fronts of the strip mall. */
export const mallWalk = (left: number, front: number, right: number): GroundArea => ({ kind: 'pavement', shape: rect(left, front, right, front + 9) });
