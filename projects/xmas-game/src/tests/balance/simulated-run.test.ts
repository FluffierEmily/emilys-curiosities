// The balance run. It is not part of the tests, and the test command leaves
// it out. Don't run it without Emily's consent: see "Testing" in
// process/PREFERENCES.md. With consent, run from the repo root:
//   XMAS_BALANCE=consented pnpm --filter @curiosities/xmas-game test
//
// The runs play at the same time, one worker thread for each processor core
// (pool.ts), and the whole balance run takes about 2 seconds.
//
// XMAS_BALANCE_STEP=<1 to 6> sets the step factor: one step covers that many
// sixtieths of a second, so a run needs that many times fewer steps. The
// default is 4. A change of the factor changes every single run, as a new seed
// does, so compare medians and never one seed. Measured on the code of M3, the
// medians at 4 were within 3% of the medians at 1.
// XMAS_BALANCE_OUT=<file> writes the survival times and the time taken as JSON.
import { writeFileSync } from 'node:fs';
import { createGame, idleInput, step, tuning } from '../../game';
import { MAX_SECONDS } from './play';
import type { Job, PlayerName, Run } from './play';
import { TIME_LIMIT_MS, playAll } from './pool';

/** The step factor. See the top of this file. */
const STEP = Math.min(6, Math.max(1, Number(process.env.XMAS_BALANCE_STEP ?? 4) || 4));
const DT = STEP / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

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

  beforeAll(async () => {
    const start = performance.now();
    let cpuMs = 0;
    const playSeeds = async (player: PlayerName, stopAt = MAX_SECONDS): Promise<Run[]> => {
      const jobs: Job[] = SEEDS.map((seed) => ({ player, seed, stopAt, dt: DT }));
      const results = await playAll(jobs);
      cpuMs += results.reduce((n, r) => n + r.ms, 0);
      return results.map((r) => r.run);
    };
    [still, casual] = await Promise.all([playSeeds('still'), playSeeds('casual')]);
    casualTimes = casual.map((r) => r.state.time);
    all = [...still, ...casual];
    // The dash player only has to match the casual median, and the kiter
    // twice that, so each stops there. The collector stops like the kiter.
    const m = median(casualTimes);
    [dashing, kiting, collecting] = await Promise.all([
      playSeeds('dashing', m),
      playSeeds('kiting', 2 * m),
      playSeeds('collecting', 2 * m),
    ]);
    every = [...all, ...dashing, ...kiting, ...collecting];
    const times = (runs: Run[]) => runs.map((r) => Math.round(r.state.time));
    const summary = {
      step: STEP,
      wallSeconds: (performance.now() - start) / 1000,
      processorSeconds: cpuMs / 1000,
      seconds: {
        still: times(still),
        casual: times(casual),
        dashing: times(dashing),
        kiting: times(kiting),
        collecting: times(collecting),
      },
      defeated: {
        still: median(still.map((r) => r.state.defeated)),
        casual: median(casual.map((r) => r.state.defeated)),
        collecting: median(collecting.map((r) => r.state.defeated)),
      },
    };
    const out = process.env.XMAS_BALANCE_OUT;
    if (out) writeFileSync(out, JSON.stringify(summary, null, 1));
  }, 2 * TIME_LIMIT_MS + 10_000);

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
    for (let i = 0; i < Math.round(12 / DT); i++) step(s, idleInput(), DT);
    expect(s.phase).toBe('playing');
    // The snowmen really touched her: she lost health at their combined rate.
    expect(s.player.health).toBeLessThan(
      s.player.maxHealth - 0.9 * n * tuning.SNOWMAN_CONTACT_DPS * 12,
    );
  });
});
