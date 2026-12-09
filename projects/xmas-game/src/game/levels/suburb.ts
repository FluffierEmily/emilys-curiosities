import {
  COLONIAL_D,
  COLONIAL_RISE,
  COLONIAL_W,
  GAS_PUMP_BACK,
  GAS_PUMP_D,
  GAS_PUMP_RISE,
  GAS_PUMP_W,
  GAS_ROOF_D,
  GAS_ROOF_RISE,
  GAS_ROOF_W,
  GAS_SHOP_BACK,
  GAS_SHOP_D,
  GAS_SHOP_RISE,
  GAS_SHOP_W,
  GROCERY_D,
  GROCERY_RISE,
  GROCERY_W,
  RANCH_D,
  RANCH_RISE,
  RANCH_W,
} from '../tuning.ts';
import { box, circle, line, rect } from './level.ts';
import type { GroundArea, Level, LevelRoad, ObstacleRegion, ObstacleSpec, PartSpec } from './level.ts';

// ---------------------------------------------------------------------------
// The New Jersey suburb: the hectic finale. The most crowded of the four levels,
// and the only one with cars.
//
// A main road runs from the left edge to the right edge through the middle, and
// a side street from the top edge to the bottom edge. They cross in the middle,
// with traffic lights at the four corners. A residential street crosses the
// upper half. The four quarters round the crossing:
// - upper left: colonials and ranches along the residential street;
// - upper right: the strip mall, its parking lot down to the main road, and
//   more homes across the residential street;
// - lower left: the gas station at the corner of the crossing, homes along the
//   main road, and the cul-de-sac with the portal in its turning circle;
// - lower right: homes along the main road and the side street, and behind
//   them the park, where she arrives.
//
// From the park to the portal there are two ways. Along the roads: up to the
// main road, left to the crossing, down the side street, and into the dead end.
// Through the yards: right through the edge of the park, which comes back in at
// the left edge, through the back yards of the cul-de-sac between its homes.
//
// In this biome the tall obstacle is a parked car, the low one a mailbox, and
// the one that breaks a trash bag. The traffic lights and the trees of the
// park are tall obstacles too: the format has no kind of their own for them.
//
// Sizes of the new kinds, for now: a shop of the strip mall is 70 by 40 with a
// rise of 30, a fence 4 by 36 with a rise of 8, the swing set 40 by 10 with a
// rise of 18, and a bench 20 by 6 with a rise of 4.
// ---------------------------------------------------------------------------

/** The spot where she arrives, in the middle of the park. */
const ARRIVE = { x: 910, y: 960 };

// ---- The roads ---------------------------------------------------------------
/** The main road: y of its centre line, and its width. */
const MAIN_Y = 600;
const MAIN_W = 56;
/** The side street: x of its centre line, and its width. */
const SIDE_X = 600;
const SIDE_W = 40;
/** The residential street through the upper half. */
const RES_Y = 280;
const RES_W = 40;

const MAIN_TOP = MAIN_Y - MAIN_W / 2;
const MAIN_BOTTOM = MAIN_Y + MAIN_W / 2;
const SIDE_LEFT = SIDE_X - SIDE_W / 2;
const SIDE_RIGHT = SIDE_X + SIDE_W / 2;
const RES_TOP = RES_Y - RES_W / 2;
const RES_BOTTOM = RES_Y + RES_W / 2;

/** Each road runs through two edges and meets itself there. The cars pick the main road most. */
const roads: LevelRoad[] = [
  { axis: 'y', at: MAIN_Y, from: 0, to: 1200, width: MAIN_W, weight: 3 },
  { axis: 'x', at: SIDE_X, from: 0, to: 1200, width: SIDE_W, weight: 2 },
  { axis: 'y', at: RES_Y, from: 0, to: 1200, width: RES_W, weight: 1 },
];

// ---- The homes ---------------------------------------------------------------
type HomeKind = 'colonial' | 'ranch';
const HOME: Record<HomeKind, { w: number; d: number; rise: number }> = {
  colonial: { w: COLONIAL_W, d: COLONIAL_D, rise: COLONIAL_RISE },
  ranch: { w: RANCH_W, d: RANCH_D, rise: RANCH_RISE },
};
/** How far a home stands back from the road edge. */
const SETBACK = 22;
/** How far a fence stands behind the deepest home of its row, and how long it is. */
const FENCE_BACK = 32;
const FENCE_LEN = 36;

/** A row of homes along a road edge at y = `curb`, above it or below it, each from its left side. */
interface HomeRow {
  curb: number;
  above: boolean;
  lots: [HomeKind, number][];
  /** Which gaps of the row hold a fence in the back yards: 0 is the gap after the first home. */
  fences: number[];
}

