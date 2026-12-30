import { BOULDERS, BRANCH_RADIUS, LOW_RADIUS, TALL_RADIUS } from '../tuning.ts';
import type { Biome, BoulderKind, GroundKind, Obstacle, ObstacleKind, ObstacleLook, Part, PartKind, ShrineKind, SnowPatch } from '../types.ts';

// ---------------------------------------------------------------------------
// A level: one fixed map of a biome, designed by hand. It is data with no import
// from the engine. The coordinates run from 0 to 1200 on both axes, y grows
// downward as on the screen, and the level wraps: 1200 is 0 again.
//
// A designer writes a `Level` (see `forest.ts` as the example). `expandLevel`
// turns it once into flat lists, and fills its obstacle regions with the
// level's own seeded generator, so the result is the same in every run.
// ---------------------------------------------------------------------------

/** Side of a level, in units. */
export const LEVEL_SIZE = 1200;
/** Fewest units between a solid part or an obstacle and an edge, unless the part runs through the edge. */
export const EDGE_MARGIN = 14;
/** A gap between two solid parts is 0 or at least this: twice her width. */
export const MIN_GAP = 28;
/** Fewest units between an obstacle and a solid part. */
export const OBSTACLE_PART_GAP = 4;
/** Nothing solid and no obstacle this near the spot where she arrives. */
export const ARRIVAL_CLEAR = 70;
/** Fewest units from the spot where she arrives to the portal, by the shortest way round the wrap. */
export const PORTAL_MIN_DISTANCE = 400;
/** The portal needs this much free ground round its spot. */
export const PORTAL_CLEAR = 24;
/** Side of a cell of the reach test. */
export const FLOOD_CELL = 12;
/**
 * A cell of the reach test is open when its centre is this far from everything solid. A gap
 * of 28 always holds a cell centre this far from both sides (14 minus half a cell, 6).
 */
export const FLOOD_CLEARANCE = 8;
/** Share of the open cells that she must reach from her arrival. */
export const REACH_SHARE = 0.8;
/** Most share of the level that solid parts may cover. */
export const MAX_SOLID_SHARE = 0.25;

/** The radius of the base of each obstacle kind. */
export const OBSTACLE_RADIUS: Record<ObstacleKind, number> = {
  tall: TALL_RADIUS,
  low: LOW_RADIUS,
  branch: BRANCH_RADIUS,
};

function radiusOf(o: { kind: ObstacleKind; boulder?: BoulderKind }): number {
  return o.boulder ? BOULDERS[o.boulder].radius : OBSTACLE_RADIUS[o.kind];
}

/** A point of the level. */
export interface Spot {
  x: number;
  y: number;
}

/**
 * An area of the level. A rectangle by its sides; a circle, or a ring when `inner` is above 0;
 * a line of `width` through its points, which is how a winding path is written; a polygon by its
 * corners, for a coast.
 * A shape does not run through an edge: write a second shape on the other side.
 */
export type Shape =
  | { type: 'rect'; left: number; top: number; right: number; bottom: number }
  | { type: 'circle'; x: number; y: number; r: number; inner: number }
  | { type: 'line'; width: number; points: [number, number][] }
  | { type: 'poly'; points: [number, number][] }
  | Blob;

/**
 * A closed lump round a centre: its radius follows smooth seeded waves of the angle, within a
 * quarter of `r`. `stretch` lengthens it along one axis, and `turn` (radians) turns that axis.
 * `waves` holds amplitude and phase for each of four waves, made from `seed`.
 */
export interface Blob {
  type: 'blob';
  x: number;
  y: number;
  r: number;
  seed: number;
  stretch: number;
  turn: number;
  waves: number[];
  /** The most the radius reaches, in unstretched units. */
  reach: number;
}

/** Share of `r` that the four waves of a blob add up to at most. */
const BLOB_WAVE_TOTAL = 0.24;

/** A rectangle by its left, top, right, and bottom side. */
export function rect(left: number, top: number, right: number, bottom: number): Shape {
  return { type: 'rect', left, top, right, bottom };
}

