import { LOW_RADIUS } from '../tuning.ts';
import type { GroundKind, LawnKind } from '../types.ts';
import { blob, box, EDGE_MARGIN, groundAt, LEVEL_SIZE, line, MIN_GAP, OBSTACLE_PART_GAP, partDistance, partGap, partOverlap, rect, shapeBounds, shapeDistance } from './level.ts';
import type { GroundArea, LevelRoad, ObstacleSpec, PartSpec, Shape } from './level.ts';

// ---------------------------------------------------------------------------
// What stands and lies in the yards of the suburb: driveways, front walks, garden beds, fences
// with open gates, Christmas figures, and small patches of snow. A yard has no plan of its own:
// each thing has a few places to try, in order, and takes the first one that keeps the rules of
// a level. A thing that fits nowhere is left out. Only the fences are solid.
// ---------------------------------------------------------------------------

/** A home with what its yard is made from. */
export interface Lot {
  home: PartSpec;
  lawn: LawnKind;
  /** The yard, before anything lies on it. */
  yard: Shape;
  /** The middle of the street at the home, which says on which side it is. None for a home with no way for a car. */
  street?: [number, number];
}

/** What is there before the yards are filled. */
export interface Surroundings {
  lots: Lot[];
  parts: PartSpec[];
  obstacles: ObstacleSpec[];
  roads: LevelRoad[];
  /** The ground that lies over the yards. */
  over: GroundArea[];
  /** Places that no fence may come near. */
  open: Shape[];
}

const FENCE_D = 4;
const FENCE_RISE = 8;
const GATE_RISE = 12;
/** An open gate fills the smallest gap that the rules allow. */
const GATE_W = MIN_GAP;
/** How far the open leaf of a side gate reaches to the right. */
const LEAF_W = 11;
const DRIVE_W = 14;
const WALK_W = 7;
/** How far in front of a home its front walk runs. */
const WALK_OFF = 7;
const DECOR = { w: 20, d: 6, rise: 14 };
/** How far a fence stays from `open`. */
const OPEN_GAP = 12;
/** The ground that no fence may stand on. */
const PAVED = new Set<GroundKind>(['road', 'pavement', 'parking', 'path']);

const sides = (p: PartSpec) => ({ left: p.x - p.halfW, right: p.x + p.halfW, top: p.y - p.halfH, bottom: p.y + p.halfH });
/** The garage of a ranch is at the left end in every second style: the styles differ by 2 in width. */
const garageX = (p: PartSpec) => ((p.halfW - 34) % 2 === 0 ? p.x - p.halfW + 14 : p.x + p.halfW - 14);

/** Places from one end to the other, both included, `FENCE_D` apart. */
function steps(from: number, to: number): number[] {
  return [...Array.from({ length: Math.ceil((to - from) / FENCE_D) }, (_, i) => from + i * FENCE_D), to];
}

/** A strip of paving `width` wide along the axes through the points, with square ends and corners. */
function strip(width: number, ...points: [number, number][]): Shape[] {
  const h = width / 2;
  return points.slice(1).map(([bx, by], i) => {
    const [ax, ay] = points[i]!;
    // A corner is filled up to its outer side.
    const [from, to] = [i > 0 ? h : 0, i + 2 < points.length ? h : 0];
    const level = ay === by;
    const forward = level ? bx > ax : by > ay;
    const [lo, hi] = forward ? [from, to] : [to, from];
    return level ? rect(Math.min(ax, bx) - lo, ay - h, Math.max(ax, bx) + hi, ay + h) : rect(ax - h, Math.min(ay, by) - lo, ax + h, Math.max(ay, by) + hi);
  });
}

