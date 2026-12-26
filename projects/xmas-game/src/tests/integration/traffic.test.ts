// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { createGame, idleInput, levelOf, partsNear, startPumps, startTrams, step, tuning } from '../../game';
import type { GameState, Pump, Tram } from '../../game';
import type { TramWagon } from '../../game/types';
import { LEVEL_SIZE, roadDistance } from '../../game/levels/level';

const idle = idleInput();
const DT = 1 / 60;

// The car.
{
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
      const path = car.path;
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
}

// The tram.
{
  const HALF_W = tuning.TRAM_WIDTH / 2;
  const HALF_L = tuning.TRAM_LENGTH / 2;

  /** A run in Dresden with nothing due. */
  function dresden(seed = 1): GameState {
    const s = createGame(seed);
    s.biome = 'dresden';
    startTrams(s);
    s.spawnBudget = -1e9;
    s.chestTimer = 1e9;
    s.attackTimers.forms = 1e9;
    s.player.x = 100;
    s.player.y = 700;
    return s;
  }

  /** Holds the tram of the long street near 100 units along its line, in a pass. */
  function hold(t: Tram): void {
    t.active = true;
    t.along = 100;
    t.target = 100;
    t.offX = 0;
    t.offY = 0;
  }

  /** Her place in the frame of the tram or of one wagon: along its long side, and across it. */
  function frame(t: TramWagon, x: number, y: number): { u: number; v: number } {
    const rx = x - t.x;
    const ry = y - t.y;
    return { u: rx * t.dx + ry * t.dy, v: ry * t.dx - rx * t.dy };
  }

  /** Units from a point to the rails of the tram, in any copy of the level. */
  function railGap(t: Tram, x: number, y: number): number {
    const { pts, dispX, dispY } = t.route;
    let best = Infinity;
    for (let k = -2; k <= 2; k++) {
      const ox = t.offX + k * dispX;
      const oy = t.offY + k * dispY;
      for (let i = 2; i < pts.length; i += 2) {
        const [ax, ay] = [pts[i - 2]! + ox, pts[i - 1]! + oy];
        const [sx, sy] = [pts[i]! + ox - ax, pts[i + 1]! + oy - ay];
        const u = Math.max(0, Math.min(1, ((x - ax) * sx + (y - ay) * sy) / (sx * sx + sy * sy)));
        best = Math.min(best, Math.hypot(ax + sx * u - x, ay + sy * u - y));
      }
    }
    return best;
  }

  /** True when her body touches a wagon of an active tram. */
  function touches(s: GameState): boolean {
    return s.trams.some(
      (t) =>
        t.active &&
        t.wagons.some((w) => {
          const { u, v } = frame(w, s.player.x, s.player.y);
          return Math.abs(u) < HALF_L + s.player.radius && Math.abs(v) < HALF_W + s.player.radius;
        }),
    );
  }

  describe('the tram of Dresden', () => {
    test('a pass has 3 to 5 wagons, not always as many, and each lies on the rails', () => {
      const counts = new Set<number>();
      for (let seed = 1; seed <= 12; seed++) {
        const s = dresden(seed);
        step(s, idle, DT);
        const t = s.trams[0]!;
        counts.add(t.wagons.length);
        for (const w of t.wagons) expect(railGap(t, w.x, w.y)).toBeLessThan(0.001);
      }
      expect(counts.size).toBeGreaterThan(1);
      for (const n of counts) {
        expect(n).toBeGreaterThanOrEqual(tuning.TRAM_WAGONS_MIN);
        expect(n).toBeLessThanOrEqual(tuning.TRAM_WAGONS_MAX);
      }
    });

    test('a middle wagon and the last one carry her aside', () => {
      const s = dresden();
      const t = s.trams[0]!;
      hold(t);
      step(s, idle, DT);
      for (const i of [1, t.wagons.length - 1]) {
        const w = t.wagons[i]!;
        s.player.x = w.x - w.dy * 3;
        s.player.y = w.y + w.dx * 3;
        hold(t);
        step(s, idle, DT);
        expect(frame(w, s.player.x, s.player.y).v).toBeGreaterThanOrEqual(HALF_W + s.player.radius - 0.05);
        expect(touches(s)).toBe(false);
      }
    });

    test('from a gap between two wagons, also at a bend, she ends up outside every wagon', () => {
      const s = dresden();
      const t = s.trams[0]!;
      const spacing = tuning.TRAM_LENGTH + tuning.TRAM_GAP;
      for (let along = 0; along < t.route.length; along += 40) {
        const place = () => {
          hold(t);
          t.along = along;
          t.target = along;
        };
        place();
        step(s, idle, DT);
        const [a, b] = [t.wagons[0]!, t.wagons[1]!];
        for (const v of [-6, 0, 6]) {
          s.player.x = (a.x + b.x) / 2 - a.dy * v;
          s.player.y = (a.y + b.y) / 2 + a.dx * v;
          place();
          step(s, idle, DT);
          expect(Math.abs((s.player.x - a.x) * a.dx + (s.player.y - a.y) * a.dy)).toBeLessThan(spacing);
          expect(touches(s)).toBe(false);
        }
      }
    });

    test('a pass ends when the last wagon is past its range', () => {
      const s = dresden();
      const t = s.trams[0]!;
      step(s, idle, DT);
      const tail = (t.wagons.length - 1) * (tuning.TRAM_LENGTH + tuning.TRAM_GAP);
      t.along = t.target + tuning.TRAM_RANGE + tail - 5;
      step(s, idle, DT);
      expect(t.active).toBe(true);
      t.along += 10;
      step(s, idle, DT);
      expect(t.active).toBe(false);
    });

    test('it drives along its line at its speed, and tells the sound', () => {
      const s = dresden();
      const t = s.trams[0]!;
      step(s, idle, DT);
      expect(s.events.some((e) => e.type === 'tramComing')).toBe(true);
      expect(t.active).toBe(true);
      const [x, y] = [t.x, t.y];
      for (let i = 0; i < 60; i++) step(s, idle, DT);
      expect(Math.hypot(t.x - x, t.y - y)).toBeGreaterThan(tuning.TRAM_SPEED * 0.9);
      expect(Math.hypot(t.dx, t.dy)).toBeCloseTo(1, 6);
    });

    test('she cannot walk through it', () => {
      const s = dresden();
      const t = s.trams[0]!;
      hold(t);
      step(s, idle, DT);
      s.player.x = t.x - t.dy * 40;
      s.player.y = t.y + t.dx * 40;
      for (let i = 0; i < 90; i++) {
        hold(t);
        step(s, { ...idle, moveX: 0, moveY: -1 }, DT);
        const { u, v } = frame(t, s.player.x, s.player.y);
        if (Math.abs(u) < HALF_L) expect(Math.abs(v)).toBeGreaterThanOrEqual(HALF_W + s.player.radius - 0.05);
      }
      // She stands at its side, not past it.
      expect(frame(t, s.player.x, s.player.y).v).toBeGreaterThan(0);
    });

    test('it carries her and a snowman aside when it reaches them, and her health stays', () => {
      const s = dresden();
      const t = s.trams[0]!;
      hold(t);
      step(s, idle, DT);
      s.player.x = t.x - t.dy * 3;
      s.player.y = t.y + t.dx * 3;
      s.enemies.push({
        id: 900,
        x: t.x + t.dy * 3,
        y: t.y - t.dx * 3,
        radius: tuning.SNOWMAN_RADIUS,
        health: 1e6,
        maxHealth: 1e6,
        facingX: 0,
        facingY: 0,
        hitTimer: 0,
        throwTimer: 0,
        kind: 'snowman',
      });
      hold(t);
      step(s, idle, DT);
      const her = frame(t, s.player.x, s.player.y);
      const him = frame(t, s.enemies[0]!.x, s.enemies[0]!.y);
      expect(her.v).toBeGreaterThanOrEqual(HALF_W + s.player.radius - 0.05);
      expect(him.v).toBeLessThanOrEqual(-(HALF_W + tuning.SNOWMAN_RADIUS) + 0.05);
      expect(s.player.health).toBe(s.player.maxHealth);
    });

    test('a snowball ends at it', () => {
      const s = dresden();
      const t = s.trams[0]!;
      hold(t);
      step(s, idle, DT);
      const aim = (id: number, side: number) => ({
        id,
        x: t.x - t.dy * 30 * side,
        y: t.y + t.dx * 30 * side,
        radius: tuning.SNOWBALL_RADIUS,
        vx: t.dy * side * tuning.SNOWBALL_SPEED,
        vy: -t.dx * side * tuning.SNOWBALL_SPEED,
        damage: 1,
        pierce: 0,
        hitIds: [],
        life: 5,
      });
      s.snowballs.push(aim(901, 1));
      for (let i = 0; i < 20; i++) {
        hold(t);
        step(s, idle, DT);
      }
      expect(s.snowballs).toHaveLength(0);
      // The same ball with no tram flies on.
      t.active = false;
      t.wait = 1e9;
      s.snowballs.push(aim(902, 1));
      for (let i = 0; i < 20; i++) step(s, idle, DT);
      expect(s.snowballs).toHaveLength(1);
    });

    test('there is no tram in the forest', () => {
      const s = createGame(1);
      expect(s.biome).toBe('forest');
      expect(s.trams).toHaveLength(0);
      for (let i = 0; i < 10; i++) step(s, idle, DT);
      expect(s.trams).toHaveLength(0);
    });
  });
}

