// @vitest-environment node
import { vi } from 'vitest';
import {
  ITEM_IDS,
  createGame,
  giveItem,
  idleInput,
  rollItem,
  rollTier,
  step,
  tuning,
} from '../../game';
import type { GameState, ItemId } from '../../game';

vi.mock('../../game/levels', () => import('../open-levels'));

const idle = idleInput();
const DT = 1 / 60;

/** A run with no spawns, no chests, and no random hail, so that a test sees only its own setup. */
function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = -1e9;
  s.chests.length = 0;
  s.chestTimer = Infinity;
  s.attackTimers.hail = Infinity;
  return s;
}

function addEnemy(s: GameState, x: number, y: number, health = 1000) {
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
  return s.enemies[s.enemies.length - 1]!;
}

function give(s: GameState, id: ItemId, copies = 1) {
  for (let i = 0; i < copies; i++) giveItem(s, id);
}

function run(s: GameState, steps: number) {
  for (let i = 0; i < steps; i++) step(s, idle, DT);
}

describe('the effect of each item', () => {

  test('a snowball never hits the same snowman twice', () => {
    // Weights keep the ball inside the target, and pierce keeps it flying.
    const s = quiet();
    give(s, 'weights', 3);
    give(s, 'tostones', 2);
    const a = addEnemy(s, 20, 0, 100);
    const b = addEnemy(s, 40, 0, 100);
    const c = addEnemy(s, 60, 0, 100);
    run(s, 25);
    expect([a.health, b.health, c.health]).toEqual([99, 99, 99]);
  });

  test('necklace: one revive', () => {
    const s = quiet();
    give(s, 'necklace');
    expect(s.stats.revivesLeft).toBe(1);
    give(s, 'necklace');
    expect(s.stats.revivesLeft).toBe(2);
  });

  test('rickyBlue: a full charge takes 60% of the maximum health', () => {
    for (const [copies, health] of [
      [0, 10],
      [1, 4],
    ] as const) {
      const s = quiet();
      give(s, 'rickyBlue', copies);
      const e = addEnemy(s, 12, 0, 10);
      step(s, { ...idle, curl: true }, DT);
      s.player.curlCharge = 1;
      step(s, idle, DT);
      expect(e.health).toBeCloseTo(health);
      expect(e.hitTimer > 0).toBe(copies > 0);
      expect(s.events.some((ev) => ev.type === 'blast')).toBe(copies > 0);
    }
  });

  test('rickyBlue: a tap takes under a tenth of what a full charge takes', () => {
    const s = quiet();
    give(s, 'rickyBlue');
    const e = addEnemy(s, 12, 0, 10);
    step(s, { ...idle, curl: true }, DT);
    step(s, idle, DT);
    expect(s.events.some((ev) => ev.type === 'blast')).toBe(true);
    expect(10 - e.health).toBeLessThan(0.1 * tuning.BLAST_DAMAGE * 10);
  });

  test('rickyBlue: each copy adds 25% to the reach, and a blast can defeat', () => {
    const reach = (copies: number) => {
      const s = quiet();
      give(s, 'rickyBlue', copies);
      addEnemy(s, 12, 0, 2).health = 1;
      step(s, { ...idle, curl: true }, DT);
      s.player.curlCharge = 1;
      step(s, idle, DT);
      const blast = s.events.find((ev) => ev.type === 'blast');
      expect(s.defeated).toBe(1);
      return blast?.type === 'blast' ? blast.radius : 0;
    };
    expect(reach(3) / reach(1)).toBeCloseTo(1.75 / 1.25);
  });
});

describe('the blast force', () => {
  test('the first copy adds 50% to the force, and later copies add none', () => {
    const push = (copies: number) => {
      const s = quiet();
      give(s, 'rickyBlue', copies);
      const e = addEnemy(s, 12, 0, 1000);
      step(s, { ...idle, curl: true }, DT);
      step(s, idle, DT);
      return e.x - 12;
    };
    // The snowman also walks toward her, so compare the pushes to each other.
    expect((push(1) - push(0)) / push(0)).toBeGreaterThan(0.3);
    expect(push(2) - push(1)).toBeCloseTo(0, 0);
  });
});

