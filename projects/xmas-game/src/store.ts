// The bridge between the game loop and React. It changes only when a run starts or ends.
import { useSyncExternalStore } from 'react';

export type Screen = 'title' | 'playing' | 'over';

/** What the end screen shows about a finished run. */
export interface RunResult {
  /** Survival time in seconds. */
  time: number;
  /** Enemies defeated. */
  defeated: number;
}

export interface GameStoreState {
  screen: Screen;
  lastRun: RunResult | null;
  /** Increases on every start, so each run mounts a fresh game view. */
  runId: number;
}

const initial: GameStoreState = { screen: 'title', lastRun: null, runId: 0 };
let state = initial;
const listeners = new Set<() => void>();

function set(next: GameStoreState): void {
  state = next;
  for (const l of listeners) l();
}

export function getState(): GameStoreState {
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Starts a new run. */
export function startRun(): void {
  set({ ...state, screen: 'playing', runId: state.runId + 1 });
}

/** Ends the current run. Ignored when no run is playing. */
export function endRun(result: RunResult): void {
  if (state.screen !== 'playing') return;
  set({ ...state, screen: 'over', lastRun: result });
}

/** Back to the title screen with no result. For tests. */
export function resetStore(): void {
  set(initial);
}

/** Subscribes a component to the store. */
export function useGameStore(): GameStoreState {
  return useSyncExternalStore(subscribe, getState, getState);
}
