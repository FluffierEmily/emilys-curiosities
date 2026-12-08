// The balance run. It is not part of the tests, and the test command leaves
// it out. Don't run it without Emily's consent: see "Testing" in
// process/PREFERENCES.md. With consent, run from the repo root:
//   XMAS_BALANCE=consented pnpm --filter @curiosities/xmas-game test
import { ITEMS, createGame, idleInput, step, tuning } from '../../game';
import type { GameState, Snowman } from '../../game';
import {
  collector,
  createFleeAndDash,
  fleeNearest,
  kite,
  standStill,
} from '../game/players';
import type { ScriptedPlayer } from '../game/players';

const DT = 1 / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const MAX_SECONDS = 1200;
/** A move of one snowman in one step longer than this is a jump to the ring. */
const PUSH_REACH = 60;
const JUMP_DISTANCE = 20;

/** Windows of each run, in seconds, where every step reads the overlaps. */
const OVERLAP_WINDOWS: [number, number][] = [
  [60, 90],
  [400, 430],
];

interface Run {
  state: GameState;
  maxEnemies: number;
  /** Fastest walk of one snowman in one step, in units per second. */
  maxMove: number;
  /** Walks that the check measured. */
  walkSamples: number;
  /** Most snowmen touching her in one step. */
  maxTouching: number;
  /** Nearest distance from her of a snowman in the step it appeared, in the first 120 s. */
  nearestAppear: number;
  /** Snowmen that appeared in the first 120 s. */
  appearSamples: number;
  /** Worst overlap, steps read, and most live snowmen, for each overlap window. */
  windows: { worst: number; steps: number; live: number }[];
  /** Defeated and spawned counts at 60 s, or null if the run ended sooner. */
  at60: { defeated: number; spawned: number } | null;
  /** Survival time at each chest that appeared, and how far from her. */
  chestSpawns: { time: number; distance: number; held: boolean }[];
  /** True once the limit has held a chest back since the last chest appeared. */
  held: boolean;
  /** Survival time and tier of each chest that she opened. */
  chestsOpened: { time: number; tier: string }[];
}

/** Where each snowman was at the end of the last step, by id. */
class Trail {
  x = new Float64Array(1 << 16);
  y = new Float64Array(1 << 16);
  step = new Int32Array(1 << 16).fill(-1);

  set(id: number, x: number, y: number, step: number) {
    if (id >= this.x.length) {
      const size = Math.max(id + 1, this.x.length * 2);
      const grow = <T extends Float64Array | Int32Array>(a: T, n: T) => {
        n.set(a);
        return n;
      };
      this.x = grow(this.x, new Float64Array(size));
      this.y = grow(this.y, new Float64Array(size));
      this.step = grow(this.step, new Int32Array(size).fill(-1));
    }
    this.x[id] = x;
    this.y[id] = y;
    this.step[id] = step;
  }
}

/**
 * True if `e` stood close enough to her or to another snowman (including one
 * that appeared in this step) for the push-apart step to move it.
 */
