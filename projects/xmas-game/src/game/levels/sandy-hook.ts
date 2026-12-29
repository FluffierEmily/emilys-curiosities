import type { BoulderKind } from '../types.ts';
import { blob, box, line, part, poly, rect } from './level.ts';
import type { GroundArea, Level, ObstacleRegion, ObstacleSpec, PartSpec, Shape, Spot } from './level.ts';
import { sandyHookStory } from './sandy-hook-story.ts';

// ---------------------------------------------------------------------------
// Sandy Hook, New Jersey: a long spit of sand between the ocean and the bay.
//
// The coast is drawn by hand after the real map, north at the top, and wider than it is so that
// there is room to fight. From the top down: the hook with the Coast Guard station, Fort Hancock
// with its lighthouse, Officers' Row, and gun batteries, Horseshoe Cove, the Holly Forest,
// Spermaceti Cove with its islands, and the narrow neck. A bridge leads west to the Highlands.
//
// The base is shallow water, and she wades through it everywhere. Only the deep water blocks: the
// ocean off the beaches, the middle of the bay, and the channel under the bridge. Each piece of
// it has a way round. Shoals join the neck at the lower edge to the hook at the upper edge.
// ---------------------------------------------------------------------------

/** A row of a coast: its height, and where the land begins in the west and ends in the east. */
type Row = [y: number, west: number, east: number];

/** The coast of the spit, from the tip of the hook to the lower edge. */
const COAST: Row[] = [
  [96, 345, 385],
  [120, 290, 432],
  [150, 178, 472],
  [185, 126, 535],
  [220, 130, 612],
  [250, 205, 655],
  [290, 322, 690],
  [340, 366, 716],
  [390, 376, 745],
  [440, 392, 772],
  [490, 414, 800],
  [525, 398, 820],
  [548, 412, 828],
  [575, 540, 836],
  [620, 600, 845],
  [680, 600, 860],
  [735, 580, 872],
  [785, 560, 880],
  [820, 640, 888],
  [865, 752, 895],
  [920, 792, 908],
  [960, 782, 925],
  [1010, 796, 952],
  [1060, 806, 985],
  [1110, 800, 1002],
  [1155, 846, 1012],
  [1200, 880, 1015],
];
/** Past the lower edge the neck comes back in at the top and runs out into the shoals. */
const NECK_END: Row[] = [
  [0, 880, 1015],
  [35, 902, 1002],
  [62, 928, 980],
  [80, 950, 958],
];

/** A curve through the points `p1` and `p2`, at the share `t` between them. */
function curve(p0: number, p1: number, p2: number, p3: number, t: number): number {
  return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
}

/** The ground behind the dunes: the coast, farther in on the ocean side, where the beach is wide, and a point at each end. */
function inland(west: number, east: number): Row[] {
  return [[112, 344, 350], ...COAST.slice(2, 20).map(([y, w, e]): Row => [y, w + west, e - east]), [935, 836, 842]];
}

/** The land between the two sides of a coast, with smooth sides. */
function land(rows: Row[]): Shape {
  const west: [number, number][] = [];
  const east: [number, number][] = [];
  for (let i = 0; i + 1 < rows.length; i++) {
    const [a, b, c, d] = [rows[Math.max(0, i - 1)]!, rows[i]!, rows[i + 1]!, rows[Math.min(rows.length - 1, i + 2)]!];
    for (let k = 0; k < 4; k++) {
      const t = k / 4;
      const y = b[0] + (c[0] - b[0]) * t;
      west.push([curve(a[1], b[1], c[1], d[1], t), y]);
      east.push([curve(a[2], b[2], c[2], d[2], t), y]);
    }
  }
  const end = rows[rows.length - 1]!;
  west.push([end[1], end[0]]);
  east.push([end[2], end[0]]);
  return poly([...east, ...west.reverse()]);
}

// ---- The Highlands, the hills of the mainland across the bay ------------------------
const HIGHLANDS = blob(330, 1040, 118, 5, 1.75);
const HIGHLANDS_SNOW = blob(330, 1040, 104, 5, 1.75);

