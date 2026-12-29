import { BOULDERS } from '../tuning.ts';
import type { BoulderKind } from '../types.ts';
import { forestStory } from './forest-story.ts';
import { box, circle, line, rect } from './level.ts';
import type { Bridge, GroundArea, Level, ObstacleRegion, ObstacleSpec, PartSpec, Shape } from './level.ts';

// ---------------------------------------------------------------------------
// The winter forest: the calm start. The most open of the five levels.
//
// She arrives in a round clearing in the middle. Dense Christmas trees stand
// round it, with four paths out: up over the bridge to the log cabin and the
// portal, left and right over the trunk bridges of the frozen river, and down
// through the wrap, which comes back in at the top beside the cabin. A thicket
// in the lower right holds a glade, reached by narrow lanes.
//
// Sizes of the new kinds, for now: the cabin is 64 by 40 with a rise of 36,
// the woodpile 14 by 30 with a rise of 14, a fallen log 60 by 14 with a rise of 8,
// and the stream is 24 wide and flat.
// ---------------------------------------------------------------------------

/** The spot where she arrives, in the middle of the clearing. */
const ARRIVE = { x: 600, y: 620 };
/** Radius of the open clearing, and the outer radius of the dense trees round it. */
const CLEARING_R = 110;
const RING_OUTER = 225;
/** Width of a path out of the clearing, and of a lane in the thicket. */
const PATH_W = 50;
const LANE_W = 40;
/** The narrowest lane of the thicket: at most 120 long. */
const SQUEEZE_W = 30;

// ---- The frozen river ------------------------------------------------------
// One river of water ground, 24 wide and flat, that winds from the left edge to the right
// edge in the upper third. It is a sum of two waves with whole turns, so that it leaves the
// right edge at the same height as it enters at the left, and it runs flat where the paths cross.

/** Half the width of the river. */
const RIVER_H = 12;
/** Height of the river at x. */
function riverY(x: number): number {
  const t = (2 * Math.PI * x) / 1200;
  return 300 + 38 * (Math.sin(3 * t + 3.3) - Math.sin(3.3)) + 16 * (Math.sin(7 * t + 6) - Math.sin(6));
}
/** The points of the river, 30 units apart in x. */
const RIVER_POINTS: [number, number][] = Array.from({ length: 41 }, (_, i): [number, number] => [
  i * 30,
  Math.round(riverY(i * 30)),
]);
/** The three crossings, at the paths: the footbridge, and the bridges of split trunks west and east. */
const BRIDGE_X = 600;
const BRIDGE = {
  left: BRIDGE_X - 24,
  top: riverY(BRIDGE_X) - 22,
  right: BRIDGE_X + 24,
  bottom: riverY(BRIDGE_X) + 22,
};
/** A bridge of split trunks at x. It is narrower than the footbridge. */
const trunkBridge = (x: number) => ({ left: x - 18, top: riverY(x) - 21, right: x + 18, bottom: riverY(x) + 21 });
const TRUNKS = [trunkBridge(245), trunkBridge(965)];

/** Boulders of every size mark the banks: one above or below the river at each of these x, in turn. */
function bankBoulders(): ObstacleSpec[] {
  const banks: [number, BoulderKind][] = [
    [100, 'pile'], [180, 'stone'], [330, 'boulder'], [440, 'split'], [520, 'slab'],
    [690, 'stone'], [790, 'boulder'], [880, 'stone'], [1060, 'pile'], [1140, 'boulder'],
  ];
  return banks.map(([x, boulder], i): ObstacleSpec => ({
    kind: 'low',
    boulder,
    x,
    y: Math.round(riverY(x)) + (i % 2 === 0 ? -1 : 1) * (BOULDERS[boulder].radius + 25),
  }));
}

// ---- The log cabin, above the stream ---------------------------------------
const CABIN = { x: 520, y: 130, w: 64, h: 40, rise: 36 };
/** The portal opens beside the cabin, on the side of the woodpile. */
const PORTAL = { x: 614, y: 118 };
/** The small clearing of the cabin. */
const CABIN_CLEARING = circle(560, 135, 95);

