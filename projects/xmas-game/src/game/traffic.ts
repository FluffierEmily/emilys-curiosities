import { passesOver } from './hunter-kinds';
import { hurtByHazard, hurtEnemy } from './attacks';
import { LEVEL_SIZE } from './levels/level';
import { random, randomBetween } from './random';
import { lapScale } from './stages';
import { levelOf, pushOutOfTrams } from './terrain';
import * as T from './tuning';
import type { Car, GameState, Route, Tram } from './types';

// ---------------------------------------------------------------------------
// Routes: a road or a tram line, read as a path that repeats. A road that leaves the tile
// comes in on the other side at the same place, so the path goes on in the next copy.
// ---------------------------------------------------------------------------

const routes = new WeakMap<object, Route>();

/** The route of a list of points. Made once for each list. */
function routeOf(points: readonly [number, number][]): Route {
  let r = routes.get(points);
  if (r) return r;
  const pts: number[] = [];
  const cum: number[] = [];
  let length = 0;
  points.forEach(([x, y], i) => {
    if (i > 0) length += Math.hypot(x - points[i - 1]![0], y - points[i - 1]![1]);
    pts.push(x, y);
    cum.push(length);
  });
  const first = points[0]!;
  const last = points[points.length - 1]!;
  r = { pts, cum, length, dispX: last[0] - first[0], dispY: last[1] - first[1] };
  routes.set(points, r);
  return r;
}

const here = { x: 0, y: 0, dx: 1, dy: 0 };
const near = { dist: 0, s: 0, offX: 0, offY: 0 };

/** The place at distance `s` along the route (before the start or past the end too), and the direction there. */
function routePoint(route: Route, s: number, out: typeof here): void {
  const k = Math.floor(s / route.length);
  const r = s - k * route.length;
  const { pts, cum } = route;
  const last = cum.length - 2;
  let i = 0;
  while (i < last && cum[i + 1]! <= r) i++;
  const ax = pts[2 * i]!;
  const ay = pts[2 * i + 1]!;
  const sx = pts[2 * i + 2]! - ax;
  const sy = pts[2 * i + 3]! - ay;
  const len = cum[i + 1]! - cum[i]!;
  const t = len > 0 ? (r - cum[i]!) / len : 0;
  out.x = ax + sx * t + k * route.dispX;
  out.y = ay + sy * t + k * route.dispY;
  out.dx = len > 0 ? sx / len : 1;
  out.dy = len > 0 ? sy / len : 0;
}

/** The place on the route nearest a point, in the copy of the level nearest the point: its distance, its `s`, and the copy. */
function nearestOnRoute(route: Route, px: number, py: number, out: typeof near): void {
  const baseX = Math.floor(px / LEVEL_SIZE) * LEVEL_SIZE;
  const baseY = Math.floor(py / LEVEL_SIZE) * LEVEL_SIZE;
  const { pts, cum } = route;
  out.dist = Infinity;
  for (let oi = -1; oi <= 1; oi++) {
    for (let oj = -1; oj <= 1; oj++) {
      const ox = baseX + oi * LEVEL_SIZE;
      const oy = baseY + oj * LEVEL_SIZE;
      for (let i = 0; i < cum.length - 1; i++) {
        const ax = pts[2 * i]! + ox;
        const ay = pts[2 * i + 1]! + oy;
        const sx = pts[2 * i + 2]! - pts[2 * i]!;
        const sy = pts[2 * i + 3]! - pts[2 * i + 1]!;
        const ll = sx * sx + sy * sy;
        const t = ll > 1e-12 ? Math.max(0, Math.min(1, ((px - ax) * sx + (py - ay) * sy) / ll)) : 0;
        const d = Math.hypot(ax + sx * t - px, ay + sy * t - py);
        if (d < out.dist) {
          out.dist = d;
          out.s = cum[i]! + t * Math.sqrt(ll);
          out.offX = ox;
          out.offY = oy;
        }
      }
    }
  }
}

/** The points of the route from distance `a` to `a + len`, shifted by the copy (x, y, x, y, ...). */
function stretch(route: Route, a: number, len: number, offX: number, offY: number): number[] {
  const out: number[] = [];
  routePoint(route, a, here);
  out.push(here.x + offX, here.y + offY);
  const b = a + len;
  const { pts, cum, length } = route;
  for (let k = Math.floor(a / length); k <= Math.floor(b / length); k++) {
    for (let i = 0; i < cum.length - 1; i++) {
      const c = cum[i]! + k * length;
      if (c > a + 1e-6 && c < b - 1e-6) {
        out.push(pts[2 * i]! + k * route.dispX + offX, pts[2 * i + 1]! + k * route.dispY + offY);
      }
    }
  }
  routePoint(route, b, here);
  out.push(here.x + offX, here.y + offY);
  return out;
}

