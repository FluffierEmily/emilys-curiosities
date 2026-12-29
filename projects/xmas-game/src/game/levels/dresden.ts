import { dresdenStory, garlands } from './dresden-story.ts';
import { SEMPEROPER_D, SEMPEROPER_RISE, SEMPEROPER_W } from '../tuning.ts';
import { box, circle, line, part, rect } from './level.ts';
import type { Bridge, GroundArea, Level, ObstacleRegion, ObstacleSpec, PartSpec } from './level.ts';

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
//  990   south houses, one narrow lane
// 1112   the far bank of the Elbe: open embankment with snow (the lower edge)
//
// Sizes of the new kinds: a stall is 24 by 14 with a rise of 16, the pyramid 16
// by 16 with a rise of 40, a town house has a rise of 46, a pavilion is 54 by 36
// with a rise of 56. The Frauenkirche here is 110 by 100 with a rise of 130, the
// Kreuzkirche a nave of 76 by 60 (rise 60) and a tower of 36 by 36 (rise 120).
//
// The camera sees the front of a building and its roof. So each base is wider than
// deep, or the picture is all roof. The picture of a house covers the 46 units behind
// its base: the rows of houses stand about 100 apart, front to front, so that no
// house hides the front of the one behind it.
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
const ELBE_COURSE: [number, number][] = [[0, 60], [250, 52], [500, 66], [750, 56], [1000, 66], [1200, 60]];

// ---- The tram streets (56 and more wide, rails along the middle) -------------------
const TRAM_H_COURSE: [number, number][] = [[0, 900], [250, 910], [500, 935], [800, 945], [1000, 930], [1200, 900]];
const TRAM_V_COURSE: [number, number][] = [[540, 0], [542, 300], [534, 600], [545, 900], [540, 1200]];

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

/** The Kreuzkirche at the lower right corner of the Altmarkt: the tower behind the nave. */
function kreuzkirche(): PartSpec[] {
  return [box('kreuzkirche', 924, 790, 1000, 850, 60), box('kreuzkirche', 944, 754, 980, 790, 120)];
}

// ---- The Neumarkt with the Frauenkirche -------------------------------------------
const NEUMARKT = rect(800, 125, 1100, 405);
const FRAUENKIRCHE = { x: 940, y: 265, w: 110, h: 100, rise: 130 };

// ---- The Theaterplatz with the Semperoper ----------------------------------------
const THEATERPLATZ = rect(100, 130, 440, 405);
const SEMPEROPER = { x: 270, y: 240 };

// ---- The Zwinger -------------------------------------------------------------------
// A yard of 400 by 400, x 70 to 470 and y 430 to 830. The crown gate is in the middle of
// the top side, toward the Theaterplatz, between two galleries. The bottom side has two
// openings of 40. The left and the right side are rows of short buildings, 54 wide, with
// open ground between them: a wall that runs down the screen shows no front. Christmas trees
// stand in the open ground and close the yard for the eye. She can walk between them.
const Z = { l: 70, r: 470, t: 430, b: 830, cx: 270, cy: 630 };
const WALL = 12;
const WALL_RISE = 34;
const PAVILION = { w: 54, d: 36, rise: 56 };
/** The outer edges of the palace, one wall outside the yard. */
const OUT = { l: Z.l - WALL, r: Z.r + WALL, b: Z.b + WALL };

/** The crown gate: one picture that blocks nothing, over two solid piers with a passage of 28. */
const GATE = { l: 236, r: 304, d: 20, rise: 78 };
const PIER = { w: 20, d: 11, rise: 24 };

function crownGate(): PartSpec[] {
  // The piers end one unit behind the front of the gate and are low, so that the gate hides them.
  const pier = (l: number) => box('zwingerGate', l, Z.t - 1 - PIER.d, l + PIER.w, Z.t - 1, PIER.rise);
  return [box('zwingerGate', GATE.l, Z.t - GATE.d, GATE.r, Z.t, GATE.rise, false), pier(GATE.l), pier(GATE.r - PIER.w)];
}

function zwinger(): PartSpec[] {
  /** A gallery with its front at y `front`. */
  const gallery = (l: number, r: number, front: number, d = WALL) => box('zwingerWall', l, front - d, r, front, WALL_RISE);
  const pavilion = (l: number, front: number) => box('pavilion', l, front - PAVILION.d, l + PAVILION.w, front, PAVILION.rise);
  const inner = { l: OUT.l + PAVILION.w, r: OUT.r - PAVILION.w };
  return [
    // The top side: a pavilion, a gallery, the crown gate, a gallery, a pavilion.
    pavilion(OUT.l, Z.t),
    gallery(inner.l, GATE.l, Z.t),
    ...crownGate(),
    gallery(GATE.r, inner.r, Z.t),
    pavilion(inner.r, Z.t),
    // The left and the right side: a gallery, a pavilion on the cross path, a gallery.
    ...[OUT.l, inner.r].flatMap((l) => [gallery(l, l + PAVILION.w, 518, 20), pavilion(l, 638), gallery(l, l + PAVILION.w, 728, 20)]),
    // The bottom side, with its two openings.
    pavilion(OUT.l, OUT.b),
    gallery(inner.l, 170, OUT.b),
    gallery(210, 330, OUT.b),
    gallery(370, inner.r, OUT.b),
    pavilion(inner.r, OUT.b),
  ];
}

