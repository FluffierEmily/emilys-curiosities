import {
  COLONIAL_D,
  COLONIAL_RISE,
  COLONIAL_W,
  GROCERY_D,
  GROCERY_RISE,
  GROCERY_W,
  RANCH_D,
  RANCH_RISE,
  RANCH_W,
} from '../tuning.ts';
import { box, circle, line, poly, rect } from './level.ts';
import type { GroundArea, Level, LevelRoad, ObstacleRegion, ObstacleSpec, PartSpec, Shape } from './level.ts';
import type { LawnKind } from '../types.ts';
import { apron, backPath, crosswalk, fields, heaps, island, mallWalk, park, PAVEMENT_W, stalls, stopLine } from './suburb-ground.ts';
import { fillYards, type Lot } from './suburb-yards.ts';

// ---------------------------------------------------------------------------
// The New Jersey suburb: the hectic finale. The most crowded of the five levels,
// and the only one with cars.
//
// The roads are curves. The main road swings in a wide S from the left edge to
// the right edge: it rises in the left half (to y 500) and sinks in the right
// half (to y 700). The side street runs from the top edge to the bottom edge with
// one long bend to the left, and crosses the main road near the middle, with a
// traffic light at each corner of the crossing. The residential street is a crescent:
// a bow that arches up through the homes of the upper left, crosses the side street,
// and runs out through the right edge. The four quarters:
// - upper left: colonials and ranches along the crescent and along the main road;
// - upper right: the strip mall, its parking lot down to the main road, and
//   more homes across the crescent;
// - lower left: the gas station at the lower left corner of the crossing, homes
//   along the main road, and the cul-de-sac with the portal in its turning circle;
// - lower right: homes along the main road and the side street, and behind
//   them the park, where she arrives.
//
// From the park to the portal there are two ways. Along the roads: up the side
// street and into the dead end. Through the yards: right through the edge of the
// park, which comes back in at the left edge, past the homes of the lower left.
//
// The gas station: the pumps explode in the game. So its three pump islands have
// 60 units of open ground on the sides away from the shop, no home stands within
// 95 of a pump, no parked car within 60, and the forecourt is open to the west
// and to the south, besides its two roads.
//
// In this biome the tall obstacle is a parked car, the low one a mailbox, and
// the one that breaks a trash bag. The traffic lights and the trees of the
// park are tall obstacles too: the format has no kind of their own for them.
//
// Sizes of the new kinds, for now: a shop of the strip mall is 70 by 40 with a
// rise of 30, a fence 30 to 48 by 4 with a rise of 8, the swing set 40 by 10 with a
// rise of 18, and a bench 20 by 6 with a rise of 4.
// ---------------------------------------------------------------------------

/** The spot where she arrives, in the middle of the park. */
const ARRIVE = { x: 940, y: 1000 };

// ---- Paths --------------------------------------------------------------------
type Pt = [number, number];

/** A polyline with the running length at each point, to walk along it. */
interface Path {
  pts: Pt[];
  cum: number[];
}

function mkPath(pts: Pt[]): Path {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1]!;
    const [bx, by] = pts[i]!;
    cum.push(cum[i - 1]! + Math.hypot(bx - ax, by - ay));
  }
  return { pts, cum };
}

/** The point of a path at distance `s` along it, with its unit direction. */
function at(p: Path, s: number): { x: number; y: number; tx: number; ty: number } {
  const total = p.cum[p.cum.length - 1]!;
  const c = Math.max(0, Math.min(total, s));
  let i = 1;
  while (i < p.pts.length - 1 && p.cum[i]! < c) i++;
  const [ax, ay] = p.pts[i - 1]!;
  const [bx, by] = p.pts[i]!;
  const seg = p.cum[i]! - p.cum[i - 1]!;
  const f = seg === 0 ? 0 : (c - p.cum[i - 1]!) / seg;
  return { x: ax + (bx - ax) * f, y: ay + (by - ay) * f, tx: (bx - ax) / seg, ty: (by - ay) / seg };
}

/** The distance along a path where its x (axis 0) or y (axis 1) first reaches `v`. */
function sAt(p: Path, axis: 0 | 1, v: number): number {
  for (let i = 1; i < p.pts.length; i++) {
    const a = p.pts[i - 1]![axis];
    const b = p.pts[i]![axis];
    if ((a - v) * (b - v) <= 0 && a !== b) return p.cum[i - 1]! + ((v - a) / (b - a)) * (p.cum[i]! - p.cum[i - 1]!);
  }
  return 0;
}