// ---- The thicket in the lower right ----------------------------------------
const THICKET = rect(800, 790, 1150, 1150);
/** The glade in the thicket, where its four lanes meet. */
const GLADE = circle(990, 960, 55);

// ---- Paths, as ground ----------------------------------------------------------
/** The path up from the clearing, over the bridge, to the cabin. */
const PATH_UP = line(PATH_W, [600, 520], [615, 430], [598, 345], [600, 280], [600, 215], [585, 170]);
/** The path down from the clearing to the lower edge; it comes back in at the top, by the cabin. */
const PATH_DOWN = line(PATH_W, [600, 730], [575, 840], [625, 960], [600, 1080], [600, 1200]);
const PATH_DOWN_TOP = line(PATH_W, [600, 0], [590, 60], [570, 100]);
/** The path left, over the western trunk bridge, up to the lookout rocks. */
const PATH_LEFT = line(
  PATH_W,
  [490, 615],
  [395, 590],
  [310, 510],
  [262, 410],
  [245, 320],
  [245, 250],
  [240, 180],
  [200, 120],
  [150, 95],
);
/** The path right, over the eastern trunk bridge, up to the fallen log. */
const PATH_RIGHT = line(
  PATH_W,
  [710, 615],
  [815, 595],
  [915, 525],
  [960, 420],
  [965, 330],
  [965, 260],
  [975, 190],
  [1020, 130],
  [1060, 110],
);
/** The long trail that leaves the left path and runs out through the left edge, back in at the right. */
const TRAIL_WEST = line(PATH_W, [395, 590], [280, 650], [150, 640], [0, 610]);
const TRAIL_EAST = line(PATH_W, [1200, 610], [1090, 600], [1000, 560], [915, 525]);
/** The fork from the right path down to the thicket. */
const PATH_THICKET = line(PATH_W, [815, 595], [850, 690], [880, 800]);
/** The lanes of the thicket, all to the glade: from the north, a narrow one from the west, to the south, to the east. */
const LANE_NORTH = line(LANE_W, [880, 790], [895, 870], [960, 930]);
const LANE_WEST = line(PATH_W, [625, 960], [720, 975], [795, 985]);
/** The squeeze: the one lane of the thicket that is meant to be narrow, 30 wide and 90 long. */
const LANE_WEST_SQUEEZE = line(SQUEEZE_W, [795, 985], [885, 982]);
const LANE_WEST_END = line(LANE_W, [885, 982], [940, 965]);
const LANE_SOUTH = line(LANE_W, [1030, 1000], [1080, 1060], [1100, 1150], [1100, 1200]);
/** The south lane comes back in at the top, beside the fallen log, and joins the right path. */
const LANE_SOUTH_TOP = line(LANE_W, [1100, 0], [1095, 70], [1060, 110]);
const LANE_EAST = line(LANE_W, [1040, 945], [1110, 915], [1170, 905]);

const PATHS: Shape[] = [
  PATH_UP,
  PATH_DOWN,
  PATH_DOWN_TOP,
  PATH_LEFT,
  PATH_RIGHT,
  TRAIL_WEST,
  TRAIL_EAST,
  PATH_THICKET,
  LANE_NORTH,
  LANE_WEST,
  LANE_WEST_SQUEEZE,
  LANE_WEST_END,
  LANE_SOUTH,
  LANE_SOUTH_TOP,
  LANE_EAST,
];

const ground: GroundArea[] = [
  ...PATHS.map((shape): GroundArea => ({ kind: 'path', shape })),
  { kind: 'water', shape: line(RIVER_H * 2, ...RIVER_POINTS) },
  // The decks of the bridges are wider than the river. They come after the river, so they are walkable.
  ...[BRIDGE, ...TRUNKS].map((b): GroundArea => ({ kind: 'wood', shape: rect(b.left, b.top, b.right, b.bottom) })),
];

