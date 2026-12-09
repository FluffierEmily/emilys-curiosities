// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { carPath, createGame, idleInput, levelOf, startPumps, step, tuning } from '../../game';
import type { GameState } from '../../game';
import { LEVEL_SIZE, roadDistance } from '../../game/levels/level';

const idle = idleInput();
const DT = 1 / 60;

/** A run in the suburb on the real level with nothing due: no spawn, no chest, no other attack. */
function suburb(x: number, y: number): GameState {
  const s = createGame(1);
  s.biome = 'suburb';
  startPumps(s);
  s.spawnBudget = -1e9;
  s.chestTimer = 1e9;
  s.attackTimers.nails = 1e9;
  s.attackTimers.puddle = 1e9;
  s.attackTimers.hail = 1e9;
  s.attackTimers.car = 1e9;
  s.player.x = x;
  s.player.y = y;
  return s;
}

/** Units from a point to the nearest road, at the copy of the level where the point lies. */
function roadGap(s: GameState, x: number, y: number): number {
  const wx = ((x % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE;
  const wy = ((y % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE;
  let best = Infinity;
  for (const road of levelOf(s).roads) {
    for (const ox of [-LEVEL_SIZE, 0, LEVEL_SIZE]) {
      for (const oy of [-LEVEL_SIZE, 0, LEVEL_SIZE]) {
        best = Math.min(best, roadDistance(road, wx + ox, wy + oy));
      }
    }
  }
  return best;
}

describe('the car on the roads of the suburb', () => {
  test('it stays on a road for its whole drive, through a bend, and over the edge of the tile', () => {
    // On the main road, 300 from the left edge: the drive reaches from x 0 to x 600 on a bend.
    const s = suburb(300, 500);
    s.attackTimers.car = 0.01;
    step(s, idle, DT);
    const car = s.cars[0]!;
    expect(s.events.some((e) => e.type === 'carWarned')).toBe(true);
    expect(car.warn).toBeGreaterThan(1.9);
    const path = carPath(s, car);
    expect(path).toBe(car.path);
    let length = 0;
    for (let i = 2; i < path.length; i += 2) length += Math.hypot(path[i]! - path[i - 2]!, path[i + 1]! - path[i - 1]!);
    expect(length).toBeCloseTo(2 * tuning.CAR_HALF_LENGTH, 3);
    // It bends: some point of the path lies off the straight line from end to end.
    const [ax, ay, bx, by] = [path[0]!, path[1]!, path[path.length - 2]!, path[path.length - 1]!];
    const chord = Math.hypot(bx - ax, by - ay);
    let off = 0;
    for (let i = 0; i < path.length; i += 2) {
      off = Math.max(off, Math.abs((bx - ax) * (path[i + 1]! - ay) - (by - ay) * (path[i]! - ax)) / chord);
    }
    expect(off).toBeGreaterThan(5);
    let driven = 0;
    for (let i = 0; i < 600 && s.cars.length > 0; i++) {
      step(s, idle, DT);
      const c = s.cars[0];
      if (!c) break;
      expect(roadGap(s, c.x, c.y)).toBeLessThanOrEqual(0.5);
      if (c.warn <= 0) driven++;
    }
    expect(driven).toBeGreaterThan(60);
    expect(s.cars).toHaveLength(0);
  });

  test('it hurts her when it reaches her on the road', () => {
    const s = suburb(300, 500);
    s.attackTimers.car = 0.01;
    for (let i = 0; i < 300; i++) step(s, idle, DT);
    expect(s.player.health).toBeCloseTo(100 - tuning.CAR_DAMAGE, 3);
  });

  test('with no road within 400 units a car comes on the nearest road', () => {
    const s = suburb(0, 0);
    s.attackTimers.car = 0.01;
    step(s, idle, DT);
    expect(s.cars).toHaveLength(1);
    expect(roadGap(s, s.cars[0]!.x, s.cars[0]!.y)).toBeLessThanOrEqual(0.5);
  });
});