function sample(f: (t: number) => Pt, n: number): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const [x, y] = f(i / n);
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as Pt;
  });
}

// ---- The roads ---------------------------------------------------------------
const MAIN_W = 56;
const SIDE_W = 40;
const RES_W = 40;

/** The main road: a wide S, 100 units off the straight line at its two bends. */
const mainY = (x: number): number => 600 - 100 * Math.sin((2 * Math.PI * x) / 1200);
/** The side street: one long bend to the left, 75 units at its middle. */
const sideX = (y: number): number => 600 - 75 * Math.sin((Math.PI * y) / 1200) ** 2;
/** The residential street: a bow up through the upper left, then flat. */
const resY = (x: number): number => (x < 800 ? 300 - 100 * Math.sin((Math.PI * x) / 800) ** 2 : 300);

const MAIN = mkPath(sample((t) => [t * 1200, mainY(t * 1200)], 48));
const SIDE = mkPath(sample((t) => [sideX(t * 1200), t * 1200], 48));
const RES = mkPath(sample((t) => [t * 1200, resY(t * 1200)], 48));

/** Each road runs through two edges and meets itself there. The cars pick the main road most. */
const roads: LevelRoad[] = [
  { points: MAIN.pts, width: MAIN_W, weight: 3 },
  { points: SIDE.pts, width: SIDE_W, weight: 2 },
  { points: RES.pts, width: RES_W, weight: 1 },
];

// ---- The crossing of the main road and the side street -------------------------
const CROSS = (() => {
  let x = 600;
  let y = mainY(x);
  for (let k = 0; k < 40; k++) {
    y = mainY(x);
    x = sideX(y);
  }
  return { x, y };
})();

/** A traffic light at each corner of the crossing, set back 18 from both roads. */
const TRAFFIC_LIGHTS: ObstacleSpec[] = (() => {
  const dm = -100 * ((2 * Math.PI) / 1200) * Math.cos((2 * Math.PI * CROSS.x) / 1200);
  const dsx = -75 * (Math.PI / 1200) * Math.sin((2 * Math.PI * CROSS.y) / 1200);
  const lm = Math.hypot(1, dm);
  const ls = Math.hypot(dsx, 1);
  const m = { x: 1 / lm, y: dm / lm };
  const s = { x: dsx / ls, y: 1 / ls };
  const sinTheta = Math.abs(m.x * s.y - m.y * s.x);
  const um = (SIDE_W / 2 + 18) / sinTheta;
  const vs = (MAIN_W / 2 + 18) / sinTheta;
  const out: ObstacleSpec[] = [];
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      out.push({ kind: 'tall', look: 'trafficLight', x: CROSS.x + a * um * m.x + b * vs * s.x, y: CROSS.y + a * um * m.y + b * vs * s.y });
    }
  }
  return out;
})();

// ---- The homes ---------------------------------------------------------------
type HomeKind = 'colonial' | 'ranch';
const HOME: Record<HomeKind, { w: number; d: number; rise: number }> = {
  colonial: { w: COLONIAL_W, d: COLONIAL_D, rise: COLONIAL_RISE },
  ranch: { w: RANCH_W, d: RANCH_D, rise: RANCH_RISE },
};
/**
 * A home with its style, 0 to 3. The styles differ by 2 in width: the drawing of a home chooses
 * its colors and details by the width. Neighbors have different styles.
 */
type Home = `${HomeKind}${0 | 1 | 2 | 3}`;

/** The size of the base of a home, its rise, and its kind. */
function homeSize(id: Home): { kind: HomeKind; w: number; d: number; rise: number } {
  const kind = id.slice(0, -1) as HomeKind;
  return { ...HOME[kind], kind, w: HOME[kind].w + 2 * Number(id.slice(-1)) };
}

