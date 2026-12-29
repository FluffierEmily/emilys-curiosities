import { lakeStory } from './lake-story.ts';
import { blob, circle, line, part, rect } from './level.ts';
import type { GroundArea, Level, ObstacleSpec, PartSpec, Shape } from './level.ts';

// ---------------------------------------------------------------------------
// The frozen lake: she slides. The base is thin ice; thick ice is the safe ground, listed here.
//
// An island of snow lies in the middle; she arrives on its lower shore. A pier
// reaches north from the island onto the ice, with a rowing boat frozen in
// beside its end. The ice-fishing huts stand in a loose camp in the upper
// right, and the portal opens in the middle of the camp. Chains of snow patches
// lead like stepping stones from the island and from the pier to the camp, and
// out to two small skerries in the south. Between the chains lie wide lanes of
// open ice for long slides, and the edges are open ice in both directions, so
// a slide off one edge comes back in on open ice on the other.
//
// Sizes of the new kinds, for now: an ice-fishing hut is 26 by 22 with a rise
// of 20, the rowing boat 20 by 48 with a rise of 8, and a fishing hole is a
// flat round of water of 10 by 10 next to each hut.
// ---------------------------------------------------------------------------

/** The spot where she arrives, on the lower shore of the island. */
const ARRIVE = { x: 600, y: 690 };
/** The portal opens in the middle of the hut camp. */
const PORTAL = { x: 960, y: 300 };

// ---- The island ----------------------------------------------------------------
/** The island: about 265 by 225, an organic outline of overlapping lumps of snow. */
const ISLAND: Shape[] = [
  blob(600, 625, 90, 101, 1.1, 0.3),
  blob(530, 605, 65, 102, 1.1, 2.1),
  blob(670, 640, 62, 103, 1.15, 0.9),
  blob(615, 560, 58, 104, 1.0, 1.4),
  blob(570, 675, 52, 105, 1.2, 0.2),
  blob(650, 585, 50, 106, 1.2, 2.7),
];

// ---- The pier and the boat -----------------------------------------------------
/** The pier: 30 wide, 200 long, north from the top of the island. */
const PIER = rect(585, 330, 615, 530);
/** The boat lies frozen in beside the end of the pier, on its east side. */
const BOAT = { x: 638, y: 345, w: 20, h: 48, rise: 8 };

// ---- The hut camp, in the upper right ------------------------------------------
const HUT = { w: 26, h: 22, rise: 20 };
const HOLE = 10;
/** Each hut, and the spot of its fishing hole, about 30 units off one side. */
const HUTS: { x: number; y: number; hole: [number, number] }[] = [
  { x: 880, y: 240, hole: [832, 236] },
  { x: 970, y: 210, hole: [975, 164] },
  { x: 1050, y: 280, hole: [1098, 284] },
  { x: 1020, y: 380, hole: [1016, 426] },
  { x: 930, y: 380, hole: [934, 426] },
  { x: 850, y: 320, hole: [802, 322] },
];

// ---- Snow patches: the grip on the ice -----------------------------------------
// Each is [x, y, radius]. A patch stops a slide, so each chain is a row of
// places to aim for, with short runs of ice between them.

/** The camp: grip between the huts, round the portal. */
const PATCHES_CAMP: [number, number, number][] = [
  [955, 300, 44],
  [905, 195, 36],
  [1065, 350, 36],
  [875, 410, 34],
];
/** From the end of the pier east to the camp, and a stopper on the west of the pier end. */
const PATCHES_PIER: [number, number, number][] = [
  [690, 275, 38],
  [770, 230, 40],
  [845, 160, 34],
  [535, 320, 40],
  [595, 230, 36],
  [580, 155, 40],
];
/** From the east shore of the island north-east to the camp. */
const PATCHES_NORTHEAST: [number, number, number][] = [
  [795, 590, 44],
  [865, 520, 40],
  [970, 485, 38],
];
/** From the west shore out to the left edge; through the wrap they go on at the right, up to the camp. */
const PATCHES_WEST: [number, number, number][] = [
  [395, 640, 44],
  [315, 700, 40],
  [235, 735, 42],
  [1100, 615, 42],
  [1065, 520, 38],
];
/** From the north-west shore up to the old tree on its drift. */
const PATCHES_NORTHWEST: [number, number, number][] = [
  [440, 470, 42],
  [365, 395, 40],
  [295, 310, 45],
  [215, 245, 36],
];
/** From the south shore down to the two skerries. */
const PATCHES_SOUTH: [number, number, number][] = [
  [610, 805, 42],
  [660, 885, 40],
  [540, 935, 40],
  [420, 980, 45],
  [478, 1020, 36],
  [765, 925, 40],
  [880, 960, 44],
];
/** Lone drifts in the open lanes: one in each wide stretch of ice, to aim a long slide at. */
const PATCHES_LONE: [number, number, number][] = [
  [1010, 760, 42],
  [250, 900, 42],
  [180, 470, 38],
  [760, 430, 36],
  [1075, 1010, 38],
];
/** Drifts that cross-link the chains, so a slide that misses one chain lands on the next. */
const PATCHES_LINKS: [number, number, number][] = [
  [460, 200, 42],
  [690, 140, 40],
  [320, 560, 40],
  [725, 770, 40],
  [880, 660, 42],
  [960, 860, 40],
  [330, 840, 42],
];