describe('stacking', () => {
  test('percent effects of the same kind add up', () => {
    const s = quiet();
    give(s, 'merci', 2);
    give(s, 'kaiserschmarrn');
    expect(s.stats.damage).toBeCloseTo(2.5);
    give(s, 'mocha', 2);
    give(s, 'mate');
    expect(s.stats.moveSpeed).toBeCloseTo(tuning.PLAYER_SPEED * 1.55);
    give(s, 'salad');
    give(s, 'moro');
    expect(s.stats.fireInterval).toBeCloseTo(tuning.FIRE_INTERVAL / 1.7);
  });
});

describe('chests', () => {
  test('one waits for her from the start, 200 to 400 units away', () => {
    const s = createGame(3);
    expect(s.chests).toHaveLength(1);
    const c = s.chests[0]!;
    const d = Math.hypot(c.x - s.player.x, c.y - s.player.y);
    expect(d).toBeGreaterThanOrEqual(200);
    expect(d).toBeLessThanOrEqual(400);
    expect(s.chestTimer).toBeGreaterThanOrEqual(20);
    expect(s.chestTimer).toBeLessThanOrEqual(30);
  });

  test('the map is never empty: opening the last one brings the next in the same step', () => {
    const s = createGame(3);
    s.spawnBudget = -1e9;
    for (let i = 0; i < 20; i++) {
      const c = s.chests[0]!;
      c.ice = 1e-4;
      s.player.x = c.x;
      s.player.y = c.y;
      step(s, idle, DT);
      expect(s.events.some((e) => e.type === 'itemFound')).toBe(true);
      expect(s.chests).toHaveLength(1);
      const next = s.chests[0]!;
      expect(next.id).not.toBe(c.id);
      expect(s.events).toContainEqual({ type: 'chestSpawned', id: next.id, x: next.x, y: next.y });
      expect(s.chestTimer).toBeGreaterThanOrEqual(20);
    }
  });

  test('one waits for her on arrival in each stage', () => {
    const s = createGame(5);
    s.spawnBudget = -1e9;
    for (let stage = 1; stage <= 5; stage++) {
      s.portal = { id: s.nextId++, x: s.player.x, y: s.player.y, radius: tuning.PORTAL_RADIUS };
      step(s, idle, DT);
      expect(s.stage).toBe(stage);
      expect(s.chests).toHaveLength(1);
      const c = s.chests[0]!;
      expect(Math.hypot(c.x - s.player.x, c.y - s.player.y)).toBeLessThanOrEqual(400);
    }
  });

  test('while she opens none, more come 20 to 30 seconds apart, and at most 3 exist', () => {
    const s = createGame(4);
    s.spawnBudget = -1e9;
    // No hunter, which would leave a chest of its own.
    s.hunterMarks = tuning.HUNTER_TIMES.length;
    const times: number[] = [];
    for (let i = 0; i < 200 * 60; i++) {
      // She stands in the hail for longer than she can live.
      s.player.health = s.player.maxHealth;
      step(s, idle, DT);
      if (s.events.some((e) => e.type === 'chestSpawned')) times.push(s.time);
      expect(s.chests.length).toBeLessThanOrEqual(tuning.CHEST_LIMIT);
    }
    // The first one was there from the start.
    expect(times).toHaveLength(2);
    expect(s.chests).toHaveLength(3);
    times.forEach((t, i) => {
      const gap = t - (times[i - 1] ?? 0);
      expect(gap).toBeGreaterThanOrEqual(20 - DT);
      expect(gap).toBeLessThanOrEqual(30 + DT);
    });
    // Opening one at the limit starts a new timer of 20 to 30 seconds.
    expect(s.chestTimer).toBe(0);
    const c = s.chests[0]!;
    c.ice = 1e-4;
    s.player.x = c.x;
    s.player.y = c.y;
    step(s, idle, DT);
    expect(s.chests.length).toBeLessThan(tuning.CHEST_LIMIT);
    expect(s.chestTimer).toBeGreaterThanOrEqual(20);
    expect(s.chestTimer).toBeLessThanOrEqual(30);
  });

  test('a frozen present thaws only while she is in its ring and not curled up, and keeps what has thawed', () => {
    const s = quiet();
    const { x, y } = s.player;
    s.chests.push({ id: 900, x: x + tuning.THAW_RADIUS - 1, y, radius: tuning.CHEST_RADIUS, ice: 1 });
    run(s, 60);
    expect(s.chests[0]!.ice).toBeCloseTo(1 - 1 / tuning.THAW_TIME, 1);
    const left = s.chests[0]!.ice!;
    s.chests[0]!.x = x + tuning.THAW_RADIUS + 5;
    run(s, 60);
    expect(s.chests[0]!.ice).toBe(left);
    s.chests[0]!.x = x;
    for (let i = 0; i < 60; i++) step(s, { ...idle, curl: true }, DT);
    expect(s.chests[0]!.ice).toBe(left);
  });

  test('each present thawed in the stage makes the next one 2 seconds slower, and a new stage starts over', () => {
    const s = quiet();
    for (const seconds of [4, 6, 8]) {
      s.chests.push({ id: s.nextId++, x: s.player.x, y: s.player.y, radius: tuning.CHEST_RADIUS, ice: 1 });
      run(s, seconds * 60 - 5);
      expect(s.chests).toHaveLength(1);
      run(s, 10);
      expect(s.chests).toHaveLength(0);
    }
    s.portal = { id: s.nextId++, x: s.player.x, y: s.player.y, radius: tuning.PORTAL_RADIUS };
    step(s, idle, DT);
    expect(s.thawed).toBe(0);
  });

  test('at the limit, the farthest chest goes if it is over 600 units away', () => {
    const s = quiet();
    const at = (id: number, x: number) =>
      s.chests.push({ id, x, y: 0, radius: tuning.CHEST_RADIUS });
    at(1, 300);
    at(2, 650);
    at(3, 800);
    s.chestTimer = 0;
    step(s, idle, DT);
    expect(s.chests.map((c) => c.id)).not.toContain(3);
    expect(s.chests.map((c) => c.id)).toContain(2);
    expect(s.chests).toHaveLength(3);
    expect(s.events.map((e) => e.type)).toEqual(['chestSpawned']);
    expect(s.chestTimer).toBeGreaterThanOrEqual(20);
  });

  test('at the limit, a present that she has begun to thaw stays, however far it is', () => {
    const s = quiet();
    for (const [x, ice] of [[300, 1], [650, 1], [800, 0.4]] as const) {
      s.chests.push({ id: x, x, y: 0, radius: tuning.CHEST_RADIUS, ice });
    }
    s.chestTimer = 0;
    step(s, idle, DT);
    expect(s.chests.map((c) => c.id)).toEqual([300, 800, expect.any(Number)]);
  });

  test('at the limit with no chest over 600 units away, the timer waits', () => {
    const s = quiet();
    for (const x of [300, 450, 590]) {
      s.chests.push({ id: x, x, y: 0, radius: tuning.CHEST_RADIUS });
    }
    s.chestTimer = 0;
    run(s, 10);
    expect(s.chests.map((c) => c.id)).toEqual([300, 450, 590]);
    expect(s.chestTimer).toBe(0);
  });

  test('the tier roll gives common 70%, rare 25% and legendary 5%', () => {
    const s = createGame(7);
    const n = 20000;
    const tally = { common: 0, rare: 0, legendary: 0 };
    for (let i = 0; i < n; i++) tally[rollTier(s)]++;
    expect(tally.common / n).toBeCloseTo(0.7, 1);
    expect(tally.common / n).toBeGreaterThan(0.67);
    expect(tally.common / n).toBeLessThan(0.73);
    expect(tally.rare / n).toBeGreaterThan(0.23);
    expect(tally.rare / n).toBeLessThan(0.27);
    expect(tally.legendary / n).toBeGreaterThan(0.04);
    expect(tally.legendary / n).toBeLessThan(0.06);
  });

  test('the item roll never gives Ricky & Blue, and reaches every other item', () => {
    const s = createGame(8);
    const seen = new Set<ItemId>();
    for (let i = 0; i < 5000; i++) seen.add(rollItem(s));
    expect(seen.has('rickyBlue')).toBe(false);
    expect(seen.size).toBe(ITEM_IDS.length - 1);
  });
});