function wasPushed(
  e: Snowman,
  trail: Trail,
  i: number,
  player: { x: number; y: number },
  enemies: Snowman[],
): boolean {
  const wx = trail.x[e.id]!;
  const wy = trail.y[e.id]!;
  // A push can pass along a chain of crowded snowmen, so look wider than one pair.
  if (Math.hypot(wx - player.x, wy - player.y) < PUSH_REACH) return true;
  for (const o of enemies) {
    if (o === e) continue;
    const seen = trail.step[o.id] === i - 1;
    const ox = seen ? trail.x[o.id]! : o.x;
    const oy = seen ? trail.y[o.id]! : o.y;
    if (Math.hypot(wx - ox, wy - oy) < PUSH_REACH) return true;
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
    walkSamples: 0,
    maxTouching: 0,
    nearestAppear: Infinity,
    appearSamples: 0,
    windows: OVERLAP_WINDOWS.map(() => ({ worst: 0, steps: 0, live: 0 })),
    at60: null,
    chestSpawns: [],
    held: false,
    chestsOpened: [],
  };
  const limit = Math.ceil(Math.min(stopAt, MAX_SECONDS) / DT);
  const trail = new Trail();
  let prevPlayer = { x: 0, y: 0 };
  const touchReach = state.player.radius + tuning.SNOWMAN_RADIUS + 0.001;
  for (let i = 0; i < limit && state.phase === 'playing'; i++) {
    step(state, player(state), DT);
    for (const ev of state.events) {
      if (ev.type === 'chestSpawned') {
        run.chestSpawns.push({
          time: state.time,
          distance: Math.hypot(ev.x - state.player.x, ev.y - state.player.y),
          held: run.held,
        });
        run.held = false;
      } else if (ev.type === 'itemFound' && ev.item !== 'rickyBlue') {
        run.chestsOpened.push({ time: state.time, tier: ITEMS[ev.item].tier });
      }
    }
    if (state.chestTimer === 0 && state.chests.length >= tuning.CHEST_LIMIT) {
      run.held = true;
    }
    const revived = state.events.some((ev) => ev.type === 'revived');
    const enemies = state.enemies;
    run.maxEnemies = Math.max(run.maxEnemies, enemies.length);
    const p = state.player;
    let touching = 0;
    for (const e of enemies) {
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d <= touchReach) touching++;
      const seen = trail.step[e.id] === i - 1;
      const moved = seen
        ? Math.hypot(e.x - trail.x[e.id]!, e.y - trail.y[e.id]!)
        : Infinity;
      // A jump this long is a spawn or a move back to the ring, not a walk.
      if (moved > JUMP_DISTANCE) {
        // A revive or a hit with the weights pushes snowmen; that is not an appearance.
        if (
          state.time <= 120 &&
          !revived &&
          (state.stats.knockback === 0 || e.hitTimer < tuning.HIT_FLASH)
        ) {
          run.nearestAppear = Math.min(run.nearestAppear, d);
          run.appearSamples++;
        }
      } else if (
        moved / DT > run.maxMove &&
        // A snowman hit in this step may have been pushed back by the weights.
        (state.stats.knockback === 0 || e.hitTimer < tuning.HIT_FLASH) &&
        !wasPushed(e, trail, i, prevPlayer, enemies)
      ) {
        // The push-apart step cannot reach this snowman, so the move is a walk.
        run.maxMove = moved / DT;
        run.walkSamples++;
      }
    }
    for (const e of enemies) trail.set(e.id, e.x, e.y, i);
    prevPlayer = { x: p.x, y: p.y };
    run.maxTouching = Math.max(run.maxTouching, touching);
    if (!run.at60 && state.time >= 60) {
      run.at60 = { defeated: state.defeated, spawned: state.spawned };
    }
    // Read every overlap in every step of each window.
    OVERLAP_WINDOWS.forEach(([from, to], w) => {
      if (state.time < from || state.time >= to) return;
      const win = run.windows[w]!;
      win.steps++;
      win.live = Math.max(win.live, enemies.length);
      for (let a = 0; a < enemies.length; a++) {
        for (let b = a + 1; b < enemies.length; b++) {
          const ea = enemies[a]!;
          const eb = enemies[b]!;
          const r = ea.radius + eb.radius;
          const sq = (ea.x - eb.x) ** 2 + (ea.y - eb.y) ** 2;
          if (sq < r * r) win.worst = Math.max(win.worst, r - Math.sqrt(sq));
        }
      }
    });
  }
  return run;
}

const median = (xs: number[]) => {
  const v = [...xs].sort((a, b) => a - b);
  return (v[(v.length - 1) >> 1]! + v[v.length >> 1]!) / 2;
};

// Skipped without consent, under any Vitest config.
const consented = process.env.XMAS_BALANCE === 'consented';