// ---- Blocks of town houses ---------------------------------------------------------
// Rows of different widths, a little out of line, each front toward the camera.
type Block = [left: number, top: number, right: number, bottom: number][];

const BLOCKS: Block[] = [
  // West of the Theaterplatz.
  [[24, 150, 92, 198]],
  [[24, 284, 84, 330]],
  // Between the tram and the Neumarkt: three rows, two houses with a lane of 36 between them.
  [[600, 158, 700, 206]],
  [[736, 160, 790, 204]],
  [[600, 262, 660, 306]],
  [[696, 258, 790, 306]],
  [[600, 360, 696, 408]],
  [[732, 364, 790, 408]],
  // East of the Neumarkt.
  [[1112, 158, 1172, 204]],
  [[1108, 260, 1172, 306]],
  [[1112, 362, 1172, 408]],
  // East of the Altmarkt.
  [[1040, 464, 1112, 512], [1112, 464, 1172, 512]],
  [[1044, 566, 1172, 612]],
  [[1040, 668, 1098, 716], [1098, 668, 1172, 716]],
  [[1040, 770, 1136, 818]],
  // South of the tram street.
  [[30, 1036, 130, 1088]],
  [[170, 1046, 262, 1098], [262, 1050, 330, 1098]],
  [[370, 1030, 468, 1082]],
  [[612, 1046, 704, 1098]],
  [[736, 1042, 850, 1090], [850, 1042, 930, 1090]],
  [[972, 1046, 1050, 1098]],
  [[1090, 1040, 1172, 1090]],
];

function houses(): PartSpec[] {
  return BLOCKS.flatMap((b) => b.map(([l, t, r, btm]) => box('townHouse', l, t, r, btm, HOUSE_RISE)));
}

// ---- Sidewalks and roadways ----------------------------------------------------------
// Slabs lie round the houses, the plazas, and the Zwinger, along the tram streets, and on both
// banks of the river. What is left of the base is the cobblestone of the roadways.
const HOUSE_WALK = 12;
/** Half the width of a tram street with its sidewalks, and of its roadway. */
const TRAM_WALK = 52;
const TRAM_ROADWAY = 28;

const SIDEWALKS = [
  line(70 + 2 * 12, ...ELBE_COURSE),
  line(2 * TRAM_WALK, ...TRAM_H_COURSE),
  line(2 * TRAM_WALK, ...TRAM_V_COURSE),
  ...BLOCKS.map((b) => {
    const top = Math.min(...b.map((house) => house[1]));
    const bottom = Math.max(...b.map((house) => house[3]));
    return rect(b[0]![0] - HOUSE_WALK, top - HOUSE_WALK, b[b.length - 1]![2] + HOUSE_WALK, bottom + HOUSE_WALK);
  }),
  // Between the tram street and the houses south of it.
  rect(470, 1020, 500, 1091),
  rect(585, 1020, 610, 1107),
  // Between the tram street and the houses east of the Altmarkt.
  rect(1028, 770, 1184, 905),
  // The terrace along the river, and the walk along the far bank.
  rect(0, 90, 1200, 150),
  rect(0, 1080, 1200, 1112),
  // Round the Neumarkt, the Theaterplatz, and the Altmarkt.
  rect(788, 113, 1112, 417),
  rect(90, 118, 495, 420),
  rect(582, 442, 1008, 905),
  // The Zwinger, out to the tram streets.
  rect(48, 408, 495, 895),
];

/** The roadways. They cut through the sidewalks where one street opens into another. */
const ROADWAYS = [
  line(2 * TRAM_ROADWAY, ...TRAM_H_COURSE),
  line(2 * TRAM_ROADWAY, ...TRAM_V_COURSE),
  // Between the Neumarkt and the Altmarkt, and east of the Altmarkt.
  rect(540, 417, 1028, 442),
  rect(1008, 417, 1028, 930),
  // West of the Zwinger, through the left edge.
  rect(1184, 150, 1200, 910),
  rect(0, 150, 12, 910),
  rect(0, 339, 48, 910),
  // The lane behind the south houses.
  rect(470, 986, 540, 1020),
  rect(540, 990, 612, 1020),
];

/** The width at each side of a bridge: the wall and the sidewalk. The roadway is in the middle. */
const BRIDGE_WALK = 15;
/** The three bridges, by their left and right sides. The one in the middle carries the tram. */
const BRIDGES = ([[240, 300], [500, 580], [910, 970]] as const).map(
  ([left, right]): Bridge => ({ look: 'stone', left, top: 8, right, bottom: 112, ledge: BRIDGE_WALK }),
);