describe('healing treats', () => {

  const treatAt = (s: GameState, x: number, y: number) => {
    s.treats.push({
      id: s.nextId++,
      x,
      y,
      radius: tuning.TREAT_RADIUS,
      heal: tuning.TREAT_HEAL,
      life: 30,
    });
    return s.treats[s.treats.length - 1]!;
  };

  test('a treat just outside the reach does not move', () => {
    const s = quiet();
    s.player.health = 50;
    const t = treatAt(s, tuning.TREAT_MAGNET_REACH + 1, 0);
    step(s, idle, DT);
    expect(t.x).toBe(tuning.TREAT_MAGNET_REACH + 1);
  });

  test('at full health a treat in reach stays, also under her', () => {
    const s = quiet();
    const near = treatAt(s, 20, 0);
    const under = treatAt(s, 0, 0);
    step(s, idle, DT);
    expect([near.x, near.y]).toEqual([20, 0]);
    expect(s.treats).toHaveLength(2);
    expect(under.x).toBe(0);
    expect(s.player.health).toBe(s.player.maxHealth);
  });

  test('a defeat drops no treat while 30 are on the field, and a form drops none', () => {
    const s = quiet();
    for (let i = 0; i < tuning.TREAT_LIMIT; i++) treatAt(s, 500 + i, 500);
    for (let i = 0; i < 100; i++) addEnemy(s, 200 + i, 200, 0);
    step(s, idle, DT);
    expect(s.defeated).toBe(100);
    expect(s.treats).toHaveLength(tuning.TREAT_LIMIT);

    const f = quiet();
    for (let i = 0; i < 100; i++) {
      addEnemy(f, 200 + i, 200, 0).kind = 'form';
    }
    step(f, idle, DT);
    expect(f.defeated).toBe(100);
    expect(f.treats).toHaveLength(0);
  });

  test('a treat disappears after 30 seconds', () => {
    const s = quiet();
    s.treats.push({
      id: 902,
      x: 100,
      y: 0,
      radius: tuning.TREAT_RADIUS,
      heal: tuning.TREAT_HEAL,
      life: tuning.TREAT_LIFE,
    });
    for (let i = 0; i < 290; i++) step(s, idle, 0.1);
    expect(s.treats).toHaveLength(1);
    for (let i = 0; i < 11; i++) step(s, idle, 0.1);
    expect(s.treats).toHaveLength(0);
  });
});

