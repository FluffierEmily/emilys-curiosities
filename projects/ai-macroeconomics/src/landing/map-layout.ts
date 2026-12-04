// Fixed geometry for the policy map canvas: node positions, flow routes and label anchors.
import type { NodeId } from './content';

export type Pt = readonly [number, number];

/** Natural canvas size in CSS pixels. The canvas never scales; it scrolls. */
export const MAP_W = 1820;
export const MAP_H = 900;

/** Every node card is the same size, centred on its position. */
export const CARD_W = 200;
export const CARD_H = 64;

/** The reservoir (Abundance account) drawn as a soft pool. */
export const LAKE = { cx: 960, cy: 450, rx: 170, ry: 118 } as const;

/**
 * Columns, left to right: supply support (P6) → funding sources → reservoir →
 * dividend (with guardrails above) → households and firms (with their supports above/below).
 * Two outer lanes carry the long rule (P3→P4) along the top and the share levy (FIRMS→P2) along the bottom.
 */
export const NODE_POS: Record<NodeId, Pt> = {
  P6: [150, 330],
  P3: [440, 170],
  P7: [440, 360],
  P5: [440, 550],
  P2: [440, 740],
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

/** One route per entry in content.flows, keyed `${from}>${to}`. */
export const ROUTES: Record<string, Route> = {
  // funding streams into the reservoir
  'P3>ACCOUNT': { start: [540, 170], segs: [C(660, 170, 730, 360, 830, 400)], at: [0, 0.45], main: true },
  'P7>ACCOUNT': { start: [540, 360], segs: [C(640, 360, 720, 430, 815, 440)], at: [0, 0.45], main: true, later: true },
  'P5>ACCOUNT': { start: [540, 550], segs: [C(640, 550, 720, 475, 815, 465)], at: [0, 0.45], main: true },
  'P2>ACCOUNT': { start: [540, 740], segs: [C(680, 740, 770, 600, 850, 530)], at: [0, 0.42], main: true },
  // reservoir out to the dividend, and on to households
  'ACCOUNT>P1': { start: [1110, 450], segs: [L(1266, 450)], at: [0, 0.58], main: true },
  'P1>HOUSEHOLDS': { start: [1370, 482], segs: [C(1370, 600, 1420, 650, 1536, 650)], at: [0, 0.6], main: true },
  'P9>P1': { start: [1370, 232], segs: [L(1370, 414)], at: [0, 0.5] },
  'P8>HOUSEHOLDS': { start: [1640, 768], segs: [L(1640, 686)], at: [0, 0.5] },
  // the household ↔ firm loop
  'HOUSEHOLDS>FIRMS': { start: [1600, 618], segs: [L(1600, 366)], at: [0, 0.667] },
  'FIRMS>HOUSEHOLDS': { start: [1680, 362], segs: [L(1680, 614)], at: [0, 0.667] },
  'P4>FIRMS': { start: [1640, 162], segs: [L(1640, 294)], at: [0, 0.5] },
  // outer lanes
  'P3>P4': {
    start: [440, 138],
    segs: [L(440, 90), C(440, 70, 452, 60, 475, 60), L(1490, 60), C(1515, 60, 1515, 130, 1536, 130)],
    at: [2, 0.478],
  },
  'FIRMS>P2': {
    start: [1740, 330],
    segs: [C(1770, 330, 1785, 345, 1785, 375), L(1785, 840), C(1785, 860, 1770, 870, 1750, 870), L(470, 870), C(452, 870, 440, 860, 440, 845), L(440, 776)],
    at: [3, 0.508],
  },
  'P6>P5': { start: [150, 362], segs: [L(150, 520), C(150, 540, 160, 550, 180, 550), L(336, 550)], at: [0, 0.53] },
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