// ---- Islands and shoals of the bay ---------------------------------------------------
const SKELETON_HILL = blob(640, 868, 26, 3, 1.4, 0.5);
const SOUTH_ISLAND = blob(705, 925, 26, 8, 1.3, 0.4);
const PLUM_ISLAND = blob(728, 1010, 22, 11, 1.5, 1.2);
/** Bars of sand in the shallows: the shoals off the hook, those of the ocean, and those of the bay. */
const SAND_BARS: Shape[] = [
  blob(700, 44, 17, 41, 3, 0.15),
  blob(545, 60, 14, 42, 3, -0.1),
  blob(1030, 370, 18, 43, 2.6, 1.2),
  blob(1085, 180, 15, 44, 2.4, 1.3),
  blob(1080, 800, 18, 45, 2.6, 0.5),
  blob(60, 350, 18, 46, 2.4, 1.1),
  blob(470, 700, 20, 47, 2.2, 0.9),
  blob(75, 800, 18, 48, 2.6, 0.4),
  blob(470, 880, 15, 49, 2.6, 0.2),
  blob(180, 60, 16, 50, 2.8, 0.3),
];

// ---- Roads ------------------------------------------------------------------------------
/** The bridge from the Highlands to the neck. */
const BRIDGE_Y = 1076;
const BRIDGE = { left: 540, top: BRIDGE_Y - 18, right: 812, bottom: BRIDGE_Y + 18 };
/** The parapet and the ledge at each side of the road on the bridge. */
const BRIDGE_LEDGE = 8;
/** Hartshorne Drive, from the bridge up the whole spit to the fort. */
const HARTSHORNE = line(20, [900, BRIDGE_Y], [884, 1010], [856, 940], [838, 880], [800, 800], [770, 720], [745, 640], [690, 575], [600, 540], [522, 500], [512, 420], [512, 330], [470, 292], [380, 268], [270, 218]);
/** Atlantic Drive, the loop past the battery on the ocean side. */
const ATLANTIC = line(16, [690, 575], [722, 520], [690, 440], [640, 340], [512, 330]);
/** The road over the bridge and up into the hills. */
const HIGHLANDS_ROAD = line(20, [900, BRIDGE_Y], [540, BRIDGE_Y], [430, 1070], [330, 1050], [220, 1052]);

const ROADS: GroundArea[] = [HARTSHORNE, ATLANTIC, HIGHLANDS_ROAD].map((shape) => ({ kind: 'road', shape }));

// ---- Paths ---------------------------------------------------------------------------------
/** The trails from the road to the beaches, and the Old Dune Trail through the forest. */
const TRAILS: Shape[] = [
  line(14, [722, 520], [790, 505], [840, 505]),
  line(14, [745, 640], [800, 650], [862, 650]),
  line(28, [745, 640], [690, 660], [650, 712], [700, 752], [776, 736]),
  line(14, [640, 340], [700, 330], [740, 330]),
  line(14, [270, 218], [330, 160], [370, 105]),
  line(14, [330, 1050], [300, 990], [340, 950]),
];

