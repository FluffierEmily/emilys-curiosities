// One simulated run of the balance run, with what it measures. A worker
// thread plays each run: see pool.ts. Node runs this file as it is, so it
// must hold only TypeScript that can be erased: no enums.
import { ITEMS, createGame, step, tuning } from '../../game/index.ts';
import type { GameState, Snowman } from '../../game/index.ts';
import {
  collector,
  createFleeAndDash,
  fleeNearest,
  kite,
  standStill,
} from '../game/players.ts';
import type { ScriptedPlayer } from '../game/players.ts';

export const MAX_SECONDS = 1200;

/** The scripted players, by name. Each call gives a player with fresh memory. */
const PLAYERS = {
  still: () => standStill,
  casual: () => fleeNearest,
  dashing: createFleeAndDash,
  kiting: () => kite,
  collecting: () => collector,
} satisfies Record<string, () => ScriptedPlayer>;

export type PlayerName = keyof typeof PLAYERS;

/** One run to play: who plays, the seed, where to stop, and the seconds of one step. */
export interface Job {
  player: PlayerName;
  seed: number;
  stopAt: number;
  dt: number;
}

export interface JobResult {
  run: Run;
  /** Processor time of the run, in milliseconds. */
  ms: number;
}

/** A move of one snowman in one step longer than this is a jump to the ring. */
const PUSH_REACH = 60;
const JUMP_DISTANCE = 20;

/** Windows of each run, in seconds, where every step reads the overlaps. */
const OVERLAP_WINDOWS: [number, number][] = [
  [60, 90],
  [400, 430],
];

export interface Run {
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

/**
 * Plays until the run ends, or until `stopAt` seconds (at most 20 minutes).
 * One step covers `DT` seconds.
 */
function play(player: ScriptedPlayer, seed: number, stopAt: number, DT: number): Run {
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

export function runJob(job: Job): JobResult {
  const start = performance.now();
  const run = play(PLAYERS[job.player](), job.seed, job.stopAt, job.dt);
  return { run, ms: performance.now() - start };
}
