// @vitest-environment node
import { vi } from 'vitest';
import { createGame, idleInput, step, tuning } from '../../game';
import type { GameState, Snowman } from '../../game';
import { random } from '../../game/random';
import { newWolf } from '../../game/wolf';

vi.mock('../../game/levels', () => import('../open-levels'));

const DT = 1 / 60;

function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = 0;
  s.chestTimer = 1e9;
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