describe('the Ricky & Blue drop', () => {
  test('one copy drops each time the damage taken passes another 100', () => {
    const s = quiet();
    s.player.maxHealth = s.player.health = 1000;
    addEnemy(s, 11, 0);
    s.damageTaken = 99.9;
    step(s, idle, DT);
    expect(s.damageTaken).toBeLessThan(100);
    expect(s.items.rickyBlue).toBe(0);
    s.damageTaken = 99.99;
    step(s, idle, DT);
    expect(s.damageTaken).toBeGreaterThanOrEqual(100);
    expect(s.items.rickyBlue).toBe(1);
    expect(s.events).toContainEqual({ type: 'itemFound', item: 'rickyBlue' });
    run(s, 30);
    expect(s.items.rickyBlue).toBe(1);
    s.damageTaken = 199.99;
    step(s, idle, DT);
    expect(s.items.rickyBlue).toBe(2);
    expect(s.stats.blastLevel).toBe(2);
  });

  test('a step that ends the run gives no drop', () => {
    const s = quiet();
    s.player.health = 0.01;
    addEnemy(s, 11, 0);
    s.damageTaken = 99.995;
    step(s, idle, DT);
    expect(s.phase).toBe('over');
    expect(s.damageTaken).toBeGreaterThanOrEqual(100);
    expect(s.items.rickyBlue).toBe(0);
  });
});