/** A circle, or a ring between `inner` and `r`. */
export function circle(x: number, y: number, r: number, inner = 0): Shape {
  return { type: 'circle', x, y, r, inner };
}

/** A lump, long drift, or bean of snow: see `Blob`. `stretch` 1 is round, 2 is twice as long as wide. */
export function blob(x: number, y: number, r: number, seed: number, stretch = 1, turn = 0): Shape {
  const rand = generator(seed * 7919 + 13);
  const weight = [0.4, 0.3, 0.2, 0.1];
  const waves: number[] = [];
  let total = 0;
  for (let k = 0; k < 4; k++) {
    const amp = weight[k]! * BLOB_WAVE_TOTAL * (0.6 + 0.4 * rand());
    waves.push(amp, rand() * Math.PI * 2);
    total += amp;
  }
  return { type: 'blob', x, y, r, seed, stretch, turn, waves, reach: r * (1 + total) };
}

/** The radius of a blob at an angle of its own frame, before the stretch. */
export function blobRadius(s: Blob, angle: number): number {
  const w = s.waves;
  return s.r * (1 + w[0]! * Math.cos(angle + w[1]!) + w[2]! * Math.cos(2 * angle + w[3]!) + w[4]! * Math.cos(3 * angle + w[5]!) + w[6]! * Math.cos(4 * angle + w[7]!));
}

/** The outline of a blob as a flat list of x, y: `steps` points, round it. */
export function blobPoints(s: Blob, steps = 48): number[] {
  const out: number[] = [];
  const c = Math.cos(s.turn);
  const sn = Math.sin(s.turn);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rad = blobRadius(s, a);
    const u = rad * Math.cos(a) * s.stretch;
    const v = rad * Math.sin(a);
    out.push(s.x + u * c - v * sn, s.y + u * sn + v * c);
  }
  return out;
}

/** A band of `width` through the points, in order. */
export function line(width: number, ...points: [number, number][]): Shape {
  return { type: 'line', width, points };
}

/** A polygon by its corners, in order. */
export function poly(points: [number, number][]): Shape {
  return { type: 'poly', points };
}

/** A part as a designer writes it. The id is given when the level is expanded. */
export type PartSpec = Omit<Part, 'id'>;

/** A part by its centre and its full width and depth. `solid` is false for one she walks under. */
export function part(kind: PartKind, x: number, y: number, w: number, h: number, rise: number, solid = true): PartSpec {
  return { kind, x, y, halfW: w / 2, halfH: h / 2, rise, solid };
}

/** A part by its left, top, right, and bottom side. */
export function box(
  kind: PartKind,
  left: number,
  top: number,
  right: number,
  bottom: number,
  rise: number,
  solid = true,
): PartSpec {
  return part(kind, (left + right) / 2, (top + bottom) / 2, right - left, bottom - top, rise, solid);
}

/** An obstacle at a fixed spot. */
export interface ObstacleSpec {
  kind: ObstacleKind;
  x: number;
  y: number;
  /** Set when it is not the usual thing of its kind in the biome: a tree in the suburb's park. */
  look?: ObstacleLook;
  /** The kind of a boulder, for a low solid. A low solid with none is a `stone` where the biome has rocks. */
  boulder?: BoulderKind;
}

/**
 * A region that the level's generator fills with `count` obstacles of `kind` when the level is
 * expanded. Each lies inside `shape`, at least `gap` units from the edge of every other obstacle
 * (at most 40), outside every ground area of a kind in `avoid`, and outside every shape of `exclude`.
 * It also keeps clear of solid parts, roads, the edges, the arrival, and the portal.
 * A small circle of radius 14 with 3 to 5 branches is a batch.
 */
export interface ObstacleRegion {
  kind: ObstacleKind;
  look?: ObstacleLook;
  boulder?: BoulderKind;
  shape: Shape;
  count: number;
  seed: number;
  gap?: number;
  avoid?: GroundKind[];
  exclude?: Shape[];
}