// The pump.
{
  /** A run in the suburb, on the real level, with nothing due. */
  function suburb(): GameState {
    const s = createGame(1);
    s.biome = 'suburb';
    startPumps(s);
    s.spawnBudget = -1e9;
    s.chestTimer = 1e9;
    s.attackTimers.nails = 1e9;
    s.attackTimers.puddle = 1e9;
    s.attackTimers.hail = 1e9;
    s.attackTimers.car = 1e9;
    return s;
  }

  /** The pump of the south row, in the middle island. Its neighbour to the north is 40 away. */
  function southPump(s: GameState): Pump {
    const south = s.pumps.reduce((a, b) => (b.y > a.y ? b : a));
    return s.pumps.filter((p) => p.y === south.y).sort((a, b) => a.x - b.x)[1]!;
  }

  function ball(s: GameState, p: Pump) {
    return {
      id: s.nextId++,
      x: p.x,
      y: p.y + p.halfH + 4,
      radius: tuning.SNOWBALL_RADIUS,
      vx: 0,
      vy: -tuning.SNOWBALL_SPEED,
      damage: 1,
      pierce: 0,
      hitIds: [],
      life: 5,
    };
  }

  function snowman(s: GameState, x: number, y: number, health: number) {
    s.enemies.push({
      id: s.nextId++,
      x,
      y,
      radius: tuning.SNOWMAN_RADIUS,
      health,
      maxHealth: health,
      facingX: 0,
      facingY: 0,
      hitTimer: 0,
      throwTimer: 0,
      kind: 'snowman',
    });
  }

  function run(s: GameState, steps: number): void {
    for (let i = 0; i < steps; i++) step(s, idle, DT);
  }

  describe('the pumps of the gas station', () => {
    test('there are six, whole, in the suburb and none elsewhere', () => {
      const s = suburb();
      expect(s.pumps).toHaveLength(6);
      expect(s.pumps.every((p) => !p.gone && p.hits === 0)).toBe(true);
      expect(createGame(1).pumps).toHaveLength(0);
    });

    test('two snowballs do not set a pump off, three do, and it blocks no more', () => {
      const s = suburb();
      const p = southPump(s);
      s.player.x = p.x + 200;
      s.player.y = p.y + 200;
      expect(partsNear(s, p.x, p.y, 2).some((q) => q.id === p.id)).toBe(true);
      s.snowballs.push(ball(s, p), ball(s, p));
      run(s, 3);
      expect(p.hits).toBe(2);
      expect(p.gone).toBe(false);
      s.snowballs.push(ball(s, p));
      run(s, 3);
      expect(p.gone).toBe(true);
      expect(partsNear(s, p.x, p.y, 2).some((q) => q.id === p.id)).toBe(false);
    });

    test('the blast kills every enemy in it, even one with much health, and takes 20 of her health', () => {
      const s = suburb();
      const p = southPump(s);
      s.player.x = p.x;
      s.player.y = p.y + 25;
      snowman(s, p.x + 30, p.y, 1e6);
      snowman(s, p.x - 30, p.y + 10, 5);
      snowman(s, p.x + 300, p.y, 1e6);
      s.snowballs.push(ball(s, p), ball(s, p), ball(s, p));
      let blast: { x: number; y: number; radius: number } | undefined;
      for (let i = 0; i < 4 && !blast; i++) {
        step(s, idle, DT);
        const e = s.events.find((ev) => ev.type === 'pumpBlast');
        if (e?.type === 'pumpBlast') blast = e;
      }
      expect(blast?.radius).toBe(tuning.PUMP_BLAST_RADIUS);
      expect(s.enemies).toHaveLength(1);
      expect(s.enemies[0]!.x).toBeGreaterThan(p.x + 200);
      expect(s.defeated).toBe(2);
      expect(s.player.health).toBe(100 - tuning.PUMP_BLAST_DAMAGE);
    });

    test('a pump within 50 goes off after it, and a chain takes 20 of her health once', () => {
      const s = suburb();
      const p = southPump(s);
      const next = s.pumps.find((q) => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 45)!;
      s.player.x = p.x;
      s.player.y = p.y + 25;
      s.snowballs.push(ball(s, p), ball(s, p), ball(s, p));
      run(s, 2);
      expect(p.gone).toBe(true);
      expect(next.gone).toBe(false);
      run(s, 4);
      expect(next.gone).toBe(false);
      run(s, 9);
      expect(next.gone).toBe(true);
      run(s, 60);
      expect(s.pumps.every((q) => q.gone)).toBe(true);
      expect(s.player.health).toBe(100 - tuning.PUMP_BLAST_DAMAGE);
    });

    test('a car that touches a pump sets it off', () => {
      const s = suburb();
      const p = southPump(s);
      s.player.x = p.x + 300;
      s.player.y = p.y + 300;
      s.cars.push({
        id: 990, x: p.x, y: p.y, radius: tuning.CAR_RADIUS, warn: 0,
        fromX: p.x, fromY: p.y, toX: p.x + 100, toY: p.y, vx: 0, vy: 0, path: [p.x, p.y, p.x + 100, p.y], along: 0, hitIds: [],
      });
      run(s, 2);
      expect(p.gone).toBe(true);
    });
  });
}
