// @vitest-environment node
// Sandy Hook: the dagger elves, the deer, and the shallow water, on the real level.
import { createGame, groundKindAt, idleInput, startDeer, step, tuning } from '../../game';
import type { GameState, Snowman } from '../../game';
import { newStab } from '../../game/dagger-elf';

const DT = 1 / 60;

/** A run on the wide shallows off the ocean beaches of Sandy Hook, with nothing due. */
function quiet(): GameState {
  const s = createGame(1);
  s.biome = 'sandyHook';
  s.stageTime = 0;
  s.spawnBudget = -1e9;
  s.chests.length = 0;
  s.chestTimer = Infinity;
  s.fireTimer = 1e9;
  s.player.x = 1150;
  s.player.y = 660;
  return s;
}

function addElf(s: GameState, dx: number, dy = 0): Snowman {
  const e: Snowman = {
    id: s.nextId++, kind: 'daggerElf', x: s.player.x + dx, y: s.player.y + dy, radius: tuning.SNOWMAN_RADIUS,
    health: 1000, maxHealth: 1000, facingX: 0, facingY: 0, hitTimer: 0, throwTimer: 0, stab: newStab(),
  };
  s.enemies.push(e);
  return e;
}

function run(s: GameState, seconds: number, input = idleInput()): void {
  for (let i = 0; i < Math.round(seconds / DT); i++) step(s, input, DT);
}

describe('the dagger elf', () => {
  it('runs faster than she walks, and stabs her when she stands still', () => {
    const s = quiet();
    const e = addElf(s, 80);
    run(s, 0.5);
    expect(s.player.x + 80 - e.x).toBeCloseTo(tuning.DAGGER_SPEED / 2, 0);
    expect(tuning.DAGGER_SPEED).toBeGreaterThan(tuning.PLAYER_SPEED);
    run(s, 0.6);
    // It has come up to her, and it raises its daggers first: no damage yet.
    expect(e.stab!.state).toBe('ready');
    expect(s.player.health).toBe(100);
    run(s, tuning.DAGGER_READY_TIME + tuning.DAGGER_STAB_TIME);
    expect(s.player.health).toBe(100 - tuning.DAGGER_DAMAGE);
    expect(e.stab!.state).toBe('rest');
    // Its touch does nothing: the next loss is the next stab.
    run(s, tuning.DAGGER_REST_TIME - 0.1);
    expect(s.player.health).toBe(100 - tuning.DAGGER_DAMAGE);
    run(s, 0.6);
    expect(s.player.health).toBe(100 - 2 * tuning.DAGGER_DAMAGE);
  });

  it.each([[0, 1], [0, -1], [-0.7, 0.7], [-1, 0]])('misses her when she walks off (%d, %d) a moment after the daggers go up', (moveX, moveY) => {
    const s = quiet();
    const e = addElf(s, tuning.DAGGER_STAND_DISTANCE);
    while (e.stab!.state !== 'ready') step(s, idleInput(), DT);
    // The time that it takes her to see it.
    run(s, 0.15);
    run(s, tuning.DAGGER_READY_TIME + tuning.DAGGER_STAB_TIME, { ...idleInput(), moveX, moveY });
    expect(e.stab).toMatchObject({ state: 'rest' });
    expect(s.player.health).toBe(100);
  });

  it('attacks with at most two at the same time', () => {
    const s = quiet();
    for (let i = 0; i < 5; i++) addElf(s, 40 * Math.cos(i * 1.2), 40 * Math.sin(i * 1.2));
    let most = 0;
    for (let i = 0; i < 180; i++) {
      step(s, idleInput(), DT);
      most = Math.max(most, s.enemies.filter((e) => e.stab!.state === 'ready' || e.stab!.state === 'stab').length);
    }
    expect(most).toBe(tuning.DAGGER_BUSY_MAX);
  });

  it('does not hurt her while she dashes', () => {
    const s = quiet();
    const e = addElf(s, tuning.DAGGER_STAND_DISTANCE);
    while (e.stab!.state !== 'stab') step(s, idleInput(), DT);
    s.player.facingX = 0;
    s.player.facingY = 1;
    step(s, { ...idleInput(), dash: true }, DT);
    run(s, tuning.DAGGER_STAB_TIME);
    expect(s.player.health).toBe(100);
  });

  it('spawns only in Sandy Hook, and at most 5 live at the same time', () => {
    const s = quiet();
    s.player.health = s.player.maxHealth = 1e9;
    for (let i = 0; i < 80; i++) {
      s.spawnBudget = 1;
      step(s, idleInput(), DT);
    }
    expect(s.enemies.filter((e) => e.kind === 'daggerElf')).toHaveLength(tuning.DAGGER_MAX);
    for (const [biome, mix] of Object.entries(tuning.BIOME_MIX)) expect(mix.daggerElf > 0).toBe(biome === 'sandyHook');
  });
});

describe('the deer', () => {
  it('graze until she comes near, and then run away from her', () => {
    const s = quiet();
    startDeer(s);
    expect(s.deer.length).toBeGreaterThan(5);
    const deer = s.deer[0]!;
    const still = { x: deer.x, y: deer.y };
    run(s, 0.5);
    expect(deer).toMatchObject(still);
    s.player.x = deer.x - 40;
    s.player.y = deer.y;
    run(s, 0.5);
    expect(deer.x - s.player.x).toBeGreaterThan(70);
    run(s, 5);
    expect(deer.runTimer).toBe(0);
    expect(s.player.health).toBe(100);
  });

  it('come with the stage, and only where the level has them', () => {
    const s = createGame(1);
    expect(s.deer).toHaveLength(0);
    s.stage = 2;
    s.biome = 'dresden';
    s.portal = { id: 1e6, x: s.player.x, y: s.player.y, radius: tuning.PORTAL_RADIUS };
    step(s, idleInput(), DT);
    expect(s.biome).toBe('sandyHook');
    expect(s.deer.length).toBeGreaterThan(5);
  });
});

test('she wades through the shallow water at her full speed, and the deep water stops her', () => {
  const s = quiet();
  expect(groundKindAt(s, s.player.x, s.player.y)).toBe('shallow');
  // West from here lies the deep water off the beach.
  run(s, 0.5, { ...idleInput(), moveX: -1 });
  expect(s.player.x).toBeCloseTo(1150 - tuning.PLAYER_SPEED / 2, 0);
  run(s, 3, { ...idleInput(), moveX: -1 });
  expect(groundKindAt(s, s.player.x, s.player.y)).toBe('shallow');
  expect(groundKindAt(s, s.player.x - 3, s.player.y)).toBe('water');
});
