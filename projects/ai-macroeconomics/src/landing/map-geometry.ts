// Shared geometry for a page's policy map: route segments, card edges, SVG paths and label anchors.
// The page supplies its own positions and routes (see dignity/map-layout.ts).

export type Pt = readonly [number, number];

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

export const L = (x: number, y: number): Seg => ({ L: [x, y] });
export const C = (x1: number, y1: number, x2: number, y2: number, x: number, y: number): Seg => ({ C: [[x1, y1], [x2, y2], [x, y]] });

/** Card centres and edges for a set of node positions, so routes follow the card size. */
export function cardEdges(pos: Record<string, Pt>, cardW: number, cardH: number) {
  const X = (id: string) => pos[id][0];
  const Y = (id: string) => pos[id][1];
  return {
    X,
    Y,
    left: (id: string) => X(id) - cardW / 2,
    right: (id: string) => X(id) + cardW / 2,
    top: (id: string) => Y(id) - cardH / 2,
    bottom: (id: string) => Y(id) + cardH / 2,
  };
}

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

/** The fixed geometry of one page's map canvas. The canvas is drawn at this natural size and scaled by the zoom. */
export type MapLayout = {
  width: number;
  height: number;
  /** Every node card is the same size, centred on its position. */
  cardW: number;
  cardH: number;
  /** The reservoir, drawn as a soft pool under the card named `reservoir`. */
  lake: { cx: number; cy: number; rx: number; ry: number };
  reservoir: string;
  pos: Record<string, Pt>;
  /** One route per flow, keyed `${from}>${to}`. */
  routes: Record<string, Route>;
};
