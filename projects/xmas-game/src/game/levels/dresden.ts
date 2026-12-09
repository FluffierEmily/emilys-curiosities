import {
  FRAUENKIRCHE_D,
  FRAUENKIRCHE_RISE,
  FRAUENKIRCHE_W,
  SEMPEROPER_D,
  SEMPEROPER_RISE,
  SEMPEROPER_W,
  ZWINGER_GATE_PASSAGE,
  ZWINGER_GATE_RISE,
  ZWINGER_GATE_W,
  ZWINGER_OPENING,
  ZWINGER_WALL_RISE,
  ZWINGER_WALL_THICK,
  ZWINGER_YARD_D,
  ZWINGER_YARD_W,
} from '../tuning.ts';
import { box, circle, part, rect } from './level.ts';
import type { GroundArea, Level, ObstacleRegion, ObstacleSpec, PartSpec } from './level.ts';

// ---------------------------------------------------------------------------
// The Dresden old town: lanes and landmarks. Level 3 of 4, denser than the
// forest and the lake, but never closed in.
//
// The frozen Elbe runs along the top edge, with a terrace along its bank and
// three stone bridges. Through the wrap, the bridges lead to the embankment at
// the lower edge. She arrives on the lower half of the large square, with the
// Frauenkirche at its upper side and the Christmas market in its middle. The
// Semperoper stands on its own square in the upper left, looking down the axis
// to the Zwinger: in through the opening of its upper wall, past the fountain,
// out through the crown gate, and down a lane to the embankment. The portal
// opens in the yard of the Zwinger. Blocks of town houses fill the space
// between, crooked and of different sizes, with lanes that end on a landmark.
//
// Sizes of the new kinds, for now: a stall is 24 by 14 with a rise of 16, the
// pyramid 16 by 16 with a rise of 40, a block of town houses has a rise of 46,
// and the Elbe is 90 wide and flat. The landmarks take their sizes from tuning.
// ---------------------------------------------------------------------------

/** The spot where she arrives, on the lower half of the large square. */
const ARRIVE = { x: 770, y: 690 };
/** The portal opens in the yard of the Zwinger, beside the fountain, away from the walls. */
const PORTAL = { x: 285, y: 608 };

const STALL = { w: 24, h: 14, rise: 16 };
const PYRAMID = { w: 16, h: 16, rise: 40 };
const HOUSE_RISE = 46;

// ---- The frozen Elbe -----------------------------------------------------------
// A band of flat water along the top edge, split into four parts by three stone
// bridges. The two outer parts meet each other through the left and right edge.

const ELBE = { top: 20, bottom: 110 };
/** The three bridges: the centre and the width of each. */
const BRIDGE_W = 48;
/** To the Semperoper, to the Frauenkirche, and to the houses of the right side. */
const BRIDGES = [230, 724, 1060];

function elbe(): PartSpec[] {
  const out: PartSpec[] = [];
  let from = 0;
  for (const x of BRIDGES) {
    out.push(box('water', from, ELBE.top, x - BRIDGE_W / 2, ELBE.bottom, 0));
    from = x + BRIDGE_W / 2;
  }
  out.push(box('water', from, ELBE.top, 1200, ELBE.bottom, 0));
  return out;
}

/** The terrace along the river, open from edge to edge. */
const TERRACE = rect(0, ELBE.bottom, 1200, 190);
/** The embankment at the lower edge: the far bank of the Elbe, open from edge to edge. */
const EMBANKMENT = rect(0, 1100, 1200, 1200);
const EMBANKMENT_TOP = rect(0, 0, 1200, ELBE.top);

// ---- The large square with the Frauenkirche and the Christmas market -----------
const SQUARE = rect(575, 262, 975, 805);
const FRAUENKIRCHE = { x: 770, y: 322 };
/** The pyramid stands in the middle row, in the middle of the market. */
const PYRAMID_AT = { x: 770, y: 500 };
/** Three rows of stalls, 56 apart: lanes of 56 between the rows. Each entry is the left side of a run of touching stalls. */
const MARKET_ROWS: { y: number; runs: [left: number, stalls: number][] }[] = [
  { y: 430, runs: [[662, 2], [746, 2], [830, 2]] },
  { y: 500, runs: [[674, 2], [818, 2]] },
  { y: 570, runs: [[650, 1], [706, 2], [786, 2], [866, 1]] },
];

function market(): PartSpec[] {
  const out: PartSpec[] = [];
  for (const row of MARKET_ROWS) {
    for (const [left, n] of row.runs) {
      for (let k = 0; k < n; k++) {
        out.push(part('stall', left + STALL.w * k + STALL.w / 2, row.y, STALL.w, STALL.h, STALL.rise));
      }
    }
  }
  out.push(part('pyramid', PYRAMID_AT.x, PYRAMID_AT.y, PYRAMID.w, PYRAMID.h, PYRAMID.rise));
  return out;
}