const PATCHES: [number, number, number][] = [
  ...PATCHES_CAMP,
  ...PATCHES_PIER,
  ...PATCHES_NORTHEAST,
  ...PATCHES_WEST,
  ...PATCHES_NORTHWEST,
  ...PATCHES_SOUTH,
  ...PATCHES_LONE,
  ...PATCHES_LINKS,
];

/** One lump of a drift: its offset from the patch in units of the radius, its radius in the same units, its stretch, and its turn from the drift's own direction. */
type Lump = [dx: number, dy: number, size: number, stretch: number, turn: number];

/**
 * The look of a drift, by the number of the patch: long wind-blown drifts, lumpy rounds, a
 * bean, a small one, a chain of three, near-rounds. Each has a lump at the centre of the patch.
 * The lumps overlap, so the drawing gives one edge round all of them.
 */
const DRIFT_LOOKS: Lump[][] = [
  // A long wind-blown drift.
  [[0, 0, 0.9, 1.9, 0]],
  // A lumpy round: a big lump with a small one against it.
  [
    [0, 0, 0.95, 1.1, 0],
    [0.85, 0, 0.6, 1.2, 1],
  ],
  // A bean: a long middle and two ends that bend away.
  [
    [0, 0, 0.7, 1.5, 0],
    [0.85, 0.25, 0.5, 1.3, 0.8],
    [-0.8, 0.3, 0.48, 1.2, -0.7],
  ],
  // A small one.
  [[0, 0, 0.72, 1.15, 0]],
  // A chain of three lumps of different sizes in a row.
  [
    [-1, 0, 0.55, 1.1, 0],
    [0, 0, 0.7, 1.2, 0],
    [1, 0.1, 0.5, 1.3, 0],
  ],
  // A near-round.
  [[0, 0, 1.15, 1.05, 0]],
  // A wide long drift with a small lump on one side.
  [
    [0, 0, 1, 1.6, 0],
    [0.4, 0.95, 0.45, 1.2, 0.5],
  ],
  // A lumpy round, single.
  [[0, 0, 1.2, 1, 0]],
];

/** The lumps of the drift of patch number `k`, grown by `grow` units on every side. */
function driftShapes([x, y, r]: [number, number, number], k: number, grow = 0): Shape[] {
  const angle = k * 0.9;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return DRIFT_LOOKS[k % DRIFT_LOOKS.length]!.map(([dx, dy, size, stretch, turn], i) => {
    const px = Math.round(x + r * (dx * c - dy * s));
    const py = Math.round(y + r * (dx * s + dy * c));
    return blob(px, py, Math.round(r * size) + grow, k * 11 + i, stretch, angle + turn);
  });
}

/** The snow of the drift of patch number `k`. */
function drift(p: [number, number, number], k: number): Shape[] {
  return driftShapes(p, k);
}

// ---- Thick ice: the safe ground. Everything else is thin ice (the base). ---------
/** Thick lanes 50 wide, each with a bend: the long, safe way between the safe places. */
const LANES: Shape[] = [
  // Island, east shore, round the south-east and up into the camp: the safe way to the portal.
  line(50, [690, 640], [830, 670], [930, 600], [1000, 520], [950, 430]),
  // From the end of the pier north-east to the camp.
  line(50, [600, 330], [620, 265], [740, 275], [800, 215]),
  // Island, north-west shore, to the old tree in the north-west.
  line(50, [530, 600], [440, 560], [400, 460], [320, 400], [295, 310]),
  // Island, south shore, to the two skerries in the south.
  line(50, [590, 720], [640, 800], [600, 880], [540, 940], [440, 990]),
];

/** Stepping stones on the long thin stretches: [x, y, radius]. */
const STONES: [number, number, number][] = [
  // Straight across from the island to the camp, the short and risky way.
  [745, 555, 28],
  [830, 465, 28],
  // Top edge, and the corners that the wrap joins.
  [100, 60, 30],
  [290, 100, 28],
  [520, 70, 30],
  [780, 60, 28],
  [1000, 80, 30],
  [1140, 150, 30],
  // Right edge.
  [1150, 500, 30],
  [1140, 780, 28],
  [1150, 960, 30],
  // Left edge.
  [60, 330, 30],
  [55, 560, 28],
  [60, 780, 30],
  // Bottom edge.
  [90, 1140, 28],
  [330, 1110, 30],
  [560, 1110, 28],
  [790, 1120, 30],
  [1040, 1140, 30],
  // The empty lower left.
  [130, 1075, 32],
  [140, 130, 32],
  [200, 980, 30],
  [140, 860, 28],
  [330, 1040, 28],
  [250, 1130, 28],
  // Inside the open lanes.
  [170, 350, 28],
  [480, 330, 28],
  [470, 780, 30],
  [780, 830, 28],
  [1060, 870, 30],
  [980, 700, 28],
  [1060, 640, 28],
  [380, 880, 28],
  [700, 960, 28],
  [830, 1060, 28],
  [560, 1030, 28],
  [160, 600, 28],
];

