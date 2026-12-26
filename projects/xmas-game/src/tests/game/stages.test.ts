// @vitest-environment node
import { vi } from 'vitest';
import { createGame, idleInput, step, tuning } from '../../game';
import type { GameState, Snowman } from '../../game';

vi.mock('../../game/levels', () => import('../open-levels'));

const idle = idleInput();
const DT = 1 / 60;

/** A run with no spawns and no chests, so that a test sees only its own setup. */
function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = -1e9;
  s.chestTimer = 1e9;
  return s;
}

function run(s: GameState, steps: number) {
  for (let i = 0; i < steps; i++) step(s, idle, DT);
}

function addEnemy(
  s: GameState,
  kind: Snowman['kind'],
  x: number,
  y: number,
  health = 1000,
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
    throwTimer: kind === 'elf' ? tuning.ELF_THROW_INTERVAL : 0,
  };
  s.enemies.push(e);
  return e;
}

/** A portal on top of her, so that the next step enters it. */
function portalOnHer(s: GameState) {
  s.portal = { id: s.nextId++, x: 0, y: 0, radius: tuning.PORTAL_RADIUS };
}

/** A shot that sits on her and flies nowhere. */
function shotOnHer(s: GameState) {
  s.shots.push({
    id: s.nextId++,
    kind: 'ornament',
    x: 0,
    y: 0,
    radius: tuning.SHOT_RADIUS,
    vx: 0,
    vy: 0,
    damage: tuning.SHOT_DAMAGE,
    life: 1,
  });
}

describe('the portal', () => {
  test('opens at 180 seconds, 200 to 300 units away, and stays', () => {
    const s = quiet();
    s.stageTime = 179.8;
    step(s, idle, 0.1);
    expect(s.portal).toBeNull();
    step(s, idle, 0.1);
    expect(s.events.map((e) => e.type)).toContain('portalOpened');
    const p = s.portal!;
    expect(Math.hypot(p.x, p.y)).toBeGreaterThanOrEqual(200);
    expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(300);
    s.player.x = 50;
    run(s, 60);
    expect(s.portal).toBe(p);
  });

  test('the stage goes on after it opens', () => {
    const s = quiet();
    s.stageTime = 180;
    step(s, idle, 0.1);
    s.spawnBudget = 1;
    run(s, 60);
    expect(s.stageTime).toBeGreaterThan(181);
    expect(s.stage).toBe(0);
    expect(s.enemies.length).toBeGreaterThan(0);
  });

  test('touching it starts the next stage, keeps her health and items', () => {
    const s = quiet();
    s.player.health = 40;
    s.items.mocha = 2;
    s.stageTime = 200;
    addEnemy(s, 'snowman', 100, 0);
    s.chests.push({ id: 99, x: 90, y: 90, radius: 8 });
    s.treats.push({ id: 98, x: 60, y: 60, radius: 4, heal: 10, life: 20 });
    s.shots.push({ ...shotShape(), x: 50, y: 0 });
    s.zones.push({ id: 97, kind: 'nail', x: 30, y: 0, radius: 3, warn: 0, life: 9 });
    portalOnHer(s);
    step(s, idle, DT);
    expect(s.stage).toBe(1);
    expect(s.biome).toBe('lake');
    expect(s.stageTime).toBeLessThan(0.1);
    expect(s.portal).toBeNull();
    for (const list of [s.enemies, s.shots, s.zones, s.cars, s.chests, s.treats]) {
      expect(list).toHaveLength(0);
    }
    expect(s.player.health).toBe(40);
    expect(s.items.mocha).toBe(2);
  });

  test('gives one legendary item, named in stageStarted', () => {
    const s = quiet();
    portalOnHer(s);
    step(s, idle, DT);
    const ev = s.events.find((e) => e.type === 'stageStarted');
    expect(ev).toBeDefined();
    if (ev?.type !== 'stageStarted') return;
    expect(['kaiserschmarrn', 'moro', 'necklace']).toContain(ev.item);
    expect(s.items[ev.item]).toBe(1);
    expect(ev.biome).toBe('lake');
    expect(ev.lap).toBe(1);
  });

  test('protects her for 2 seconds on arrival', () => {
    const s = quiet();
    portalOnHer(s);
    step(s, idle, DT);
    s.spawnBudget = -1e9;
    addEnemy(s, 'snowman', 0, 0);
    shotOnHer(s);
    run(s, 60);
    expect(s.player.health).toBe(100);
    run(s, 90);
    expect(s.player.health).toBeLessThan(100);
  });

  test('the fourth stage ends the lap and the forest comes back', () => {
    const s = quiet();
    s.stage = 3;
    s.biome = 'suburb';
    portalOnHer(s);
    step(s, idle, DT);
    expect(s.events).toContainEqual({ type: 'lapCompleted', lap: 1 });
    expect(s.lap).toBe(2);
    expect(s.biome).toBe('forest');
  });
});