// ---- The Semperoper on its own square --------------------------------------------
const OPERA_SQUARE = rect(110, 190, 360, 450);
const SEMPEROPER = { x: 230, y: 300 };

// ---- The Zwinger -----------------------------------------------------------------
// A walled yard, on the axis of the Semperoper. The crown gate is in the lower
// wall; each other wall has one opening in its middle.
const ZWINGER = { x: 230, y: 640 };
const YARD_L = ZWINGER.x - ZWINGER_YARD_W / 2;
const YARD_R = ZWINGER.x + ZWINGER_YARD_W / 2;
const YARD_T = ZWINGER.y - ZWINGER_YARD_D / 2;
const YARD_B = ZWINGER.y + ZWINGER_YARD_D / 2;

function zwinger(): PartSpec[] {
  const t = ZWINGER_WALL_THICK;
  const rise = ZWINGER_WALL_RISE;
  const o = ZWINGER_OPENING / 2;
  const { x, y } = ZWINGER;
  const [l, r, top, bottom] = [YARD_L, YARD_R, YARD_T, YARD_B];
  const g = ZWINGER_GATE_PASSAGE / 2;
  const gw = ZWINGER_GATE_W;
  return [
    // The upper wall, with its opening toward the Semperoper. It holds the corners.
    box('zwingerWall', l - t, top - t, x - o, top, rise),
    box('zwingerWall', x + o, top - t, r + t, top, rise),
    // The left and the right wall, each with an opening in its middle.
    box('zwingerWall', l - t, top, l, y - o, rise),
    box('zwingerWall', l - t, y + o, l, bottom, rise),
    box('zwingerWall', r, top, r + t, y - o, rise),
    box('zwingerWall', r, y + o, r + t, bottom, rise),
    // The lower wall, with the crown gate in its middle: two towers and the passage between them.
    box('zwingerWall', l - t, bottom, x - g - gw, bottom + t, rise),
    box('zwingerGate', x - g - gw, bottom, x - g, bottom + t, ZWINGER_GATE_RISE),
    box('zwingerGate', x + g, bottom, x + g + gw, bottom + t, ZWINGER_GATE_RISE),
    box('zwingerWall', x + g + gw, bottom, r + t, bottom + t, rise),
  ];
}

// ---- Blocks of town houses -------------------------------------------------------
// Each block is one to three rectangles that touch: crooked, of different sizes.
// The lanes between them are 40 to 80 wide; two are narrow, at 30, and short.

type Block = [left: number, top: number, right: number, bottom: number][];

const BLOCKS: Block[] = [
  // Left of the Semperoper, beside the wrap.
  [[30, 200, 90, 330]],
  // Left of the crown gate, and the two blocks that frame the lane south from the gate.
  [[35, 760, 95, 880]],
  [[145, 800, 205, 930]],
  [[255, 800, 345, 870], [270, 870, 330, 925]],
  [[40, 1010, 160, 1080]],
  [[250, 985, 330, 1050]],
  // Between the Semperoper and the Frauenkirche: the lane at y 280 to 340 looks at the church.
  [[390, 205, 465, 280], [465, 215, 535, 270]],
  [[405, 345, 540, 425], [390, 425, 555, 475]],
  // The narrow lane under the block above: 30 wide, 105 long.
  [[425, 505, 530, 600]],
  // The lane at y 600 to 680 runs from the market to the right opening of the Zwinger.
  [[410, 680, 510, 800], [510, 700, 555, 780]],
  [[420, 870, 550, 950]],
  [[440, 1020, 530, 1080]],
  // Between the terrace and the Frauenkirche, on both sides of the lane from the middle bridge.
  [[600, 200, 700, 258]],
  [[748, 200, 880, 255], [880, 210, 935, 250]],
  // Below the square, on both sides of the lane that looks up at the Frauenkirche from the embankment.
  [[620, 820, 745, 905], [640, 905, 730, 940]],
  [[795, 820, 925, 910], [810, 910, 905, 945]],
  [[620, 1020, 740, 1085]],
  [[800, 1000, 900, 1090]],
  // The right side, toward the wrap.
  [[1090, 200, 1165, 290]],
  [[990, 360, 1075, 450], [1005, 450, 1060, 490]],
  // The second narrow lane, between this block and the one to its left: 30 wide, 90 long.
  [[1105, 340, 1160, 460]],
  [[990, 570, 1055, 670], [1055, 590, 1090, 650]],
  [[1000, 760, 1090, 850], [1090, 775, 1140, 840]],
  [[990, 930, 1060, 1050]],
  [[1105, 925, 1160, 1030]],
];

