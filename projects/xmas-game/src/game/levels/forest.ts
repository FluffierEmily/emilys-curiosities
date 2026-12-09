import { box, circle, line, rect } from './level.ts';
import type { GroundArea, Level, ObstacleRegion, ObstacleSpec, PartSpec, Shape } from './level.ts';

// ---------------------------------------------------------------------------
// The winter forest: the calm start. The most open of the four levels.
//
// She arrives in a round clearing in the middle. Dense Christmas trees stand
// round it, with four paths out: up over the bridge to the log cabin and the
// portal, left and right to the stepping stones of the frozen stream, and down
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

// ---- The frozen stream -----------------------------------------------------
// It runs from the left edge to the right edge in the upper third, in seven
// straight runs. At each knot between two runs it bends up or down. It meets
// itself at y = 300 at the edges.

/** Half the width of the stream. */
const STREAM_H = 12;
/** x of each knot, from the left edge to the right edge. */
const STREAM_X = [0, 160, 330, 500, 700, 880, 1050, 1200];
/** y of each run, between two knots. */
const STREAM_Y = [300, 250, 330, 280, 340, 260, 300];
/** The three crossings: which run, where, and how wide the gap in the ice is. */
const BRIDGE = { run: 3, x: 600, gap: 44 };
const STONES_WEST = { run: 1, x: 245, gap: 30 };
const STONES_EAST = { run: 5, x: 965, gap: 30 };
const CROSSINGS = [BRIDGE, STONES_WEST, STONES_EAST];

function stream(): PartSpec[] {
  const out: PartSpec[] = [];
  const last = STREAM_Y.length - 1;
  for (let i = 0; i <= last; i++) {
    const y = STREAM_Y[i]!;
    const left = i === 0 ? 0 : STREAM_X[i]! + STREAM_H;
    const right = i === last ? 1200 : STREAM_X[i + 1]! - STREAM_H;
    // A run with a crossing is two pieces with the gap between them.
    const cuts = CROSSINGS.filter((c) => c.run === i).map((c) => [c.x - c.gap / 2, c.x + c.gap / 2]);
    let from = left;
    for (const [a, b] of cuts) {
      out.push(box('water', from, y - STREAM_H, a!, y + STREAM_H, 0));
      from = b!;
    }
    out.push(box('water', from, y - STREAM_H, right, y + STREAM_H, 0));
    // The bend to the next run.
    if (i < last) {
      const x = STREAM_X[i + 1]!;
      const next = STREAM_Y[i + 1]!;
      out.push(box('water', x - STREAM_H, Math.min(y, next) - STREAM_H, x + STREAM_H, Math.max(y, next) + STREAM_H, 0));
    }
  }
  return out;
}

/** Boulders mark the bends of the stream: one in each elbow of a bend. */
function bendBoulders(): ObstacleSpec[] {
  const out: ObstacleSpec[] = [];
  for (let k = 1; k < STREAM_X.length - 1; k++) {
    out.push({ kind: 'low', x: STREAM_X[k]! - 30, y: STREAM_Y[k]! });
    out.push({ kind: 'low', x: STREAM_X[k]! + 30, y: STREAM_Y[k - 1]! });
  }
  return out;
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
/** The path left, over the western stepping stones, up to the lookout rocks. */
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
/** The path right, over the eastern stepping stones, up to the fallen log. */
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
  // The wooden bridge: its deck is wider than the stream.
  { kind: 'wood', shape: rect(BRIDGE.x - 24, 280 - 22, BRIDGE.x + 24, 280 + 22) },
  // The stepping stones: two stones in each gap of the ice.
  { kind: 'stone', shape: circle(STONES_WEST.x - 3, 250 - 7, 9) },
  { kind: 'stone', shape: circle(STONES_WEST.x + 3, 250 + 7, 9) },
  { kind: 'stone', shape: circle(STONES_EAST.x + 3, 260 - 7, 9) },
  { kind: 'stone', shape: circle(STONES_EAST.x - 3, 260 + 7, 9) },
];

const parts: PartSpec[] = [
  ...stream(),
  // The cabin, with the woodpile against its right wall.
  box('cabin', CABIN.x - CABIN.w / 2, CABIN.y - CABIN.h / 2, CABIN.x + CABIN.w / 2, CABIN.y + CABIN.h / 2, CABIN.rise),
  box('woodpile', CABIN.x + CABIN.w / 2, CABIN.y - 14, CABIN.x + CABIN.w / 2 + 14, CABIN.y + 16, 14),
  // The fallen log in the upper right, where the right path and the south lane meet.
  box('log', 1120, 64, 1180, 78, 8),
  // A second fallen log across the open ground of the lower left, beside the boulder ring.
  box('log', 360, 980, 374, 1044, 8),
];

/** Places where the generator plants no tree: the clearings and the glade. */
const OPEN: Shape[] = [circle(ARRIVE.x, ARRIVE.y, RING_OUTER), CABIN_CLEARING, THICKET, GLADE, circle(140, 80, 55)];

/** A batch of branches: four in a circle of 14. */
function batch(x: number, y: number, seed: number): ObstacleRegion {
  return { kind: 'branch', shape: circle(x, y, 14), count: 4, seed, gap: 1 };
}

/** A grove: a loose group of trees. */
function grove(x: number, y: number, r: number, count: number, seed: number): ObstacleRegion {
  return { kind: 'tall', shape: circle(x, y, r), count, seed, gap: 8, avoid: ['path', 'wood', 'stone'], exclude: [CABIN_CLEARING] };
}

const obstacles: ObstacleSpec[] = [
  ...bendBoulders(),
  // The lookout rocks at the end of the left path.
  { kind: 'low', x: 112, y: 62 },
  { kind: 'low', x: 140, y: 48 },
  { kind: 'low', x: 168, y: 64 },
  { kind: 'tall', x: 128, y: 36 },
  // The boulder ring in the lower left: six boulders round a branch heap, open on every side.
  ...[0, 1, 2, 3, 4, 5].map((k): ObstacleSpec => ({
    kind: 'low',
    x: Math.round(260 + 52 * Math.cos((k * Math.PI) / 3)),
    y: Math.round(920 + 52 * Math.sin((k * Math.PI) / 3)),
  })),
  // Two boulders in the glade of the thicket.
  { kind: 'low', x: 975, y: 948 },
  { kind: 'low', x: 1003, y: 940 },
  // Two old trees that stand alone in the clearing of the cabin.
  { kind: 'tall', x: 470, y: 200 },
  { kind: 'tall', x: 650, y: 190 },
];

const regions: ObstacleRegion[] = [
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
  // Branches lie in batches along the paths.
  batch(628, 445, 41),
  batch(572, 870, 42),
  batch(612, 1040, 43),
  batch(330, 530, 44),
  batch(898, 552, 45),
  batch(1050, 575, 46),
  batch(210, 650, 47),
  batch(845, 690, 48),
  batch(600, 40, 49),
  batch(250, 160, 50),
  batch(260, 920, 51),
  batch(1005, 985, 52),
  // And a few on their own.
  { kind: 'branch', shape: rect(14, 14, 1186, 1186), count: 14, seed: 61, gap: 30, exclude: [circle(ARRIVE.x, ARRIVE.y, CLEARING_R), THICKET] },
];

export const FOREST: Level = {
  biome: 'forest',
  base: 'snow',
  arrive: ARRIVE,
  portal: PORTAL,
  ground,
  parts,
  obstacles,
  regions,
  roads: [],
};
