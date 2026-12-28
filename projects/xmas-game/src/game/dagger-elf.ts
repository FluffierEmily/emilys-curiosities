import { hurtPlayer } from './attacks';
import { lapScale, powerDamage } from './stages';
import { leapEnemy, walkEnemy } from './terrain';
import * as T from './tuning';
import type { GameState, Snowman, StabPhase } from './types';

/** A new dagger elf runs. */
export function newStab(): StabPhase {
  return { state: 'run', time: 0, dirX: 0, dirY: 0, hit: false };
}

/** Dagger elves that raise their daggers or stab now. */
export function stabsBusy(state: GameState): number {
  let busy = 0;
  for (const e of state.enemies) if (e.stab?.state === 'ready' || e.stab?.state === 'stab') busy++;
  return busy;
}

/**
 * One step of a dagger elf at distance `d` from her. It runs up to her, raises its daggers, and
 * lunges to where she stood when they went up, so a step aside dodges it. `busy` is the count of elves that get ready or stab; the
 * new count is returned. Only the stab hurts her, once, and the dash and protection stop it.
 */
export function stepDaggerElf(
  state: GameState,
  e: Snowman,
  d: number,
  dt: number,
  busy: number,
  dodging: boolean,
): number {
  const s = e.stab;
  if (!s) return busy;
  const { player } = state;
  s.time += dt;
  if (s.state === 'run') {
    s.time = 0;
    if (d > T.DAGGER_STAND_DISTANCE + 0.01) {
      const speed = T.DAGGER_SPEED * (state.enemyPower >= 1 ? T.ENEMY_POWER_SPEED : 1);
      const move = Math.min(speed * dt, d - T.DAGGER_STAND_DISTANCE);
      if (d <= T.OBSTACLE_SIM_RANGE) {
        walkEnemy(state, e, e.facingX * move, e.facingY * move, dt);
      } else {
        e.x += e.facingX * move;
        e.y += e.facingY * move;
      }
      return busy;
    }
    if (busy >= T.DAGGER_BUSY_MAX) return busy;
    Object.assign(s, { state: 'ready', dirX: e.facingX, dirY: e.facingY });
    return busy + 1;
  }
  if (s.state === 'ready') {
    e.facingX = s.dirX;
    e.facingY = s.dirY;
    if (s.time < T.DAGGER_READY_TIME) return busy;
    Object.assign(s, { state: 'stab', time: 0, hit: false });
    state.events.push({ type: 'stabbed' });
    return busy;
  }
  if (s.state === 'stab') {
    // The last step of the lunge covers only what is left of it.
    const lunge = (T.DAGGER_LUNGE / T.DAGGER_STAB_TIME) * Math.max(0, Math.min(dt, T.DAGGER_STAB_TIME - (s.time - dt)));
    const reach = player.radius + e.radius + T.DAGGER_REACH;
    // It lunges until the blades reach her, so that it does not run through her.
    const gap = Math.hypot(player.x - e.x, player.y - e.y);
    const stopped = !s.hit && leapEnemy(state, e, s.dirX * Math.min(lunge, gap), s.dirY * Math.min(lunge, gap));
    e.facingX = s.dirX;
    e.facingY = s.dirY;
    if (!s.hit && (player.x - e.x) ** 2 + (player.y - e.y) ** 2 <= reach * reach) {
      // A stab that meets her while she is safe is dodged.
      s.hit = true;
      hurtPlayer(state, T.DAGGER_DAMAGE * lapScale(state) * powerDamage(state), dodging, e);
    }
    if (!stopped && s.time < T.DAGGER_STAB_TIME) return busy;
    s.state = 'rest';
    s.time = 0;
    return busy - 1;
  }
  if (s.time >= T.DAGGER_REST_TIME) {
    s.state = 'run';
    s.time = 0;
  }
  return busy;
}
