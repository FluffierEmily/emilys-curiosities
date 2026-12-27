// @vitest-environment node
import { vi } from 'vitest';
import { announceHunter, createGame, giveItem, idleInput, step, tuning } from '../../game';
import type { GameState, HunterKind, Input, Snowman } from '../../game';
import { newHunt } from '../../game/hunters';
import { random } from '../../game/random';
import { LEVELS } from '../open-levels';

vi.mock('../../game/levels', () => import('../open-levels'));

const DT = 1 / 60;

// A wall, a boulder, and a tree in Dresden, each far from the others and from where most tests stand.
LEVELS.dresden.parts.push({ kind: 'townHouse', x: 0, y: 300, halfW: 100, halfH: 20, rise: 30, solid: true });
// A closed yard, 40 units wide inside.
for (const [x, y, halfW, halfH] of [[-780, -30, 40, 10], [-780, 30, 40, 10], [-810, 0, 10, 40], [-750, 0, 10, 40]] as const) {
  LEVELS.dresden.parts.push({ kind: 'townHouse', x: x + 1200, y: y + 900, halfW, halfH, rise: 30, solid: true });
}
LEVELS.dresden.obstacles.push({ kind: 'low', x: 330, y: 0 }, { kind: 'tall', x: 330, y: 600 });

function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = -1e9;
  s.chestTimer = 1e9;
  s.fireTimer = 1e9;
  for (const key of Object.keys(s.attackTimers) as (keyof GameState['attackTimers'])[]) s.attackTimers[key] = 1e9;
  return s;
}

function inDresden(x: number, y: number): GameState {
  const s = quiet();
  s.biome = 'dresden';
  s.stage = 2;
  s.player.x = x;
  s.player.y = y;
  return s;
}

function add(s: GameState, kind: HunterKind, x: number, y: number): Snowman {
  const e: Snowman = {
    id: s.nextId++, kind, x, y, radius: tuning.HUNTER_RADIUS[kind], health: 1000, maxHealth: 1000,
    facingX: 0, facingY: 0, hitTimer: 0, throwTimer: 0, hunt: newHunt(),
  };
  s.enemies.push(e);
  return e;
}

/** Runs the game and returns the types of all events. */
function run(s: GameState, seconds: number, input: Partial<Input> = {}): string[] {
  const seen: string[] = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    step(s, { ...idleInput(), ...input }, DT);
    seen.push(...s.events.map((e) => e.type));
  }
  return seen;
}

/** Sets the random state so that the next roll brings a hunter, or brings none. */
function rig(s: GameState, comes: boolean): void {
  for (let seed = 1; ; seed++) {
    if (random({ rng: seed } as GameState) < tuning.HUNTER_CHANCE === comes) {
      s.rng = seed;
      return;
    }
  }
}

/** The hunter that a mark brings, or undefined. */
function atMark(s: GameState, mark: number, comes = true): Snowman | undefined {
  s.hunterMarks = mark;
  s.stageTime = tuning.HUNTER_TIMES[mark]! - DT / 2;
  rig(s, comes);
  run(s, tuning.HUNTER_WARN + 2 * DT);
  return s.enemies.find((e) => e.hunt);
}

describe('the marks of the countdown', () => {
  it('each mark brings its own hunter after the warning, on the spawn ring', () => {
    for (const [mark, kind] of (['tinselSnake', 'yuleCat', 'krampus'] as const).entries()) {
      const s = quiet();
      s.stage = 1;
      const e = atMark(s, mark)!;
      expect(e.kind).toBe(kind);
      expect(Math.hypot(e.x - s.player.x, e.y - s.player.y)).toBeGreaterThan(tuning.SPAWN_RADIUS - 10);
    }
  });

  it('a failed roll, a hunter that lives, and Krampus in the first stage bring none', () => {
    expect(atMark(quiet(), 0, false)).toBeUndefined();
    expect(atMark(quiet(), 2)).toBeUndefined();
    const s = quiet();
    add(s, 'tinselSnake', 400, 0);
    atMark(s, 1);
    expect(s.enemies.map((e) => e.kind)).toEqual(['tinselSnake']);
  });

  it('a new stage starts with every mark ahead and no hunter on its way', () => {
    const s = quiet();
    s.hunterMarks = 3;
    announceHunter(s, 'krampus');
    s.portal = { id: s.nextId++, x: 0, y: 0, radius: tuning.PORTAL_RADIUS };
    step(s, idleInput(), DT);
    expect(s.stage).toBe(1);
    expect([s.hunterMarks, s.hunterComing]).toEqual([0, null]);
  });
});

describe('the chase', () => {
  const cases = (['tinselSnake', 'yuleCat', 'krampus'] as const).flatMap((kind) => [0, 5].map((mochas) => [kind, mochas] as const));
  it.each(cases)('%s catches and hurts her when she walks straight away with %i mochas', (kind, mochas) => {
    const s = quiet();
    for (let i = 0; i < mochas; i++) giveItem(s, 'mocha');
    add(s, kind, -tuning.SPAWN_RADIUS, 0);
    run(s, 20, { moveX: 1 });
    expect(s.damageTaken).toBeGreaterThan(0);
  });

  it('a hunter that walls hold back starts again on the ring with the health it had', () => {
    const s = inDresden(-600, 900);
    // Inside the closed yard of the level.
    const e = add(s, 'krampus', -780, 900);
    e.health = 7;
    run(s, 4);
    expect(e.x).toBeLessThan(-740);
    let farthest = 0;
    for (let i = 0; i < 120; i++) {
      run(s, DT);
      farthest = Math.max(farthest, Math.hypot(e.x - s.player.x, e.y - s.player.y));
    }
    expect(farthest).toBeGreaterThan(tuning.SPAWN_RADIUS - 10);
    expect(e.health).toBe(7);
  });

  it('a defeated hunter leaves a chest, also when the field holds the most', () => {
    const s = quiet();
    for (let i = 0; i < tuning.CHEST_LIMIT; i++) s.chests.push({ id: s.nextId++, x: 300, y: 50 * i, radius: tuning.CHEST_RADIUS });
    add(s, 'yuleCat', 100, 0).health = 0;
    step(s, idleInput(), DT);
    expect(s.chests).toHaveLength(tuning.CHEST_LIMIT + 1);
    expect(s.chests.at(-1)).toMatchObject({ x: 100, y: 0 });
  });
});

