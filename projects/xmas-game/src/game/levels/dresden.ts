import { SEMPEROPER_D, SEMPEROPER_RISE, SEMPEROPER_W } from '../tuning.ts';
import { box, circle, line, part, rect } from './level.ts';
import type { GroundArea, Level, ObstacleRegion, ObstacleSpec, PartSpec } from './level.ts';

// ---------------------------------------------------------------------------
// The Dresden old town. Level 3 of 4: cobblestone lanes, two tram streets, and
// the landmarks that she knows, placed by feel and not by the real street plan.
//
// Plan, on a grid of 200 (x across, y down; the level wraps):
//
//   y    0   200  400  600  800  1000 1200
//   0    ~~~~ the Elbe, y 25 to 95, bridges at x 270, 540 (tram), 940 ~~~~
//  100   terrace street along the river
//  130   Theaterplatz        | tram | houses | NEUMARKT, the Frauenkirche at (940,265)
//        (Semperoper 270,240)|  V   |        | (plaza x 800 to 1100, y 125 to 405)
//  400   street
//  418   ZWINGER, yard 400 by 400 (x 70 to 470, y 430 to 830),
//        crown gate in the top wall, | tram | ALTMARKT x 600 to 1000, y 460 to 860:
//        portal on the path (270,770)|  V   | four rows of stalls, pyramid (800,616),
//                                    |      | arrival (800,815) on its lower edge,
//                                    |      | Kreuzkirche at its lower right corner
//  870   tram street H, from the left edge to the right edge, y about 900 to 945
//  990   south houses, two narrow lanes
// 1112   the far bank of the Elbe: open embankment with snow (the lower edge)
//
// Sizes of the new kinds: a stall is 24 by 14 with a rise of 16, the pyramid 16
// by 16 with a rise of 40, a town house has a rise of 46, a pavilion is 50 by 36
// with a rise of 56. The Frauenkirche here is 110 by 100 with a rise of 130, the
// Kreuzkirche a nave of 60 by 110 (rise 60) and a tower of 36 by 36 (rise 120).
// ---------------------------------------------------------------------------

/** The spot where she arrives: the lower edge of the Altmarkt. */
const ARRIVE = { x: 800, y: 815 };
/** The portal: on the long path of the Zwinger yard, below the crossing. */
const PORTAL = { x: 270, y: 770 };

const STALL = { w: 24, h: 14, rise: 16 };
const PYRAMID = { w: 16, h: 16, rise: 40 };
const HOUSE_RISE = 46;

// ---- The Elbe ---------------------------------------------------------------------
// Flat water, a gentle curve, 70 wide, at y 60 on both edges. Three stone bridges.
const ELBE = line(70, [0, 60], [250, 52], [500, 66], [750, 56], [1000, 66], [1200, 60]);
const BRIDGES = [
  rect(240, 8, 300, 112),
  rect(500, 8, 580, 112), // the tram bridge
  rect(910, 8, 970, 112),
];

// ---- The tram streets (56 and more wide, rails along the middle) -------------------
const TRAM_H = line(10, [0, 900], [250, 910], [500, 935], [800, 945], [1000, 930], [1200, 900]);
const TRAM_V = line(10, [540, 0], [542, 300], [534, 600], [545, 900], [540, 1200]);