/** A home at a place of its own, by the upper left corner of its base. */
function home(id: Home, left: number, top: number): PartSpec {
  const h = homeSize(id);
  return box(h.kind, left, top, left + h.w, top + h.d, h.rise);
}
/** How far a home stands back from the road edge (22, and 2 more for the bend of the road). */
const SETBACK = 24;
/** A home below its road stands back by its rise and this, so that its roof does not cover the road. */
const ROOF_CLEAR = 6;
/** How far a yard reaches past its home, where no street and no neighbor's yard begins. */
const YARD = 24;
/** The same on the side away from the street, for the fence there. A home covers what lies behind it. */
const YARD_FRONT = 42;
const YARD_BEHIND = 14;

/** The lawns of the homes, by the first letter: lush, tired, patchy, or dead. */
const LAWNS: Record<string, LawnKind> = { l: 'lushLawn', t: 'tiredLawn', p: 'patchyLawn', d: 'deadLawn' };

/** The yard round a home that stands in no row. The street is behind the home, or else in front of it. */
function yard(p: PartSpec, streetBehind: boolean): Shape {
  const [above, below] = streetBehind ? [YARD, YARD_FRONT] : [p.rise + YARD_BEHIND, YARD];
  return rect(p.x - p.halfW - YARD, p.y - p.halfH - above, p.x + p.halfW + YARD, p.y + p.halfH + below);
}

interface RowOptions {
  /** Space between two homes along the road. */
  gap?: number;
  /** How far past the end of a home its mailbox stands, along the road. */
  mailPast?: number;
  /** A fence at the right side of a home, in line with its front: [home, length], where 0 is the first home. */
  fences?: [number, number][];
}

interface Row {
  parts: PartSpec[];
  mailboxes: ObstacleSpec[];
  lots: Lot[];
}

/**
 * A row of homes along a path, on one side of it (`side` 1 is to the right of the way of the
 * path, as drawn on the screen with y down, -1 to the left), starting at distance `s0`.
 * Each stands `SETBACK` or more back from the edge of the road, so the row steps along the curve.
 * The front of every home and every fence is toward the camera, whatever the way of its road.
 * `lawns` has a letter of `LAWNS` for each home. Its yard runs from the road to behind the home,
 * and meets the yard of the next home half way between the two.
 */
function row(path: Path, roadW: number, side: 1 | -1, s0: number, homes: Home[], lawns: string, opts: RowOptions = {}): Row {
  const gap = opts.gap ?? 48;
  const parts: PartSpec[] = [];
  const mailboxes: ObstacleSpec[] = [];
  const lots: Lot[] = [];
  let s = s0;
  homes.forEach((id, i) => {
    const h = homeSize(id);
    const W = h.w;
    const D = h.d;
    const probe = at(path, s + Math.max(W, D) / 2);
    const extT = Math.abs(probe.tx) * (W / 2) + Math.abs(probe.ty) * (D / 2);
    const sc = s + extT;
    const q = at(path, sc);
    const nx = -q.ty * side;
    const ny = q.tx * side;
    const extN = Math.abs(nx) * (W / 2) + Math.abs(ny) * (D / 2);
    const back = Math.max(SETBACK, ny * (h.rise + ROOF_CLEAR));
    const off = roadW / 2 + back + extN;
    // Whole units, so that a fence touches the home with no sliver between them.
    const cx = Math.round(q.x + nx * off);
    const cy = Math.round(q.y + ny * off);
    const p = box(h.kind, cx - W / 2, cy - D / 2, cx + W / 2, cy + D / 2, h.rise);
    parts.push(p);
    // The yard follows the bend of the road. It starts under the road, which is drawn over it.
    const from = sc - extT - (i === 0 ? Math.min(YARD, s0) : gap / 2);
    const to = sc + extT + (i === homes.length - 1 ? YARD : gap / 2);
    const depth = off + extN + (Math.abs(ny) < 0.5 ? YARD : ny > 0 ? YARD_FRONT : h.rise + YARD_BEHIND);
    const front: Pt[] = [];
    const rear: Pt[] = [];
    for (let k = 0; k <= 4; k++) {
      const e = at(path, from + ((to - from) * k) / 4);
      front.push([e.x, e.y]);
      rear.unshift([e.x - e.ty * side * depth, e.y + e.tx * side * depth]);
    }
    lots.push({ home: p, lawn: LAWNS[lawns[i]!]!, yard: poly([...front, ...rear]), street: [q.x, q.y] });
    // The mailbox at the curb, past the end of the home along the road.
    const m = at(path, sc + extT + (opts.mailPast ?? 16));
    const mo = roadW / 2 + 14;
    mailboxes.push({ kind: 'low', x: m.x - m.ty * side * mo, y: m.y + m.tx * side * mo });
    for (const [at, length] of opts.fences ?? []) {
      if (at === i) parts.push(box('fence', cx + W / 2, cy + D / 2 - 5, cx + W / 2 + length, cy + D / 2 - 1, 8));
    }
    s = sc + extT + gap;
  });
  return { parts, mailboxes, lots };
}

