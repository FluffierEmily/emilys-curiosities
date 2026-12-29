// The bridge between the game loop and React. It changes only on what the menus care about:
// a run starts, holds still, or ends, and she finds something for the album.
import { useSyncExternalStore } from 'react';
import type { HunterKind, ItemId } from './game/types';
import { audio } from './audio/audio';
import { loadSave, withBest, withCabin, withControlsSeen, withHunter, withItem, withMuted, withNoteSeen, writeSave, type SaveData } from './save';

export type Screen = 'note' | 'title' | 'playing' | 'over' | 'album';

/** What lies over a run that holds still. Null while she plays. */
export type Overlay = 'pause' | 'controls' | 'hunter' | 'cutscene' | null;

/** What the engine reports about a run. */
export interface RunResult {
  /** Survival time in seconds. */
  time: number;
  /** Enemies defeated. */
  defeated: number;
  /** The lap that she reached, from 1. */
  lap: number;
}

/** How a run stands when it pauses: the result so far, and how many copies of each item she holds. */
export interface RunStatus extends RunResult {
  items: Record<ItemId, number>;
  /** Revives that she has not used yet. */
  revivesLeft: number;
}

export interface GameStoreState {
  screen: Screen;
  /** Set only while `screen` is `playing`. The engine holds still while it is not null. */
  overlay: Overlay;
  /** True from the moment a menu ends the run until the engine reports the result. */
  ending: boolean;
  lastRun: RunResult | null;
  /** True when the last run was longer than every run before it. */
  newBest: boolean;
  /** How the run stands for the pause menu. Null when the engine gave nothing, and once the run goes on or ends. */
  paused: RunStatus | null;
  /** True when the controls opened from the pause menu, which they go back to. */
  controlsFromPause: boolean;
  /** The hunter whose card shows while `overlay` is `hunter`. */
  hunter: HunterKind | null;
  /** Her best time when the run started, in seconds. 0 before the first run. */
  bestAtStart: number;
  /** Increases on every start, so each run mounts a fresh game view. */
  runId: number;
  /** True when the run ended in the cabin, after lap 1. A new run clears it. */
  endedInCabin: boolean;
  /** The screen that the album goes back to. */
  albumFrom: 'title' | 'over';
  /** What the storage holds. Every change is stored at once. */
  save: SaveData;
}

function initial(): GameStoreState {
  const save = loadSave();
  audio.setMuted(save.muted);
  return {
    screen: save.noteSeen ? 'title' : 'note',
    overlay: null,
    ending: false,
    lastRun: null,
    newBest: false,
    paused: null,
    controlsFromPause: false,
    hunter: null,
    bestAtStart: 0,
    runId: 0,
    endedInCabin: false,
    albumFrom: 'title',
    save,
  };
}

let state = initial();
const listeners = new Set<() => void>();

function set(next: GameStoreState): void {
  state = next;
  for (const l of listeners) l();
}

/** Stores `next` when it differs from the save in the state, and returns what to keep. */
function stored(next: SaveData, ownMuted = false): SaveData {
  return next === state.save ? next : writeSave(next, ownMuted);
}

export function getState(): GameStoreState {
  return state;
}

/** The listener runs in the same task as the change, before React renders. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Starts a new run, from the note, the title screen, or the end screen. The first one ever waits under the controls. */
export function startRun(): void {
  if (state.screen === 'playing' || state.screen === 'album') return;
  set({
    ...state,
    save: stored(withNoteSeen(state.save)),
    screen: 'playing',
    overlay: state.save.controlsSeen ? null : 'controls',
    controlsFromPause: false,
    ending: false,
    paused: null,
    endedInCabin: false,
    bestAtStart: state.save.best?.time ?? 0,
    runId: state.runId + 1,
  });
}

/** The engine reports the end of the run. Ignored when no run is playing. */
export function endRun(result: RunResult): void {
  if (state.screen !== 'playing') return;
  set({
    ...state,
    save: stored(withBest(state.save, result)),
    screen: 'over',
    overlay: null,
    ending: false,
    paused: null,
    lastRun: result,
    newBest: result.time > state.bestAtStart,
  });
}

/** The engine asks for the pause menu: its button, a key, or a hidden page. */
export function pauseRun(status?: RunStatus): void {
  if (state.screen !== 'playing' || state.overlay !== null || state.ending) return;
  set({ ...state, overlay: 'pause', paused: status ?? null });
}

/** The pause menu shows the controls. */
export function openControls(): void {
  if (state.overlay !== 'pause' || state.ending) return;
  set({ ...state, overlay: 'controls', controlsFromPause: true });
}

/** Closes the controls: back to the pause menu, or on with her first run. */
export function closeControls(): void {
  if (state.overlay !== 'controls') return;
  set({ ...state, save: stored(withControlsSeen(state.save)), overlay: state.controlsFromPause ? 'pause' : null });
}

/** The engine reports a hunter in view. The first one of its kind ever holds the run and shows its card. */
export function meetHunter(kind: HunterKind): void {
  if (state.screen !== 'playing' || state.overlay !== null || state.ending) return;
  if (state.save.hunters.includes(kind)) return;
  set({ ...state, save: stored(withHunter(state.save, kind)), overlay: 'hunter', hunter: kind });
}

/** The pause menu, a hunter's card, or the cabin lets the run go on. */
export function resumeRun(): void {
  if (state.screen !== 'playing' || state.ending) return;
  if (state.overlay === null) return;
  set({ ...state, overlay: null, paused: null });
}

/** The pause menu or the cabin ends the run. The game view tells the engine, which reports the result. */
export function quitRun(): void {
  if (state.screen !== 'playing' || state.ending) return;
  set({ ...state, ending: true, endedInCabin: state.overlay === 'cutscene' });
}

/** The engine reports that she finished lap 1: the cabin cutscene plays, and it opens in the album. */
export function lapOne(): void {
  if (state.screen !== 'playing' || state.ending) return;
  set({ ...state, save: stored(withCabin(state.save)), overlay: 'cutscene' });
}

/** The engine reports an item. The first one of its kind opens its album page. */
export function foundItem(id: ItemId): void {
  const save = stored(withItem(state.save, id));
  if (save !== state.save) set({ ...state, save });
}

/** The engine reports how far the run is, when the page is hidden: a closed tab keeps the time. */
export function reportProgress(result: RunResult): void {
  if (state.screen !== 'playing') return;
  const save = stored(withBest(state.save, result));
  if (save !== state.save) set({ ...state, save });
}

/** Turns the sound off or on, and stores the choice at once. */
export function toggleMute(): void {
  const save = stored(withMuted(state.save, !state.save.muted), true);
  audio.setMuted(save.muted);
  set({ ...state, save });
}

export function openAlbum(): void {
  if (state.screen !== 'title' && state.screen !== 'over') return;
  set({ ...state, screen: 'album', albumFrom: state.screen });
}

export function closeAlbum(): void {
  if (state.screen !== 'album') return;
  set({ ...state, screen: state.albumFrom });
}

/** Reads the storage again and starts over, as a new visit does. For tests. */
export function resetStore(): void {
  set(initial());
}

/** Subscribes a component to the store. */
export function useGameStore(): GameStoreState {
  return useSyncExternalStore(subscribe, getState, getState);
}
