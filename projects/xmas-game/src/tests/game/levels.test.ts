// @vitest-environment node
import { LEVELS } from '../../game/levels/index.ts';
import {
  blob,
  blobPoints,
  ARRIVAL_CLEAR,
  EDGE_MARGIN,
  LEVEL_SIZE,
  MAX_SOLID_SHARE,
  MIN_GAP,
  OBSTACLE_PART_GAP,
  PORTAL_CLEAR,
  PORTAL_MIN_DISTANCE,
  ICE_NONE,
  ICE_THICK,
  ICE_THIN,
  REACH_SHARE,
  cellOf,
  clearance,
  expandLevel,
  floodReach,
  groundAt,
  iceMap,
  inShape,
  isFree,
  partDistance,
  partGap,
  partOverlap,
  rect,
  roadDistance,
  shapeBounds,
  shapeDistance,
  thinIceShare,
  wrapDelta,
  wrapDistance,
} from '../../game/levels/level.ts';
import type { ExpandedLevel, Level } from '../../game/levels/level.ts';
import type { Part } from '../../game/types.ts';

const levels = Object.values(LEVELS).map((l) => expandLevel(l!));

/** True when a part touches the edge on `side` and a solid part touches the opposite edge with the same span. */
function meetsItself(e: ExpandedLevel, p: Part, side: 'left' | 'right' | 'top' | 'bottom'): boolean {
  const lo = (q: Part) => (side === 'left' || side === 'right' ? q.x - q.halfW : q.y - q.halfH);
  const hi = (q: Part) => (side === 'left' || side === 'right' ? q.x + q.halfW : q.y + q.halfH);
  const spanLo = (q: Part) => (side === 'left' || side === 'right' ? q.y - q.halfH : q.x - q.halfW);
  const spanHi = (q: Part) => (side === 'left' || side === 'right' ? q.y + q.halfH : q.x + q.halfW);
  const atLow = side === 'left' || side === 'top';
  if (atLow ? lo(p) !== 0 : hi(p) !== LEVEL_SIZE) return false;
  return e.parts.some(
    (q) =>
      q.solid &&
      (atLow ? hi(q) === LEVEL_SIZE : lo(q) === 0) &&
      spanLo(q) === spanLo(p) &&
      spanHi(q) === spanHi(p),
  );
}