const sx = (p: Path, x: number): number => sAt(p, 0, x);
const sy = (p: Path, y: number): number => sAt(p, 1, y);

// Upper left: both sides of the crescent, and the north side of the main road.
const UL_NORTH = row(RES, RES_W, -1, sx(RES, 20), ['colonial0', 'ranch1', 'colonial3', 'ranch2'], 'tlpd', { fences: [[3, 48]] });
const UL_SOUTH = row(RES, RES_W, 1, sx(RES, 20), ['ranch3', 'colonial1', 'ranch0', 'colonial2'], 'dptl', { fences: [[3, 44]] });
const UL_MAIN = row(MAIN, MAIN_W, -1, sx(MAIN, 55), ['colonial2', 'ranch2', 'colonial0', 'ranch1'], 'pdlt', { fences: [[3, 30]] });
// Upper right: across the crescent from the strip mall, and one home before the mall.
const UR_NORTH = row(RES, RES_W, -1, sx(RES, 650), ['colonial1', 'ranch0', 'colonial2', 'ranch3', 'colonial3'], 'ltdpt');
const UR_SOUTH = row(RES, RES_W, 1, sx(RES, 630), ['ranch2'], 'p', { fences: [[0, 40]] });
// Lower left, along the main road, short of the gas station.
const LL_MAIN = row(MAIN, MAIN_W, 1, sx(MAIN, 30), ['ranch0', 'colonial3'], 'td');
// Lower right, along the main road, with the park behind them.
const LR_MAIN = row(MAIN, MAIN_W, 1, sx(MAIN, 650), ['colonial1', 'ranch3', 'colonial0', 'ranch2', 'colonial2'], 'pltdp');
// Lower right, three ranches along the side street, between it and the park.
const LR_SIDE = row(SIDE, SIDE_W, -1, sy(SIDE, 800), ['ranch1', 'ranch0', 'ranch3'], 'dtp', { gap: 90, fences: [[0, 40], [1, 30]] });
// Lower left, two colonials on the west side of the side street, near the bottom edge.
const LL_SIDE = row(SIDE, SIDE_W, 1, sy(SIDE, 1049), ['colonial0', 'colonial3'], 'lp', { gap: 46, mailPast: 12 });

// ---- The gas station, at the lower left corner of the crossing ----------------
const GAS_X = 380;
const GAS_TOP = 590;
const FORECOURT_W = 200;
const FORECOURT_D = 160;
const ROOF_W = 130;
const ROOF_D = 60;
const ROOF_RISE = 30;
const ROOF_TOP = GAS_TOP + 16;
const PUMP_W = 6;
const PUMP_D = 10;
const PUMP_RISE = 14;
/** The pumps of an island are 30 apart, along the depth of the roof. */
const PUMP_ISLAND_GAP = 30;
/** Between two islands the lane under the roof is 44 wide. */
const ISLAND_LANE = 44;
const SHOP_W = 80;
const SHOP_D = 36;
const SHOP_RISE = 24;
/** The shop stands behind the roof: 40 from the nearest pumps, so she can walk between them. */
const SHOP_TOP = ROOF_TOP + 8 + PUMP_D + PUMP_ISLAND_GAP + PUMP_D + 40;

const PUMP_XS = [-1, 0, 1].map((k) => GAS_X + k * (PUMP_W + ISLAND_LANE));
const PUMPS: PartSpec[] = PUMP_XS.flatMap((cx) =>
  [ROOF_TOP + 8, ROOF_TOP + 8 + PUMP_D + PUMP_ISLAND_GAP].map((top) =>
    box('gasPump', cx - PUMP_W / 2, top, cx + PUMP_W / 2, top + PUMP_D, PUMP_RISE),
  ),
);
const GAS_PARTS: PartSpec[] = [
  box('gasRoof', GAS_X - ROOF_W / 2, ROOF_TOP, GAS_X + ROOF_W / 2, ROOF_TOP + ROOF_D, ROOF_RISE, false),
  ...PUMPS,
  box('gasShop', GAS_X - SHOP_W / 2, SHOP_TOP, GAS_X + SHOP_W / 2, SHOP_TOP + SHOP_D, SHOP_RISE),
];

