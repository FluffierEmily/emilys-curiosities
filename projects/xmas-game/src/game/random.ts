import type { GameState } from './types';

/** Mulberry32: returns a value in [0, 1) and advances `state.rng`. */
export function random(state: GameState): number {
  state.rng = (state.rng + 0x6d2b79f5) | 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** A random number in [min, max). */
export function randomBetween(
  state: GameState,
  min: number,
  max: number,
): number {
  return min + (max - min) * random(state);
}