const ground: GroundArea[] = [
  // Deep water: the ocean in two pieces, with a sand bar to wade between them.
  { kind: 'water', shape: line(84, [800, 110], [880, 230], [930, 330]) },
  { kind: 'water', shape: line(96, [985, 450], [1010, 600], [1020, 740]) },
  { kind: 'water', shape: line(76, [1125, 860], [1140, 1000], [1125, 1130]) },
  // Deep water: the middle of the bay, the bay off the Highlands, and the channel under the bridge.
  { kind: 'water', shape: blob(205, 480, 92, 21, 1.3, 1.2) },
  { kind: 'water', shape: blob(300, 740, 84, 22, 1.5, 0.2) },
  { kind: 'water', shape: line(56, [668, 1030], [664, 1076], [676, 1160]) },
  // The sand: the spit, its end past the edge, the Highlands, and the islands.
  { kind: 'sand', shape: land(COAST) },
  { kind: 'sand', shape: land(NECK_END) },
  { kind: 'sand', shape: HIGHLANDS },
  ...[SKELETON_HILL, SOUTH_ISLAND, PLUM_ISLAND, ...SAND_BARS].map((shape): GroundArea => ({ kind: 'sand', shape })),
  // Snow lies behind the dunes. The ocean side has the wide beach.
  { kind: 'snow', shape: land(inland(18, 46)) },
  { kind: 'snow', shape: HIGHLANDS_SNOW },
  // The parade ground of the fort, between the houses and the road.
  { kind: 'lawn', shape: rect(526, 398, 604, 486) },
  // The concrete of the old missile site.
  { kind: 'stone', shape: rect(770, 566, 806, 604) },
  // The parking lots of the beaches.
  { kind: 'parking', shape: rect(800, 690, 842, 760) },
  { kind: 'parking', shape: rect(912, 1040, 958, 1110) },
  ...TRAILS.map((shape): GroundArea => ({ kind: 'path', shape })),
  ...ROADS,
  // The deck of the bridge, with the road along its middle.
  { kind: 'sidewalk', shape: rect(BRIDGE.left, BRIDGE.top, BRIDGE.right, BRIDGE.bottom) },
  { kind: 'road', shape: rect(BRIDGE.left, BRIDGE.top + BRIDGE_LEDGE, BRIDGE.right, BRIDGE.bottom - BRIDGE_LEDGE) },
];

// ---- Buildings -------------------------------------------------------------------------------
const LIGHTHOUSE = { x: 566, y: 372 };

const parts: PartSpec[] = [
  part('lighthouse', LIGHTHOUSE.x, LIGHTHOUSE.y, 28, 20, 92),
  // Officers' Row looks over the bay.
  part('officersHouse', 446, 345, 46, 26, 36),
  part('officersHouse', 452, 418, 46, 26, 36),
  part('officersHouse', 462, 491, 46, 26, 36),
  // The barracks, south of the parade ground.
  part('officersHouse', 646, 502, 84, 28, 36),
  // The gun batteries: one behind the north beach, one on the ocean side.
  part('battery', 452, 212, 104, 30, 18),
  part('battery', 668, 290, 66, 28, 18),
  // The Coast Guard station on the hook.
  part('ranch', 215, 184, 68, 26, 22),
  // The life-saving station above Spermaceti Cove.
  part('colonial', 735, 832, 48, 30, 40),
  // Two homes in the Highlands.
  part('colonial', 250, 1012, 52, 30, 40),
  part('ranch', 425, 1030, 68, 26, 22),
  // The fence of the missile site.
  box('fence', 764, 556, 812, 560, 8),
  box('fence', 764, 612, 812, 616, 8),
  // Tree trunks that the sea has left on the beaches.
  part('log', 440, 150, 60, 14, 8),
  part('log', 752, 430, 60, 14, 8),
  part('log', 838, 674, 60, 14, 8),
  part('log', 882, 890, 60, 14, 8),
  // A boat pulled up on the sand of Horseshoe Cove, and benches that look at the water.
  part('boat', 505, 560, 20, 48, 10),
  part('bench', 596, 228, 20, 6, 8),
  part('bench', 714, 378, 20, 6, 8),
];

// ---- Trees, rocks, and driftwood ---------------------------------------------------------------
/** Nothing grows on these. */
const BARE: ObstacleRegion['avoid'] = ['road', 'path', 'lawn', 'parking', 'stone', 'sidewalk', 'water'];
const SPIT = land(inland(24, 52));

function trees(shape: Shape, count: number, seed: number, gap = 5): ObstacleRegion {
  return { kind: 'tall', shape, count, seed, gap, avoid: BARE };
}

function driftwood(shape: Shape, count: number, seed: number): ObstacleRegion {
  return { kind: 'branch', shape, count, seed, gap: 6, avoid: ['road', 'water', 'sidewalk'] };
}