/**
 * An area of a ground kind. Ground does not block, except `water`: a point whose last covering
 * area is water is blocked. A circle of snow is also a patch of grip on the ice.
 */
export interface GroundArea {
  kind: GroundKind;
  shape: Shape;
}

/** A bridge, for the picture only: its deck is also in the ground areas, which make it walkable. */
export type Bridge = { left: number; top: number; right: number; bottom: number } & (
  | { look: 'logs' | 'trunks' }
  /** `ledge` is the width at each side of the roadway, with the wall. */
  | { look: 'stone' | 'road'; ledge: number }
);

/** Who walked here, by the prints. */
export type Walker = 'boot' | 'child' | 'deer' | 'rabbit' | 'fox' | 'dog' | 'bird' | 'gull';
/** What was pulled, pushed, or driven here, by its grooves. */
export type Groove = 'sled' | 'ski' | 'skate' | 'tire' | 'cart' | 'drag' | 'roll' | 'skid';
/** A flat thing on the ground, with a drawing of its own in `src/art/ground/details/pictures.ts`. */
export type PictureName =
  | 'campfire' | 'stump' | 'angel' | 'smallAngel' | 'heart' | 'carrot' | 'coal' | 'packedSnow' | 'wingPrint' | 'bed'
  | 'rink' | 'fish' | 'fishBone' | 'bubbles'
  | 'mosaicStar' | 'manhole' | 'grate' | 'candle'
  | 'wreck' | 'helipad' | 'horseshoeCrab' | 'eelgrass' | 'sandCircle'
  | 'diamond' | 'hopscotch' | 'chalkSun' | 'chalkFlower' | 'lotArrow' | 'oil' | 'tarPatch' | 'snowFortEast' | 'snowFortWest' | 'mitten' | 'bone';
/** Small things that lie about in numbers. */
export type Litter = 'needles' | 'berries' | 'leaves' | 'straw' | 'sprigs' | 'confetti' | 'shells' | 'seaweed' | 'reeds' | 'planks' | 'pocks';

/**
 * A trace that somebody left on the ground, for the picture only: it blocks nothing and changes no
 * rule. The traces of a level tell small stories: see the `-story.ts` file of each level.
 * `points` is a way that is drawn as a smooth curve.
 */
export type Detail =
  | { look: 'prints'; who: Walker; points: [number, number][] }
  | { look: 'groove'; by: Groove; points: [number, number][] }
  | { look: 'picture'; of: PictureName; x: number; y: number }
  /** Loose things round a way, or round one point: most lie near it, and none farther than `spread`. */
  | { look: 'litter'; of: Litter; points: [number, number][]; spread: number; count: number };

/** A string of bulbs that hangs over the ground, between two points with a height. She walks under it. */
export interface Garland {
  from: [x: number, y: number, height: number];
  to: [x: number, y: number, height: number];
}

/**
 * A road on which the reckless cars drive: a path of `points` that is `width` wide. A point may
 * lie outside 0 to 1200 so that the road runs through an edge. Its two ends are on opposite edges
 * at the same place along the edge, or it is a closed loop (first point equals last).
 * `weight` is how often the cars pick it, relative to the other roads. Its ground is added.
 */
export interface LevelRoad {
  points: [number, number][];
  width: number;
  weight: number;
}

/** One level, as a designer writes it. */
export interface Level {
  biome: Biome;
  /** The ground everywhere that no ground area covers. */
  base: GroundKind;
  /** The spot where she arrives. */
  arrive: Spot;
  /** The spot where the portal opens. */
  portal: Spot;
  /** Where the shrines stand. None when left out. */
  shrines?: Record<ShrineKind, Spot>;
  /** Drawn in order: a later area lies on an earlier one. */
  ground: GroundArea[];
  /** None when left out. */
  bridges?: Bridge[];
  /** Lines of white paint on the asphalt, for the picture only. None when left out. */
  paint?: { width: number; points: [number, number][] }[];
  /** The centres of the fountains, for the picture only: their basins are ground areas. None when left out. */
  fountains?: Spot[];
  parts: PartSpec[];
  obstacles: ObstacleSpec[];
  regions: ObstacleRegion[];
  roads: LevelRoad[];
  /** Where the deer graze at the start of the stage. None when left out. */
  deer?: Spot[];
  /** The traces on the ground, for the picture only. None when left out. */
  details?: Detail[];
  /** Strings of bulbs overhead, for the picture only. None when left out. */
  garlands?: Garland[];
  /** Whether it is night: then the lamps, the windows, and the decorations light the level. For the picture only. */
  night?: boolean;
}