const parts: PartSpec[] = [
  // The cabin, with the woodpile against its right wall.
  box('cabin', CABIN.x - CABIN.w / 2, CABIN.y - CABIN.h / 2, CABIN.x + CABIN.w / 2, CABIN.y + CABIN.h / 2, CABIN.rise),
  box('woodpile', CABIN.x + CABIN.w / 2, CABIN.y + 8, CABIN.x + CABIN.w / 2 + 26, CABIN.y + 18, 14),
  // The fallen log in the upper right, where the right path and the south lane meet.
  box('log', 1120, 64, 1180, 78, 8),
  // A second fallen log across the open ground of the lower left, beside the stone circle.
  box('log', 350, 1000, 414, 1014, 8),
];

/** Places where the generator plants no tree: the clearings and the glade. */
const OPEN: Shape[] = [circle(ARRIVE.x, ARRIVE.y, RING_OUTER), CABIN_CLEARING, THICKET, GLADE, circle(140, 80, 55)];

/** The stone circle in the lower left, with the open ground round it. */
const STONE_CIRCLE = circle(260, 920, 80);

/** A batch of branches: four in a circle of 14. */
function batch(x: number, y: number, seed: number): ObstacleRegion {
  return { kind: 'branch', shape: circle(x, y, 14), count: 4, seed, gap: 1, avoid: ['water'] };
}

/** Batches at the side of a path, every `step` units along it, on one side and then the other. */
function alongPath(path: Shape, step: number, seed: number): ObstacleRegion[] {
  if (path.type !== 'line') return [];
  const side = path.width / 2 - (path.width > 40 ? 3 : 9);
  const out: ObstacleRegion[] = [];
  let carry = step / 2;
  let n = 0;
  for (let i = 0; i + 1 < path.points.length; i++) {
    const [ax, ay] = path.points[i]!;
    const [bx, by] = path.points[i + 1]!;
    const len = Math.hypot(bx - ax, by - ay);
    for (let d = carry; d < len; d += step) {
      const u = d / len;
      const sign = n % 2 === 0 ? 1 : -1;
      const x = ax + (bx - ax) * u + (-(by - ay) / len) * side * sign;
      const y = ay + (by - ay) * u + ((bx - ax) / len) * side * sign;
      // Not in the water, and not at an edge, where the wrap would cut the batch.
      const wet = Math.abs(y - riverY(x)) < 50;
      const edge = x < 30 || x > 1170 || y < 30 || y > 1170;
      if (!wet && !edge) out.push(batch(Math.round(x), Math.round(y), seed + n));
      n++;
      carry = d + step - len;
    }
    if (carry > len || n === 0) carry = Math.max(0, carry - len);
  }
  return out;
}

/** A grove: a loose group of trees. */
function grove(x: number, y: number, r: number, count: number, seed: number): ObstacleRegion {
  return { kind: 'tall', shape: circle(x, y, r), count, seed, gap: 8, avoid: ['path', 'wood', 'stone'], exclude: [CABIN_CLEARING] };
}

const obstacles: ObstacleSpec[] = [
  ...bankBoulders(),
  // The lookout rocks at the end of the left path.
  { kind: 'low', boulder: 'giant', x: 144, y: 46 },
  { kind: 'low', x: 108, y: 66 },
  { kind: 'low', boulder: 'boulder', x: 184, y: 62 },
  { kind: 'tall', x: 98, y: 38 },
  // The stone circle in the lower left: six standing stones round a branch heap, open on every side.
  ...[0, 1, 2, 3, 4, 5].map((k): ObstacleSpec => ({
    kind: 'low',
    boulder: 'spire',
    x: Math.round(260 + 52 * Math.cos((k * Math.PI) / 3)),
    y: Math.round(920 + 52 * Math.sin((k * Math.PI) / 3)),
  })),
  // Two boulders in the glade of the thicket.
  { kind: 'low', boulder: 'boulder', x: 972, y: 948 },
  { kind: 'low', x: 1003, y: 940 },
  // Two old trees that stand alone in the clearing of the cabin.
  { kind: 'tall', x: 470, y: 200 },
  { kind: 'tall', x: 650, y: 190 },
];