// ---- The strip mall, in the upper right ---------------------------------------
/** The front of the row of shops, toward the parking lot. */
const MALL_FRONT = 404;
const SHOP = { w: 70, d: 40, rise: 30 };
/** Left side of the row: a shop, the grocery store, a shop, touching. */
const MALL_LEFT = 760;
const MALL_GROCERY_LEFT = MALL_LEFT + SHOP.w;
const MALL_RIGHT_SHOP = MALL_GROCERY_LEFT + GROCERY_W;
/** The parking lot fills the space between the shops and the main road. */
const LOT = rect(590, MALL_FRONT, 1186, 600);
/** The rows of parked cars: y of each row, 56 apart, so the lanes between them are 44. */
const CAR_ROWS = [448, 504, 560];
/** Each row is blocks of five cars, 20 apart, with a walkway of 48 between blocks. */
const CAR_BLOCKS = [660, 800, 940, 1080];
const CAR_STEP = 20;

/** The parked cars of the lot, with a few empty spaces, the same in every run. */
function parkedCars(): ObstacleSpec[] {
  const out: ObstacleSpec[] = [];
  CAR_ROWS.forEach((y, ri) => {
    CAR_BLOCKS.forEach((x0, bi) => {
      for (let k = 0; k < 5; k++) {
        if ((ri * 7 + bi * 3 + k * 2) % 6 === 0) continue;
        out.push({ kind: 'tall', x: x0 + k * CAR_STEP, y });
      }
    });
  });
  return out;
}

// ---- The cul-de-sac, in the lower left ----------------------------------------
/** The turning circle, where the portal opens. */
const TURN = { x: 290, y: 930, r: 50 };
const PORTAL = { x: TURN.x, y: TURN.y };
/** The dead-end street from the side street to the turning circle: it bends. No car drives here. */
const DEAD_END_W = 40;
const DEAD_END = mkPath(
  sample((t) => [548 - (548 - TURN.x) * t, TURN.y - 50 * (1 - t) + 24 * Math.sin(2 * Math.PI * t)], 12),
);
const DE_NORTH = row(DEAD_END, DEAD_END_W, 1, 60, ['ranch2'], 'p', { mailPast: 40 });
const DE_SOUTH = row(DEAD_END, DEAD_END_W, -1, 60, ['colonial1'], 't', { mailPast: 40 });

/** Five homes round the circle, at least 40 apart, so that the back yards are ways out. */
const CUL_DE_SAC_HOMES: PartSpec[] = [
  // North-west and north-east.
  home('ranch1', 205, 836),
  home('colonial3', 315, 822),
  // West.
  home('colonial2', 176, 916),
  // South-west and south-east.
  home('colonial0', 218, 1018),
  home('ranch3', 310, 1010),
];
/** A second row of homes behind the main road homes of the lower left, to fill the corner. */
const LL_BACK_HOMES: PartSpec[] = [home('ranch3', 90, 700)];
/** Fences beside the two homes south of the circle. */
const CUL_DE_SAC_FENCES: PartSpec[] = [box('fence', 170, 1043, 218, 1047, 8), box('fence', 384, 1031, 420, 1035, 8)];
/**
 * The far back lot of the lower left, on the way through the yards: a broken corner of
 * fence, open on two sides, with an old car left in the snow.
 */
const BACK_LOT_FENCES: PartSpec[] = [box('fence', 28, 1076, 76, 1080, 8), box('fence', 40, 1144, 88, 1148, 8)];
/** Old cars left in back yards: one in the back lot, one behind the homes of the upper right. */
const OLD_CARS: ObstacleSpec[] = [
  { kind: 'tall', x: 92, y: 1100 },
  { kind: 'tall', x: 940, y: 70 },
];

