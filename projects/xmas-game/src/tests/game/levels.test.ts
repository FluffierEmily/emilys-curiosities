// @vitest-environment node
import { LEVELS } from '../../game/levels/index.ts';
import {
  ARRIVAL_CLEAR,
  EDGE_MARGIN,
  LEVEL_SIZE,
  MAX_SOLID_SHARE,
  MIN_GAP,
  OBSTACLE_PART_GAP,
  PORTAL_CLEAR,
  PORTAL_MIN_DISTANCE,
  REACH_SHARE,
  cellOf,
  clearance,
  expandLevel,
  floodReach,
  partDistance,
  partGap,
  partOverlap,
  roadDistance,
  wrapDelta,
  wrapDistance,
} from '../../game/levels/level.ts';
import type { ExpandedLevel } from '../../game/levels/level.ts';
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

  it('7: covers at most 25% of the level with solid parts', () => {
    const area = e.parts.filter((p) => p.solid).reduce((a, p) => a + 4 * p.halfW * p.halfH, 0);
    expect(area / (LEVEL_SIZE * LEVEL_SIZE)).toBeLessThanOrEqual(MAX_SOLID_SHARE);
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
