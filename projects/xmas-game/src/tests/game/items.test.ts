// @vitest-environment node
import { vi } from 'vitest';
import {
  ITEMS,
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

/** A run with no spawns and no chests, so that a test sees only its own setup. */
function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = -1e9;
  s.chestTimer = 1e9;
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

/** The first snowball hit of a snowman at (x, 0) in a quiet run; returns the snowman. */
function shoot(items: [ItemId, number][], x = 20, steps = 20) {
  const s = quiet();
  for (const [id, n] of items) give(s, id, n);
  const e = addEnemy(s, x, 0, 100);
  run(s, steps);
  return { s, e };
}

describe('the item table', () => {
  test('has the 16 ids, each with a name, a tier and an effect', () => {
    expect(ITEM_IDS).toHaveLength(16);
    for (const id of ITEM_IDS) {
      expect(ITEMS[id].id).toBe(id);
      expect(ITEMS[id].name.length).toBeGreaterThan(0);
      expect(['common', 'rare', 'legendary']).toContain(ITEMS[id].tier);
      expect(Object.keys(ITEMS[id].effect).length).toBeGreaterThan(0);
    }
  });

  test('giving an item counts it and reports it', () => {
    const s = quiet();
    give(s, 'mocha', 2);
    expect(s.items.mocha).toBe(2);
    expect(s.items.mate).toBe(0);
    step(s, idle, DT);
    expect(s.events).toEqual([]);
    giveItem(s, 'mate');
    expect(s.events).toEqual([{ type: 'itemFound', item: 'mate' }]);
  });
});

describe('the effect of each item', () => {
  test('mocha: move speed +15%', () => {
    const s = quiet();
    give(s, 'mocha');
    step(s, { ...idle, moveX: 1 }, 0.1);
    expect(s.stats.moveSpeed).toBeCloseTo(tuning.PLAYER_SPEED * 1.15);
    expect(s.player.x).toBeCloseTo(tuning.PLAYER_SPEED * 1.15 * 0.1);
  });

  test('mate: move speed +25%', () => {
    const s = quiet();
    give(s, 'mate');
    step(s, { ...idle, moveY: 1 }, 0.1);
    expect(s.player.y).toBeCloseTo(tuning.PLAYER_SPEED * 1.25 * 0.1);
  });

  test('sprouts: maximum health up, and she heals as much', () => {
    const s = quiet();
    s.player.health = 50;
    give(s, 'sprouts');
    const sprouts = tuning.SPROUTS_HEALTH;
    expect(s.stats.maxHealth).toBe(tuning.PLAYER_MAX_HEALTH + sprouts);
    expect(s.player.maxHealth).toBe(tuning.PLAYER_MAX_HEALTH + sprouts);
    expect(s.player.health).toBe(50 + sprouts);
    expect(s.events).toContainEqual({ type: 'healed', amount: sprouts });
  });

  test('merci: damage +25%, and snowmen lose fractions of health', () => {
    const { s, e } = shoot([['merci', 1]]);
    expect(s.stats.damage).toBeCloseTo(1.25);
    expect(e.health).toBeCloseTo(100 - 1.25);
  });

  test('salad: fire rate +20%', () => {
    const { s } = shoot([['salad', 1]], 20, 1);
    expect(s.stats.fireInterval).toBeCloseTo(tuning.FIRE_INTERVAL / 1.2);
    expect(s.fireTimer).toBeCloseTo(tuning.FIRE_INTERVAL / 1.2);
  });

  test('weights: a snowball pushes its target back 6 units', () => {
    const plain = shoot([]);
    const heavy = shoot([['weights', 1]]);
    expect(heavy.s.stats.knockback).toBe(6);
    expect(heavy.e.x - plain.e.x).toBeCloseTo(6);
    expect(heavy.e.health).toBe(plain.e.health);
  });

  test('matcha: one more dash charge, and she can use it', () => {
    const s = quiet();
    give(s, 'matcha');
    expect(s.stats.dashCharges).toBe(2);
    expect(s.player.dashCharges).toBe(2);
    expect(s.player.maxDashCharges).toBe(2);
    step(s, { ...idle, dash: true }, DT);
    run(s, 12);
    expect(s.player.dashTimer).toBe(0);
    step(s, { ...idle, dash: true }, DT);
    expect(s.player.dashCharges).toBe(0);
    expect(s.player.dashTimer).toBeGreaterThan(0);
  });

  test('kaiserschmarrn: damage +100%', () => {
    const { s, e } = shoot([['kaiserschmarrn', 1]]);
    expect(s.stats.damage).toBeCloseTo(2);
    expect(e.health).toBeCloseTo(98);
  });

  test('moro: fire rate +50%', () => {
    const { s } = shoot([['moro', 1]], 20, 1);
    expect(s.stats.fireInterval).toBeCloseTo(tuning.FIRE_INTERVAL / 1.5);
    expect(s.fireTimer).toBeCloseTo(tuning.FIRE_INTERVAL / 1.5);
  });

  test('tostones: a snowball passes through 1 more snowman', () => {
    for (const [copies, healthOfSecond] of [
      [0, 100],
      [1, 99],
    ] as const) {
      const s = quiet();
      give(s, 'tostones', copies);
      const first = addEnemy(s, 20, 0, 100);
      const second = addEnemy(s, 36, 0, 100);
      run(s, 25);
      expect(first.health).toBe(99);
      expect(second.health).toBe(healthOfSecond);
    }
  });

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

  test('pjs: she regains health each second', () => {
    const s = quiet();
    s.player.health = 50;
    give(s, 'pjs');
    run(s, 120);
    expect(s.player.health).toBeCloseTo(50 + 2 * tuning.PJS_REGEN, 1);
    s.player.health = s.player.maxHealth;
    run(s, 60);
    expect(s.player.health).toBe(s.player.maxHealth);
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
  test('the first chest appears 20 to 30 seconds in, 200 to 400 units away', () => {
    const s = createGame(3);
    s.spawnBudget = -1e9;
    expect(s.chestTimer).toBeGreaterThanOrEqual(20);
    expect(s.chestTimer).toBeLessThanOrEqual(30);
    while (s.chests.length === 0) run(s, 1);
    expect(s.time).toBeGreaterThanOrEqual(20);
    expect(s.time).toBeLessThanOrEqual(30 + DT);
    const c = s.chests[0]!;
    const d = Math.hypot(c.x - s.player.x, c.y - s.player.y);
    expect(d).toBeGreaterThanOrEqual(200);
    expect(d).toBeLessThanOrEqual(400);
    expect(s.events).toContainEqual({
      type: 'chestSpawned',
      id: c.id,
      x: c.x,
      y: c.y,
    });
  });

  test('chests come 20 to 30 seconds apart, and at most 3 exist', () => {
    const s = createGame(4);
    s.spawnBudget = -1e9;
    const times: number[] = [];
    for (let i = 0; i < 200 * 60; i++) {
      // She stands in the hail for longer than she can live.
      s.player.health = s.player.maxHealth;
      step(s, idle, DT);
      if (s.events.some((e) => e.type === 'chestSpawned')) times.push(s.time);
      expect(s.chests.length).toBeLessThanOrEqual(tuning.CHEST_LIMIT);
    }
    expect(times).toHaveLength(3);
    expect(s.chests).toHaveLength(3);
    times.forEach((t, i) => {
      const gap = t - (times[i - 1] ?? 0);
      expect(gap).toBeGreaterThanOrEqual(20 - DT);
      expect(gap).toBeLessThanOrEqual(30 + DT);
    });
    // Opening one at the limit starts a new timer of 20 to 30 seconds.
    expect(s.chestTimer).toBe(0);
    const c = s.chests[0]!;
    s.player.x = c.x;
    s.player.y = c.y;
    step(s, idle, DT);
    expect(s.chests.length).toBeLessThan(tuning.CHEST_LIMIT);
    expect(s.chestTimer).toBeGreaterThanOrEqual(20);
    expect(s.chestTimer).toBeLessThanOrEqual(30);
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

  test('she opens a chest by walking into it, and it gives one item', () => {
    const s = quiet();
    s.chests.push({ id: 900, x: 30, y: 0, radius: tuning.CHEST_RADIUS });
    run(s, 10);
    expect(s.chests).toHaveLength(1);
    s.player.x = 30 - s.player.radius - tuning.CHEST_RADIUS + 1;
    step(s, idle, DT);
    expect(s.chests).toHaveLength(0);
    expect(Object.values(s.items).reduce((a, b) => a + b, 0)).toBe(1);
    const found = s.events.filter((e) => e.type === 'itemFound');
    expect(found).toHaveLength(1);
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

  test('the rolls come from the seeded generator', () => {
    const a = createGame(5);
    const b = createGame(5);
    const draw = (s: GameState) => Array.from({ length: 50 }, () => rollItem(s));
    expect(draw(a)).toEqual(draw(b));
    expect(draw(createGame(6))).not.toEqual(draw(createGame(5)));
  });
});

describe('healing treats', () => {
  test('a defeated snowman drops a treat at the drop chance', () => {
    const s = quiet();
    const n = 100;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      addEnemy(s, Math.cos(a) * 200, Math.sin(a) * 200, 0).maxHealth = 2;
    }
    step(s, idle, DT);
    expect(s.defeated).toBe(n);
    expect(s.treats.length).toBeGreaterThan(8);
    expect(s.treats.length).toBeLessThanOrEqual(tuning.TREAT_LIMIT);
    expect(s.events.filter((e) => e.type === 'treatDropped')).toHaveLength(
      s.treats.length,
    );
    expect(s.treats[0]!.heal).toBe(tuning.TREAT_HEAL);
  });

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

  test('a treat in the magnet reach flies to her and is taken when it touches her', () => {
    const s = quiet();
    s.player.health = 50;
    const t = treatAt(s, tuning.TREAT_MAGNET_REACH - 1, 0);
    step(s, idle, DT);
    expect(t.x).toBeLessThan(tuning.TREAT_MAGNET_REACH - 1);
    expect(s.treats).toHaveLength(1);
    for (let i = 0; i < 30 && s.treats.length > 0; i++) step(s, idle, DT);
    expect(s.treats).toHaveLength(0);
    expect(s.player.health).toBe(50 + tuning.TREAT_HEAL);
  });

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

  test('she picks one up by walking over it, and it heals its amount', () => {
    const s = quiet();
    s.player.health = 50;
    s.treats.push({
      id: 901,
      x: 0,
      y: 0,
      radius: tuning.TREAT_RADIUS,
      heal: tuning.TREAT_HEAL,
      life: 30,
    });
    step(s, idle, DT);
    expect(s.player.health).toBe(50 + tuning.TREAT_HEAL);
    expect(s.treats).toHaveLength(0);
    expect(s.events).toContainEqual({ type: 'healed', amount: tuning.TREAT_HEAL });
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

describe('the necklace revive', () => {
  test('she revives once with full health, then the run ends', () => {
    const s = quiet();
    give(s, 'necklace');
    const near = addEnemy(s, 20, 0);
    s.player.health = 0.001;
    addEnemy(s, 11, 0);
    step(s, idle, DT);
    expect(s.phase).toBe('playing');
    expect(s.player.health).toBe(s.player.maxHealth);
    expect(s.stats.revivesLeft).toBe(0);
    expect(s.events).toContainEqual({ type: 'revived' });
    expect(Math.hypot(near.x, near.y)).toBeGreaterThanOrEqual(40);
    for (const e of s.enemies) {
      expect(Math.hypot(e.x - s.player.x, e.y - s.player.y)).toBeGreaterThan(
        40 - 1,
      );
    }
    // She takes no damage for 1 second.
    addEnemy(s, 11, 0);
    run(s, 50);
    expect(s.player.health).toBe(s.player.maxHealth);
    // The second time, the run ends.
    s.protectionTimer = 0;
    s.player.health = 0.001;
    step(s, idle, DT);
    expect(s.phase).toBe('over');
    expect(s.player.health).toBe(0);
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

  test('damage taken counts only the health she loses', () => {
    const s = quiet();
    addEnemy(s, 11, 0);
    run(s, 60);
    expect(s.damageTaken).toBeCloseTo(100 - s.player.health);
    expect(s.damageTaken).toBeGreaterThan(0);
  });
});

describe('the event list', () => {
  test('step clears it at its start', () => {
    const s = quiet();
    giveItem(s, 'mocha');
    expect(s.events).toHaveLength(1);
    step(s, idle, DT);
    expect(s.events).toHaveLength(0);
    s.chestTimer = 0;
    step(s, idle, DT);
    expect(s.events.map((e) => e.type)).toEqual(['chestSpawned']);
    step(s, idle, DT);
    expect(s.events).toHaveLength(0);
  });
});