// ---- The park, in the lower right ---------------------------------------------
const PARK = rect(710, 830, 1186, 1160);
/** The playground: the swing set with a bench on each side. */
const SWING = { x: ARRIVE.x, y: 905 };

const homeRows = [UL_NORTH, UL_SOUTH, UL_MAIN, UR_NORTH, UR_SOUTH, LL_MAIN, LR_MAIN, LR_SIDE, LL_SIDE, DE_NORTH, DE_SOUTH];

/** The sidewalks. They run on over the driveways and the paths, and under the entrances of the lots. */
const pavements: GroundArea[] = [
  ...[...roads, { points: DEAD_END.pts, width: DEAD_END_W }].map((r): GroundArea => ({ kind: 'pavement', shape: line(r.width + 2 * PAVEMENT_W, ...r.points) })),
  { kind: 'pavement', shape: circle(TURN.x, TURN.y, TURN.r + PAVEMENT_W) },
];

/** The ground of the lots, the park, and the dead end. It lies over the yards, and the roads over it. */
const publicGround: GroundArea[] = [
  ...park,
  backPath,
  ...pavements,
  { kind: 'parking', shape: LOT },
  // The forecourt of the gas station.
  { kind: 'parking', shape: rect(GAS_X - FORECOURT_W / 2, GAS_TOP, GAS_X + FORECOURT_W / 2, GAS_TOP + FORECOURT_D) },
  ...heaps,
  // The entrances of the lot: from the side street, and two from the main road.
  { kind: 'parking', shape: apron([596, 476], [540, 476], 36) },
  { kind: 'parking', shape: apron([770, 590], [770, mainY(770)], 36) },
  { kind: 'parking', shape: apron([1050, 590], [1050, mainY(1050)], 36) },
  // Those of the gas station.
  { kind: 'parking', shape: apron([302, 600], [302, mainY(302)], 30) },
  { kind: 'parking', shape: apron([458, 600], [458, mainY(458)], 30) },
  { kind: 'parking', shape: apron([470, 690], [sideX(690), 690], 34) },
  mallWalk(MALL_LEFT, MALL_FRONT, MALL_RIGHT_SHOP + SHOP.w),
  ...CAR_ROWS.flatMap((y) => CAR_BLOCKS.slice(1).map((x) => island(x - 30, y))),
  // The cul-de-sac is road ground with no road for cars.
  { kind: 'road', shape: line(DEAD_END_W, ...DEAD_END.pts) },
  { kind: 'road', shape: circle(TURN.x, TURN.y, TURN.r) },
];

/** The white paint: crosswalks and stop lines where the streets meet, and the spaces of the parking lot. */
const paint = (() => {
  const main = sx(MAIN, CROSS.x);
  const side = sy(SIDE, CROSS.y);
  const resX = sx(RES, 572);
  const sideAtRes = sy(SIDE, resY(572));
  return [
    ...([-1, 1] as const).flatMap((way) => [
      ...crosswalk(at(MAIN, main + way * 42), MAIN_W),
      ...crosswalk(at(SIDE, side + way * 49), SIDE_W),
      stopLine(at(MAIN, main - way * 54), MAIN_W, way),
      stopLine(at(SIDE, side - way * 61), SIDE_W, way),
      stopLine(at(RES, resX - way * 36), RES_W, way),
      stopLine(at(SIDE, sideAtRes - way * 38), SIDE_W, way),
    ]),
    stopLine(at(DEAD_END, 34), DEAD_END_W, -1),
    ...CAR_ROWS.flatMap((y) => CAR_BLOCKS.flatMap((x) => stalls(x, y, CAR_STEP, 5))),
  ];
})();

