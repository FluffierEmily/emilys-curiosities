// @vitest-environment node
import { vi } from 'vitest';
import { maybeDropTreat } from '../../game/chests';
import { random } from '../../game/random';
import { closePairs } from '../../game/separation';
import { createGame, idleInput, step, tuning } from '../../game';
import type { GameState } from '../../game';
import { fleeNearest, standStill } from './players';

vi.mock('../../game/levels', () => import('../open-levels'));

const idle = idleInput();
const DT = 1 / 60;

function addEnemy(s: GameState, x: number, y: number, health = 2) {
  s.enemies.push({
    id: s.nextId++,
    kind: 'snowman',
    x,
    y,
    radius: tuning.SNOWMAN_RADIUS,
    health,
    maxHealth: health,
    facingX: 0,
    facingY: 0,
    hitTimer: 0,
    throwTimer: 0,
  });
}

describe('movement', () => {
  test('moves with the input at player speed', () => {
    const s = createGame(1);
    step(s, { ...idle, moveX: 1 }, 0.1);
    expect(s.player.x).toBeCloseTo(tuning.PLAYER_SPEED * 0.1);
    expect(s.player.facingX).toBeCloseTo(1);
  });

  test('clamps input longer than 1', () => {
    const s = createGame(1);
    step(s, { ...idle, moveX: 3, moveY: 4 }, 0.1);
    expect(Math.hypot(s.player.x, s.player.y)).toBeCloseTo(
      tuning.PLAYER_SPEED * 0.1,
    );
  });

  test('keeps facing when input stops', () => {
    const s = createGame(1);
    step(s, { ...idle, moveX: -1 }, DT);
    step(s, idle, DT);
    expect(s.player.facingX).toBeCloseTo(-1);
  });
});

describe('firing and targeting', () => {
  test('fires at the nearest enemy in range', () => {
    const s = createGame(1);
    s.spawnBudget = -1000;
    addEnemy(s, 80, 0);
    addEnemy(s, 0, 40);
    step(s, idle, DT);
    expect(s.snowballs).toHaveLength(1);
    expect(s.snowballs[0]!.vy).toBeGreaterThan(0);
    expect(Math.abs(s.snowballs[0]!.vx)).toBeLessThan(1e-6);
  });

  test('does not fire at enemies out of range', () => {
    const s = createGame(1);
    s.spawnBudget = -1000;
    addEnemy(s, tuning.FIRE_RANGE + 20, 0);
    step(s, idle, DT);
    expect(s.snowballs).toHaveLength(0);
  });

  test('fires at a fixed interval', () => {
    const s = createGame(1);
    s.spawnBudget = -1000;
    addEnemy(s, 0, 80, 1000);
    for (let i = 0; i < 60; i++) step(s, idle, DT);
    // One shot at t=0, then one every FIRE_INTERVAL.
    const expected = 1 + Math.floor((59 * DT) / tuning.FIRE_INTERVAL);
    expect(s.nextId - 2).toBe(expected);
  });

  test('a snowball damages and defeats an enemy', () => {
    const s = createGame(1);
    s.spawnBudget = -1000;
    addEnemy(s, 0, 50, 1);
    for (let i = 0; i < 60 && s.defeated === 0; i++) step(s, idle, DT);
    expect(s.defeated).toBe(1);
    expect(s.enemies).toHaveLength(0);
    expect(s.snowballs).toHaveLength(0);
  });

  test('missed snowballs expire', () => {
    const s = createGame(1);
    s.spawnBudget = -1000;
    s.snowballs.push({
      id: 99,
      x: 0,
      y: 0,
      radius: 2,
      vx: 10,
      vy: 0,
      damage: 1,
      pierce: 0,
      hitIds: [],
      life: 0.05,
    });
    step(s, idle, 0.1);
    expect(s.snowballs).toHaveLength(0);
  });
});

describe('treats', () => {
  /** A state whose next roll is under 0.2 or not. */
  const rolled = (under: boolean) => {
    const s = createGame(1);
    for (let rng = 1; ; rng++) {
      if (random({ ...s, rng }) < 0.2 === under) {
        s.rng = rng;
        return s;
      }
    }
  };

  test('an enemy with 10 health always drops a treat, and one with 2 health drops one when the roll is under 0.2', () => {
    for (let i = 0; i < 20; i++) {
      const s = createGame(i + 1);
      maybeDropTreat(s, 0, 0, 10);
      expect(s.treats).toHaveLength(1);
    }
    const under = rolled(true);
    maybeDropTreat(under, 0, 0, 2);
    expect(under.treats).toHaveLength(1);
    const over = rolled(false);
    maybeDropTreat(over, 0, 0, 2);
    expect(over.treats).toHaveLength(0);
  });
});