/** The fountains in the lawns of the Zwinger. */
const FOUNTAINS = [{ x: 196, y: 556 }, { x: 344, y: 556 }, { x: 196, y: 704 }, { x: 344, y: 704 }];

// ---- Ground -------------------------------------------------------------------------
const ground: GroundArea[] = [
  // The far bank at the lower edge, and the corner of the top edge: open snow.
  { kind: 'snow', shape: rect(0, 1112, 1200, 1200) },
  { kind: 'snow', shape: rect(0, 0, 1200, 16) },
  ...SIDEWALKS.map((shape): GroundArea => ({ kind: 'sidewalk', shape })),
  ...ROADWAYS.map((shape): GroundArea => ({ kind: 'cobble', shape })),
  { kind: 'water', shape: line(70, ...ELBE_COURSE) },
  // The bridges lie on the water: the last area at a point decides.
  ...BRIDGES.flatMap(({ left, top, right, bottom }): GroundArea[] => [
    { kind: 'sidewalk', shape: rect(left, top, right, bottom) },
    { kind: 'cobble', shape: rect(left + BRIDGE_WALK, top, right - BRIDGE_WALK, bottom) },
  ]),
  { kind: 'square', shape: NEUMARKT },
  { kind: 'square', shape: THEATERPLATZ },
  { kind: 'square', shape: ALTMARKT },
  // The yard of the Zwinger: a cross of paths, four lawns, four fountains.
  { kind: 'sidewalk', shape: rect(Z.l, Z.t, Z.r, Z.b) },
  { kind: 'lawn', shape: rect(122, 484, 246, 606) },
  { kind: 'lawn', shape: rect(294, 484, 418, 606) },
  { kind: 'lawn', shape: rect(122, 654, 246, 776) },
  { kind: 'lawn', shape: rect(294, 654, 418, 776) },
  { kind: 'square', shape: rect(254, Z.t, 286, Z.b) },
  { kind: 'square', shape: rect(OUT.l + PAVILION.w, 614, OUT.r - PAVILION.w, 646) },
  // Each fountain has a rim of stone.
  ...FOUNTAINS.flatMap(({ x, y }): GroundArea[] => [
    { kind: 'stone', shape: circle(x, y, 20) },
    { kind: 'water', shape: circle(x, y, 16) },
  ]),
  // The rails run over the bridge and over the far bank.
  { kind: 'tram', shape: line(10, ...TRAM_H_COURSE) },
  { kind: 'tram', shape: line(10, ...TRAM_V_COURSE) },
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
  [108, 118], [200, 118], [330, 118], [440, 118], [650, 118], [760, 118], [860, 118], [1010, 118], [1090, 118],
  // The Neumarkt, round the Frauenkirche.
  [830, 150], [1070, 150], [830, 380], [1070, 380], [940, 385], [845, 265], [1035, 265], [940, 160],
  // The Theaterplatz, and the street in front of the crown gate.
  [120, 150], [420, 150], [140, 370], [400, 370], [190, 300], [350, 300], [218, 374], [322, 374],
  // The street west of the tram, and the one between the squares.
  [475, 200], [475, 318], [690, 440], [900, 435],
  // The Altmarkt.
  [612, 616], [988, 616], [800, 475], [640, 850], [710, 850], [890, 850],
  // The streets east of the Altmarkt, and the lanes of the south.
  [1020, 560], [1020, 710], [1156, 800], [150, 976], [350, 976], [665, 976], [950, 976], [1070, 976],
  // The embankment.
  [100, 1140], [300, 1140], [440, 1140], [640, 1140], [800, 1140], [1000, 1140], [1130, 1140],
];

/** The Christmas trees between the side buildings of the Zwinger: two in each piece of open ground. */
const TREES: [number, number][] = [462, 543, 671, 746].flatMap((y) =>
  [OUT.l + 12, OUT.l + 42, OUT.r - 42, OUT.r - 12].map((x): [number, number] => [x, y]),
);

const obstacles: ObstacleSpec[] = [
  ...LAMPS.map(([x, y]): ObstacleSpec => ({ kind: 'tall', x, y })),
  ...TREES.map(([x, y]): ObstacleSpec => ({ kind: 'tall', look: 'tree', x, y })),
];

/** A batch of market crates: four in a circle of 14. */
function crates(x: number, y: number, seed: number): ObstacleRegion {
  return { kind: 'branch', shape: circle(x, y, 14), count: 4, seed, gap: 1 };
}

const regions: ObstacleRegion[] = [
  // At the ends of the rows of stalls.
  crates(630, 500, 41),
  crates(972, 500, 42),
  crates(630, 666, 43),
  crates(960, 606, 44),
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
  shrines: { survival: { x: 420, y: 280 }, battle: { x: 1000, y: 400 } },
  ground,
  bridges: BRIDGES,
  fountains: FOUNTAINS,
  parts,
  obstacles,
  regions,
  roads: [],
  details: dresdenStory,
  garlands,
  night: true,
};
