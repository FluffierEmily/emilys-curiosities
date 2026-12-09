// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { createGame, idleInput, startTrams, step, tuning } from '../../game';
import type { GameState, Tram } from '../../game';

const idle = idleInput();
const DT = 1 / 60;
const HALF_W = tuning.TRAM_WIDTH / 2;
const HALF_L = tuning.TRAM_LENGTH / 2;

/** A run in Dresden with nothing due. */
function dresden(): GameState {
  const s = createGame(1);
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

/** Her place in the frame of the tram: along its long side, and across it. */
function frame(t: Tram, x: number, y: number): { u: number; v: number } {
  const rx = x - t.x;
  const ry = y - t.y;
  return { u: rx * t.dx + ry * t.dy, v: ry * t.dx - rx * t.dy };
}

describe('the tram of Dresden', () => {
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
