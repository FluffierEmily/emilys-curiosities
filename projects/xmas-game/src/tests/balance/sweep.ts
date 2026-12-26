// Survival times of every scripted player on seeds 1 to 10.
// Don't run this without Emily's consent: see "Testing" in process/PREFERENCES.md.
// With consent, run from the repo root:
//   XMAS_BALANCE=consented pnpm --filter @curiosities/xmas-game exec jiti src/tests/balance/sweep.ts [player ...]
// Name players to run only those (the kite and the dash player need `casual`).
import { createGame, step } from '../../game';
import {
  collector,
  createFleeAndDash,
  fleeNearest,
  kite,
  standStill,
} from '../game/players';
import type { ScriptedPlayer } from '../game/players';

if (process.env.XMAS_BALANCE !== 'consented') {
  throw new Error(
    "The sweep needs Emily's consent. See Testing in process/PREFERENCES.md.",
  );
}

/** The step factor, as in the balance run: XMAS_BALANCE_STEP, from 1 to 6. The default is 4. */
const STEP = Math.min(6, Math.max(1, Number(process.env.XMAS_BALANCE_STEP ?? 4) || 4));
const DT = STEP / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
/** Runs stop here, in simulated seconds. A run that gets here is capped. */
const MAX_SECONDS = 1200;

const PLAYERS: Record<string, () => ScriptedPlayer> = {
  still: () => standStill,
  casual: () => fleeNearest,
  'casual+dash': createFleeAndDash,
  kite: () => kite,
  collector: () => collector,
};

/** Share of the snowmen spawned by this second that the collector defeated. */
const SHARE_AT = 180;
const collectorShares: number[] = [];

function survival(
  player: ScriptedPlayer,
  seed: number,
  cap: number,
  shares?: number[],
): number {
  const state = createGame(seed);
  let share = false;
  while (state.phase === 'playing' && state.time < cap) {
    step(state, player(state), DT);
    if (shares && !share && state.time >= SHARE_AT) {
      shares.push(state.defeated / state.spawned);
      share = true;
    }
  }
  return state.time;
}

const median = (xs: number[]) => {
  const v = [...xs].sort((a, b) => a - b);
  return (v[(v.length - 1) >> 1]! + v[v.length >> 1]!) / 2;
};

const print = (line: string) =>
  process.stdout.write(`${line}
`);

const fmt = (n: number) => n.toFixed(0).padStart(5);

// The kite stops at twice the casual median. The other players run to the cap.
const results: Record<string, number[]> = {};
const only = process.argv.slice(2);
for (const [name, player] of Object.entries(PLAYERS)) {
  if (only.length > 0 && !only.includes(name)) continue;
  const casualMedian = median(results['casual'] ?? []);
  const cap =
    name === 'kite' ? 2 * casualMedian : MAX_SECONDS;
  results[name] = SEEDS.map((s) =>
    survival(
      player(),
      s,
      cap,
      name === 'collector' ? collectorShares : undefined,
    ),
  );
}

print(
  [
    'player'.padEnd(12),
    ...SEEDS.map((s) => `s${s}`.padStart(5)),
    ' median',
    '   min',
    '   max',
  ].join(' '),
);
for (const [name, times] of Object.entries(results)) {
  print(
    [
      name.padEnd(12),
      ...times.map(fmt),
      fmt(median(times)).padStart(7),
      fmt(Math.min(...times)).padStart(6),
      fmt(Math.max(...times)).padStart(6),
    ].join(' '),
  );
}

const casualRuns = results['casual'];
const dashRuns = results['casual+dash'];
if (casualRuns && dashRuns) {
  print(
    `median: casual ${median(casualRuns).toFixed(0)}, casual+dash ${median(dashRuns).toFixed(0)}`,
  );
}
if (collectorShares.length > 0) {
  const share = collectorShares.reduce((a, b) => a + b, 0);
  print(
    `collector, defeated share of spawned at ${SHARE_AT} s: ${((100 * share) / collectorShares.length).toFixed(0)}% (${collectorShares.length} of ${SEEDS.length} runs reached it)`,
  );
}