describe('the tinsel snake', () => {
  it('wraps round her and slows her until the wrap ends', () => {
    const s = quiet();
    const e = add(s, 'tinselSnake', 14, 0);
    expect(run(s, 0.5)).toContain('wrapped');
    expect(s.player.health).toBeCloseTo(100 - tuning.SNAKE_DAMAGE, 5);
    const from = s.player.x;
    run(s, 1, { moveX: 1 });
    expect(s.player.x - from).toBeCloseTo(tuning.PLAYER_SPEED * tuning.SNAKE_SLOW, 0);
    run(s, 1);
    expect(e.hunt!.state).toBe('rest');
  });

  it('a dash breaks the wrap at once', () => {
    const s = quiet();
    const e = add(s, 'tinselSnake', 14, 0);
    run(s, 0.5);
    expect(e.hunt!.state).toBe('wrap');
    run(s, DT, { dash: true });
    expect(e.hunt!.state).toBe('rest');
  });
});

describe('the Yule Cat', () => {
  it('pounces for its damage when she stands', () => {
    const s = quiet();
    add(s, 'yuleCat', tuning.CAT_STAND_DISTANCE, 0);
    run(s, tuning.CAT_READY_TIME + tuning.CAT_POUNCE_TIME + 0.1);
    expect(s.player.health).toBeCloseTo(100 - tuning.CAT_DAMAGE, 5);
  });

  it('takes her for a cat when she is curled up, and wanders off', () => {
    const s = quiet();
    const e = add(s, 'yuleCat', tuning.CAT_STAND_DISTANCE, 0);
    const seen = run(s, tuning.CAT_READY_TIME + tuning.CAT_POUNCE_TIME + 0.1, { curl: true });
    expect(seen).toContain('catFooled');
    run(s, 3, { curl: true });
    expect(s.player.health).toBe(100);
    expect(e.hunt!.state).toBe('wander');
    expect(Math.hypot(e.x, e.y)).toBeGreaterThan(40);
  });

  it('jumps over a wall that stands between them', () => {
    const s = inDresden(0, 220);
    const e = add(s, 'yuleCat', 0, 420);
    let highest = 0;
    for (let i = 0; i < 180; i++) {
      step(s, idleInput(), DT);
      if (Math.abs(e.y - 300) < 20) highest = Math.max(highest, e.hunt!.lift);
      expect(Math.abs(e.x)).toBeLessThan(1);
    }
    expect(highest).toBe(1);
    expect(e.y).toBeLessThan(280);
  });
});

describe('Krampus', () => {
  /** He throws his chain at her in the first step. */
  function thrower(s: GameState, x: number, y: number): Snowman {
    const e = add(s, 'krampus', x, y);
    e.hunt!.wait = 0;
    return e;
  }

  it('his chain pulls her to him', () => {
    const s = quiet();
    const e = thrower(s, 75, 0);
    const seen = run(s, 1.6);
    expect(seen).toContain('chainThrown');
    expect(s.player.health).toBeLessThan(100);
    expect(e.x - s.player.x).toBeLessThan(20);
  });

  it('a step to the side dodges the chain, and a boulder stops it', () => {
    const s = quiet();
    thrower(s, 75, 0);
    run(s, 1.2, { moveY: 1 });
    expect(s.player.health).toBe(100);
    const behind = inDresden(290, 0);
    thrower(behind, 366, 0);
    const seen = run(behind, 1.2);
    expect(seen).toContain('chainThrown');
    expect(behind.player.health).toBe(100);
  });

  it('a dash breaks the pull', () => {
    const s = quiet();
    const e = thrower(s, 78, 0);
    for (let i = 0; i < 120 && e.hunt!.state !== 'pull'; i++) step(s, idleInput(), DT);
    expect(e.hunt!.state).toBe('pull');
    run(s, DT, { dash: true });
    expect(e.hunt!.state).toBe('rest');
  });

  it('smashes the tree on his way', () => {
    const s = inDresden(280, 600);
    const e = add(s, 'krampus', 380, 600);
    e.hunt!.wait = 1e9;
    expect(run(s, 1.2)).toContain('obstacleBroken');
    expect(e.y).toBeCloseTo(600, 5);
  });

  it('leaves when the portal opens, and counts as no defeat', () => {
    const s = quiet();
    add(s, 'krampus', 200, 0);
    s.stageTime = tuning.STAGE_DURATION;
    s.hunterMarks = 3;
    expect(run(s, 2 * DT)).toContain('hunterLeft');
    expect(s.enemies).toHaveLength(0);
    expect([s.defeated, s.chests.length]).toEqual([0, 0]);
  });
});