describe.each(levels.map((e) => [e.biome, e] as const))('the level of %s', (_name, e) => {
  it('fills every region to its count', () => {
    expect(e.shortfalls).toEqual([]);
  });

  it('1: keeps everything inside the level and away from the edges, unless a part meets itself', () => {
    for (const p of e.parts) {
      expect(p.x - p.halfW, p.id).toBeGreaterThanOrEqual(0);
      expect(p.y - p.halfH, p.id).toBeGreaterThanOrEqual(0);
      expect(p.x + p.halfW, p.id).toBeLessThanOrEqual(LEVEL_SIZE);
      expect(p.y + p.halfH, p.id).toBeLessThanOrEqual(LEVEL_SIZE);
      if (!p.solid) continue;
      const near = {
        left: p.x - p.halfW < EDGE_MARGIN,
        right: p.x + p.halfW > LEVEL_SIZE - EDGE_MARGIN,
        top: p.y - p.halfH < EDGE_MARGIN,
        bottom: p.y + p.halfH > LEVEL_SIZE - EDGE_MARGIN,
      };
      for (const side of ['left', 'right', 'top', 'bottom'] as const) {
        if (near[side]) expect(meetsItself(e, p, side), `${p.id} at the ${side} edge`).toBe(true);
      }
    }
    for (const o of e.obstacles) {
      expect(Math.min(o.x, o.y, LEVEL_SIZE - o.x, LEVEL_SIZE - o.y) - o.radius, o.id).toBeGreaterThanOrEqual(EDGE_MARGIN);
    }
    for (const s of [e.arrive, e.portal]) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThan(LEVEL_SIZE);
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeLessThan(LEVEL_SIZE);
    }
  });

  it('2: has no two solid parts that overlap, and every gap is 0 or at least 28', () => {
    const solids = e.parts.filter((p) => p.solid);
    for (let i = 0; i < solids.length; i++) {
      for (let j = i + 1; j < solids.length; j++) {
        const a = solids[i]!;
        const b = solids[j]!;
        expect(partOverlap(a, b), `${a.id} and ${b.id} overlap`).toBe(0);
        const gap = partGap(a, b);
        if (gap > 0) expect(gap, `gap of ${a.id} and ${b.id}`).toBeGreaterThanOrEqual(MIN_GAP);
      }
    }
  });

  it('3: has no obstacle inside or within 4 of a solid part, or on a road', () => {
    for (const o of e.obstacles) {
      for (const p of e.parts) {
        if (p.solid) expect(partDistance(p, o.x, o.y) - o.radius, `${o.id} by ${p.id}`).toBeGreaterThanOrEqual(OBSTACLE_PART_GAP);
      }
      for (const r of e.roads) expect(roadDistance(r, o.x, o.y) - o.radius, `${o.id} on a road`).toBeGreaterThan(0);
    }
  });

  it('4: has nothing solid and no obstacle within 70 of the arrival', () => {
    const { x, y } = e.arrive;
    for (const p of e.parts) if (p.solid) expect(partDistance(p, x, y), p.id).toBeGreaterThanOrEqual(ARRIVAL_CLEAR);
    for (const o of e.obstacles) expect(wrapDistance(o.x, o.y, x, y) - o.radius, o.id).toBeGreaterThanOrEqual(ARRIVAL_CLEAR);
  });

  it('5: opens the portal on free ground, at least 400 from the arrival round the wrap', () => {
    expect(clearance(e, e.portal.x, e.portal.y)).toBeGreaterThanOrEqual(PORTAL_CLEAR);
    expect(wrapDistance(e.arrive.x, e.arrive.y, e.portal.x, e.portal.y)).toBeGreaterThanOrEqual(PORTAL_MIN_DISTANCE);
  });

  it('6: lets her reach the portal and at least 80% of the open ground', () => {
    const reach = floodReach(e);
    expect(reach.reached[cellOf(e.arrive.x, e.arrive.y)]).toBe(1);
    expect(reach.reached[cellOf(e.portal.x, e.portal.y)]).toBe(1);
    const open = reach.open.reduce((a, v) => a + v, 0);
    const reached = reach.reached.reduce((a, v) => a + v, 0);
    expect(reached / open).toBeGreaterThanOrEqual(REACH_SHARE);
  });

  it('7: covers at most 25% of the level with solid parts that rise', () => {
    const area = e.parts.filter((p) => p.solid && p.rise > 0).reduce((a, p) => a + 4 * p.halfW * p.halfH, 0);
    expect(area / (LEVEL_SIZE * LEVEL_SIZE)).toBeLessThanOrEqual(MAX_SOLID_SHARE);
  });

  it('8: has roads whose ends are on opposite edges at the same place, or that close', () => {
    for (const road of e.roads) {
      const a = road.points[0]!;
      const b = road.points[road.points.length - 1]!;
      const closed = Math.hypot(a[0] - b[0], a[1] - b[1]) <= 1;
      const across = a[0] <= 0 && b[0] >= LEVEL_SIZE || b[0] <= 0 && a[0] >= LEVEL_SIZE;
      const down = a[1] <= 0 && b[1] >= LEVEL_SIZE || b[1] <= 0 && a[1] >= LEVEL_SIZE;
      const matches = (across && Math.abs(a[1] - b[1]) <= 1) || (down && Math.abs(a[0] - b[0]) <= 1);
      expect(closed || matches, `road from ${a} to ${b}`).toBe(true);
    }
  });

  it('9: has thin ice on 65% to 75% of its ice, when it has thin ice', () => {
    if (e.base !== 'thinIce' && !e.ground.some((g) => g.kind === 'thinIce')) return;
    const share = thinIceShare(e);
    expect(share).toBeGreaterThanOrEqual(0.65);
    expect(share).toBeLessThanOrEqual(0.75);
  });
});