/** A region that the generator could not fill to its count. */
export interface Shortfall {
  region: number;
  asked: number;
  placed: number;
}

/** A level expanded once into flat lists. Nothing in it changes during a run. */
export interface ExpandedLevel {
  biome: Biome;
  base: GroundKind;
  arrive: Spot;
  portal: Spot;
  shrines?: Record<ShrineKind, Spot>;
  /** The designer's ground areas, then the ground of the roads. */
  ground: GroundArea[];
  bridges: Bridge[];
  paint: { width: number; points: [number, number][] }[];
  fountains: Spot[];
  parts: Part[];
  obstacles: Obstacle[];
  snowPatches: SnowPatch[];
  roads: LevelRoad[];
  deer: Spot[];
  details: Detail[];
  garlands: Garland[];
  night: boolean;
  /** Regions that hold fewer obstacles than asked. Empty in a finished level. */
  shortfalls: Shortfall[];
}

// ---------------------------------------------------------------------------
// Distances round the wrap.
// ---------------------------------------------------------------------------

/** The shortest signed way from `a` to `b` along one axis, round the wrap: -600 to 600. */
export function wrapDelta(a: number, b: number): number {
  const d = (((b - a) % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE;
  return d >= LEVEL_SIZE / 2 ? d - LEVEL_SIZE : d;
}

/** The shortest distance between two points, round the wrap. */
export function wrapDistance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(wrapDelta(ax, bx), wrapDelta(ay, by));
}

/** Units from a point to the edge of a part's base, round the wrap. 0 inside. */
export function partDistance(p: Part | PartSpec, x: number, y: number): number {
  const dx = Math.max(Math.abs(wrapDelta(p.x, x)) - p.halfW, 0);
  const dy = Math.max(Math.abs(wrapDelta(p.y, y)) - p.halfH, 0);
  return Math.hypot(dx, dy);
}

/** Units between the bases of two parts, round the wrap. 0 when they touch or overlap. */
export function partGap(a: Part | PartSpec, b: Part | PartSpec): number {
  const dx = Math.max(Math.abs(wrapDelta(a.x, b.x)) - a.halfW - b.halfW, 0);
  const dy = Math.max(Math.abs(wrapDelta(a.y, b.y)) - a.halfH - b.halfH, 0);
  return Math.hypot(dx, dy);
}

/** The area that two parts share, round the wrap. Above 0 when they overlap. */
export function partOverlap(a: Part | PartSpec, b: Part | PartSpec): number {
  const ox = a.halfW + b.halfW - Math.abs(wrapDelta(a.x, b.x));
  const oy = a.halfH + b.halfH - Math.abs(wrapDelta(a.y, b.y));
  return ox > 0 && oy > 0 ? ox * oy : 0;
}

/** Units from a point to the nearest point of a segment, the point taken at each of its copies round the wrap. */
function segmentDistance(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const len = vx * vx + vy * vy;
  let best = Infinity;
  for (let ox = -LEVEL_SIZE; ox <= LEVEL_SIZE; ox += LEVEL_SIZE) {
    for (let oy = -LEVEL_SIZE; oy <= LEVEL_SIZE; oy += LEVEL_SIZE) {
      const px = x + ox;
      const py = y + oy;
      const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / len));
      const dx = px - ax - t * vx;
      const dy = py - ay - t * vy;
      best = Math.min(best, dx * dx + dy * dy);
    }
  }
  return Math.sqrt(best);
}