// ---------------------------------------------------------------------------
// Cars
// ---------------------------------------------------------------------------

/**
 * A car on a road: it starts `CAR_HALF_LENGTH` before the place of the road nearest her and drives
 * twice that along the road, in a direction at random. The road is picked by weight among the roads
 * within `CAR_ROAD_RANGE` of her, or it is the nearest road. A level with no road gets no car.
 */
function warnCar(state: GameState): void {
  const roads = levelOf(state).roads;
  if (roads.length === 0) return;
  const { player } = state;
  let total = 0;
  let nearest = 0;
  let nearestDist = Infinity;
  for (let i = 0; i < roads.length; i++) {
    nearestOnRoute(routeOf(roads[i]!.points), player.x, player.y, near);
    if (near.dist <= T.CAR_ROAD_RANGE) total += roads[i]!.weight;
    if (near.dist < nearestDist) {
      nearestDist = near.dist;
      nearest = i;
    }
  }
  let pick = nearest;
  if (total > 0) {
    let draw = random(state) * total;
    for (let i = 0; i < roads.length; i++) {
      nearestOnRoute(routeOf(roads[i]!.points), player.x, player.y, near);
      if (near.dist > T.CAR_ROAD_RANGE) continue;
      pick = i;
      draw -= roads[i]!.weight;
      if (draw <= 0) break;
    }
  }
  const route = routeOf(roads[pick]!.points);
  nearestOnRoute(route, player.x, player.y, near);
  const path = stretch(route, near.s - T.CAR_HALF_LENGTH, 2 * T.CAR_HALF_LENGTH, near.offX, near.offY);
  if (random(state) < 0.5) {
    for (let i = 0, j = path.length - 2; i < j; i += 2, j -= 2) {
      const x = path[i]!;
      const y = path[i + 1]!;
      path[i] = path[j]!;
      path[i + 1] = path[j + 1]!;
      path[j] = x;
      path[j + 1] = y;
    }
  }
  const car: Car = {
    id: state.nextId++,
    x: path[0]!,
    y: path[1]!,
    radius: T.CAR_RADIUS,
    warn: T.CAR_WARN,
    fromX: path[0]!,
    fromY: path[1]!,
    toX: path[path.length - 2]!,
    toY: path[path.length - 1]!,
    vx: 0,
    vy: 0,
    path,
    along: 0,
    hitIds: [],
  };
  placeCar(car);
  state.cars.push(car);
  state.events.push({ type: 'carWarned', id: car.id });
}

/** Puts a car at its distance along its path, and turns its velocity along the road there. */
function placeCar(car: Car): void {
  const p = car.path;
  const last = p.length / 2 - 2;
  let left = car.along;
  for (let i = 0; i <= last; i++) {
    const sx = p[2 * i + 2]! - p[2 * i]!;
    const sy = p[2 * i + 3]! - p[2 * i + 1]!;
    const len = Math.hypot(sx, sy);
    if (len < 1e-9) continue;
    if (left <= len || i === last) {
      const t = Math.min(left / len, 1);
      car.x = p[2 * i]! + sx * t;
      car.y = p[2 * i + 1]! + sy * t;
      car.vx = (sx / len) * T.CAR_SPEED;
      car.vy = (sy / len) * T.CAR_SPEED;
      return;
    }
    left -= len;
  }
}

function overlaps(ax: number, ay: number, ar: number, bx: number, by: number, br: number): boolean {
  const reach = ar + br;
  return (ax - bx) ** 2 + (ay - by) ** 2 <= reach * reach;
}

/** Fires the car timer, and moves the cars: they wait on their road, then drive along it once. */
export function updateCars(state: GameState, dt: number, dashing: boolean): void {
  const { player } = state;
  if (state.biome === 'suburb' && !state.boss) {
    const timers = state.attackTimers;
    timers.car -= dt;
    if (timers.car <= 0) {
      warnCar(state);
      timers.car = randomBetween(state, T.CAR_INTERVAL_MIN, T.CAR_INTERVAL_MAX);
    }
  }
  const lap = lapScale(state);
  let keep = 0;
  for (const car of state.cars) {
    if (car.warn > 0) {
      car.warn -= dt;
      state.cars[keep++] = car;
      continue;
    }
    car.along += T.CAR_SPEED * dt;
    placeCar(car);
    const hit = car.hitIds;
    if (!hit.includes(0) && overlaps(car.x, car.y, car.radius, player.x, player.y, player.radius)) {
      hit.push(0);
      hurtByHazard(state, T.CAR_DAMAGE * lap, dashing);
    }
    for (const e of state.enemies) {
      if (!hit.includes(e.id) && overlaps(car.x, car.y, car.radius, e.x, e.y, e.radius)) {
        hit.push(e.id);
        hurtEnemy(e, T.CAR_DAMAGE);
      }
    }
    if (car.along < 2 * T.CAR_HALF_LENGTH) state.cars[keep++] = car;
  }
  state.cars.length = keep;
}