/** Every batch of branches. */
const BATCHES: ObstacleRegion[] = [
  // Branches lie in batches along every path, at its side.
  ...PATHS.filter((p) => p !== LANE_WEST_SQUEEZE).flatMap((p, i) => alongPath(p, 90, 100 + i * 40)),
  // Batches at the edge of the thicket, outside it.
  ...[
    [790, 850], [790, 960], [790, 1070], [850, 1166], [960, 1166], [1070, 1166],
    [900, 778], [1010, 778], [1100, 778], [1166, 840], [1166, 1000], [1166, 1100],
  ].map(([x, y], i) => batch(x!, y!, 700 + i)),
  // Batches at the edge of the ring of trees round the clearing, between the paths.
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
    const a = ((22.5 + 45 * k) * Math.PI) / 180;
    return batch(Math.round(ARRIVE.x + 238 * Math.cos(a)), Math.round(ARRIVE.y + 238 * Math.sin(a)), 800 + k);
  }),
];

/** Large boulders in the open forest, off the paths and the batches of branches. */
function rocks(boulder: BoulderKind, count: number, seed: number): ObstacleRegion {
  return {
    kind: 'low',
    boulder,
    shape: rect(14, 14, 1186, 1186),
    count,
    seed,
    gap: 12,
    avoid: ['path', 'wood', 'water'],
    exclude: [...OPEN, STONE_CIRCLE, ...BATCHES.map((b) => b.shape)],
  };
}

const regions: ObstacleRegion[] = [
  // The boulders come first, and the trees grow round them.
  rocks('giant', 5, 41),
  rocks('pile', 5, 42),
  rocks('split', 4, 43),
  rocks('slab', 6, 44),
  rocks('spire', 5, 45),
  rocks('boulder', 9, 46),
  // The dense trees round the clearing, broken only by the paths.
  { kind: 'tall', shape: circle(ARRIVE.x, ARRIVE.y, RING_OUTER, CLEARING_R + 15), count: 210, seed: 11, gap: 4, avoid: ['path'] },
  // The thicket: trees so close that only the lanes are free.
  { kind: 'tall', shape: THICKET, count: 300, seed: 12, gap: 2, avoid: ['path'], exclude: [GLADE] },
  // Groves in the open forest, one or two to each screen.
  grove(330, 140, 75, 16, 21),
  grove(800, 150, 70, 14, 22),
  grove(160, 470, 80, 16, 23),
  grove(1080, 420, 80, 16, 24),
  grove(430, 1110, 75, 14, 25),
  grove(720, 1130, 60, 10, 26),
  grove(90, 800, 60, 10, 27),
  grove(470, 930, 55, 10, 29),
  grove(1180 - 60, 760, 50, 8, 28),
  // A few lone trees between the groves.
  { kind: 'tall', shape: rect(14, 14, 1186, 1186), count: 24, seed: 31, gap: 40, avoid: ['path', 'wood', 'stone'], exclude: OPEN },
  ...BATCHES,
  // And many on their own across the open snow.
  { kind: 'branch', shape: rect(14, 14, 1186, 1186), count: 90, seed: 61, gap: 30, avoid: ['water'], exclude: [circle(ARRIVE.x, ARRIVE.y, CLEARING_R), THICKET] },
];

export const FOREST: Level = {
  biome: 'forest',
  base: 'snow',
  arrive: ARRIVE,
  portal: PORTAL,
  shrines: { survival: { x: 280, y: 480 }, battle: { x: 620, y: 1000 } },
  ground,
  bridges: [{ look: 'logs', ...BRIDGE }, ...TRUNKS.map((b): Bridge => ({ look: 'trunks', ...b }))],
  parts,
  obstacles,
  regions,
  roads: [],
  details: forestStory,
};