const builtParts: PartSpec[] = [
  ...homeRows.flatMap((r) => r.parts),
  ...CUL_DE_SAC_HOMES,
  ...LL_BACK_HOMES,
  ...CUL_DE_SAC_FENCES,
  ...BACK_LOT_FENCES,
  ...GAS_PARTS,
  // The strip mall: a shop, the grocery store, a shop, in one row, their fronts in a line.
  box('shop', MALL_LEFT, MALL_FRONT - SHOP.d, MALL_GROCERY_LEFT, MALL_FRONT, SHOP.rise),
  box('grocery', MALL_GROCERY_LEFT, MALL_FRONT - GROCERY_D, MALL_RIGHT_SHOP, MALL_FRONT, GROCERY_RISE),
  box('shop', MALL_RIGHT_SHOP, MALL_FRONT - SHOP.d, MALL_RIGHT_SHOP + SHOP.w, MALL_FRONT, SHOP.rise),
  // The playground, and benches along the paths of the park.
  box('swingSet', SWING.x - 20, SWING.y - 5, SWING.x + 20, SWING.y + 5, 18),
  box('bench', SWING.x - 70, SWING.y - 3, SWING.x - 50, SWING.y + 3, 4),
  box('bench', SWING.x + 50, SWING.y - 3, SWING.x + 70, SWING.y + 3, 4),
  box('bench', 800, 1017, 820, 1023, 4),
  box('bench', 1060, 1017, 1080, 1023, 4),
  box('bench', 930, 1127, 950, 1133, 4),
];

const obstacles: ObstacleSpec[] = [...TRAFFIC_LIGHTS, ...homeRows.flatMap((r) => r.mailboxes), ...parkedCars(), ...OLD_CARS];

/** A batch of trash bags: four in a circle of 14. */
function bags(x: number, y: number, seed: number): ObstacleRegion {
  return { kind: 'branch', shape: circle(x, y, 14), count: 4, seed, gap: 1 };
}

const regions: ObstacleRegion[] = [
  // The trees of the park, loose, clear of the arrival and the playground.
  {
    kind: 'tall',
    look: 'tree',
    shape: rect(725, 845, 1165, 1145),
    count: 16,
    seed: 71,
    gap: 36,
    exclude: [circle(ARRIVE.x, ARRIVE.y, 100), circle(SWING.x, SWING.y, 75)],
  },
  // Trash bags behind the homes, in the back yards.
  bags(225, 415, 85),
  bags(330, 380, 86),
  bags(250, 90, 87),
  bags(470, 120, 88),
  bags(820, 120, 89),
  bags(1010, 115, 90),
  bags(130, 860, 91),
  bags(300, 1110, 92),
  bags(1150, 790, 93),
  bags(150, 1150, 97),
  bags(1080, 345, 96),
  bags(730, 360, 95),
  bags(688, 800, 81),
  bags(424, 1034, 84),
];

// ---- The yards ----------------------------------------------------------------
/** The homes that stand in no row, those of the dead end with its turning circle as their street. */
const TURN_LAWNS = 'ptdlt';
const lots: Lot[] = [
  ...homeRows.flatMap((r) => r.lots),
  ...CUL_DE_SAC_HOMES.map((home, i): Lot => ({ home, lawn: LAWNS[TURN_LAWNS[i]!]!, yard: yard(home, home.y > TURN.y - 20), street: [TURN.x, TURN.y] })),
  ...LL_BACK_HOMES.map((home): Lot => ({ home, lawn: 'deadLawn', yard: yard(home, true) })),
];
// The dead end bends so tightly at its north side that a yard along it folds.
for (const lot of lots) if (DE_NORTH.parts.includes(lot.home)) lot.yard = yard(lot.home, false);

/** The pairs of neighbors in the rows along the two streets from left to right: every second gap has a fence. */
const neighbors = [UL_NORTH, UL_SOUTH, UL_MAIN, UR_NORTH, LL_MAIN, LR_MAIN].flatMap((r) =>
  r.lots.slice(1).flatMap((lot, i): [number, number][] => (i % 2 === 0 ? [[lots.indexOf(r.lots[i]!), lots.indexOf(lot)]] : [])),
);

const yards = fillYards({
  lots,
  neighbors,
  parts: builtParts,
  obstacles,
  roads,
  over: publicGround,
  open: [PARK, circle(TURN.x, TURN.y, TURN.r), ...regions.filter((r) => r.kind === 'branch').map((r) => r.shape)],
});

/** Each home has lights of its own: no two have the same style. */
const parts: PartSpec[] = [...builtParts.map((p) => ({ ...p, ...(p.kind in HOME && { style: lots.findIndex((l) => l.home === p) }) })), ...yards.parts];

export const SUBURB: Level = {
  biome: 'suburb',
  base: 'snow',
  arrive: ARRIVE,
  portal: PORTAL,
  ground: [...fields, ...yards.ground, ...publicGround],
  paint,
  parts,
  obstacles,
  regions,
  roads,
};