// ---------------------------------------------------------------------------
// Trams
// ---------------------------------------------------------------------------

/** Makes the trams of a stage: one for each tram line of Dresden, none elsewhere. */
export function startTrams(state: GameState): void {
  state.trams = [];
  if (state.biome !== 'dresden') return;
  for (const g of levelOf(state).ground) {
    if (g.kind !== 'tram' || g.shape.type !== 'line') continue;
    state.trams.push({
      id: state.trams.length + 1,
      x: 0,
      y: 0,
      dx: 1,
      dy: 0,
      wagons: [],
      active: false,
      route: routeOf(g.shape.points),
      along: 0,
      target: 0,
      offX: 0,
      offY: 0,
      wait: 0,
    });
  }
}

/** Rolls the number of wagons of a pass. */
function drawWagons(state: GameState, t: Tram): void {
  const count = T.TRAM_WAGONS_MIN + Math.floor(random(state) * (T.TRAM_WAGONS_MAX - T.TRAM_WAGONS_MIN + 1));
  while (t.wagons.length < count) t.wagons.push({ x: 0, y: 0, dx: 1, dy: 0 });
  t.wagons.length = count;
}

/** From the middle of one wagon to the middle of the next. */
const SPACING = T.TRAM_LENGTH + T.TRAM_GAP;

/** Puts every wagon on the line, the first one at `along`. */
function placeWagons(t: Tram): void {
  for (let i = 0; i < t.wagons.length; i++) {
    const w = t.wagons[i]!;
    routePoint(t.route, t.along - i * SPACING, here);
    w.x = here.x + t.offX;
    w.y = here.y + t.offY;
    w.dx = here.dx;
    w.dy = here.dy;
  }
  const first = t.wagons[0]!;
  t.x = first.x;
  t.y = first.y;
  t.dx = first.dx;
  t.dy = first.dy;
}

/** Sets a tram on its line by hand, with its second wagon `s` along the line, for a staged scene. */
export function stageTram(state: GameState, t: Tram, s: number, offX: number, offY: number): void {
  t.active = true;
  t.offX = offX;
  t.offY = offY;
  t.target = s;
  t.along = s + SPACING;
  drawWagons(state, t);
  placeWagons(t);
}

/** Carries her and every snowman out of the active trams. */
export function holdTrams(state: GameState): void {
  if (state.trams.length === 0) return;
  pushOutOfTrams(state, state.player, state.player.radius);
  // The Yule Cat jumps over a tram, and other hunters fly over it.
  for (const e of state.enemies) if (!passesOver(e.kind)) pushOutOfTrams(state, e, e.radius);
}

/**
 * Moves the trams, then carries her and the snowmen out of them. A tram waits `TRAM_PAUSE` seconds after
 * a pass. A pass begins with the first wagon `TRAM_RANGE` before the place of its line nearest her and ends
 * when the last wagon is `TRAM_RANGE` past it.
 */
export function updateTrams(state: GameState, dt: number): void {
  const trams = state.trams;
  if (trams.length === 0) return;
  for (const t of trams) {
    if (!t.active) {
      t.wait -= dt;
      if (t.wait > 0) continue;
      nearestOnRoute(t.route, state.player.x, state.player.y, near);
      t.offX = near.offX;
      t.offY = near.offY;
      t.target = near.s;
      t.along = near.s - T.TRAM_RANGE;
      t.active = true;
      drawWagons(state, t);
      routePoint(t.route, t.along, here);
      state.events.push({ type: 'tramComing', x: here.x + t.offX, y: here.y + t.offY });
    } else {
      t.along += T.TRAM_SPEED * dt;
    }
    // A tram that was set active by hand has no wagons yet.
    if (t.wagons.length === 0) drawWagons(state, t);
    if (t.along - (t.wagons.length - 1) * SPACING - t.target > T.TRAM_RANGE) {
      t.active = false;
      t.wait = T.TRAM_PAUSE;
      continue;
    }
    placeWagons(t);
  }
  holdTrams(state);
}
