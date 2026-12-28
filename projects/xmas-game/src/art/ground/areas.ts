// Which ground lies at each unit of a level, and how far each unit is from another ground.
import { blobPoints, LEVEL_SIZE, type ExpandedLevel, type Shape } from '../../game/levels/level.ts';
import type { GroundKind } from '../../game/types.ts';

const N = LEVEL_SIZE;

/** A place in a level's list of units. It wraps, for any whole number. */
export function unitIndex(x: number, y: number): number {
  return (((y % N) + N) % N) * N + (((x % N) + N) % N);
}

/** Calls `paint` for each unit whose centre lies in the shape. */
function eachUnit(s: Shape, paint: (at: number) => void): void {
  const span = (y: number, from: number, to: number) => {
    const row = unitIndex(0, y);
    for (let x = Math.ceil(from - 0.5); x + 0.5 <= to; x++) paint(row + (x < 0 ? x + N : x >= N ? x - N : x));
  };
  if (s.type === 'rect') {
    for (let y = Math.ceil(s.top - 0.5); y + 0.5 <= s.bottom; y++) span(y, s.left, s.right);
  } else if (s.type === 'circle') {
    for (let y = Math.ceil(s.y - s.r - 0.5); y + 0.5 <= s.y + s.r; y++) {
      const dy = y + 0.5 - s.y;
      const out = Math.sqrt(s.r * s.r - dy * dy);
      const hole = s.inner > Math.abs(dy) ? Math.sqrt(s.inner * s.inner - dy * dy) : 0;
      if (hole === 0) span(y, s.x - out, s.x + out);
      else {
        span(y, s.x - out, s.x - hole);
        span(y, s.x + hole, s.x + out);
      }
    }
  } else if (s.type === 'blob') {
    fillPolygon(blobPoints(s, 64), span);
  } else if (s.type === 'poly') {
    fillPolygon(s.points.flat(), span);
  } else {
    lineUnits(s, paint);
  }
}

function fillPolygon(points: number[], span: (y: number, from: number, to: number) => void): void {
  const ys = points.filter((_, i) => i % 2 === 1);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const cuts: number[] = [];
    for (let i = 0; i < points.length; i += 2) {
      const j = (i + 2) % points.length;
      const [ax, ay, bx, by] = [points[i]!, points[i + 1]!, points[j]!, points[j + 1]!];
      if (ay <= y + 0.5 !== by <= y + 0.5) cuts.push(ax + ((bx - ax) * (y + 0.5 - ay)) / (by - ay));
    }
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) span(y, cuts[i]!, cuts[i + 1]!);
  }
}

/**
 * Calls `paint` for each unit in a line, with its distance from the middle and the length of
 * the line up to it. A unit near a bend comes once for each segment that it is near to.
 */
export function lineUnits(s: { width: number; points: [number, number][] }, paint: (at: number, off: number, along: number) => void): void {
  const h = s.width / 2;
  let before = 0;
  for (let i = 0; i + 1 < s.points.length; i++) {
    const [ax, ay] = s.points[i]!;
    const [bx, by] = s.points[i + 1]!;
    const len = Math.hypot(bx - ax, by - ay);
    if (len === 0) continue;
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    for (let y = Math.floor(Math.min(ay, by) - h); y <= Math.max(ay, by) + h; y++) {
      for (let x = Math.floor(Math.min(ax, bx) - h); x <= Math.max(ax, bx) + h; x++) {
        const dx = x + 0.5 - ax;
        const dy = y + 0.5 - ay;
        const t = Math.max(0, Math.min(len, dx * ux + dy * uy));
        const ex = dx - t * ux;
        const ey = dy - t * uy;
        const off = ex * ex + ey * ey;
        if (off > h * h) continue;
        paint(unitIndex(x, y), Math.sqrt(off), before + t);
      }
    }
    before += len;
  }
}

/** The kinds of ground, and the place of each in this list for each unit of the level. Rails lie on a ground and are none. */
export interface GroundMap {
  kinds: GroundKind[];
  units: Uint8Array;
}

export function groundMap(level: Pick<ExpandedLevel, 'base' | 'ground'>): GroundMap {
  const kinds: GroundKind[] = [level.base];
  const units = new Uint8Array(N * N);
  for (const g of level.ground) {
    if (g.kind === 'tram') continue;
    let k = kinds.indexOf(g.kind);
    if (k < 0) k = kinds.push(g.kind) - 1;
    eachUnit(g.shape, (at) => {
      units[at] = k;
    });
  }
  return { kinds, units };
}

/**
 * Calls `paint` for each unit within `reach` of another ground, the nearest ones first: its place,
 * how far in it lies (1 at the edge), and the place in `kinds` of that other ground.
 */
export function eachEdge({ units }: GroundMap, reach: number, paint: (at: number, depth: number, other: number) => void): void {
  const depth = new Uint8Array(N * N);
  const other = new Uint8Array(N * N);
  // Each unit comes into the queue once at most, in the order of its depth.
  const queue = new Int32Array(N * N);
  let end = 0;
  const beside = (at: number, k: number): number => {
    const x = at % N;
    if (k === 0) return x === 0 ? at + N - 1 : at - 1;
    if (k === 1) return x === N - 1 ? at - N + 1 : at + 1;
    if (k === 2) return at < N ? at + N * (N - 1) : at - N;
    return at >= N * (N - 1) ? at - N * (N - 1) : at + N;
  };
  const meet = (a: number, b: number) => {
    if (depth[a] !== 0) return;
    depth[a] = 1;
    other[a] = units[b]!;
    queue[end++] = a;
  };
  // The sides on the right and below find each edge once.
  for (let at = 0; at < units.length; at++) {
    const right = (at + 1) % N === 0 ? at - N + 1 : at + 1;
    const below = at >= N * (N - 1) ? at - N * (N - 1) : at + N;
    if (units[right] !== units[at]) {
      meet(at, right);
      meet(right, at);
    }
    if (units[below] !== units[at]) {
      meet(at, below);
      meet(below, at);
    }
  }
  let begin = 0;
  for (let d = 1; begin < end; d++) {
    const last = end;
    for (; begin < last; begin++) {
      const at = queue[begin]!;
      paint(at, d, other[at]!);
      if (d === reach) continue;
      for (let k = 0; k < 4; k++) {
        const near = beside(at, k);
        if (depth[near] !== 0 || units[near] !== units[at]) continue;
        depth[near] = d + 1;
        other[near] = other[at]!;
        queue[end++] = near;
      }
    }
  }
}
