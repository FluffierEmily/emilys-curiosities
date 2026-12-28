import { hurtPlayer } from './attacks';
import { lapScale, powerDamage } from './stages';
import { leapEnemy, walkEnemy } from './terrain';
import * as T from './tuning';
import type { GameState, Snowman, WolfPhase } from './types';

/** A new wolf runs. */
export function newWolf(): WolfPhase {
  return { state: 'run', time: 0, dirX: 0, dirY: 0, aimed: false, hit: false };
}

/** Wolves that get ready or leap now. */
export function wolvesBusy(state: GameState): number {
  let busy = 0;
  for (const e of state.enemies) {
    const s = e.wolf?.state;
    if (s === 'ready' || s === 'leap') busy++;
  }
  return busy;
}

/**
 * One step of a wolf at distance `d` from her. `busy` is the count of wolves that get ready or
 * leap; the new count is returned. Only the leap hurts her, once, and the dash and protection stop it.
 */
export function stepWolf(
  state: GameState,
  e: Snowman,
  d: number,
  dt: number,
  busy: number,
  dodging: boolean,
  simulate: boolean,
): number {
  const w = e.wolf;
  if (!w) return busy;
  const { player } = state;
  if (w.state === 'run') {
    if (d > T.WOLF_STAND_DISTANCE + 0.01) {
      const speed = T.WOLF_SPEED * (state.enemyPower >= 1 ? T.ENEMY_POWER_SPEED : 1);
      const move = Math.min(speed * dt, d - T.WOLF_STAND_DISTANCE);
      if (simulate) {
        walkEnemy(state, e, e.facingX * move, e.facingY * move, dt);
      } else {
        e.x += e.facingX * move;
        e.y += e.facingY * move;
      }
    } else if (busy < T.WOLF_BUSY_MAX) {
      w.state = 'ready';
      w.time = 0;
      w.aimed = false;
      w.hit = false;
      state.events.push({ type: 'leapReady' });
      return busy + 1;
    }
    return busy;
  }
  if (w.state === 'ready') {
    w.time += dt;
    if (!w.aimed && w.time >= T.WOLF_READY_TIME - T.WOLF_AIM_LEAD) {
      w.aimed = true;
      w.dirX = e.facingX;
      w.dirY = e.facingY;
    }
    if (w.aimed) {
      e.facingX = w.dirX;
      e.facingY = w.dirY;
    }
    if (w.time >= T.WOLF_READY_TIME) {
      w.state = 'leap';
      w.time = 0;
      state.events.push({ type: 'leaped' });
    }
    return busy;
  }
  if (w.state === 'leap') {
    const leapDt = Math.min(dt, T.WOLF_LEAP_TIME - w.time);
    const speed = T.WOLF_LEAP_DISTANCE / T.WOLF_LEAP_TIME;
    const stopped = leapEnemy(state, e, w.dirX * speed * leapDt, w.dirY * speed * leapDt);
    w.time += dt;
    e.facingX = w.dirX;
    e.facingY = w.dirY;
    if (!w.hit) {
      const reach = player.radius + e.radius;
      if ((player.x - e.x) ** 2 + (player.y - e.y) ** 2 <= reach * reach) {
        // A leap that meets her while she is safe is dodged for the rest of the leap.
        const safe = dodging || state.protectionTimer > 0;
        const damage = T.WOLF_DAMAGE * lapScale(state) * powerDamage(state);
        w.hit = hurtPlayer(state, damage, dodging, e) || safe;
      }
    }
    if (stopped || w.time >= T.WOLF_LEAP_TIME) {
      w.state = 'rest';
      w.time = 0;
      return busy - 1;
    }
    return busy;
  }
  w.time += dt;
  if (w.time >= T.WOLF_REST_TIME) {
    w.state = 'run';
    w.time = 0;
  }
  return busy;
}