function rowHomes(r: HomeRow): PartSpec[] {
  return r.lots.map(([kind, left]) => {
    const { w, d, rise } = HOME[kind];
    const near = r.above ? r.curb - SETBACK : r.curb + SETBACK;
    return r.above ? box(kind, left, near - d, left + w, near, rise) : box(kind, left, near, left + w, near + d, rise);
  });
}

/** A mailbox at the curb beside each home, on the right of its drive, clear of the gap to the next home. */
function rowMailboxes(r: HomeRow): ObstacleSpec[] {
  return r.lots.map(([kind, left]) => ({
    kind: 'low',
    x: left + HOME[kind].w + 6,
    y: r.above ? r.curb - 10 : r.curb + 10,
  }));
}

/** Short fences between some of the back yards, never closing one. */
function rowFences(r: HomeRow): PartSpec[] {
  const deepest = SETBACK + COLONIAL_D + FENCE_BACK;
  return r.fences.map((g) => {
    const [ak, al] = r.lots[g]!;
    const [, bl] = r.lots[g + 1]!;
    const x = (al + HOME[ak].w + bl) / 2;
    const y0 = r.above ? r.curb - deepest - FENCE_LEN : r.curb + deepest;
    return box('fence', x - 2, y0, x + 2, y0 + FENCE_LEN, 8);
  });
}

/** Upper left, both sides of the residential street, mixed and 48 apart. */
const UL_NORTH: HomeRow = {
  curb: RES_TOP,
  above: true,
  lots: [['colonial', 20], ['ranch', 116], ['colonial', 232], ['ranch', 328], ['colonial', 444]],
  fences: [0, 2],
};
const UL_SOUTH: HomeRow = {
  curb: RES_BOTTOM,
  above: false,
  lots: [['ranch', 20], ['colonial', 136], ['ranch', 232], ['colonial', 348], ['ranch', 444]],
  fences: [1, 3],
};
/** Upper right, across the residential street from the strip mall. */
const UR_NORTH: HomeRow = {
  curb: RES_TOP,
  above: true,
  lots: [['colonial', 660], ['ranch', 756], ['colonial', 872], ['ranch', 968], ['colonial', 1084]],
  fences: [1, 3],
};
/** Lower left, along the main road, up to the gas station. */
const LL_MAIN: HomeRow = {
  curb: MAIN_BOTTOM,
  above: false,
  lots: [['ranch', 20], ['colonial', 136], ['ranch', 232], ['colonial', 348]],
  fences: [0, 2],
};
/** Lower right, along the main road, with the park behind them. */
const LR_MAIN: HomeRow = {
  curb: MAIN_BOTTOM,
  above: false,
  lots: [['colonial', 660], ['ranch', 756], ['colonial', 872], ['ranch', 968], ['colonial', 1084]],
  fences: [1, 3],
};
/** Upper left, along the main road, their back yards against those of the row above. */
const UL_MAIN: HomeRow = {
  curb: MAIN_TOP,
  above: true,
  lots: [['colonial', 20], ['ranch', 116], ['colonial', 232], ['ranch', 328], ['colonial', 444]],
  fences: [0, 2],
};
const ROWS = [UL_NORTH, UL_SOUTH, UL_MAIN, UR_NORTH, LL_MAIN, LR_MAIN];

/** Lower right, three ranches facing the side street, turned, between it and the park. */
const LR_SIDE_HOMES: PartSpec[] = [800, 916, 1032].map((top) =>
  box('ranch', SIDE_RIGHT + SETBACK, top, SIDE_RIGHT + SETBACK + RANCH_D, top + RANCH_W, RANCH_RISE),
);

// ---- The gas station, at the lower left corner of the crossing ----------------
/** x of the middle of the station. The roof stands at the road edge, the shop behind it. */
const GAS_X = 520;
const GAS_ROOF_TOP = MAIN_BOTTOM;
/** Between the two pumps she walks under the roof: 34, more than the 28 of the rules. */
const GAS_PUMP_APART = 34;
const GAS_SHOP_TOP = GAS_ROOF_TOP + GAS_ROOF_D + GAS_SHOP_BACK;