describe('the difficulty clock', () => {
  test('adds 60 seconds for each finished stage to the health of new enemies', () => {
    const s = quiet();
    s.stage = 2;
    s.spawnBudget = 1;
    step(s, idle, DT);
    const e = s.enemies[0]!;
    // Clock 120: floor(2 + 1.2 + 2.88) = 6 for a snowman.
    const share = { snowman: 1, gingerbread: 0.6, elf: 0.5, form: 1, wolf: tuning.WOLF_HEALTH }[e.kind];
    expect(e.maxHealth).toBeCloseTo(6 * share, 5);
  });

  test('lap scaling adds 25% to health and shot damage for each later lap', () => {
    const s = quiet();
    s.lap = 3;
    s.spawnBudget = 1;
    step(s, idle, DT);
    const e = s.enemies[0]!;
    const share = { snowman: 1, gingerbread: 0.6, elf: 0.5, form: 1, wolf: tuning.WOLF_HEALTH }[e.kind];
    expect(e.maxHealth).toBeCloseTo(2 * share * 1.5, 5);
    const elf = addEnemy(s, 'elf', 80, 0);
    elf.throwTimer = 0.01;
    run(s, 2);
    expect(s.shots[0]!.damage).toBeCloseTo(tuning.SHOT_DAMAGE * 1.5, 5);
  });
});

describe('the enemy kinds', () => {
  test('a gingerbread is quicker than a snowman and touches for 0.75', () => {
    const s = quiet();
    const g = addEnemy(s, 'gingerbread', 100, 0);
    const m = addEnemy(s, 'snowman', -100, 0);
    run(s, 60);
    expect(100 - g.x).toBeCloseTo(16 * 1.15, 1);
    expect(m.x + 100).toBeCloseTo(16, 1);
    const c = quiet();
    addEnemy(c, 'gingerbread', 0, 0);
    run(c, 60);
    expect(c.player.health).toBeCloseTo(100 - tuning.SNOWMAN_CONTACT_DPS * tuning.GINGERBREAD_CONTACT, 1);
  });

  test('a gingerbread never runs faster than 57', () => {
    const s = quiet();
    s.stage = 100;
    const g = addEnemy(s, 'gingerbread', 400, 0);
    run(s, 60);
    expect(400 - g.x).toBeCloseTo(57, 1);
  });

  test('an elf stops at 80 units, throws at her, and does not hurt on touch', () => {
    const s = quiet();
    const elf = addEnemy(s, 'elf', 90, 0);
    elf.throwTimer = 0.5;
    run(s, 36);
    expect(s.shots).toHaveLength(1);
    const shot = s.shots[0]!;
    expect(shot.kind).toBe('ornament');
    expect(shot.vx).toBeCloseTo(-80, 3);
    run(s, 24);
    expect(Math.hypot(elf.x, elf.y)).toBeCloseTo(80, 1);
    const c = quiet();
    addEnemy(c, 'elf', 0, 0);
    run(c, 60);
    expect(c.player.health).toBe(100);
  });

  test('at most 6 elves live; the next one spawns as a snowman', () => {
    const s = quiet();
    s.biome = 'suburb';
    s.stageTime = 100;
    s.spawnBudget = 40;
    step(s, idle, DT);
    const elves = s.enemies.filter((e) => e.kind === 'elf').length;
    expect(s.enemies.length).toBeGreaterThan(20);
    expect(elves).toBe(6);
  });
});

describe('a shot', () => {
  test('does its damage to her, counted in damageTaken', () => {
    const s = quiet();
    shotOnHer(s);
    step(s, idle, DT);
    expect(s.player.health).toBe(100 - tuning.SHOT_DAMAGE);
    expect(s.damageTaken).toBe(tuning.SHOT_DAMAGE);
    expect(s.shots).toHaveLength(0);
  });

  test('does nothing while she dashes or is protected', () => {
    const s = quiet();
    s.player.dashTimer = 0.1;
    s.player.safeTimer = 0.1;
    shotOnHer(s);
    step(s, idle, DT);
    expect(s.player.health).toBe(100);
    const p = quiet();
    p.protectionTimer = 1;
    shotOnHer(p);
    step(p, idle, DT);
    expect(p.player.health).toBe(100);
  });

  test('is cut by the curl and passes through enemies', () => {
    const s = quiet();
    s.player.curled = true;
    s.player.curlCharge = 0.5;
    shotOnHer(s);
    step(s, { ...idle, curl: true }, DT);
    expect(s.player.health).toBeCloseTo(100 - tuning.SHOT_DAMAGE * 0.25, 5);
    const t = quiet();
    addEnemy(t, 'snowman', 30, 0);
    t.shots.push({ ...shotShape(), x: 20, y: 0, vx: 80 });
    run(t, 30);
    expect(t.shots.length).toBeGreaterThan(0);
    expect(t.shots[0]!.x).toBeGreaterThan(30);
  });
});

/** A shot far from her, to be placed by a test. */
function shotShape() {
  return {
    id: 500,
    kind: 'ornament' as const,
    x: 0,
    y: 0,
    radius: tuning.SHOT_RADIUS,
    vx: 0,
    vy: 0,
    damage: tuning.SHOT_DAMAGE,
    life: 5,
  };
}