// ---- The Altmarkt with the Striezelmarkt ------------------------------------------
const ALTMARKT = rect(600, 460, 1000, 860);
const PYRAMID_AT = { x: 800, y: 616 };
/** Four rows of stalls. Runs of two stalls with cross lanes of 36 between them (one at x 800), so that no row is a wall. */
const MARKET_ROWS: { y: number; runs: [left: number, stalls: number][] }[] = [
  { y: 500, runs: [[650, 2], [734, 2], [818, 2], [902, 2]] },
  { y: 566, runs: [[650, 2], [734, 2], [818, 2], [902, 2]] },
  { y: 666, runs: [[650, 2], [734, 2], [818, 2], [902, 2]] },
  { y: 732, runs: [[650, 2], [734, 2], [818, 2]] },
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

/** The Kreuzkirche at the lower right corner of the Altmarkt: the tower on top of the nave. */
function kreuzkirche(): PartSpec[] {
  return [box('kreuzkirche', 940, 740, 1000, 850, 60), box('kreuzkirche', 952, 704, 988, 740, 120)];
}

// ---- The Neumarkt with the Frauenkirche -------------------------------------------
const NEUMARKT = rect(800, 125, 1100, 405);
const FRAUENKIRCHE = { x: 940, y: 265, w: 110, h: 100, rise: 130 };

// ---- The Theaterplatz with the Semperoper ----------------------------------------
const THEATERPLATZ = rect(100, 130, 440, 405);
const SEMPEROPER = { x: 270, y: 240 };

// ---- The Zwinger -------------------------------------------------------------------
// A yard of 400 by 400, x 70 to 470 and y 430 to 830. The crown gate is in the top
// wall, toward the Theaterplatz. The walls on the other three sides have openings
// of 40. A pavilion stands in each corner and in the middle of the left and the right wall.
const Z = { l: 70, r: 470, t: 430, b: 830, cx: 270, cy: 630 };
const WALL = 12;
const WALL_RISE = 34;
const PAVILION_RISE = 56;

function zwinger(): PartSpec[] {
  const w = (l: number, t: number, r: number, b: number) => box('zwingerWall', l, t, r, b, WALL_RISE);
  const pav = (l: number, t: number, r: number, b: number) => box('pavilion', l, t, r, b, PAVILION_RISE);
  const gate = (l: number, r: number) => box('zwingerGate', l, Z.t - WALL, r, Z.t, 78);
  return [
    // The top wall with the crown gate: two towers of 20 by 12 and a passage of 28.
    w(Z.l - WALL, Z.t - WALL, 236, Z.t),
    gate(236, 256),
    gate(284, 304),
    w(304, Z.t - WALL, Z.r + WALL, Z.t),
    // The left and the right wall, two openings each (y 520 to 560 and 700 to 740).
    w(Z.l - WALL, Z.t, Z.l, 520),
    w(Z.l - WALL, 560, Z.l, 700),
    w(Z.l - WALL, 740, Z.l, Z.b),
    w(Z.r, Z.t, Z.r + WALL, 520),
    w(Z.r, 560, Z.r + WALL, 700),
    w(Z.r, 740, Z.r + WALL, Z.b),
    // The bottom wall, two openings (x 150 to 190 and 350 to 390).
    w(Z.l - WALL, Z.b, 150, Z.b + WALL),
    w(190, Z.b, 350, Z.b + WALL),
    w(390, Z.b, Z.r + WALL, Z.b + WALL),
    // Pavilions: the four corners and the middle of the side walls.
    pav(Z.l, Z.t, Z.l + 50, Z.t + 36),
    pav(Z.r - 50, Z.t, Z.r, Z.t + 36),
    pav(Z.l, Z.b - 36, Z.l + 50, Z.b),
    pav(Z.r - 50, Z.b - 36, Z.r, Z.b),
    pav(Z.l, 605, Z.l + 36, 655),
    pav(Z.r - 36, 605, Z.r, 655),
  ];
}

// ---- Blocks of town houses ---------------------------------------------------------
// Crooked, of different sizes. Lanes between blocks are 36 to 56 wide; three are narrow.
type Block = [left: number, top: number, right: number, bottom: number][];

const BLOCKS: Block[] = [
  // North, west of the Theaterplatz and between the tram and the Neumarkt.
  [[24, 150, 84, 270], [24, 270, 66, 385]],
  [[600, 135, 690, 230]],
  [[722, 148, 778, 222]], // narrow lane of 32 between it and the block to its left
  [[600, 270, 700, 345], [630, 345, 700, 415]],
  [[742, 262, 786, 340]],
  [[1125, 140, 1172, 300], [1135, 300, 1172, 385]],
  // East of the Altmarkt.
  [[1040, 440, 1110, 545], [1110, 465, 1172, 545]],
  [[1050, 585, 1120, 690], [1120, 610, 1172, 690]],
  [[1040, 730, 1110, 845]],
  [[1140, 760, 1172, 850]], // narrow lane of 30, 85 long, between it and the block to its left
  // South of the tram street.
  [[30, 990, 130, 1090]],
  [[170, 1010, 262, 1100], [262, 1030, 330, 1090]],
  [[370, 990, 468, 1080]],
  [[612, 1000, 700, 1100]],
  [[730, 1020, 850, 1090], [850, 1000, 930, 1060]], // narrow lane of 30 to its left
  [[970, 1000, 1050, 1100]],
  [[1090, 1020, 1172, 1100]],
];

function houses(): PartSpec[] {
  return BLOCKS.flatMap((b) => b.map(([l, t, r, btm]) => box('townHouse', l, t, r, btm, HOUSE_RISE)));
}

// ---- Ground -------------------------------------------------------------------------
const ground: GroundArea[] = [
  // The far bank at the lower edge, and the corner of the top edge: open snow.
  { kind: 'snow', shape: rect(0, 1112, 1200, 1200) },
  { kind: 'snow', shape: rect(0, 0, 1200, 16) },
  { kind: 'water', shape: ELBE },
  // The bridges lie on the water: the last area at a point decides.
  ...BRIDGES.map((shape): GroundArea => ({ kind: 'stone', shape })),
  { kind: 'square', shape: NEUMARKT },
  { kind: 'square', shape: THEATERPLATZ },
  { kind: 'square', shape: ALTMARKT },
  // The yard of the Zwinger: a cross of paths, four lawns, four fountains.
  { kind: 'lawn', shape: rect(122, 484, 246, 606) },
  { kind: 'lawn', shape: rect(294, 484, 418, 606) },
  { kind: 'lawn', shape: rect(122, 654, 246, 776) },
  { kind: 'lawn', shape: rect(294, 654, 418, 776) },
  { kind: 'square', shape: rect(254, Z.t, 286, Z.b) },
  { kind: 'square', shape: rect(Z.l, 614, Z.r, 646) },
  { kind: 'water', shape: circle(196, 556, 16) },
  { kind: 'water', shape: circle(344, 556, 16) },
  { kind: 'water', shape: circle(196, 704, 16) },
  { kind: 'water', shape: circle(344, 704, 16) },
  // The rails run over the bridge and over the far bank.
  { kind: 'tram', shape: TRAM_H },
  { kind: 'tram', shape: TRAM_V },
];

const parts: PartSpec[] = [
  part('frauenkirche', FRAUENKIRCHE.x, FRAUENKIRCHE.y, FRAUENKIRCHE.w, FRAUENKIRCHE.h, FRAUENKIRCHE.rise),
  ...market(),
  ...kreuzkirche(),
  part('semperoper', SEMPEROPER.x, SEMPEROPER.y, SEMPEROPER_W, SEMPEROPER_D, SEMPEROPER_RISE),
  ...zwinger(),
  ...houses(),
];

/** Lampposts, each on its own: along the streets and round the plazas. */
const LAMPS: [number, number][] = [
  // The terrace along the river.
  [60, 118], [160, 118], [330, 118], [440, 118], [650, 118], [760, 118], [860, 118], [1010, 118], [1120, 118],
  // The Neumarkt, round the Frauenkirche.
  [830, 150], [1070, 150], [830, 380], [1070, 380], [940, 385], [845, 265], [1035, 265], [940, 160],
  // The Theaterplatz, and the street in front of the crown gate.
  [120, 150], [420, 150], [120, 380], [420, 380], [190, 300], [350, 300], [200, 408], [340, 408],
  // The street west of the tram, and the one between the squares.
  [475, 200], [475, 340], [690, 440], [900, 435],
  // The Altmarkt.
  [612, 616], [988, 616], [800, 475], [640, 850], [710, 850], [890, 850],
  // The streets east of the Altmarkt, and the lanes of the south.
  [1020, 560], [1020, 710], [1140, 710], [150, 976], [350, 976], [665, 976], [950, 976], [1070, 976],
  // The embankment.
  [100, 1140], [300, 1140], [440, 1140], [640, 1140], [800, 1140], [1000, 1140], [1130, 1140],
];

const obstacles: ObstacleSpec[] = LAMPS.map(([x, y]): ObstacleSpec => ({ kind: 'tall', x, y }));

/** A batch of market crates: four in a circle of 14. */
function crates(x: number, y: number, seed: number): ObstacleRegion {
  return { kind: 'branch', shape: circle(x, y, 14), count: 4, seed, gap: 1 };
}

const regions: ObstacleRegion[] = [
  // At the ends of the rows of stalls.
  crates(630, 500, 41),
  crates(972, 500, 42),
  crates(630, 666, 43),
  crates(972, 666, 44),
  crates(630, 732, 45),
  crates(890, 732, 46),
  // In the street north of the south houses.
  crates(90, 968, 47),
  crates(250, 968, 48),
];

export const DRESDEN: Level = {
  biome: 'dresden',
  base: 'cobble',
  arrive: ARRIVE,
  portal: PORTAL,
  ground,
  parts,
  obstacles,
  regions,
  roads: [],
};