// ---- The strip mall, in the upper right ---------------------------------------
/** The front of the row of shops, toward the parking lot. */
const MALL_FRONT = 380;
const SHOP = { w: 70, d: 40, rise: 30 };
/** Left side of the row: a shop, the grocery store, a shop, touching. */
const MALL_LEFT = 760;
const MALL_GROCERY_LEFT = MALL_LEFT + SHOP.w;
const MALL_RIGHT_SHOP = MALL_GROCERY_LEFT + GROCERY_W;
/** The parking lot fills the space between the shops and the main road. */
const LOT = rect(SIDE_RIGHT + 20, MALL_FRONT, 1186, MAIN_TOP);
/** The rows of parked cars: y of each row, 60 apart, so the lanes between them are 48. */
const CAR_ROWS = [428, 488, 548];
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
/** The dead-end street from the side street to the turning circle. No car drives here. */
const DEAD_END_W = 40;
const DEAD_END = line(DEAD_END_W, [TURN.x, TURN.y], [SIDE_LEFT, TURN.y]);
const DEAD_END_TOP = TURN.y - DEAD_END_W / 2;
const DEAD_END_BOTTOM = TURN.y + DEAD_END_W / 2;

/** Five homes round the circle, at least 40 apart, so that the back yards are ways out. */
const CUL_DE_SAC_HOMES: PartSpec[] = [
  // North-west and north-east.
  box('ranch', 205, 836, 205 + RANCH_W, 836 + RANCH_D, RANCH_RISE),
  box('colonial', 315, 822, 315 + COLONIAL_W, 822 + COLONIAL_D, COLONIAL_RISE),
  // West, turned to face the circle.
  box('colonial', 188, 906, 188 + COLONIAL_D, 906 + COLONIAL_W, COLONIAL_RISE),
  // South-west and south-east.
  box('colonial', 218, 1008, 218 + COLONIAL_W, 1008 + COLONIAL_D, COLONIAL_RISE),
  box('ranch', 310, 1010, 310 + RANCH_W, 1010 + RANCH_D, RANCH_RISE),
];
/** Two homes along the dead-end street, and two facing the side street below it. */
const LL_OTHER_HOMES: PartSpec[] = [
  box('ranch', 430, DEAD_END_TOP - SETBACK - RANCH_D, 430 + RANCH_W, DEAD_END_TOP - SETBACK, RANCH_RISE),
  box('colonial', 440, DEAD_END_BOTTOM + SETBACK, 440 + COLONIAL_W, DEAD_END_BOTTOM + SETBACK + COLONIAL_D, COLONIAL_RISE),
  box('colonial', SIDE_LEFT - SETBACK - COLONIAL_W, 1080, SIDE_LEFT - SETBACK, 1080 + COLONIAL_D, COLONIAL_RISE),
  box('colonial', SIDE_LEFT - SETBACK - COLONIAL_W, 1150, SIDE_LEFT - SETBACK, 1150 + COLONIAL_D, COLONIAL_RISE),
];
/** A fence in the back yards of the cul-de-sac, between the west home and the south-west one. */
const CUL_DE_SAC_FENCES: PartSpec[] = [box('fence', 140, 990, 144, 1026, 8), box('fence', 400, 1060, 436, 1064, 8)];
/**
 * The far back lot of the lower left, on the way through the yards: a broken corner of
 * fence, open on two sides, with an old car left in the snow.
 */
const BACK_LOT_FENCES: PartSpec[] = [box('fence', 40, 1080, 44, 1116, 8), box('fence', 40, 1144, 76, 1148, 8)];
/** Old cars left in back yards: one in the back lot, one behind the homes of the upper right. */
const OLD_CARS: ObstacleSpec[] = [
  { kind: 'tall', x: 92, y: 1100 },
  { kind: 'tall', x: 940, y: 70 },
];

// ---- The park, in the lower right ---------------------------------------------
const PARK = rect(705, 770, 1186, 1150);
/** The playground: the swing set with a bench on each side. */
const SWING = { x: ARRIVE.x, y: 845 };

const ground: GroundArea[] = [
  { kind: 'parking', shape: LOT },
  // The forecourt of the gas station.
  { kind: 'parking', shape: rect(GAS_X - 40, MAIN_BOTTOM, SIDE_LEFT, GAS_SHOP_TOP + GAS_SHOP_D + 8) },
  { kind: 'grass', shape: PARK },
  // The cul-de-sac is road ground with no road for cars.
  { kind: 'road', shape: DEAD_END },
  { kind: 'road', shape: circle(TURN.x, TURN.y, TURN.r) },
];