describe('damage', () => {
  test('touching enemies hurt the player', () => {
    const s = createGame(1);
    s.spawnBudget = -1000;
    addEnemy(s, 3, 0, 1000);
    step(s, idle, 1);
    expect(s.player.health).toBeLessThan(tuning.PLAYER_MAX_HEALTH);
  });

  test('one snowman takes 3 health a second, and a ring of five takes 9 (the limit of 3)', () => {
    const touch = (n: number) => {
      const s = createGame(1);
      s.spawnBudget = -1000;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = s.player.radius + tuning.SNOWMAN_RADIUS;
        addEnemy(s, Math.cos(a) * r, Math.sin(a) * r, 1000);
      }
      for (let i = 0; i < 60; i++) step(s, idle, DT);
      return tuning.PLAYER_MAX_HEALTH - s.player.health;
    };
    expect(touch(1)).toBeCloseTo(3, 5);
    expect(touch(5)).toBeCloseTo(tuning.CONTACT_LIMIT * 3, 5);
  });

  test('the limit counts the largest shares, whatever the order of the list', () => {
    const hurt = (kinds: Array<'snowman' | 'gingerbread'>) => {
      const s = createGame(1);
      s.spawnBudget = -1000;
      kinds.forEach((kind, i) => {
        const a = (i / kinds.length) * Math.PI * 2;
        const r = s.player.radius + tuning.SNOWMAN_RADIUS;
        addEnemy(s, Math.cos(a) * r, Math.sin(a) * r, 1000);
        s.enemies[s.enemies.length - 1]!.kind = kind;
      });
      for (let i = 0; i < 60; i++) step(s, idle, DT);
      return tuning.PLAYER_MAX_HEALTH - s.player.health;
    };
    const g = 'gingerbread';
    const n = 'snowman';
    const first = hurt([g, g, n, n, n]);
    const last = hurt([n, n, n, g, g]);
    expect(first).toBeCloseTo(last, 5);
    expect(first).toBeCloseTo(3 * 3, 5);
  });

  test('distant enemies do not', () => {
    const s = createGame(1);
    s.spawnBudget = -1000;
    addEnemy(s, 100, 0, 1000);
    step(s, idle, DT);
    expect(s.player.health).toBe(tuning.PLAYER_MAX_HEALTH);
  });

  test('enemies walk toward the player', () => {
    const s = createGame(1);
    s.spawnBudget = -1000;
    addEnemy(s, 100, 0, 1000);
    step(s, idle, 0.5);
    expect(s.enemies[0]!.x).toBeLessThan(100);
    expect(s.enemies[0]!.facingX).toBeCloseTo(-1);
  });
});

describe('spawning', () => {
  test('enemies appear on the spawn ring', () => {
    const s = createGame(5);
    for (let i = 0; i < 600; i++) step(s, idle, DT);
    expect(s.enemies.length + s.defeated).toBeGreaterThan(0);
    const first = createGame(5);
    for (let i = 0; i < 300 && first.enemies.length === 0; i++)
      step(first, idle, DT);
    const e = first.enemies[0]!;
    expect(
      Math.hypot(e.x - first.player.x, e.y - first.player.y),
    ).toBeGreaterThan(tuning.SPAWN_RADIUS - 1);
  });

  test('a snowman that strays too far returns to the spawn ring', () => {
    const s = createGame(1);
    s.spawnBudget = -1000;
    addEnemy(s, tuning.DESPAWN_RADIUS + 50, 0, 1000);
    step(s, idle, DT);
    const e = s.enemies[0]!;
    const d = Math.hypot(e.x - s.player.x, e.y - s.player.y);
    expect(d).toBeGreaterThan(tuning.SPAWN_RADIUS - 2);
    expect(d).toBeLessThanOrEqual(tuning.SPAWN_RADIUS);
  });

  test('spawn rate and enemy health grow with time', () => {
    const count = (startTime: number) => {
      const s = createGame(3);
      s.stageTime = startTime;
      s.player.health = 1e9;
      s.player.maxHealth = 1e9;
      for (let i = 0; i < 600; i++) step(s, idle, DT);
      return { spawned: s.enemies.length + s.defeated };
    };
    expect(count(300).spawned).toBeGreaterThan(count(0).spawned);
    const early = createGame(3);
    early.spawnBudget = 1;
    step(early, idle, DT);
    const late = createGame(3);
    late.stageTime = 300;
    late.spawnBudget = 1;
    step(late, idle, DT);
    expect(late.enemies[0]!.maxHealth).toBeGreaterThan(
      early.enemies[0]!.maxHealth,
    );
  });

  test('live enemies never exceed the cap', () => {
    const s = createGame(2);
    s.player.health = 1e12;
    for (let i = 0; i < 60 * 150; i++) {
      step(s, idle, DT);
      const cap =
        tuning.ENEMY_CAP_BASE +
        tuning.ENEMY_CAP_PER_SECOND * s.time +
        tuning.ENEMY_CAP_PER_SECOND_SQUARED * s.time * s.time;
      expect(s.enemies.length).toBeLessThanOrEqual(
        Math.min(tuning.MAX_ENEMIES, cap),
      );
    }
  });
});

