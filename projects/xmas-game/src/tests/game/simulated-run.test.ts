import { createGame, step, tuning } from '../../game';
import type { GameState } from '../../game';
import { fleeNearest, kite, standStill } from './players';
import type { ScriptedPlayer } from './players';

const DT = 1 / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
// Kite runs are long, so they use three seeds.
const KITE_SEEDS = [1, 2, 3];
const MAX_SECONDS = 1200;

interface Run {
  state: GameState;
  maxEnemies: number;
  maxSpeed: number;
  worstOverlap: number;
  /** Defeated and spawned counts at 60 s, or null if the run ended sooner. */
  at60: { defeated: number; spawned: number } | null;
}

/** Plays until the run ends, or until `stopAt` seconds (at most 20 minutes). */
function play(player: ScriptedPlayer, seed: number, stopAt = MAX_SECONDS): Run {
  const state = createGame(seed);
  const run: Run = {
    state,
    maxEnemies: 0,
    maxSpeed: 0,
    worstOverlap: 0,
    at60: null,
  };
  const limit = Math.ceil(Math.min(stopAt, MAX_SECONDS) / DT);
  for (let i = 0; i < limit && state.phase === 'playing'; i++) {
    step(state, player(state), DT);
    run.maxEnemies = Math.max(run.maxEnemies, state.enemies.length);
    run.maxSpeed = Math.max(run.maxSpeed, state.enemySpeed);
    if (!run.at60 && state.time >= 60) {
      run.at60 = { defeated: state.defeated, spawned: state.spawned };
    }
    // Sample overlaps twice a second after the first second.
    if (state.time > 1 && i % 30 === 0) {
      const e = state.enemies;
      for (let a = 0; a < e.length; a++) {
        for (let b = a + 1; b < e.length; b++) {
          const d = Math.hypot(e[a]!.x - e[b]!.x, e[a]!.y - e[b]!.y);
          run.worstOverlap = Math.max(
            run.worstOverlap,
            e[a]!.radius + e[b]!.radius - d,
          );
        }
      }
    }
  }
  return run;
}

const median = (xs: number[]) => {
  const v = [...xs].sort((a, b) => a - b);
  return (v[(v.length - 1) >> 1]! + v[v.length >> 1]!) / 2;
};

describe('simulated runs', () => {
  const started = Date.now();
  const still = SEEDS.map((s) => play(standStill, s));
  const casual = SEEDS.map((s) => play(fleeNearest, s));
  const all = [...still, ...casual];
  const casualTimes = casual.map((r) => r.state.time);
  // A kiter only has to reach twice the casual median, so stop there.
  const kiting = KITE_SEEDS.map((s) => play(kite, s, 2 * median(casualTimes)));

  test('still and casual runs all end within 20 simulated minutes', () => {
    for (const r of all) {
      expect(r.state.phase).toBe('over');
      expect(r.state.time).toBeLessThanOrEqual(MAX_SECONDS);
    }
  });

  test('a still player lasts 40 to 120 seconds on every seed', () => {
    for (const r of still) {
      expect(r.state.time).toBeGreaterThanOrEqual(40);
      expect(r.state.time).toBeLessThanOrEqual(120);
    }
  });

  test('the casual player has a median of at least 180 s and no run under 90 s', () => {
    expect(median(casualTimes)).toBeGreaterThanOrEqual(180);
    expect(Math.min(...casualTimes)).toBeGreaterThanOrEqual(90);
  });

  test('the kiter lasts at least twice the casual median', () => {
    for (const r of kiting) {
      expect(r.state.time).toBeGreaterThanOrEqual(2 * median(casualTimes) - DT);
    }
  });

  test('a casual player has defeated 70% of spawns at 60 seconds', () => {
    for (const r of casual) {
      expect(r.at60).not.toBeNull();
      expect(r.at60!.defeated).toBeGreaterThanOrEqual(0.7 * r.at60!.spawned);
    }
  });

  test('snowman speed never passes 85% of hers', () => {
    for (const r of all) {
      expect(r.maxSpeed).toBeLessThanOrEqual(0.85 * tuning.PLAYER_SPEED);
    }
  });

  test('no two snowmen overlap by more than 1 unit', () => {
    for (const r of all) expect(r.worstOverlap).toBeLessThanOrEqual(1);
  });

  test('every run defeats at least one snowman', () => {
    for (const r of all) expect(r.state.defeated).toBeGreaterThan(0);
  });

  test('live enemies never pass the cap and nothing is NaN', () => {
    for (const r of [...all, ...kiting]) {
      expect(r.maxEnemies).toBeLessThanOrEqual(tuning.MAX_ENEMIES);
      const { player, enemies, snowballs } = r.state;
      for (const b of [player, ...enemies, ...snowballs]) {
        expect(Number.isNaN(b.x) || Number.isNaN(b.y)).toBe(false);
      }
      expect(Number.isNaN(player.health)).toBe(false);
    }
  });

  test('with the most snowmen that can touch her, full health lasts 12 s', () => {
    const { PLAYER_RADIUS: pr, SNOWMAN_RADIUS: er } = tuning;
    const reach = pr + er;
    const n = Math.floor(Math.PI / Math.asin(er / reach));
    const s = createGame(1);
    s.spawnBudget = -1e9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      s.enemies.push({
        id: s.nextId++,
        x: Math.cos(a) * reach,
        y: Math.sin(a) * reach,
        radius: er,
        health: 1e9,
        maxHealth: 1e9,
        facingX: 0,
        facingY: 0,
      });
    }
    for (let i = 0; i < 12 * 60; i++) step(s, { moveX: 0, moveY: 0 }, DT);
    expect(s.phase).toBe('playing');
  });

  test('all runs finish within a few seconds', () => {
    expect(Date.now() - started).toBeLessThan(12000);
  });
});