/** Units from a point to a shape, round the wrap. 0 inside. */
export function shapeDistance(s: Shape, x: number, y: number): number {
  if (s.type === 'rect') {
    const dx = Math.max(Math.abs(wrapDelta((s.left + s.right) / 2, x)) - (s.right - s.left) / 2, 0);
    const dy = Math.max(Math.abs(wrapDelta((s.top + s.bottom) / 2, y)) - (s.bottom - s.top) / 2, 0);
    return Math.hypot(dx, dy);
  }
  if (s.type === 'circle') {
    const d = wrapDistance(s.x, s.y, x, y);
    if (d > s.r) return d - s.r;
    if (d < s.inner) return s.inner - d;
    return 0;
  }
  if (s.type === 'blob') {
    const dx = wrapDelta(s.x, x);
    const dy = wrapDelta(s.y, y);
    const c = Math.cos(s.turn);
    const sn = Math.sin(s.turn);
    const u = (dx * c + dy * sn) / s.stretch;
    const v = -dx * sn + dy * c;
    const e = Math.hypot(u, v) - blobRadius(s, Math.atan2(v, u));
    return e > 0 ? e * Math.min(1, s.stretch) : 0;
  }
  if (s.type === 'poly' && inPolygon(s, x, y)) return 0;
  let best = Infinity;
  const pts = s.points;
  // The last side of a polygon runs back to its first corner.
  const last = s.type === 'poly' ? 0 : pts.length - 1;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i]!;
    const [bx, by] = pts[i + 1] ?? pts[last]!;
    best = Math.min(best, segmentDistance(x, y, ax, ay, bx, by));
  }
  return s.type === 'poly' ? best : Math.max(best - s.width / 2, 0);
}

/** Whether a point lies inside a polygon, round the wrap. A polygon is less than a level wide and tall. */
function inPolygon(s: Shape & { type: 'poly' }, x: number, y: number): boolean {
  const [left, top, right, bottom] = boundsFor(s);
  // The one copy of the point that can lie in the box of the polygon.
  const px = left + ((((x - left) % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE);
  const py = top + ((((y - top) % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE);
  if (px > right || py > bottom) return false;
  let inside = false;
  const pts = s.points;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i]!;
    const [bx, by] = pts[i + 1] ?? pts[0]!;
    if (ay <= py !== by <= py && px < ax + ((bx - ax) * (py - ay)) / (by - ay)) inside = !inside;
  }
  return inside;
}

/** The box round a shape: left, top, right, bottom. */
export function shapeBounds(s: Shape): [number, number, number, number] {
  if (s.type === 'rect') return [s.left, s.top, s.right, s.bottom];
  if (s.type === 'circle') return [s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r];
  if (s.type === 'blob') {
    const c = Math.cos(s.turn);
    const sn = Math.sin(s.turn);
    const hx = s.reach * Math.hypot(s.stretch * c, sn);
    const hy = s.reach * Math.hypot(s.stretch * sn, c);
    return [s.x - hx, s.y - hy, s.x + hx, s.y + hy];
  }
  const h = s.type === 'poly' ? 0 : s.width / 2;
  const xs = s.points.map((p) => p[0]);
  const ys = s.points.map((p) => p[1]);
  return [Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h];
}

/** Units from a point to the edge of a road's ground. 0 on the road. */
export function roadDistance(r: LevelRoad, x: number, y: number): number {
  return shapeDistance(line(r.width, ...r.points), x, y);
}

/** The kind of the last ground area that covers a point, or the base. Roads count when the level is expanded. */
export function groundAt(level: { base: GroundKind; ground: GroundArea[] }, x: number, y: number): GroundKind {
  for (let i = level.ground.length - 1; i >= 0; i--) {
    const g = level.ground[i]!;
    if (inShape(g.shape, x, y)) return g.kind;
  }
  return level.base;
}

const boundsOf = new WeakMap<Shape, [number, number, number, number]>();

/** The box round a shape, worked out once. */
function boundsFor(s: Shape): [number, number, number, number] {
  let b = boundsOf.get(s);
  if (!b) boundsOf.set(s, (b = shapeBounds(s)));
  return b;
}

/** Whether a value, or its copy one level to either side, lies in a range. */
function inRange(v: number, lo: number, hi: number): boolean {
  return (v >= lo && v <= hi) || (v + LEVEL_SIZE >= lo && v + LEVEL_SIZE <= hi) || (v - LEVEL_SIZE >= lo && v - LEVEL_SIZE <= hi);
}

/**
 * Whether a point lies in a shape, round the wrap. It gives what `shapeDistance(...) === 0` gives,
 * and it is fast: the maps of a level ask it for every cell, and most shapes are far from a point.
 */
export function inShape(s: Shape, x: number, y: number): boolean {
  const b = boundsFor(s);
  if (!inRange(x, b[0], b[2]) || !inRange(y, b[1], b[3])) return false;
  if (s.type === 'poly') return inPolygon(s, x, y);
  if (s.type !== 'line') return shapeDistance(s, x, y) === 0;
  const h = s.width / 2;
  const pts = s.points;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i]!;
    const [bx, by] = pts[Math.min(i + 1, pts.length - 1)]!;
    if (!inRange(x, Math.min(ax, bx) - h, Math.max(ax, bx) + h) || !inRange(y, Math.min(ay, by) - h, Math.max(ay, by) + h)) continue;
    if (segmentDistance(x, y, ax, ay, bx, by) <= h) return true;
  }
  return false;
}