const parts: PartSpec[] = [
  ...ROWS.flatMap(rowHomes),
  ...ROWS.flatMap(rowFences),
  ...CUL_DE_SAC_HOMES,
  ...LL_OTHER_HOMES,
  ...CUL_DE_SAC_FENCES,
  ...BACK_LOT_FENCES,
  ...LR_SIDE_HOMES,
  // The gas station: the roof over the pumps at the road edge, two pumps under it, the shop behind.
  box('gasRoof', GAS_X - GAS_ROOF_W / 2, GAS_ROOF_TOP, GAS_X + GAS_ROOF_W / 2, GAS_ROOF_TOP + GAS_ROOF_D, GAS_ROOF_RISE, false),
  box(
    'gasPump',
    GAS_X - GAS_PUMP_APART / 2 - GAS_PUMP_W,
    GAS_ROOF_TOP + GAS_PUMP_BACK,
    GAS_X - GAS_PUMP_APART / 2,
    GAS_ROOF_TOP + GAS_PUMP_BACK + GAS_PUMP_D,
    GAS_PUMP_RISE,
  ),
  box(
    'gasPump',
    GAS_X + GAS_PUMP_APART / 2,
    GAS_ROOF_TOP + GAS_PUMP_BACK,
    GAS_X + GAS_PUMP_APART / 2 + GAS_PUMP_W,
    GAS_ROOF_TOP + GAS_PUMP_BACK + GAS_PUMP_D,
    GAS_PUMP_RISE,
  ),
  box('gasShop', GAS_X - GAS_SHOP_W / 2, GAS_SHOP_TOP, GAS_X + GAS_SHOP_W / 2, GAS_SHOP_TOP + GAS_SHOP_D, GAS_SHOP_RISE),
  // The strip mall: a shop, the grocery store, a shop, in one row, their fronts in a line.
  box('shop', MALL_LEFT, MALL_FRONT - SHOP.d, MALL_GROCERY_LEFT, MALL_FRONT, SHOP.rise),
  box('grocery', MALL_GROCERY_LEFT, MALL_FRONT - GROCERY_D, MALL_RIGHT_SHOP, MALL_FRONT, GROCERY_RISE),
  box('shop', MALL_RIGHT_SHOP, MALL_FRONT - SHOP.d, MALL_RIGHT_SHOP + SHOP.w, MALL_FRONT, SHOP.rise),
  // The playground, and benches along the paths of the park.
  box('swingSet', SWING.x - 20, SWING.y - 5, SWING.x + 20, SWING.y + 5, 18),
  box('bench', SWING.x - 70, SWING.y - 3, SWING.x - 50, SWING.y + 3, 4),
  box('bench', SWING.x + 50, SWING.y - 3, SWING.x + 70, SWING.y + 3, 4),
  box('bench', 777, 950, 783, 970, 4),
  box('bench', 1037, 950, 1043, 970, 4),
  box('bench', 900, 1077, 920, 1083, 4),
];

/** A traffic light at each corner of the crossing, set back from both roads. */
const TRAFFIC_LIGHTS: ObstacleSpec[] = [
  { kind: 'tall', look: 'trafficLight', x: SIDE_LEFT - 12, y: MAIN_TOP - 12 },
  { kind: 'tall', look: 'trafficLight', x: SIDE_RIGHT + 12, y: MAIN_TOP - 12 },
  { kind: 'tall', look: 'trafficLight', x: SIDE_LEFT - 12, y: MAIN_BOTTOM + 12 },
  { kind: 'tall', look: 'trafficLight', x: SIDE_RIGHT + 12, y: MAIN_BOTTOM + 12 },
];

const obstacles: ObstacleSpec[] = [...TRAFFIC_LIGHTS, ...ROWS.flatMap(rowMailboxes), ...parkedCars(), ...OLD_CARS];

/** A batch of trash bags: four in a circle of 14. */
function bags(x: number, y: number, seed: number): ObstacleRegion {
  return { kind: 'branch', shape: circle(x, y, 14), count: 4, seed, gap: 1 };
}

const regions: ObstacleRegion[] = [
  // The trees of the park, loose, clear of the arrival and the playground.
  {
    kind: 'tall',
    look: 'tree',
    shape: rect(725, 790, 1165, 1135),
    count: 16,
    seed: 71,
    gap: 36,
    exclude: [circle(ARRIVE.x, ARRIVE.y, 100), circle(SWING.x, SWING.y, 75)],
  },
  // Trash bags at the curb, at the corners where the homes end.
  bags(535, 244, 81),
  bags(550, 332, 82),
  bags(1160, 244, 83),
  bags(530, 896, 84),
  // Behind the homes, in the back yards.
  bags(160, 440, 85),
  bags(380, 430, 86),
  bags(180, 150, 87),
  bags(400, 110, 88),
  bags(820, 120, 89),
  bags(1010, 115, 90),
  bags(130, 880, 91),
  bags(300, 1100, 92),
  bags(1150, 740, 93),
  bags(110, 1170, 97),
  // Beside the gas station, and behind the strip mall.
  bags(470, 690, 94),
  bags(730, 345, 95),
  bags(1080, 345, 96),
];

export const SUBURB: Level = {
  biome: 'suburb',
  base: 'snow',
  arrive: ARRIVE,
  portal: PORTAL,
  ground,
  parts,
  obstacles,
  regions,
  roads,
};