describe.skipIf(!consented)('simulated runs', () => {
  let still: Run[];
  let casual: Run[];
  let dashing: Run[];
  let kiting: Run[];
  let collecting: Run[];
  let all: Run[];
  let every: Run[];
  let casualTimes: number[];

  beforeAll(() => {
    still = SEEDS.map((s) => play(standStill, s));
    casual = SEEDS.map((s) => play(fleeNearest, s));
    casualTimes = casual.map((r) => r.state.time);
    all = [...still, ...casual];
    // The dash player only has to match the casual median, and the kiter
    // twice that, so each stops there.
    const m = median(casualTimes);
    dashing = SEEDS.map((s) => play(createFleeAndDash(), s, m));
    kiting = SEEDS.map((s) => play(kite, s, 2 * m));
    // The collector stops at twice the casual median, like the kiter.
    collecting = SEEDS.map((s) => play(collector, s, 2 * m));
    every = [...all, ...dashing, ...kiting, ...collecting];
  }, 180_000);

  test('still and casual runs all end within 20 simulated minutes', () => {
    expect(all).toHaveLength(2 * SEEDS.length);
    for (const r of all) {
      expect(r.state.phase).toBe('over');
      expect(r.state.time).toBeLessThanOrEqual(MAX_SECONDS);
    }
  });

  test('a still player lasts 40 to 120 seconds on every seed', () => {
    expect(still).toHaveLength(SEEDS.length);
    for (const r of still) {
      expect(r.state.time).toBeGreaterThanOrEqual(40);
      expect(r.state.time).toBeLessThanOrEqual(120);
    }
  });

  test('the casual player has a median of at least 180 s and no run under 90 s', () => {
    expect(casualTimes).toHaveLength(SEEDS.length);
    expect(median(casualTimes)).toBeGreaterThanOrEqual(180);
    expect(Math.min(...casualTimes)).toBeGreaterThanOrEqual(90);
  });

  test('the kiter lasts at least twice the casual median', () => {
    expect(kiting).toHaveLength(SEEDS.length);
    for (const r of kiting) {
      expect(r.state.time).toBeGreaterThanOrEqual(2 * median(casualTimes) - DT);
    }
  });

  test('a casual player has defeated 70% of spawns at 60 seconds', () => {
    expect(casual).toHaveLength(SEEDS.length);
    for (const r of casual) {
      expect(r.at60).not.toBeNull();
      expect(r.at60!.spawned).toBeGreaterThan(0);
      expect(r.at60!.defeated).toBeGreaterThanOrEqual(0.7 * r.at60!.spawned);
    }
  });

  test('walking speed, without the push-apart step, stays under 85% of hers', () => {
    expect(every).toHaveLength(5 * SEEDS.length);
    let fastest = 0;
    for (const r of every) {
      // Only snowmen that the push-apart step cannot reach are measured.
      expect(r.walkSamples).toBeGreaterThan(0);
      expect(r.maxMove).toBeLessThanOrEqual(0.85 * tuning.PLAYER_SPEED);
      fastest = Math.max(fastest, r.maxMove);
    }
    expect(fastest).toBeGreaterThanOrEqual(0.9 * tuning.SNOWMAN_BASE_SPEED);
  });

  test('a casual player who dashes like a phone lasts 90% of the casual median', () => {
    expect(dashing).toHaveLength(SEEDS.length);
    expect(median(dashing.map((r) => r.state.time))).toBeGreaterThanOrEqual(
      0.9 * median(casualTimes),
    );
  });

  test('in the first 120 seconds every snowman appears at least 224 units away', () => {
    for (const r of every) {
      expect(r.appearSamples).toBeGreaterThan(0);
      expect(r.nearestAppear).toBeGreaterThanOrEqual(224);
    }
  });

  test('no two snowmen overlap by more than 1 unit in any step of a window', () => {
    // Window 0 is read in every run; the long runs also reach window 1.
    for (const r of every) {
      expect(r.windows[0]!.steps).toBeGreaterThan(0);
    }
    for (const w of [0, 1]) {
      const reached = every.filter((r) => r.windows[w]!.steps > 0);
      expect(reached.length).toBeGreaterThan(0);
      for (const r of reached) {
        expect(r.windows[w]!.worst).toBeLessThanOrEqual(1);
      }
    }
    // The windows are crowded, not empty.
    expect(Math.max(...every.map((r) => r.windows[1]!.live))).toBeGreaterThan(
      100,
    );
  });

  test('every run defeats at least one snowman', () => {
    for (const r of all) expect(r.state.defeated).toBeGreaterThan(0);
  });

  test('live enemies never pass the cap and nothing is NaN', () => {
    expect(every).toHaveLength(5 * SEEDS.length);
    for (const r of every) {
      expect(r.maxEnemies).toBeLessThanOrEqual(tuning.MAX_ENEMIES);
      const { player, enemies, snowballs } = r.state;
      for (const b of [player, ...enemies, ...snowballs]) {
        expect(Number.isNaN(b.x) || Number.isNaN(b.y)).toBe(false);
      }
      expect(Number.isNaN(player.health)).toBe(false);
    }
  });

  /** Gaps between chests that the limit did not hold back, and the number left out. */
  function chestGaps(runs: Run[]) {
    const gaps: number[] = [];
    let leftOut = 0;
    for (const r of runs) {
      r.chestSpawns.forEach((c, i) => {
        if (c.held) leftOut++;
        else gaps.push(c.time - (r.chestSpawns[i - 1]?.time ?? 0));
      });
    }
    return { gaps, leftOut };
  }

  test('chests appear 20 to 30 seconds apart and 200 to 400 units from her', () => {
    const { gaps, leftOut } = chestGaps(every);
    const total = every.reduce((n, r) => n + r.chestSpawns.length, 0);
    expect(gaps.length + leftOut).toBe(total);
    expect(gaps.length).toBeGreaterThanOrEqual(3 * every.length);
    // Runs that hold chests back at the limit are rare in the first minutes.
    expect(leftOut).toBeLessThan(total / 3);
    for (const g of gaps) {
      expect(g).toBeGreaterThanOrEqual(tuning.CHEST_INTERVAL_MIN - DT);
      expect(g).toBeLessThanOrEqual(tuning.CHEST_INTERVAL_MAX + DT);
    }
    for (const r of every) {
      for (const c of r.chestSpawns) {
        expect(c.distance).toBeGreaterThanOrEqual(tuning.CHEST_DISTANCE_MIN - 1e-6);
        expect(c.distance).toBeLessThanOrEqual(tuning.CHEST_DISTANCE_MAX + 1e-6);
      }
    }
  });

  test('a casual player who opens no chest still gets one every 20 to 30 seconds', () => {
    expect(casual).toHaveLength(SEEDS.length);
    const { gaps, leftOut } = chestGaps(casual);
    const total = casual.reduce((n, r) => n + r.chestSpawns.length, 0);
    expect(gaps.length + leftOut).toBe(total);
    // The whole run: about one chest each 25 s, so well over 3 per run.
    for (const r of casual) {
      expect(r.chestSpawns.length).toBeGreaterThan(r.state.time / 30 - 2);
    }
    expect(leftOut).toBeLessThan(total / 3);
    for (const g of gaps) {
      expect(g).toBeGreaterThanOrEqual(tuning.CHEST_INTERVAL_MIN - DT);
      expect(g).toBeLessThanOrEqual(tuning.CHEST_INTERVAL_MAX + DT);
    }
  });

  test('a collector opens at least one chest in each minute on the median', () => {
    expect(collecting).toHaveLength(SEEDS.length);
    let measured = 0;
    for (let minute = 0; minute < 3; minute++) {
      // Only collectors that lived through the whole minute count.
      const runs = collecting.filter((r) => r.state.time >= 60 * (minute + 1));
      expect(runs.length).toBeGreaterThanOrEqual(SEEDS.length / 2);
      const opened = runs.map(
        (r) =>
          r.chestsOpened.filter(
            (c) => c.time > 60 * minute && c.time <= 60 * (minute + 1),
          ).length,
      );
      expect(opened).toHaveLength(runs.length);
      expect(median(opened)).toBeGreaterThanOrEqual(1);
      measured += opened.length;
    }
    expect(measured).toBeGreaterThanOrEqual(3 * (SEEDS.length / 2));
  });

  test('a collector lasts at least 1.5 times the casual median', () => {
    const times = collecting.map((r) => r.state.time);
    expect(times).toHaveLength(SEEDS.length);
    expect(median(times)).toBeGreaterThanOrEqual(1.5 * median(casualTimes) - DT);
  });

  test('collectors open mostly commons, and every tier at least once', () => {
    const tally: Record<string, number> = { common: 0, rare: 0, legendary: 0 };
    let opened = 0;
    for (const r of collecting) {
      for (const c of r.chestsOpened) {
        tally[c.tier]!++;
        opened++;
      }
    }
    expect(opened).toBe(tally.common! + tally.rare! + tally.legendary!);
    expect(opened).toBeGreaterThanOrEqual(50);
    expect(tally.rare).toBeGreaterThanOrEqual(1);
    expect(tally.legendary).toBeGreaterThanOrEqual(1);
    expect(tally.common).toBeGreaterThan(tally.rare!);
    expect(tally.common).toBeGreaterThan(tally.legendary!);
  });

  test('with the most snowmen that touched her in a run, full health lasts 12 s', () => {
    const { PLAYER_RADIUS: pr, SNOWMAN_RADIUS: er } = tuning;
    const reach = pr + er;
    const n = Math.max(...every.map((r) => r.maxTouching));
    expect(n).toBeGreaterThan(0);
    const s = createGame(1);
    s.spawnBudget = -1e9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      s.enemies.push({
        id: s.nextId++,
        kind: 'snowman',
        x: Math.cos(a) * reach,
        y: Math.sin(a) * reach,
        radius: er,
        health: 1e9,
        maxHealth: 1e9,
        facingX: 0,
        facingY: 0,
        hitTimer: 0,
        throwTimer: 0,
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
