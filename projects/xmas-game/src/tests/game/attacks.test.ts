// @vitest-environment node
import { vi } from 'vitest';
import { createGame, idleInput, step, tuning } from '../../game';
import type { Biome, GameState, Snowman } from '../../game';

vi.mock('../../game/levels', () => import('../open-levels'));

const idle = idleInput();
const DT = 1 / 60;

/** A run in this biome with no spawns and no chests, and no attack due yet. */
function quiet(biome: Biome): GameState {
  const s = createGame(1);
  s.biome = biome;
  s.spawnBudget = -1e9;
  s.chestTimer = 1e9;
  return s;
}

function run(s: GameState, steps: number) {
  for (let i = 0; i < steps; i++) step(s, idle, DT);
}

function addEnemy(
  s: GameState,
  x: number,
  y: number,
  health = 1000,
  kind: Snowman['kind'] = 'snowman',
): Snowman {
  const e: Snowman = {
    id: s.nextId++,
    kind,
    x,
    y,
    radius: tuning.SNOWMAN_RADIUS,
    health,
    maxHealth: health,
    facingX: 0,
    facingY: 0,
    hitTimer: 0,
    throwTimer: 0,
  };
  s.enemies.push(e);
  return e;
}

function zoneOnHer(s: GameState, kind: 'puddle' | 'cloud' | 'nail') {
  s.zones.push({ id: s.nextId++, kind, x: 0, y: 0, radius: 18, warn: 0, life: 10 });
}

function battery(s: GameState, life: number, x = 0) {
  s.shots.push({
    id: s.nextId++,
    kind: 'battery',
    x,
    y: 0,
    radius: tuning.SHOT_RADIUS,
    vx: 0,
    vy: 0,
    damage: 5,
    life,
  });
}

describe('the ticking clock', () => {
  test('lands within 40 units of her and ticks for 3 seconds', () => {
    const s = quiet('lake');
    s.attackTimers.clock = 0.01;
    step(s, idle, DT);
    const z = s.zones[0]!;
    expect(z.kind).toBe('clock');
    expect(Math.hypot(z.x, z.y)).toBeLessThanOrEqual(40);
    expect(z.radius).toBe(28);
    expect(z.warn).toBeGreaterThan(2.9);
    expect(s.attackTimers.clock).toBeGreaterThanOrEqual(12);
  });

  test('bursts once: 12 to her and to every enemy inside', () => {
    const s = quiet('lake');
    s.zones.push({ id: 90, kind: 'clock', x: 0, y: 0, radius: 28, warn: 0.01, life: 0 });
    addEnemy(s, 15, 0, 5);
    const far = addEnemy(s, 150, 0, 5);
    step(s, idle, DT);
    expect(s.player.health).toBe(88);
    expect(s.damageTaken).toBe(12);
    expect(s.defeated).toBe(1);
    expect(far.health).toBe(5);
    expect(s.zones).toHaveLength(0);
    expect(s.events.map((e) => e.type)).toContain('clockBurst');
  });
});

describe('the swarm of claim forms', () => {
  test('eight forms appear together on one side of the ring', () => {
    const s = quiet('dresden');
    s.attackTimers.forms = 0.01;
    step(s, idle, DT);
    const forms = s.enemies.filter((e) => e.kind === 'form');
    expect(forms).toHaveLength(8);
    const angles = forms.map((f) => Math.atan2(f.y, f.x));
    const spread = Math.max(...angles) - Math.min(...angles);
    expect(spread < 1.5 || spread > 2 * Math.PI - 1.5).toBe(true);
    expect(forms[0]!.maxHealth).toBe(1);
  });

  test('a form that touches her does its damage and is gone, not defeated', () => {
    // From many angles and distances: rounding can leave a form a hair
    // outside her reach, and it must still touch her.
    for (let n = 1; n <= 40; n++) {
      const s = createGame(n);
      s.biome = 'dresden';
      s.spawnBudget = -1e9;
      s.chestTimer = 1e9;
      const from = 20 + n * 0.37;
      addEnemy(s, Math.cos(n * 0.7) * from, Math.sin(n * 0.7) * from, 1000, 'form');
      for (let i = 0; i < 120 && s.enemies.length > 0; i++) step(s, idle, DT);
      expect(s.player.health).toBe(tuning.PLAYER_MAX_HEALTH - tuning.FORM_DAMAGE);
      expect(s.enemies).toHaveLength(0);
      expect(s.defeated).toBe(0);
    }
  });

  test('a form that a snowball defeats counts as defeated', () => {
    const s = quiet('dresden');
    addEnemy(s, 30, 0, 1, 'form');
    run(s, 20);
    expect(s.defeated).toBe(1);
  });
});