const regions: ObstacleRegion[] = [
  // The Holly Forest, the woods round the fort, the woods of the hook, and the Highlands.
  trees(poly([[618, 610], [725, 640], [745, 720], [690, 790], [596, 775], [612, 700]]), 28, 11),
  trees(rect(560, 540, 700, 620), 14, 12),
  trees(poly([[600, 350], [680, 440], [700, 520], [610, 480]]), 13, 13),
  trees(rect(330, 205, 500, 320), 12, 14, 16),
  trees(rect(525, 215, 640, 320), 8, 15, 18),
  trees(HIGHLANDS_SNOW, 54, 16, 9),
  trees(rect(770, 800, 880, 900), 6, 17, 8),
  // A few pines stand alone on the spit.
  trees(SPIT, 12, 18, 30),
  // Driftwood along the beaches and on the islands.
  driftwood(line(40, [420, 125], [560, 200], [670, 270], [725, 370], [800, 500], [835, 640], [862, 780], [890, 930]), 46, 31),
  driftwood(line(26, [170, 215], [345, 330], [395, 460]), 14, 32),
  driftwood(line(30, [575, 640], [570, 760], [650, 810], [775, 890], [810, 1010]), 16, 33),
  driftwood(line(50, [900, 1140], [960, 1140]), 4, 34),
  driftwood(HIGHLANDS, 12, 35),
  ...[SKELETON_HILL, SOUTH_ISLAND, PLUM_ISLAND, ...SAND_BARS].map((shape, i) => driftwood(shape, 3, 36 + i)),
];

/** The rocks of the sea wall on the bay side, of the jetties, and at the ends of the bridge. */
const obstacles: ObstacleSpec[] = (
  [
    [356, 372, 'pile'], [350, 402], [372, 440, 'boulder'], [330, 330, 'slab'],
    [150, 168, 'boulder'], [140, 222, 'pile'], [500, 120, 'slab'],
    [385, 535, 'split'], [430, 566, 'boulder'], [560, 600],
    [910, 560], [932, 556], [905, 800, 'boulder'], [930, 806],
    [560, 1046], [560, 1108], [800, 1046], [1040, 1070, 'boulder'], [1062, 1080],
    [470, 960, 'pile'], [160, 1000, 'giant'],
    // Rocks that stand in the shallows.
    [660, 90, 'giant'], [1060, 260, 'pile'], [1090, 560, 'split'], [1105, 600], [980, 860, 'giant'], [60, 520, 'slab'], [90, 640, 'giant'], [470, 640, 'pile'], [520, 820, 'spire'], [120, 130, 'spire'], [330, 60, 'split'],
  ] as [number, number, BoulderKind?][]
).map(([x, y, boulder]) => ({ kind: 'low', x, y, ...(boulder && { boulder }) }));

/** The deer graze in small groups: at the fort, in the forest, above the cove, and in the Highlands. */
const deer: Spot[] = (
  [
    [560, 420], [582, 440], [548, 462],
    [660, 640], [640, 668],
    [300, 235], [322, 250],
    [812, 830], [830, 812],
    [380, 985], [360, 1000],
  ] as [number, number][]
).map(([x, y]) => ({ x, y }));

export const SANDY_HOOK: Level = {
  biome: 'sandyHook',
  base: 'shallow',
  // She arrives on the neck, as a visitor does, and the portal opens on the hook beyond the lighthouse.
  arrive: { x: 905, y: 1090 },
  portal: { x: 300, y: 190 },
  shrines: { survival: { x: 700, y: 200 }, battle: { x: 600, y: 880 } },
  ground,
  bridges: [{ look: 'road', ledge: BRIDGE_LEDGE, ...BRIDGE }],
  parts,
  obstacles,
  regions,
  roads: [],
  deer,
  details: sandyHookStory(
    COAST.slice(1).map(([y, , east]) => [east, y]),
    COAST.slice(3).map(([y, west]) => [west, y]),
  ),
};
