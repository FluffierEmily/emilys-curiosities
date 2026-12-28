// @vitest-environment node
import { vi } from 'vitest';
import { createGame, idleInput, levelOf, step, tuning } from '../../game';
import type { GameState, Snowman } from '../../game';
import { random } from '../../game/random';
import { leapEnemy } from '../../game/terrain';
import { ICE_BROKEN, icePixelAt } from '../../game';
import { newWolf, stepWolf } from '../../game/wolf';
import { LEVELS } from '../open-levels';

vi.mock('../../game/levels', () => import('../open-levels'));

const DT = 1 / 60;

// A boulder and a branch on the open lake, far from where the other tests stand.
LEVELS.lake.obstacles.push(
  { kind: 'tall', x: 300, y: 100 },
  { kind: 'branch', x: 300, y: 200 },
);

function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = 0;
  s.chests.length = 0;
  s.chestTimer = Infinity;
  s.fireTimer = 1e9;
  s.attackTimers.hail = 1e9;
  s.attackTimers.clock = 1e9;
  return s;
}

function addWolf(s: GameState, x: number, y: number): Snowman {
  const e: Snowman = {
    id: s.nextId++, kind: 'wolf', x, y, radius: tuning.SNOWMAN_RADIUS, health: 1000, maxHealth: 1000,
    facingX: 0, facingY: 0, hitTimer: 0, throwTimer: 0, wolf: newWolf(),
  };
  s.enemies.push(e);
  return e;
}

/** Sets the random state so that the next roll lands in the wolf range of the first spawn. */
function rigWolfRoll(s: GameState): void {
  const mix = tuning.BIOME_MIX[s.biome];
  const low = mix.elf + mix.gingerbread;
  for (let seed = 1; seed < 100000; seed++) {
    const scratch = { rng: seed } as GameState;
    const r = random(scratch);
    if (r >= low && r < low + tuning.WOLF_SHARE) {
      s.rng = seed;
      return;
    }
  }
  throw new Error('no seed');
}

/** One spawn at the next step, with the next roll set to a wolf. */
function spawnOne(s: GameState): Snowman {
  rigWolfRoll(s);
  s.spawnBudget = 1;
  const known = new Set(s.enemies);
  step(s, idleInput(), DT);
  return s.enemies.find((e) => !known.has(e))!;
}

describe('the wolf', () => {
  it('spawns as a wolf after 45 seconds, and never before', () => {
    const early = quiet();
    early.time = tuning.WOLF_FIRST_TIME - 1;
    expect(spawnOne(early).kind).toBe('snowman');
    const late = quiet();
    late.time = tuning.WOLF_FIRST_TIME + 1;
    expect(spawnOne(late).kind).toBe('wolf');
  });

  it('a fifth wolf spawns as a snowman', () => {
    const s = quiet();
    s.time = 100;
    for (let i = 0; i < tuning.WOLF_MAX; i++) addWolf(s, 300 + i * 20, 300);
    expect(spawnOne(s).kind).toBe('snowman');
  });

  it('with two that get ready, a third waits where it stopped', () => {
    const s = quiet();
    const a = addWolf(s, 0, tuning.WOLF_STAND_DISTANCE);
    const b = addWolf(s, tuning.WOLF_STAND_DISTANCE, 0);
    const c = addWolf(s, -tuning.WOLF_STAND_DISTANCE, 0);
    step(s, idleInput(), DT);
    expect([a.wolf!.state, b.wolf!.state, c.wolf!.state]).toEqual(['ready', 'ready', 'run']);
    expect(s.events.filter((e) => e.type === 'leapReady')).toHaveLength(2);
  });

  it('a leap that touches her while she is protected stays dodged when the protection ends', () => {
    const s = quiet();
    const w = addWolf(s, s.player.x - 10, s.player.y);
    w.wolf!.state = 'leap';
    w.wolf!.dirX = 1;
    w.wolf!.dirY = 0;
    s.protectionTimer = DT * 1.5;
    const start = s.player.health;
    // The protection ends in the third step, while the wolf still lies on her.
    for (let i = 0; i < 4; i++) step(s, idleInput(), DT);
    expect(s.protectionTimer).toBe(0);
    expect(s.player.health).toBe(start);
  });
});

describe('the end of the leap of the wolf', () => {
  function onLake(): GameState {
    const s = quiet();
    s.biome = 'lake';
    step(s, idleInput(), DT);
    s.enemies.length = 0;
    s.player.x = -500;
    s.player.y = -500;
    return s;
  }

  it('stops before a boulder', () => {
    const s = onLake();
    const w = addWolf(s, 200, 100);
    const stopped = leapEnemy(s, w, 150, 0);
    expect(stopped).toBe(true);
    expect(w.x).toBeGreaterThan(200);
    const boulder = levelOf(s).obstacles.find((o) => o.kind === 'tall')!;
    expect(w.x).toBeLessThanOrEqual(boulder.x - boulder.radius - w.radius + 1e-6);
    // The last whole step ends less than one step (3 units) short of the boulder.
    expect(w.x).toBeGreaterThan(boulder.x - boulder.radius - w.radius - 3);
  });

  it('stops at the edge of a hole in the ice', () => {
    const s = onLake();
    for (let y = 396; y < 404; y++) for (let x = 400; x < 420; x++) s.ice!.codes[icePixelAt(x, y)] = ICE_BROKEN;
    const w = addWolf(s, 350, 400);
    const stopped = leapEnemy(s, w, 150, 0);
    expect(stopped).toBe(true);
    expect(w.x).toBeGreaterThan(350);
    expect(w.x).toBeLessThan(400);
  });

  it('breaks a branch on the way and goes on', () => {
    const s = onLake();
    const w = addWolf(s, 250, 200);
    const stopped = leapEnemy(s, w, 100, 0);
    expect(stopped).toBe(false);
    expect(w.x).toBeCloseTo(350, 6);
    expect(s.broken).toContain(levelOf(s).obstacles.find((o) => o.kind === 'branch')!.id);
  });

  it('a leap that meets her while she dashes takes no health', () => {
    const s = onLake();
    s.player.x = 0;
    s.player.y = 0;
    const w = addWolf(s, -10, 0);
    w.wolf!.state = 'leap';
    w.wolf!.dirX = 1;
    w.wolf!.dirY = 0;
    const start = s.player.health;
    stepWolf(s, w, 10, DT, 1, true, true);
    expect(s.player.health).toBe(start);
    expect(w.wolf!.hit).toBe(true);
  });
});
