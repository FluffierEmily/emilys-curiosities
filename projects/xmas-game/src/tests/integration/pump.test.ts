// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { createGame, idleInput, partsNear, startPumps, step, tuning } from '../../game';
import type { GameState, Pump } from '../../game';

const idle = idleInput();
const DT = 1 / 60;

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
      fromX: p.x, fromY: p.y, toX: p.x + 100, toY: p.y, vx: 0, vy: 0, path: [p.x, p.y, p.x + 100, p.y], along: 0,
    });
    run(s, 2);
    expect(p.gone).toBe(true);
  });
});