export function fillYards({ lots, parts: standing, obstacles, roads, over, open }: Surroundings): { ground: GroundArea[]; parts: PartSpec[] } {
  const base: GroundKind = 'snow';
  const streets = { base, ground: [...over, ...roads.map((r): GroundArea => ({ kind: 'road', shape: line(r.width, ...r.points) }))] };

  /** The point under the street that a way from (x, y) along an axis comes to, or null when it meets none. */
  const toStreet = (x: number, y: number, dx: number, dy: number): [number, number] | null => {
    for (let k = 0; k < 160; k += 4) if (groundAt(streets, x + dx * k, y + dy * k) === 'road') return [x + dx * (k + 14), y + dy * (k + 14)];
    return null;
  };

  /**
   * The driveway and the front walk of a home, from the first plan that comes to the street and
   * crosses no other home, no fence, and no mailbox. The front of every home is toward the camera.
   */
  const paving = ({ home, street }: Lot): Shape[] => {
    if (!street) return [];
    const s = sides(home);
    const [dx, dy] = [street[0] - home.x, street[1] - home.y];
    const garage = home.kind === 'ranch' ? garageX(home) : null;
    const door = garage === null ? home.x : home.x + (garage < home.x ? -2 : 2);
    const plans: (Shape[] | null)[] = [];
    if (Math.abs(dy) <= Math.abs(dx)) {
      const way = Math.sign(dx);
      for (const off of [WALK_OFF, WALK_OFF + 5, WALK_OFF + 10, 4]) {
        const end = toStreet(way < 0 ? s.left : s.right, s.bottom + off, way, 0);
        if (garage === null) plans.push(end && strip(WALK_W, [door, s.bottom], [door, s.bottom + off], end));
        else plans.push(end && strip(DRIVE_W, [garage - 9 * way, s.bottom + off], end));
      }
      // With a mailbox in the way of the walk: a driveway that ends at the side of the home.
      const side = way < 0 ? s.left : s.right;
      const end = toStreet(side, s.bottom - 8, way, 0);
      plans.push(end && strip(DRIVE_W, [side, s.bottom - 8], end));
    } else {
      const front = s.bottom + WALK_OFF;
      const walk = dy > 0 ? toStreet(door, s.bottom, 0, 1) : null;
      if (garage !== null && dy > 0) {
        const end = toStreet(garage, s.bottom, 0, 1);
        plans.push(end && [...strip(DRIVE_W, [garage, s.bottom], end), ...strip(WALK_W, [door, s.bottom], [door, front + 1], [garage, front + 1])]);
      }
      for (const x of [s.left - 10, s.right + 10]) {
        // Beside the home. With the street behind it, the way goes on round the corner to the front.
        const end = toStreet(x, home.y, 0, Math.sign(dy));
        if (dy > 0) plans.push(end && walk && [...strip(DRIVE_W, [x, home.y], end), ...strip(WALK_W, [door, s.bottom], walk)]);
        else if (garage !== null) plans.push(end && strip(DRIVE_W, end, [x, front], [garage + (x < garage ? 9 : -9), front]));
        else plans.push(end && [...strip(DRIVE_W, end, [x, front + WALK_W / 2]), ...strip(WALK_W, [door, s.bottom], [door, front], [x, front])]);
      }
      plans.push(walk && strip(WALK_W, [door, s.bottom], walk));
    }
    const clear = (shape: Shape): boolean => {
      const [left, top, right, bottom] = shapeBounds(shape);
      const area = box('fence', left, top, right, bottom, 0);
      return !standing.some((q) => q !== home && partGap(area, q) === 0) && !obstacles.some((o) => partDistance(area, o.x, o.y) < LOW_RADIUS);
    };
    return plans.find((plan) => plan?.every(clear)) ?? [];
  };

  const drives: GroundArea[] = lots.flatMap((lot) => paving(lot).map((shape): GroundArea => ({ kind: 'driveway', shape })));
  const beds: GroundArea[] = [];
  const snow: GroundArea[] = [];
  const parts: PartSpec[] = [];
  const lawns = lots.map((l): GroundArea => ({ kind: l.lawn, shape: l.yard }));
  /** All ground in the order that it is drawn, without the lawns. It grows with each bed. */
  const laid: GroundArea[] = [...drives, ...streets.ground];
  const homes = lots.map((l) => l.home);

  /** The roads with the strip beside them that no fence may stand on. */
  const wideRoads = roads.map((r): GroundArea => ({ kind: 'road', shape: line(r.width + 16, ...r.points) }));

  /** Whether a fence may stand there by the rules of a level. */
  const stands = (p: PartSpec): boolean => {
    const s = sides(p);
    if (s.left < EDGE_MARGIN || s.top < EDGE_MARGIN || s.right > LEVEL_SIZE - EDGE_MARGIN || s.bottom > LEVEL_SIZE - EDGE_MARGIN) return false;
    for (const q of [...standing, ...parts]) {
      if (!q.solid) continue;
      const gap = partGap(p, q);
      if (partOverlap(p, q) > 0 || (gap > 0 && gap < MIN_GAP)) return false;
    }
    if (obstacles.some((o) => partDistance(p, o.x, o.y) < LOW_RADIUS + OBSTACLE_PART_GAP + 2)) return false;
    for (const x of steps(s.left, s.right)) {
      for (const y of steps(s.top, s.bottom)) {
        if (drives.some((g) => shapeDistance(g.shape, x, y) === 0) || open.some((o) => shapeDistance(o, x, y) < OPEN_GAP)) return false;
        if (groundAt({ base, ground: wideRoads }, x, y) !== base || PAVED.has(groundAt(streets, x, y))) return false;
      }
    }
    return true;
  };

  /** Whether nothing stands in an open gate or right before it. */
  const passable = (gate: PartSpec): boolean => !obstacles.some((o) => partDistance(gate, o.x, o.y) < LOW_RADIUS + 14);

  /** Whether a rectangle lies on the lawn of its lot, with nothing else on it. */
  const onLawn = (lot: Lot, left: number, top: number, right: number, bottom: number): boolean => {
    if (left < EDGE_MARGIN || top < EDGE_MARGIN || right > LEVEL_SIZE - EDGE_MARGIN || bottom > LEVEL_SIZE - EDGE_MARGIN) return false;
    // The cheap checks first.
    const area = box('decor', left, top, right, bottom, 0, false);
    if (standing.some((q) => partGap(area, q) < 3) || parts.some((q) => partGap(area, q) < 3)) return false;
    // A home in front hides what lies behind it, and two figures need room for their height.
    if (homes.some((h) => bottom > h.y - h.halfH - h.rise && area.y < h.y && Math.abs(h.x - area.x) < h.halfW + area.halfW)) return false;
    // Nor may a fence in front hide it.
    if (parts.some((q) => q.kind !== 'decor' && q.y > area.y && q.y - q.halfH - q.rise < bottom && Math.abs(q.x - area.x) < q.halfW + area.halfW)) return false;
    if (parts.some((q) => q.kind === 'decor' && Math.abs(q.x - area.x) < DECOR.w && Math.abs(q.y - area.y) < DECOR.d + DECOR.rise)) return false;
    if (obstacles.some((o) => partDistance(area, o.x, o.y) < LOW_RADIUS + 3)) return false;
    const own = { base, ground: [{ kind: lot.lawn, shape: lot.yard }] };
    for (const x of [left, area.x, right]) {
      for (const y of [top, bottom]) {
        if (groundAt(own, x, y) === base || groundAt({ base, ground: laid }, x, y) !== base) return false;
        if (groundAt({ base, ground: lawns }, x, y) !== lot.lawn) return false;
      }
    }
    return true;
  };

  // The back yard of each home, closed all round: the home is one side of it, and a fence stands
  // on the other three. It has two open gates, so that nobody is caught in it. One is in the middle
  // of the far side. The other is at one end of a side: next to the home where the way from the
  // street comes round the corner, and else at the far corner, where no roof hides it.
  lots.forEach(({ home, lawn, street }, i) => {
    const s = sides(home);
    const below = !street || street[1] < home.y;
    const depths = below ? [54, 46, 38, GATE_W + FENCE_D] : [34, 26, 18, 10].map((more) => home.rise + more);
    const middle = Math.round(home.x);
    for (const deep of depths) {
      // The rows of the side fences, from the home to the far fence, which has the corners.
      const [near, far] = below ? [s.bottom, s.bottom + deep - FENCE_D] : [s.top, s.top - deep + FENCE_D];
      const y = below ? far : far - FENCE_D;
      const [top, bottom] = [Math.min(near, far), Math.max(near, far)];
      const run = (left: number, from: number, to: number) => box('fence', left, from, left + FENCE_D, to, FENCE_RISE);
      for (const gateLeft of [true, false]) {
        const [gateX, wallX] = gateLeft ? [s.left, s.right - FENCE_D] : [s.right - FENCE_D, s.left];
        const fences = [
          box('fence', s.left, y, middle - GATE_W / 2, y + FENCE_D, FENCE_RISE),
          box('fence', middle + GATE_W / 2, y, s.right, y + FENCE_D, FENCE_RISE),
          run(wallX, top, bottom),
          // Nothing is left of this side when the gate fills it.
          ...(bottom - top > GATE_W ? [run(gateX, top + GATE_W, bottom)] : []),
        ];
        const gates = [
          box('gate', middle - GATE_W / 2, y, middle + GATE_W / 2, y + FENCE_D, GATE_RISE, false),
          box('gate', gateX, top, gateX + FENCE_D + LEAF_W, top + GATE_W, GATE_RISE, false),
        ];
        if (!fences.every(stands) || !gates.every(passable)) continue;
        parts.push(...[...fences, ...gates].map((p) => ({ ...p, style: i })));
        // The lawn reaches a little past the fence.
        lawns.push({ kind: lawn, shape: rect(s.left - 6, top - 10, s.right + 6, bottom + 10) });
        return;
      }
    }
  });

  lots.forEach((lot, i) => {
    const s = sides(lot.home);
    // From the front of the home outward, and then beside it.
    const places: [number, number][] = [];
    for (const y of [s.bottom + 4, s.bottom + 9, s.bottom + 14, s.bottom + 20]) for (const x of [s.right - 22, s.left + 2, lot.home.x + 5, lot.home.x - 27, s.right + 4, s.left - 26]) places.push([x, y]);
    for (const y of [s.bottom - 8, s.bottom - 16]) for (const x of [s.right + 4, s.left - 26]) places.push([x, y]);
    for (const x of [lot.home.x - 10, s.right + 18, s.left - 40]) for (const y of [s.bottom + 26, s.bottom + 18, s.bottom, s.bottom - 14]) places.push([x, y]);
    const decorate = (k: number) => {
      const at = places.find(([x, y]) => onLawn(lot, x, y, x + DECOR.w, y + DECOR.d));
      if (at) parts.push({ ...box('decor', at[0], at[1], at[0] + DECOR.w, at[1] + DECOR.d, DECOR.rise, false), style: i + k * lots.length });
    };
    // One figure for each home, then the garden, and then a second figure for every third home.
    decorate(0);
    // Two of three homes have a garden, and nobody with a dead lawn is a gardener.
    if (i % 3 !== 2 && lot.lawn !== 'deadLawn') {
      const outside = [...places].reverse();
      // A smaller bed where a large one has no room.
      for (const [w, h] of [[24, 12], [18, 6]] as const) {
        const at = outside.find(([x, y]) => onLawn(lot, x, y, x + w, y + h));
        if (!at) continue;
        beds.push({ kind: 'garden', shape: rect(at[0], at[1], at[0] + w, at[1] + h) });
        laid.push(beds[beds.length - 1]!);
        break;
      }
    }
    if (i % 3 === 0) decorate(1);
    // What is left of the snow.
    for (let k = 0; k < 3; k++) {
      const seed = i * 3 + k;
      const x = s.left - 14 + ((seed * 37) % 100) * 0.01 * (2 * lot.home.halfW + 28);
      const y = s.bottom + 8 + ((seed * 53) % 40) - (k === 2 ? 40 : 0);
      if (onLawn(lot, x - 5, y - 3, x + 5, y + 3)) snow.push({ kind: 'snow', shape: blob(x, y, 5 + (seed % 3), seed, 1.6, (seed % 5) * 0.3 - 0.6) });
    }
  });

  return { ground: [...lawns, ...snow, ...drives, ...beds], parts };
}