function houses(): PartSpec[] {
  return BLOCKS.flatMap((b) => b.map(([l, t, r, btm]) => box('townHouse', l, t, r, btm, HOUSE_RISE)));
}

/** The small square on the right, where four lanes and the wrap meet. */
const SMALL_SQUARE = circle(1140, 610, 55);

const ground: GroundArea[] = [
  { kind: 'path', shape: TERRACE },
  { kind: 'snow', shape: EMBANKMENT },
  { kind: 'snow', shape: EMBANKMENT_TOP },
  { kind: 'path', shape: rect(0, 1135, 1200, 1165) },
  // The bridges keep the stone of the lanes; their decks run onto the terrace.
  ...BRIDGES.map((x): GroundArea => ({ kind: 'stone', shape: rect(x - BRIDGE_W / 2, ELBE.top, x + BRIDGE_W / 2, ELBE.bottom + 10) })),
  { kind: 'square', shape: SQUARE },
  { kind: 'square', shape: OPERA_SQUARE },
  { kind: 'square', shape: SMALL_SQUARE },
  // The yard of the Zwinger is a snowy garden with a cross of paths to its four openings.
  { kind: 'snow', shape: rect(YARD_L, YARD_T, YARD_R, YARD_B) },
  { kind: 'path', shape: rect(ZWINGER.x - 14, YARD_T, ZWINGER.x + 14, YARD_B) },
  { kind: 'path', shape: rect(YARD_L, ZWINGER.y - 14, YARD_R, ZWINGER.y + 14) },
];

const parts: PartSpec[] = [
  ...elbe(),
  part('frauenkirche', FRAUENKIRCHE.x, FRAUENKIRCHE.y, FRAUENKIRCHE_W, FRAUENKIRCHE_D, FRAUENKIRCHE_RISE),
  ...market(),
  part('semperoper', SEMPEROPER.x, SEMPEROPER.y, SEMPEROPER_W, SEMPEROPER_D, SEMPEROPER_RISE),
  ...zwinger(),
  ...houses(),
];

/** Lampposts, each on its own: along the terrace, round the squares, at the wide meetings of lanes. */
const LAMPS: [number, number][] = [
  // The terrace, between the bridges.
  [60, 150], [150, 150], [330, 150], [430, 150], [530, 150], [640, 150], [810, 150], [900, 150], [980, 150], [1140, 150],
  // Round the square of the Semperoper, and two in front of its steps.
  [135, 215], [325, 215], [135, 425], [325, 425], [195, 350], [265, 350],
  // Round the large square.
  [612, 300], [612, 390], [612, 640], [612, 740], [928, 300], [928, 390], [928, 640], [928, 740],
  // The small square on the right.
  [1150, 520], [1160, 700],
  // Between the Semperoper and the Zwinger, and two that flank the crown gate.
  [230, 505], [180, 752], [280, 752],
  // The lane from the market to the Zwinger, and the meeting of lanes under the right side.
  [470, 640], [1030, 530],
  // The wide lanes between the lowest blocks.
  [395, 1030], [580, 1050], [950, 1040],
  // The embankment.
  [100, 1120], [300, 1120], [500, 1120], [700, 1180], [900, 1120], [1100, 1180],
];

const obstacles: ObstacleSpec[] = [
  // The fountains: in the yard of the Zwinger, and in the small square.
  { kind: 'low', x: ZWINGER.x, y: ZWINGER.y },
  { kind: 'low', x: 1140, y: 610 },
  ...LAMPS.map(([x, y]): ObstacleSpec => ({ kind: 'tall', x, y })),
];

/** A batch of market crates: four in a circle of 14. */
function crates(x: number, y: number, seed: number): ObstacleRegion {
  return { kind: 'branch', shape: circle(x, y, 14), count: 4, seed, gap: 1 };
}

const regions: ObstacleRegion[] = [
  // Market crates in batches at the ends of the rows of stalls.
  crates(636, 430, 41),
  crates(900, 432, 42),
  crates(648, 500, 43),
  crates(892, 500, 44),
  crates(626, 572, 45),
  crates(912, 566, 46),
  // And beside the bridges, where the market is supplied.
  crates(285, 165, 47),
  crates(670, 170, 48),
  crates(1110, 170, 49),
];

export const DRESDEN: Level = {
  biome: 'dresden',
  base: 'stone',
  arrive: ARRIVE,
  portal: PORTAL,
  ground,
  parts,
  obstacles,
  regions,
  roads: [],
};
