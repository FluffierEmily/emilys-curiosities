import { moveThrown } from './map-hunters';
import { randomBetween } from './random';
import * as T from './tuning';
import type { GameState, Snowman } from './types';

// The daze of an enemy that hits her while she is curled up: it stands still and hurts nobody.

/** Dazes an enemy for a new random time, and breaks off its attack. A new daze never shortens the one before. */
export function stunEnemy(state: GameState, e: Snowman): void {
  if (e.kind === 'boss') return;
  e.stun = Math.max(e.stun ?? 0, randomBetween(state, T.STUN_MIN, T.STUN_MAX));
  for (const phase of [e.wolf, e.stab]) if (phase) Object.assign(phase, { state: 'rest', time: 0 });
  const h = e.hunt;
  if (!h) return;
  // These two know no rest after an attack: that of the nutcracker is its spring, which makes it weak.
  h.state = e.kind === 'nutcracker' || e.kind === 'iceResurfacer' ? 'stalk' : 'rest';
  h.time = 0;
  h.reach = 0;
  // She moves on during the daze, so its last look at her tells nothing about her speed.
  h.seen = false;
  if (e.kind === 'rubberStamp') h.lift = 0;
  if (e.kind === 'krampus') h.wait = T.KRAMPUS_CHAIN_INTERVAL;
}

/** One step of a dazed enemy. Its rest after an attack runs out meanwhile, and what it threw before flies on. */
export function stepStunned(state: GameState, e: Snowman, d: number, dt: number, dodging: boolean): void {
  const left = (e.stun ?? 0) - dt;
  e.stun = left > 1e-9 ? left : undefined;
  for (const phase of [e.wolf, e.stab, e.hunt]) if (phase) phase.time += dt;
  if (e.hunt) moveThrown(state, e, e.hunt, d, dt, dodging);
}
