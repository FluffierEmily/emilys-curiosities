// Fixed geometry for the Dignity Guarantee map canvas: node positions and flow routes.
import { C, cardEdges, L, type MapLayout, type Pt, type Route } from '../landing/map-geometry';
import type { NodeId } from './content';

/** Natural canvas size in CSS pixels. */
const MAP_W = 1900;
const MAP_H = 1040;

/** Every node card is the same size, centred on its position. */
const CARD_W = 236;
const CARD_H = 72;

/** The reservoir (the dignity account) drawn as a soft pool. */
const LAKE = { cx: 620, cy: 460, rx: 160, ry: 118 } as const;

/**
 * Columns, left to right: revenue (N10, N11) and the housing supply side (N12, N13) → the dignity account,
 * with the no-slum rules (N5) and the builder (N4) below it → what the account pays for (N1, N6, N7, N8, N3)
 * → the payment rails (N2) and every resident, with their rights (N9) below.
 */
const NODE_POS: Record<NodeId, Pt> = {
  N10: [210, 330],
  N11: [210, 580],
  N12: [210, 780],
  N13: [210, 960],
  ACCOUNT: [LAKE.cx, LAKE.cy],
  N5: [680, 780],
  N4: [620, 960],
  N1: [1060, 150],
  N6: [1060, 350],
  N7: [1060, 545],
  N8: [1060, 740],
  N3: [1060, 960],
  N2: [1440, 150],
  PEOPLE: [1700, 545],
  N9: [1740, 880],
};

/** Arrowheads stop GAP short of the card they point at. */
const GAP = 4;
const { X, Y, left, right, top, bottom } = cardEdges(NODE_POS, CARD_W, CARD_H);
const SERVICES_IN = left('N1') - GAP;
const PEOPLE_IN = left('PEOPLE') - GAP;

/** One route per entry in content.flows, keyed `${from}>${to}`. */
const ROUTES: Record<string, Route> = {
  // revenue pours into the reservoir
  'N10>ACCOUNT': { start: [right('N10'), Y('N10')], segs: [C(420, 330, 440, 420, 485, 440)], at: [0, 0.6], main: true },
  'N11>ACCOUNT': { start: [right('N11'), Y('N11')], segs: [C(420, 580, 440, 500, 485, 480)], at: [0, 0.5], main: true },
  // the reservoir pays out to the cash floor and the services
  'ACCOUNT>N1': { start: [700, 380], segs: [C(760, 200, 860, Y('N1'), SERVICES_IN, Y('N1'))], at: [0, 0.5], main: true },
  'ACCOUNT>N6': { start: [760, 420], segs: [C(840, 380, 870, Y('N6'), SERVICES_IN, Y('N6'))], at: [0, 0.5], main: true },
  'ACCOUNT>N7': { start: [780, 470], segs: [C(840, 500, 880, Y('N7'), SERVICES_IN, Y('N7'))], at: [0, 0.5], main: true },
  'ACCOUNT>N8': { start: [775, 505], segs: [C(860, 540, 880, Y('N8'), SERVICES_IN, Y('N8'))], at: [0, 0.5], main: true },
  'ACCOUNT>N3': {
    start: [690, 565],
    segs: [C(760, 640, 840, 700, 840, 780), L(840, 900), C(840, 935, 860, Y('N3') - 15, SERVICES_IN, Y('N3') - 15)],
    at: [1, 0.55],
    main: true,
  },
  // the cash floor goes out through the payment rails
  'N1>N2': { start: [right('N1'), Y('N1')], segs: [L(left('N2') - GAP, Y('N2'))], at: [0, 0.5], main: true },
  'N2>PEOPLE': { start: [right('N2'), Y('N2')], segs: [C(1640, Y('N2'), 1660, 300, 1660, top('PEOPLE') - GAP)], at: [0, 0.5], main: true },
  // services reach every household
  'N6>PEOPLE': { start: [right('N6'), Y('N6')], segs: [C(1400, Y('N6'), 1460, Y('PEOPLE') - 28, PEOPLE_IN, Y('PEOPLE') - 28)], at: [0, 0.35] },
  'N7>PEOPLE': { start: [right('N7'), Y('N7')], segs: [L(PEOPLE_IN, Y('PEOPLE'))], at: [0, 0.45] },
  'N8>PEOPLE': { start: [right('N8'), Y('N8')], segs: [C(1400, Y('N8'), 1460, Y('PEOPLE') + 28, PEOPLE_IN, Y('PEOPLE') + 28)], at: [0, 0.35] },
  'N3>PEOPLE': { start: [right('N3'), Y('N3')], segs: [C(1450, Y('N3'), 1660, 880, 1660, bottom('PEOPLE') + GAP)], at: [0, 0.3] },
  // homes come from the builder, which the rules, the land supply and the corps feed
  'N4>N3': { start: [right('N4'), Y('N4') + 15], segs: [L(left('N3') - GAP, Y('N3') + 15)], at: [0, 0.5] },
  'N5>N4': { start: [X('N5'), bottom('N5')], segs: [L(X('N5'), top('N4') - GAP)], at: [0, 0.5] },
  'N12>N4': { start: [right('N12'), Y('N12')], segs: [C(440, Y('N12'), 520, 820, 520, top('N4') - GAP)], at: [0, 0.4] },
  'N13>N4': { start: [right('N13'), Y('N13')], segs: [L(left('N4') - GAP, Y('N4'))], at: [0, 0.5] },
  // rights around the households
  'N9>PEOPLE': { start: [X('N9'), top('N9')], segs: [L(X('N9'), bottom('PEOPLE') + GAP)], at: [0, 0.35] },
};

export const layout: MapLayout = { width: MAP_W, height: MAP_H, cardW: CARD_W, cardH: CARD_H, lake: LAKE, reservoir: 'ACCOUNT', pos: NODE_POS, routes: ROUTES };