const ground: GroundArea[] = [
  // Thick ice first: the rim of the island, the pier and the boat, the camp, the lanes,
  // the core under each drift, and the stepping stones. The base is thin ice.
  ...[
    circle(600, 625, 190),
    rect(555, 300, 675, 540),
    circle(950, 295, 190),
    ...LANES,
    ...PATCHES.flatMap((p, k) => driftShapes(p, k, 12)),
    ...STONES.map(([x, y, r]) => circle(x, y, r)),
  ].map((shape): GroundArea => ({ kind: 'ice', shape })),
  ...PATCHES.flatMap((p, k) => drift(p, k)).map((shape): GroundArea => ({ kind: 'snow', shape })),
  ...ISLAND.map((shape): GroundArea => ({ kind: 'snow', shape })),
  { kind: 'wood', shape: PIER },
];

const parts: PartSpec[] = [
  part('boat', BOAT.x, BOAT.y, BOAT.w, BOAT.h, BOAT.rise),
  ...HUTS.flatMap((h): PartSpec[] => [
    part('iceHut', h.x, h.y, HUT.w, HUT.h, HUT.rise),
    part('water', h.hole[0], h.hole[1], HOLE, HOLE, 0),
  ]),
];

const obstacles: ObstacleSpec[] = [
  // The island: four trees and two boulders, off the pier and off the shore where she arrives.
  { kind: 'tall', x: 545, y: 565 },
  { kind: 'tall', x: 650, y: 560 },
  { kind: 'tall', x: 690, y: 615 },
  { kind: 'tall', x: 515, y: 640 },
  { kind: 'low', boulder: 'boulder', x: 480, y: 590 },
  { kind: 'low', boulder: 'pile', x: 700, y: 660 },
  // A boulder on the patch west of the pier end: the stop for a slide along the pier.
  { kind: 'low', boulder: 'slab', x: 528, y: 318 },
  // Markers on the chains: one boulder on a patch of each.
  { kind: 'low', boulder: 'split', x: 770, y: 228 },
  { kind: 'low', boulder: 'boulder', x: 868, y: 518 },
  { kind: 'low', boulder: 'pile', x: 318, y: 702 },
  { kind: 'low', boulder: 'spire', x: 1100, y: 612 },
  // Cover at the camp, from an elf's shots: two trees on its outer sides.
  { kind: 'tall', x: 1100, y: 215 },
  { kind: 'tall', x: 815, y: 390 },
  // The old tree on its drift in the north-west, with a younger one.
  { kind: 'tall', x: 295, y: 305 },
  { kind: 'tall', x: 215, y: 240 },
  // The skerry in the south-west: three boulders round a tree.
  { kind: 'tall', x: 425, y: 982 },
  { kind: 'low', boulder: 'spire', x: 385, y: 955 },
  { kind: 'low', boulder: 'pile', x: 400, y: 1015 },
  { kind: 'low', x: 462, y: 958 },
  // The skerry in the south-east: a tree and a boulder.
  { kind: 'tall', x: 878, y: 950 },
  { kind: 'low', boulder: 'boulder', x: 905, y: 978 },
  // The lone drift in the far south-east: a tree to aim a long slide at.
  { kind: 'tall', x: 1075, y: 1005 },
  // Lone boulders in the widest lanes of open ice: a marker to steer by, and little to hit.
  { kind: 'low', boulder: 'split', x: 130, y: 1075 },
  { kind: 'low', boulder: 'spire', x: 140, y: 130 },
  { kind: 'low', boulder: 'giant', x: 1040, y: 1140 },
  // Boulders on stepping stones, as markers.
  { kind: 'low', boulder: 'boulder', x: 520, y: 70 },
  { kind: 'low', boulder: 'boulder', x: 1150, y: 500 },
  { kind: 'low', boulder: 'slab', x: 330, y: 1110 },
  { kind: 'low', boulder: 'spire', x: 60, y: 780 },
  { kind: 'low', x: 780, y: 830 },
];

export const LAKE: Level = {
  biome: 'lake',
  base: 'thinIce',
  arrive: ARRIVE,
  portal: PORTAL,
  shrines: { survival: { x: 300, y: 860 }, battle: { x: 640, y: 460 } },
  ground,
  parts,
  obstacles,
  regions: [],
  roads: [],
  details: lakeStory,
};
