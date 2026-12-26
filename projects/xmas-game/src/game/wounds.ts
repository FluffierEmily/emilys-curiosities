import * as T from './tuning';
import type { GameState, Snowman, Wound } from './types';

/** A new hit starts the seconds of a wound again. The wound does not add up with the one before. */
function renew(wound: Wound | undefined, time: number, dps: number): Wound {
  if (!wound) return { time, dps };
  wound.time = time;
  wound.dps = dps;
  return wound;
}

/** What a snowball leaves on the enemy that it hit: the burn of the air fryer and the bleed of the razor. */
export function woundEnemy(state: GameState, e: Snowman, damage: number): void {
  const { burn, bleed } = state.stats;
  if (burn > 0) e.burn = renew(e.burn, T.BURN_TIME, burn * damage);
  if (bleed > 0) e.bleed = renew(e.bleed, T.BLEED_TIME, bleed * damage);
}

/** Every wound takes its health for this step. `step` counts an enemy that falls to zero. */
export function updateWounds(state: GameState, dt: number): void {
  for (const e of state.enemies) {
    if (e.burn && drain(e, e.burn, dt)) e.burn = undefined;
    if (e.bleed && drain(e, e.bleed, dt)) e.bleed = undefined;
  }
}

/** Returns true when the wound is over. */
function drain(e: Snowman, wound: Wound, dt: number): boolean {
  e.health -= wound.dps * Math.min(dt, wound.time);
  // Many small losses leave a rest of rounding, and an enemy at zero has to fall.
  if (e.health < 1e-9) e.health = 0;
  wound.time -= dt;
  return wound.time <= 1e-9;
}