/** A small level with the given ground, no parts, and one road. */
function small(base: Level['base'], ground: Level['ground'], roads: Level['roads'] = []): ExpandedLevel {
  return expandLevel({ biome: 'forest', base, arrive: { x: 100, y: 100 }, portal: { x: 800, y: 800 }, ground, parts: [], obstacles: [], regions: [], roads });
}

describe('ground of a level', () => {
  it('blocks on water, and the last ground area decides', () => {
    const lake = small('snow', [{ kind: 'water', shape: rect(200, 200, 400, 400) }]);
    expect(groundAt(lake, 300, 300)).toBe('water');
    expect(isFree(lake, 300, 300)).toBe(false);
    expect(isFree(lake, 500, 500)).toBe(true);
    const bridge = small('snow', [
      { kind: 'water', shape: rect(200, 200, 400, 400) },
      { kind: 'stone', shape: rect(250, 250, 350, 350) },
    ]);
    expect(groundAt(bridge, 300, 300)).toBe('stone');
    expect(isFree(bridge, 300, 300)).toBe(true);
    expect(groundAt(bridge, 220, 220)).toBe('water');
  });

  it('puts a road on the ground and measures the distance along its path', () => {
    const e2 = small('snow', [], [{ points: [[-20, 600], [600, 700], [1220, 600]], width: 40, weight: 1 }]);
    expect(groundAt(e2, 600, 700)).toBe('road');
    expect(roadDistance(e2.roads[0]!, 1100, 640)).toBeLessThan(30);
    expect(roadDistance(e2.roads[0]!, 300, 100)).toBeGreaterThan(300);
  });

  it('writes the ice map in codes', () => {
    const e2 = small('snow', [
      { kind: 'ice', shape: rect(0, 0, 80, 80) },
      { kind: 'thinIce', shape: rect(40, 0, 80, 80) },
    ]);
    const map = iceMap(e2);
    expect(map).toHaveLength(150 * 150);
    expect(map[0]).toBe(ICE_THICK);
    expect(map[7]).toBe(ICE_THIN);
    expect(map[10 * 150 + 20]).toBe(ICE_NONE);
    expect(thinIceShare(e2)).toBeCloseTo(0.5);
  });
});

describe('a blob', () => {
  it('has points inside and outside, and its bounds hold every point of it', () => {
    for (const [stretch, turn] of [[1, 0], [2, 0.7], [1.6, 2.4]] as const) {
      const b = blob(300, 400, 40, 5, stretch, turn);
      expect(inShape(b, 300, 400)).toBe(true);
      expect(inShape(b, 300 + 40 * stretch * 1.5 + 20, 400)).toBe(false);
      expect(shapeDistance(b, 300 + 40 * stretch * 1.5 + 20, 400)).toBeGreaterThan(0);
      const [l, t, r, d] = shapeBounds(b);
      if (b.type !== 'blob') throw new Error('not a blob');
      const pts = blobPoints(b, 360);
      for (let i = 0; i < pts.length; i += 2) {
        expect(pts[i]!).toBeGreaterThanOrEqual(l);
        expect(pts[i]!).toBeLessThanOrEqual(r);
        expect(pts[i + 1]!).toBeGreaterThanOrEqual(t);
        expect(pts[i + 1]!).toBeLessThanOrEqual(d);
      }
    }
  });
});

describe('the helpers of a level', () => {
  it('measures the shortest way round the wrap', () => {
    expect(wrapDelta(10, 1190)).toBe(-20);
    expect(wrapDelta(1190, 10)).toBe(20);
    expect(wrapDistance(5, 5, 1195, 1195)).toBeCloseTo(Math.SQRT2 * 10);
  });

  it('expands a level once', () => {
    const level = Object.values(LEVELS)[0]!;
    expect(expandLevel(level)).toBe(expandLevel(level));
  });
});
