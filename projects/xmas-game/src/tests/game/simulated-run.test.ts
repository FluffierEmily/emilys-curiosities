import { createGame, idleInput, step, tuning } from '../../game';
import type { GameState, Snowman } from '../../game';
import { fleeAndDash, fleeNearest, kite, standStill } from './players';
import type { ScriptedPlayer } from './players';

const DT = 1 / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const MAX_SECONDS = 1200;
/** A move of one snowman in one step longer than this is a jump to the ring. */
const PUSH_REACH = 60;
const JUMP_DISTANCE = 20;

interface Run {
  state: GameState;
  maxEnemies: number;
  /** Fastest move of one snowman between two steps, in units per second. */
  maxMove: number;
  /** Most snowmen touching her in one step. */
  maxTouching: number;
  /** Nearest distance from her of a snowman in the step it appeared, in the first 120 s. */
  nearestAppear: number;
  worstOverlap: number;
  /** Defeated and spawned counts at 60 s, or null if the run ended sooner. */
  at60: { defeated: number; spawned: number } | null;
}

/**
 * True if `e` was close enough to her or to another snowman, including one
 * that appeared in this step, for the push-apart pass to move it.
 */
function wasPushed(
  e: Snowman,
  before: Map<number, { x: number; y: number }>,
  player: { x: number; y: number },
  enemies: Snowman[],
): boolean {
  const was = before.get(e.id);
  if (!was) return true;
  // A push can pass along a chain of crowded snowmen, so look wider than one pair.
  const near = PUSH_REACH;
  if (Math.hypot(was.x - player.x, was.y - player.y) < near) return true;
  for (const [id, o] of before) {
    if (id !== e.id && Math.hypot(was.x - o.x, was.y - o.y) < near) return true;
  }
  // A snowman that appeared in this step can land on top of it.
  for (const o of enemies) {
    if (!before.has(o.id) && Math.hypot(was.x - o.x, was.y - o.y) < near) {
      return true;
    }
  }
  return false;
}

/** Plays until the run ends, or until `stopAt` seconds (at most 20 minutes). */
function play(player: ScriptedPlayer, seed: number, stopAt = MAX_SECONDS): Run {
  const state = createGame(seed);
  const run: Run = {
    state,
    maxEnemies: 0,
    maxMove: 0,
    maxTouching: 0,
    nearestAppear: Infinity,
    worstOverlap: 0,
    at60: null,
  };
  const limit = Math.ceil(Math.min(stopAt, MAX_SECONDS) / DT);
  const before = new Map<number, { x: number; y: number }>();
  let prevPlayer = { x: 0, y: 0 };
  const touchReach = state.player.radius + tuning.SNOWMAN_RADIUS + 0.001;
  for (let i = 0; i < limit && state.phase === 'playing'; i++) {
    step(state, player(state), DT);
    run.maxEnemies = Math.max(run.maxEnemies, state.enemies.length);
    const p = state.player;
    let touching = 0;
    for (const e of state.enemies) {
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d <= touchReach) touching++;
      const was = before.get(e.id);
      const moved = was ? Math.hypot(e.x - was.x, e.y - was.y) : Infinity;
      // A jump this long is a spawn or a move back to the ring, not a walk.
      if (moved > JUMP_DISTANCE) {
        if (state.time <= 120) {
          run.nearestAppear = Math.min(run.nearestAppear, d);
        }
      } else if (
        moved / DT > run.maxMove &&
        !wasPushed(e, before, prevPlayer, state.enemies)
      ) {
        // Only a snowman that walked alone counts; a push is not a walk.
        run.maxMove = moved / DT;
      }
    }
    before.clear();
    for (const e of state.enemies) before.set(e.id, { x: e.x, y: e.y });
    prevPlayer = { x: p.x, y: p.y };
    run.maxTouching = Math.max(run.maxTouching, touching);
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
  const still = SEEDS.map((s) => play(standStill, s));
  const casual = SEEDS.map((s) => play(fleeNearest, s));
  const dashing = SEEDS.map((s) => play(fleeAndDash, s));
  const all = [...still, ...casual];
  const casualTimes = casual.map((r) => r.state.time);
  // A kiter only has to reach twice the casual median, so stop there.
  const kiting = SEEDS.map((s) => play(kite, s, 2 * median(casualTimes)));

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

  test('no snowman moves faster than 85% of her speed between steps', () => {
    for (const r of [...all, ...kiting]) {
      expect(r.maxMove).toBeLessThanOrEqual(0.85 * tuning.PLAYER_SPEED);
    }
  });

  test('a casual player who dashes lasts at least as long as one who does not', () => {
    expect(median(dashing.map((r) => r.state.time))).toBeGreaterThanOrEqual(
      median(casualTimes),
    );
  });

  test('in the first 120 seconds every snowman appears at least 224 units away', () => {
    for (const r of [...all, ...dashing, ...kiting]) {
      expect(r.nearestAppear).toBeGreaterThanOrEqual(224);
    }
  });

  test('no two snowmen overlap by more than 1 unit', () => {
    for (const r of all) expect(r.worstOverlap).toBeLessThanOrEqual(1);
  });

  test('every run defeats at least one snowman', () => {
    for (const r of all) expect(r.state.defeated).toBeGreaterThan(0);
  });

  test('live enemies never pass the cap and nothing is NaN', () => {
    for (const r of [...all, ...dashing, ...kiting]) {
      expect(r.maxEnemies).toBeLessThanOrEqual(tuning.MAX_ENEMIES);
      const { player, enemies, snowballs } = r.state;
      for (const b of [player, ...enemies, ...snowballs]) {
        expect(Number.isNaN(b.x) || Number.isNaN(b.y)).toBe(false);
      }
      expect(Number.isNaN(player.health)).toBe(false);
    }
  });

  test('with the most snowmen that touched her in a run, full health lasts 12 s', () => {
    const { PLAYER_RADIUS: pr, SNOWMAN_RADIUS: er } = tuning;
    const reach = pr + er;
    const n = Math.max(
      ...[...all, ...dashing, ...kiting].map((r) => r.maxTouching),
    );
    expect(n).toBeGreaterThan(0);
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
        hitTimer: 0,
      });
    }
    for (let i = 0; i < 12 * 60; i++) step(s, idleInput(), DT);
    expect(s.phase).toBe('playing');
    // The snowmen really touched her: she lost health at their combined rate.
    expect(s.player.health).toBeLessThan(
      s.player.maxHealth - 0.9 * n * tuning.SNOWMAN_CONTACT_DPS * 12,
    );
  });
});
