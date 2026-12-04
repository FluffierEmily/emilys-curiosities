// Fixed geometry for the policy map canvas: node positions, flow routes and label anchors.
import type { NodeId } from './content';

export type Pt = readonly [number, number];

/** Natural canvas size in CSS pixels. The canvas never scales; it scrolls. */
export const MAP_W = 1820;
export const MAP_H = 900;

/** Every node card is the same size, centred on its position. Sized for 15px names on two lines. */
export const CARD_W = 236;
export const CARD_H = 72;

/** The reservoir (Abundance account) drawn as a soft pool. */
export const LAKE = { cx: 960, cy: 450, rx: 170, ry: 118 } as const;

/**
 * Columns, left to right: supply support (P6) → funding sources → reservoir →
 * dividend (with guardrails above) → households and firms (with their supports above/below).
 * Two outer lanes carry the long rule (P3→P4) along the top and the share levy (FIRMS→P2) along the bottom.
 */
export const NODE_POS: Record<NodeId, Pt> = {
  P6: [150, 330],
  P3: [420, 170],
  P7: [420, 360],
  P5: [420, 550],
  P2: [420, 740],
  ACCOUNT: [LAKE.cx, LAKE.cy],
  P9: [1370, 200],
  P1: [1370, 450],
  P4: [1640, 130],
  FIRMS: [1640, 330],
  HOUSEHOLDS: [1640, 650],
  P8: [1640, 800],
};

type Seg = { L: Pt } | { C: readonly [Pt, Pt, Pt] };

export type Route = {
  start: Pt;
  segs: Seg[];
  /** Where the flow's label sits: a segment index and a position 0–1 along it. */
  at: [number, number];
  /** Money streams into or out of the reservoir are drawn wider. */
  main?: boolean;
  /** A flow that only starts later (drawn broken). */
  later?: boolean;
};

const L = (x: number, y: number): Seg => ({ L: [x, y] });
const C = (x1: number, y1: number, x2: number, y2: number, x: number, y: number): Seg => ({ C: [[x1, y1], [x2, y2], [x, y]] });

/** Card edges, so routes follow the card size. Arrowheads stop GAP short of the card they point at. */
const GAP = 4;
const X = (id: NodeId) => NODE_POS[id][0];
const Y = (id: NodeId) => NODE_POS[id][1];
const left = (id: NodeId) => X(id) - CARD_W / 2;
const right = (id: NodeId) => X(id) + CARD_W / 2;
const top = (id: NodeId) => Y(id) - CARD_H / 2;
const bottom = (id: NodeId) => Y(id) + CARD_H / 2;

/** One route per entry in content.flows, keyed `${from}>${to}`. */
export const ROUTES: Record<string, Route> = {
  // funding streams into the reservoir
  'P3>ACCOUNT': { start: [right('P3'), Y('P3')], segs: [C(670, 170, 730, 360, 830, 400)], at: [0, 0.5], main: true },
  'P7>ACCOUNT': { start: [right('P7'), Y('P7')], segs: [C(650, 360, 720, 430, 815, 440)], at: [0, 0.5], main: true, later: true },
  'P5>ACCOUNT': { start: [right('P5'), Y('P5')], segs: [C(650, 550, 720, 475, 815, 465)], at: [0, 0.56], main: true },
  'P2>ACCOUNT': { start: [right('P2'), Y('P2')], segs: [C(690, 740, 770, 600, 850, 530)], at: [0, 0.45], main: true },
  // reservoir out to the dividend, and on to households
  'ACCOUNT>P1': { start: [1110, Y('P1')], segs: [L(left('P1') - GAP, Y('P1'))], at: [0, 0.45], main: true },
  'P1>HOUSEHOLDS': { start: [X('P1'), bottom('P1')], segs: [C(X('P1'), 600, 1420, Y('HOUSEHOLDS'), left('HOUSEHOLDS') - GAP, Y('HOUSEHOLDS'))], at: [0, 0.55], main: true },
  'P9>P1': { start: [X('P9'), bottom('P9')], segs: [L(X('P1'), top('P1') - GAP)], at: [0, 0.5] },
  'P8>HOUSEHOLDS': { start: [X('P8'), top('P8')], segs: [L(X('HOUSEHOLDS'), bottom('HOUSEHOLDS') + GAP)], at: [0, 0.5] },
  // the household ↔ firm loop
  'HOUSEHOLDS>FIRMS': { start: [X('FIRMS') - 40, top('HOUSEHOLDS')], segs: [L(X('FIRMS') - 40, bottom('FIRMS') + GAP)], at: [0, 0.667] },
  'FIRMS>HOUSEHOLDS': { start: [X('FIRMS') + 40, bottom('FIRMS')], segs: [L(X('FIRMS') + 40, top('HOUSEHOLDS') - GAP)], at: [0, 0.667] },
  'P4>FIRMS': { start: [X('P4'), bottom('P4')], segs: [L(X('FIRMS'), top('FIRMS') - GAP)], at: [0, 0.5] },
  // outer lanes
  'P3>P4': {
    start: [X('P3'), top('P3')],
    segs: [L(X('P3'), 90), C(X('P3'), 70, X('P3') + 12, 60, X('P3') + 35, 60), L(left('P4') - 40, 60), C(left('P4') - 18, 60, left('P4') - 18, Y('P4'), left('P4') - GAP, Y('P4'))],
    at: [2, 0.47],
  },
  'FIRMS>P2': {
    start: [right('FIRMS'), Y('FIRMS')],
    segs: [
      C(1775, Y('FIRMS'), 1790, 345, 1790, 375),
      L(1790, 840),
      C(1790, 860, 1775, 872, 1755, 872),
      L(X('P2') + 30, 872),
      C(X('P2') + 12, 872, X('P2'), 862, X('P2'), 847),
      L(X('P2'), bottom('P2') + GAP),
    ],
    at: [3, 0.5],
  },
  'P6>P5': { start: [X('P6'), bottom('P6')], segs: [L(X('P6'), 520), C(X('P6'), 540, X('P6') + 10, Y('P5'), X('P6') + 30, Y('P5')), L(left('P5') - GAP, Y('P5'))], at: [0, 0.5] },
};

export function routePath(r: Route): string {
  return [`M${r.start[0]} ${r.start[1]}`, ...r.segs.map((s) => ('L' in s ? `L${s.L[0]} ${s.L[1]}` : `C${s.C.flat().join(' ')}`))].join(' ');
}

/** The point at `at` along a route, where its label is pinned. */
export function routeLabelPoint(r: Route): Pt {
  const [i, t] = r.at;
  let p0: Pt = r.start;
  for (let k = 0; k < i; k++) {
    const s = r.segs[k];
    p0 = 'L' in s ? s.L : s.C[2];
  }
  const s = r.segs[i];
  if ('L' in s) return [p0[0] + (s.L[0] - p0[0]) * t, p0[1] + (s.L[1] - p0[1]) * t];
  const [p1, p2, p3] = s.C;
  const u = 1 - t;
  const f = (a: number, b: number, c: number, d: number) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
}
