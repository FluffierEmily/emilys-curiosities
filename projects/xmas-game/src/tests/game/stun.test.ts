// @vitest-environment node
import { vi } from 'vitest';
import { ALL_HUNTERS } from '../../game/hunter-kinds';
import { MAP_HUNTERS, createGame, idleInput, step, tuning } from '../../game';
import type { Biome, EnemyKind, GameState, Snowman } from '../../game';
import { newStab } from '../../game/dagger-elf';
import { newHunt } from '../../game/hunters';
import { newWolf } from '../../game/wolf';

vi.mock('../../game/levels', () => import('../open-levels'));

const DT = 1 / 60;

function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = -1e9;
  s.chests.length = 0;
  s.chestTimer = Infinity;
  s.hunterMarks = tuning.HUNTER_TIMES.length;
  s.player.health = s.player.maxHealth = 1e6;
  for (const key of Object.keys(s.attackTimers) as (keyof GameState['attackTimers'])[]) s.attackTimers[key] = 1e9;
  return s;
}

function add(s: GameState, kind: EnemyKind, x: number): Snowman {
  const e: Snowman = {
    id: s.nextId++, kind, x: s.player.x + x, y: s.player.y, radius: tuning.SNOWMAN_RADIUS, health: 1e6, maxHealth: 1e6,
    facingX: -1, facingY: 0, hitTimer: 0, throwTimer: 0,
  };
  if (kind === 'wolf') e.wolf = newWolf();
  if (kind === 'daggerElf') e.stab = newStab();
  if (kind in tuning.HUNTER_RADIUS) {
    e.radius = tuning.HUNTER_RADIUS[kind as keyof typeof tuning.HUNTER_RADIUS];
    e.hunt = newHunt(kind);
  }
  s.enemies.push(e);
  return e;
}

/** Steps until the enemy is dazed. Returns whether that happened within `seconds`. */
function untilDazed(s: GameState, e: Snowman, seconds: number, curl = true): boolean {
  for (let t = 0; t < seconds; t += DT) {
    step(s, { ...idleInput(), curl }, DT);
    if (e.stun) return true;
  }
  return false;
}

/** Seconds until the daze is over, or until the next hit starts a new one. She stays curled up. */
function dazeLength(s: GameState, e: Snowman): number {
  let t = 0;
  let left = Infinity;
  while (e.stun && e.stun < left && t < 10) {
    left = e.stun;
    step(s, { ...idleInput(), curl: true }, DT);
    t += DT;
  }
  return t;
}

test('a snowman that touches her curled up stands dazed for 3 to 5 seconds, hurts her no more, and is dazed again', () => {
  const s = quiet();
  const e = add(s, 'snowman', 30);
  const lengths = [];
  for (let i = 0; i < 6; i++) {
    expect(untilDazed(s, e, 3)).toBe(true);
    const { x } = e;
    const { health } = s.player;
    step(s, { ...idleInput(), curl: true }, DT);
    expect(e.x).toBe(x);
    lengths.push(dazeLength(s, e) + DT);
    // Only the last step, in which it wakes and touches her, may hurt her again.
    expect(health - s.player.health).toBeLessThan(1);
  }
  for (const seconds of lengths) {
    expect(seconds).toBeGreaterThanOrEqual(tuning.STUN_MIN - 3 * DT);
    expect(seconds).toBeLessThanOrEqual(tuning.STUN_MAX + 3 * DT);
  }
  expect(new Set(lengths.map((n) => n.toFixed(1))).size).toBeGreaterThan(1);
});

test('no enemy is dazed when she stands, or when a dash dodges its hit', () => {
  const s = quiet();
  const e = add(s, 'snowman', 12);
  expect(untilDazed(s, e, 2, false)).toBe(false);
  s.player.safeTimer = 1;
  expect(untilDazed(s, e, 0.5)).toBe(false);
});

test('a dazed snowman walks and hurts again after its daze, when she stands', () => {
  const s = quiet();
  s.fireTimer = 1e9;
  const e = add(s, 'snowman', 12);
  expect(untilDazed(s, e, 1)).toBe(true);
  e.x = s.player.x + 60;
  const { health } = s.player;
  for (let t = 0; t < 3 - 2 * DT; t += DT) step(s, idleInput(), DT);
  expect(s.player.health).toBe(health);
  for (let t = 0; t < 8; t += DT) step(s, idleInput(), DT);
  expect(s.player.health).toBeLessThan(health);
  expect(e.stun).toBeUndefined();
});

test('the elf that threw the shot is dazed where it stands', () => {
  const s = quiet();
  const e = add(s, 'elf', 80);
  expect(untilDazed(s, e, 6)).toBe(true);
  expect(e.x - s.player.x).toBeGreaterThan(40);
});

test('wolves and dagger elves are dazed, and do not keep the others from their turn', () => {
  for (const kind of ['wolf', 'daggerElf'] as const) {
    const s = quiet();
    const e = add(s, kind, 40);
    expect(untilDazed(s, e, 5), kind).toBe(true);
    expect((e.wolf ?? e.stab)!.state).toBe('rest');
  }
});

test.each(ALL_HUNTERS.filter((k) => k !== 'yuleCat'))('the hunter %s is dazed by its hit, and hits her again after it', (kind) => {
  const s = quiet();
  s.fireTimer = 1e9;
  const biome = (Object.keys(MAP_HUNTERS) as Biome[]).find((b) => (MAP_HUNTERS[b] as readonly EnemyKind[]).includes(kind));
  if (biome) s.biome = biome;
  // The Old Fir comes from behind her.
  s.player.facingX = -1;
  s.player.facingY = 0;
  const e = add(s, kind, 60);
  for (let round = 0; round < 2; round++) {
    expect(untilDazed(s, e, 15)).toBe(true);
    expect(e.hunt!.reach).toBe(0);
    expect(['rest', 'stalk']).toContain(e.hunt!.state);
    expect(s.player.dashCharges).toBe(s.stats.dashCharges);
    const { x, y } = e;
    step(s, { ...idleInput(), curl: true }, DT);
    expect(Math.hypot(e.x - x, e.y - y)).toBeLessThan(2);
    dazeLength(s, e);
  }
});