describe('end of a run', () => {
  test('ends at zero health and then does nothing', () => {
    const s = createGame(1);
    s.spawnBudget = -1000;
    s.player.health = 0.01;
    addEnemy(s, 3, 0, 1000);
    step(s, idle, 0.1);
    expect(s.phase).toBe('over');
    expect(s.player.health).toBe(0);
    const time = s.time;
    const x = s.player.x;
    step(s, { ...idle, moveX: 1 }, 1);
    expect(s.time).toBe(time);
    expect(s.player.x).toBe(x);
  });

  test('tracks survival time', () => {
    const s = createGame(1);
    for (let i = 0; i < 60; i++) step(s, idle, DT);
    expect(s.time).toBeCloseTo(1);
    expect(s.phase).toBe('playing');
  });
});

describe('determinism', () => {
  const run = (seed: number) => {
    const s = createGame(seed);
    for (let i = 0; i < 60 * 40; i++) step(s, fleeNearest(s), DT);
    return JSON.stringify(s);
  };

  test('same seed and inputs give the same run', () => {
    expect(run(7)).toBe(run(7));
  });

  test('different seeds differ', () => {
    expect(run(7)).not.toBe(run(8));
  });

  test('standStill helper stays put', () => {
    expect(standStill(createGame(1))).toEqual(idle);
  });
});

describe('repairs', () => {
  test('a snowman has a kind', () => {
    const s = createGame(1);
    s.player.x = 0;
    for (let i = 0; i < 600 && s.enemies.length === 0; i++) step(s, idle, DT);
    expect(['snowman', 'gingerbread', 'elf']).toContain(s.enemies[0]!.kind);
  });

  test('a snowman that returns to the ring gets the health of a new one', () => {
    const s = createGame(1);
    s.spawnBudget = -1e9;
    s.stageTime = 100;
    addEnemy(s, tuning.DESPAWN_RADIUS + 50, 0, 1);
    step(s, idle, DT);
    const e = s.enemies[0]!;
    expect(Math.hypot(e.x, e.y)).toBeCloseTo(tuning.SPAWN_RADIUS, 0);
    expect(e.health).toBe(5);
    expect(e.maxHealth).toBe(5);
  });

  test('the push-apart step finds a pair 12 to 20 units apart', () => {
    const s = createGame(1);
    s.spawnBudget = -1e9;
    // The first two overlap. Pushing them apart brings the second into the third.
    addEnemy(s, 8, 100, 1000);
    addEnemy(s, 11.5, 100, 1000);
    addEnemy(s, 24.5, 100, 1000);
    step(s, idle, DT);
    const [a, b, c] = s.enemies;
    for (const [p, q] of [
      [a!, b!],
      [b!, c!],
      [a!, c!],
    ] as const) {
      expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan(11);
    }
  });
});

describe('the push-apart search', () => {
  test('finds every close pair once, also when two cells share a bucket', () => {
    const s = createGame(1);
    let seed = 12345;
    const next = () => (seed = (Math.imul(seed, 1103515245) + 12345) | 0) >>> 8;
    for (let i = 0; i < 400; i++) {
      addEnemy(s, (next() % 6000) / 10 - 300, (next() % 6000) / 10 - 300);
    }
    const near = tuning.SNOWMAN_RADIUS * 2 + tuning.SEPARATION_PAIR_MARGIN;
    const expected: string[] = [];
    const e = s.enemies;
    for (let i = 0; i < e.length; i++) {
      for (let j = i + 1; j < e.length; j++) {
        if (Math.hypot(e[i]!.x - e[j]!.x, e[i]!.y - e[j]!.y) < near) {
          expected.push(`${i},${j}`);
        }
      }
    }
    const pairs = closePairs(e);
    const found: string[] = [];
    for (let k = 0; k < pairs.length; k += 2) {
      found.push(`${pairs[k]},${pairs[k + 1]}`);
    }
    expect(expected.length).toBeGreaterThan(50);
    expect(found.sort()).toEqual(expected.sort());
  });
});