/** Units from a point to the edge of the nearest solid part or obstacle, round the wrap. */
export function clearance(level: ExpandedLevel, x: number, y: number): number {
  if (groundAt(level, x, y) === 'water') return -1;
  let best = Infinity;
  for (const p of level.parts) if (p.solid) best = Math.min(best, partDistance(p, x, y));
  for (const o of level.obstacles) best = Math.min(best, wrapDistance(o.x, o.y, x, y) - o.radius);
  return best;
}

/** True when a body of `radius` at the point touches no solid part and no obstacle. */
export function isFree(level: ExpandedLevel, x: number, y: number, radius = 0): boolean {
  return clearance(level, x, y) >= radius;
}

// ---------------------------------------------------------------------------
// Expansion.
// ---------------------------------------------------------------------------

/** A seeded generator of numbers in [0, 1): mulberry32. */
function generator(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Side of a bucket of the obstacle index. Larger than two radii and the largest gap. */
const BUCKET = 60;
const BUCKETS = LEVEL_SIZE / BUCKET;

/** Obstacles sorted into buckets of 60 by 60, for quick tests of what is near. */
export class ObstacleIndex {
  private readonly buckets: Obstacle[][] = Array.from({ length: BUCKETS * BUCKETS }, () => []);

  constructor(obstacles: Obstacle[] = []) {
    for (const o of obstacles) this.add(o);
  }

  add(o: Obstacle): void {
    this.buckets[this.key(o.x, o.y)]!.push(o);
  }

  private key(x: number, y: number): number {
    const i = Math.floor((((x % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE) / BUCKET);
    const j = Math.floor((((y % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE) / BUCKET);
    return j * BUCKETS + i;
  }

  /** Units from the point to the edge of the nearest obstacle, when it is under 40; otherwise 40 or more. */
  nearest(x: number, y: number): number {
    let best = Infinity;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        for (const o of this.buckets[this.key(x + di * BUCKET, y + dj * BUCKET)]!) {
          best = Math.min(best, wrapDistance(o.x, o.y, x, y) - o.radius);
        }
      }
    }
    return best;
  }
}

/** True when an obstacle of `radius` at the point may stand there by the rules of every level. */
function placeable(level: Level, ground: { base: GroundKind; ground: GroundArea[] }, parts: PartSpec[], x: number, y: number, radius: number): boolean {
  const lo = EDGE_MARGIN + radius;
  if (x < lo || y < lo || x > LEVEL_SIZE - lo || y > LEVEL_SIZE - lo) return false;
  if (groundAt(ground, x, y) === 'water') return false;
  // 2 units more than the rules ask, so that a rounding never breaks them.
  for (const p of parts) if (p.solid && partDistance(p, x, y) < radius + OBSTACLE_PART_GAP + 2) return false;
  for (const r of level.roads) if (roadDistance(r, x, y) < radius + 2) return false;
  if (wrapDistance(level.arrive.x, level.arrive.y, x, y) < ARRIVAL_CLEAR + radius + 2) return false;
  if (wrapDistance(level.portal.x, level.portal.y, x, y) < PORTAL_CLEAR + radius + 6) return false;
  return true;
}

const cache = new WeakMap<Level, ExpandedLevel>();

/** Takes the lists of a level that a worker expanded, so that nothing expands it here. */
export function rememberLevel(level: Level, expanded: ExpandedLevel): void {
  if (!cache.has(level)) cache.set(level, expanded);
}

/** Expands a level into flat lists, once: a second call returns the same lists. */
export function expandLevel(level: Level): ExpandedLevel {
  const hit = cache.get(level);
  if (hit) return hit;
  const parts: Part[] = level.parts.map((p, i) => ({ ...p, id: `${level.biome}-part-${i}` }));
  const obstacles: Obstacle[] = level.obstacles.map((o, i) => ({
    id: `${level.biome}-ob-${i}`,
    kind: o.kind,
    x: o.x,
    y: o.y,
    radius: radiusOf(o),
    ...(o.look && { look: o.look }),
    ...(o.boulder && { boulder: o.boulder }),
  }));
  const roadGround: GroundArea[] = level.roads.map((r) => ({ kind: 'road', shape: line(r.width, ...r.points) }));
  const allGround = [...level.ground, ...roadGround];
  const index = new ObstacleIndex(obstacles);
  const shortfalls: Shortfall[] = [];
  const ground = { base: level.base, ground: allGround };
  level.regions.forEach((region, ri) => {
    const rand = generator(region.seed);
    const radius = radiusOf(region);
    const gap = region.gap ?? 4;
    const avoid = level.ground.filter((g) => region.avoid?.includes(g.kind));
    const [left, top, right, bottom] = shapeBounds(region.shape);
    let placed = 0;
    for (let tries = 0; placed < region.count && tries < region.count * 80; tries++) {
      const x = left + rand() * (right - left);
      const y = top + rand() * (bottom - top);
      // The cheap checks first: the order does not change which tries pass.
      if (shapeDistance(region.shape, x, y) > 0) continue;
      if (index.nearest(x, y) < radius + gap) continue;
      if (region.exclude?.some((s) => shapeDistance(s, x, y) < radius + 2)) continue;
      if (avoid.some((g) => shapeDistance(g.shape, x, y) < radius + 2)) continue;
      if (!placeable(level, ground, level.parts, x, y, radius)) continue;
      const o: Obstacle = { id: `${level.biome}-ob-${obstacles.length}`, kind: region.kind, x, y, radius, ...(region.look && { look: region.look }), ...(region.boulder && { boulder: region.boulder }) };
      obstacles.push(o);
      index.add(o);
      placed++;
    }
    if (placed < region.count) shortfalls.push({ region: ri, asked: region.count, placed });
  });
  const snowPatches: SnowPatch[] = [];
  for (const g of level.ground) {
    if (g.kind !== 'snow') continue;
    if (g.shape.type === 'circle' && g.shape.inner === 0) snowPatches.push({ x: g.shape.x, y: g.shape.y, radius: g.shape.r });
    else if (g.shape.type === 'blob') snowPatches.push({ x: g.shape.x, y: g.shape.y, radius: g.shape.r });
  }
  const expanded: ExpandedLevel = {
    biome: level.biome,
    base: level.base,
    arrive: { ...level.arrive },
    portal: { ...level.portal },
    ...(level.shrines && { shrines: level.shrines }),
    ground: allGround,
    bridges: level.bridges ?? [],
    paint: level.paint ?? [],
    fountains: level.fountains ?? [],
    parts,
    obstacles,
    snowPatches,
    deer: level.deer ?? [],
    details: level.details ?? [],
    garlands: level.garlands ?? [],
    night: level.night ?? false,
    roads: level.roads.map((r) => ({ ...r, points: r.points.map((p): [number, number] => [p[0], p[1]]) })),
    shortfalls,
  };
  cache.set(level, expanded);
  return expanded;
}

/** The result of the reach test: a grid of 12-unit cells, row by row. */
export interface Reach {
  cols: number;
  /** 1 where the cell centre is at least `FLOOD_CLEARANCE` from everything solid. */
  open: Uint8Array;
  /** 1 where she reaches the cell from her arrival, through open cells, round the wrap. */
  reached: Uint8Array;
}

/** Floods the grid of open cells from the spot where she arrives. */
export function floodReach(level: ExpandedLevel): Reach {
  const cols = LEVEL_SIZE / FLOOD_CELL;
  const open = new Uint8Array(cols * cols);
  const reached = new Uint8Array(cols * cols);
  const index = new ObstacleIndex(level.obstacles);
  const solids = level.parts.filter((p) => p.solid);
  for (let j = 0; j < cols; j++) {
    for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * FLOOD_CELL;
      const y = (j + 0.5) * FLOOD_CELL;
      if (index.nearest(x, y) < FLOOD_CLEARANCE) continue;
      if (groundAt(level, x, y) === 'water') continue;
      if (solids.some((p) => partDistance(p, x, y) < FLOOD_CLEARANCE)) continue;
      open[j * cols + i] = 1;
    }
  }
  const start = cellOf(level.arrive.x, level.arrive.y);
  if (!open[start]) return { cols, open, reached };
  const queue = [start];
  reached[start] = 1;
  while (queue.length > 0) {
    const c = queue.pop()!;
    const i = c % cols;
    const j = (c - i) / cols;
    const next = [
      j * cols + ((i + 1) % cols),
      j * cols + ((i + cols - 1) % cols),
      ((j + 1) % cols) * cols + i,
      ((j + cols - 1) % cols) * cols + i,
    ];
    for (const n of next) {
      if (open[n] && !reached[n]) {
        reached[n] = 1;
        queue.push(n);
      }
    }
  }
  return { cols, open, reached };
}

/** The index of the reach cell that holds a point. */
export function cellOf(x: number, y: number): number {
  const cols = LEVEL_SIZE / FLOOD_CELL;
  const i = Math.floor((((x % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE) / FLOOD_CELL);
  const j = Math.floor((((y % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE) / FLOOD_CELL);
  return j * cols + i;
}

// ---------------------------------------------------------------------------
// Ice.
// ---------------------------------------------------------------------------

/** Side of a cell of the ice map, in units. */
export const ICE_CELL = 8;
export const ICE_NONE = 0;
export const ICE_THICK = 1;
export const ICE_THIN = 2;

/** A grid of 150 by 150 cells of 8 units, row by row: ICE_NONE, ICE_THICK, or ICE_THIN by the ground at each cell centre. */
export function iceMap(level: { base: GroundKind; ground: GroundArea[] }): Uint8Array {
  const cols = LEVEL_SIZE / ICE_CELL;
  const map = new Uint8Array(cols * cols);
  for (let j = 0; j < cols; j++) {
    for (let i = 0; i < cols; i++) {
      const k = groundAt(level, (i + 0.5) * ICE_CELL, (j + 0.5) * ICE_CELL);
      map[j * cols + i] = k === 'ice' ? ICE_THICK : k === 'thinIce' ? ICE_THIN : ICE_NONE;
    }
  }
  return map;
}

/** Thin ice cells divided by all ice cells. 0 when there is no ice. */
export function thinIceShare(level: { base: GroundKind; ground: GroundArea[] }): number {
  let thin = 0;
  let all = 0;
  for (const v of iceMap(level)) {
    if (v === ICE_THIN) thin++;
    if (v !== ICE_NONE) all++;
  }
  return all === 0 ? 0 : thin / all;
}
