// Survival times of every scripted player on seeds 1 to 10.
// Run from the repo root:
//   pnpm --filter @curiosities/xmas-game exec jiti src/tests/game/sweep.ts [player ...]
// Name players to run only those (the kite and the dash player need `casual`).
import { createGame, step } from '../../game';
import { createFleeAndDash, fleeNearest, kite, standStill } from './players';
import type { ScriptedPlayer } from './players';

const DT = 1 / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
/** Runs stop here, in simulated seconds. A run that gets here is capped. */
const MAX_SECONDS = 1200;

const PLAYERS: Record<string, () => ScriptedPlayer> = {
  still: () => standStill,
  casual: () => fleeNearest,
  'casual+dash': createFleeAndDash,
  kite: () => kite,
};

function survival(player: ScriptedPlayer, seed: number, cap: number): number {
  const state = createGame(seed);
  while (state.phase === 'playing' && state.time < cap) {
    step(state, player(state), DT);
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

// The kite stops at twice the casual median, the dash player at the median.
const results: Record<string, number[]> = {};
const only = process.argv.slice(2);
for (const [name, player] of Object.entries(PLAYERS)) {
  if (only.length > 0 && !only.includes(name)) continue;
  const casualMedian = median(results['casual'] ?? []);
  const cap =
    name === 'kite'
      ? 2 * casualMedian
      : name === 'casual+dash'
        ? casualMedian
        : MAX_SECONDS;
  results[name] = SEEDS.map((s) => survival(player(), s, cap));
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