describe('the nails', () => {
  test('six nails land 40 to 80 units ahead of her facing', () => {
    const s = quiet('suburb');
    s.player.facingX = 1;
    s.player.facingY = 0;
    s.attackTimers.nails = 0.01;
    step(s, idle, DT);
    const nails = s.zones.filter((z) => z.kind === 'nail');
    expect(nails).toHaveLength(6);
    for (const n of nails) {
      expect(n.x).toBeGreaterThanOrEqual(10);
      expect(n.x).toBeLessThanOrEqual(110);
      expect(n.life).toBeGreaterThan(29.9);
    }
  });

  test('a nail does 4 when she steps on it and is then gone', () => {
    const s = quiet('suburb');
    zoneOnHer(s, 'nail');
    s.zones[0]!.radius = 3;
    step(s, idle, DT);
    expect(s.player.health).toBe(96);
    expect(s.zones).toHaveLength(0);
  });
});

describe('the puddle of AC fluid', () => {
  test('appears 30 to 70 units away and lies for 12 seconds', () => {
    const s = quiet('suburb');
    s.attackTimers.puddle = 0.01;
    step(s, idle, DT);
    const z = s.zones.find((q) => q.kind === 'puddle')!;
    expect(Math.hypot(z.x, z.y)).toBeGreaterThanOrEqual(30);
    expect(Math.hypot(z.x, z.y)).toBeLessThanOrEqual(70);
    expect(z.life).toBeGreaterThan(11.9);
  });

  test('inside it she walks at 60% of her speed', () => {
    const s = quiet('suburb');
    zoneOnHer(s, 'puddle');
    s.zones[0]!.radius = 22;
    for (let i = 0; i < 30; i++) step(s, { ...idle, moveX: 1 }, DT);
    expect(s.player.x).toBeCloseTo(30 * 0.6, 1);
  });
});

describe('the corrosion cloud', () => {
  test('a battery that hits her leaves a cloud, and so does one that runs out', () => {
    const s = quiet('suburb');
    battery(s, 1);
    step(s, idle, DT);
    expect(s.zones.filter((z) => z.kind === 'cloud')).toHaveLength(1);
    expect(s.player.health).toBe(95);
    const t = quiet('suburb');
    battery(t, 0.01, 100);
    step(t, idle, DT);
    const cloud = t.zones.find((z) => z.kind === 'cloud')!;
    expect(cloud.x).toBe(100);
    expect(cloud.radius).toBe(18);
    expect(cloud.life).toBeGreaterThan(4.9);
  });

  test('takes 4 health each second while she stands in it', () => {
    const s = quiet('suburb');
    zoneOnHer(s, 'cloud');
    run(s, 60);
    expect(s.player.health).toBeCloseTo(96, 1);
    expect(s.damageTaken).toBeCloseTo(4, 1);
  });

  test('clouds that overlap take what one cloud takes', () => {
    const s = quiet('suburb');
    zoneOnHer(s, 'cloud');
    zoneOnHer(s, 'cloud');
    zoneOnHer(s, 'cloud');
    run(s, 60);
    expect(s.player.health).toBeCloseTo(96, 1);
    expect(s.damageTaken).toBeCloseTo(4, 1);
  });
});

describe('the reckless car', () => {
  test('warns for 2 seconds on a line through her', () => {
    const s = quiet('suburb');
    s.attackTimers.car = 0.01;
    step(s, idle, DT);
    const car = s.cars[0]!;
    expect(s.events.some((e) => e.type === 'carWarned')).toBe(true);
    expect(car.warn).toBeGreaterThan(1.9);
    expect(Math.hypot(car.fromX, car.fromY)).toBeCloseTo(300, 3);
    expect(Math.hypot(car.toX, car.toY)).toBeCloseTo(300, 3);
    const x = car.x;
    run(s, 60);
    expect(car.x).toBe(x);
    run(s, 70);
    expect(car.x).not.toBe(x);
  });

  test('hurts her once for 15 and every enemy it touches for 15', () => {
    const s = quiet('suburb');
    s.cars.push({
      id: 80,
      x: -30,
      y: 0,
      radius: 9,
      warn: 0,
      fromX: -30,
      fromY: 0,
      toX: 300,
      toY: 0,
      vx: 260,
      vy: 0,
    });
    addEnemy(s, 60, 0, 10);
    run(s, 30);
    expect(s.player.health).toBe(85);
    expect(s.defeated).toBe(1);
  });
});
