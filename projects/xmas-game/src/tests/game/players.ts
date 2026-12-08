import { idleInput, tuning } from '../../game';
import type { GameState, Input } from '../../game';

export type ScriptedPlayer = (state: GameState) => Input;

/** Never moves. */
export const standStill: ScriptedPlayer = () => idleInput();

/** An idle input that only moves. */
function moving(moveX: number, moveY: number): Input {
  return { ...idleInput(), moveX, moveY };
}

/** An enemy farther than this does not make `fleeNearest` move. */
export const FLEE_DISTANCE = 55;

/**
 * Kites: runs directly away from the nearest enemy while it is within
 * FLEE_DISTANCE, and stands still (firing) otherwise.
 */
export const fleeNearest: ScriptedPlayer = (state) => {
  const { player } = state;
  let best = FLEE_DISTANCE * FLEE_DISTANCE;
  let bx = 0;
  let by = 0;
  for (const e of state.enemies) {
    const dx = player.x - e.x;
    const dy = player.y - e.y;
    const sq = dx * dx + dy * dy;
    if (sq < best) {
      best = sq;
      bx = dx;
      by = dy;
    }
  }
  const d = Math.sqrt(best);
  if (!(bx !== 0 || by !== 0)) return idleInput();
  return moving(bx / d, by / d);
};

/**
 * Skilled kiter: runs away from every enemy within FLEE_DISTANCE, weighting
 * near ones most (1/d). It keeps clear of the crowd and rarely dies.
 */
export const kite: ScriptedPlayer = (state) => {
  const { player } = state;
  let fx = 0;
  let fy = 0;
  for (const e of state.enemies) {
    const dx = player.x - e.x;
    const dy = player.y - e.y;
    const sq = dx * dx + dy * dy;
    if (sq <= 0 || sq > FLEE_DISTANCE * FLEE_DISTANCE) continue;
    const d = Math.sqrt(sq);
    fx += dx / d / d;
    fy += dy / d / d;
  }
  const len = Math.hypot(fx, fy);
  if (!(len > 0)) return idleInput();
  return moving(fx / len, fy / len);
};

/**
 * Casual player who also dashes: flees like `fleeNearest`, and dashes when a
 * snowman touches her and she has a charge.
 */
export const fleeAndDash: ScriptedPlayer = (state) => {
  const input = fleeNearest(state);
  const { player } = state;
  if (player.dashCharges > 0 && player.dashTimer <= 0) {
    const reach = player.radius + tuning.SNOWMAN_RADIUS + 0.001;
    input.dash = state.enemies.some(
      (e) => (e.x - player.x) ** 2 + (e.y - player.y) ** 2 <= reach * reach,
    );
  }
  return input;
};

export interface RunResult {
  state: GameState;
  maxEnemies: number;
  steps: number;
}

/** Plays a run at a fixed step until it ends or `maxSeconds` pass. */
export function playRun(
  state: GameState,
  player: ScriptedPlayer,
  stepFn: (s: GameState, i: Input, dt: number) => void,
  maxSeconds = 1800,
  dt = 1 / 60,
): RunResult {
  let maxEnemies = 0;
  let steps = 0;
  const limit = Math.ceil(maxSeconds / dt);
  while (state.phase === 'playing' && steps < limit) {
    stepFn(state, player(state), dt);
    steps++;
    if (state.enemies.length > maxEnemies) maxEnemies = state.enemies.length;
  }
  return { state, maxEnemies, steps };
}
