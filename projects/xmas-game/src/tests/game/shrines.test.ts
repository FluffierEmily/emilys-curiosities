// @vitest-environment node
import { BIOMES, createGame, groundKindAt, idleInput, ITEMS, obstaclesNear, partsNear, step, tuning } from '../../game';
import type { GameEvent, GameState, Input, ItemId, Shrine } from '../../game';
import { dropChest } from '../../game/chests';
import { startShrines } from '../../game/shrines';
import { skipBoss } from '../skip-boss';

const DT = 1 / 60;

function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = -1e9;
  s.chests.length = 0;
  s.chestTimer = Infinity;
  s.hunterMarks = 3;
  s.enemyPower = 3;
  s.player.health = s.player.maxHealth = 1e9;
  return s;
}

function run(s: GameState, seconds: number, input: Partial<Input> = {}): GameEvent[] {
  const seen: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    step(s, { ...idleInput(), ...input }, DT);
    seen.push(...s.events);
  }
  return seen;
}

/** Puts her on a shrine and waits until it wakes. */
function wake(s: GameState, kind: Shrine['kind']): Shrine {
  const shrine = s.shrines.find((q) => q.kind === kind)!;
  Object.assign(s.player, { x: shrine.x, y: shrine.y });
  run(s, tuning.SHRINE_WAKE + DT);
  return shrine;
}

it('every level has both shrines, on dry open ground away from the arrival and the portal', () => {
  for (const biome of BIOMES) {
    const s = createGame(1);
    s.biome = biome;
    startShrines(s);
    expect(s.shrines.map((q) => q.kind)).toEqual(['survival', 'battle']);
    for (const { x, y, radius, kind } of s.shrines) {
      expect(['water', 'thinIce'], `${biome} ${kind}`).not.toContain(groundKindAt(s, x, y));
      expect(partsNear(s, x, y, 40).filter((p) => p.solid && Math.abs(p.x - x) < p.halfW + radius && Math.abs(p.y - y) < p.halfH + radius)).toEqual([]);
      expect(obstaclesNear(s, x, y, 60).filter((o) => Math.hypot(o.x - x, o.y - y) < o.radius + 8)).toEqual([]);
    }
  }
});

it('a shrine wakes only when she stays on it', () => {
  const s = quiet();
  const shrine = s.shrines[0]!;
  Object.assign(s.player, { x: shrine.x, y: shrine.y });
  run(s, tuning.SHRINE_WAKE / 2);
  expect(shrine.state).toBe('idle');
  s.player.x += 100;
  run(s, tuning.SHRINE_WAKE);
  expect([shrine.state, shrine.time]).toEqual(['idle', 0]);
  wake(s, 'survival');
  expect(shrine.state).toBe('active');
});

it('the survival shrine holds her in, sends enemies, and gives one key at the end', () => {
  const s = quiet();
  s.stats.damage = 0;
  const shrine = wake(s, 'survival');
  for (const [moveX, moveY] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let i = 0; i < 60 * 4; i++) {
      step(s, { ...idleInput(), moveX, moveY, dash: i % 20 === 0 }, DT);
      expect(Math.hypot(s.player.x - shrine.x, s.player.y - shrine.y)).toBeLessThanOrEqual(tuning.BARRIER_RADIUS + 1);
    }
  }
  expect(s.spawned).toBeGreaterThan(8);
  expect(s.keys).toBe(0);
  const seen = run(s, tuning.SHRINE_SECONDS - 15.5);
  expect(seen.filter((e) => e.type === 'keyFound')).toHaveLength(1);
  expect([shrine.state, s.keys]).toEqual(['done', 1]);
  wake(s, 'survival');
  run(s, 2);
  expect(s.keys).toBe(1);
});

it('the battle shrine calls a hunter of the map with twice the health, and its present is locked', () => {
  const s = quiet();
  s.stats.damage = 0;
  const shrine = wake(s, 'battle');
  expect(s.hunterComing).toMatchObject({ elite: true });
  run(s, tuning.HUNTER_WARN + 2 * DT);
  const e = s.enemies.find((q) => q.elite)!;
  expect(e.radius).toBeCloseTo(tuning.HUNTER_RADIUS[e.kind as keyof typeof tuning.HUNTER_RADIUS] * tuning.ELITE_SIZE, 5);
  expect(e.hunt!.pace).toBe(2);
  e.health = 0;
  run(s, DT);
  expect(shrine.state).toBe('done');
  expect(s.chests.map((c) => c.locked)).toEqual([true]);
});

it('a locked present needs a key, uses it up, and always holds a legendary item', () => {
  for (let seed = 1; seed < 12; seed++) {
    const s = quiet();
    s.rng = seed * 7919;
    dropChest(s, s.player.x, s.player.y, true);
    const at = s.chests[0]!;
    Object.assign(s.player, { x: at.x, y: at.y });
    // It says once that a key is missing, not in each step.
    expect(run(s, 0.5).filter((e) => e.type === 'keyMissing')).toHaveLength(1);
    expect(s.chests).toHaveLength(1);
    s.keys = 2;
    const found = run(s, 2 * DT).filter((e) => e.type === 'itemFound') as { item: ItemId }[];
    expect(found.map((e) => ITEMS[e.item].tier)).toEqual(['legendary']);
    expect([s.keys, s.chests.length]).toEqual([1, 0]);
  }
});

it('a key goes with her to the next stage, and the shrines there are new', () => {
  const s = quiet();
  s.keys = 1;
  s.shrines[0]!.state = 'done';
  skipBoss(s);
  run(s, 2 * DT);
  Object.assign(s.player, { x: s.portal!.x, y: s.portal!.y });
  run(s, 2 * DT);
  expect([s.stage, s.keys]).toEqual([1, 1]);
  expect(s.shrines.map((q) => q.state)).toEqual(['idle', 'idle']);
});

it('the boss waits for an open barrier and for the hunter of a shrine, and no shrine wakes in the fight', () => {
  const s = quiet();
  wake(s, 'survival');
  s.stageTime = tuning.STAGE_DURATION;
  run(s, 1);
  expect(s.boss).toBeNull();
  run(s, tuning.SHRINE_SECONDS);
  expect(s.boss).not.toBeNull();
  const battle = wake(s, 'battle');
  expect(battle.state).toBe('idle');

  const t = quiet();
  wake(t, 'battle');
  t.stageTime = tuning.STAGE_DURATION;
  run(t, tuning.HUNTER_WARN + 0.1);
  expect(t.enemies.some((e) => e.elite)).toBe(true);
  expect(t.boss).not.toBeNull();
});
