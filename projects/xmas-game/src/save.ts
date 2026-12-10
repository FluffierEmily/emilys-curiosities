// What the game keeps between visits, in the local storage of the browser. Nothing here
// throws: a browser that refuses storage plays the game without saved progress.
import { ITEM_IDS } from './game/items';
import type { ItemId } from './game/types';

export interface BestRun {
  /** Survival time in seconds. */
  time: number;
  /** The lap that the run reached, from 1. */
  lap: number;
  /** Enemies defeated. */
  defeated: number;
}

export interface SaveData {
  /** True once she has started a run from the intro note. */
  noteSeen: boolean;
  /** The items whose album pages are open, in the order in which she found them. */
  items: ItemId[];
  /** Her longest run, or null before the first run ends. */
  best: BestRun | null;
  /** True once she has reached the cabin. */
  cabin: boolean;
  /** True when she has turned the sound off. */
  muted: boolean;
}

export const SAVE_KEY = 'xmas-game:save';

export function emptySave(): SaveData {
  return { noteSeen: false, items: [], best: null, cabin: false, muted: false };
}

function parseBest(value: unknown): BestRun | null {
  if (typeof value !== 'object' || value === null) return null;
  const { time, lap, defeated } = value as Record<string, unknown>;
  if (typeof time !== 'number' || !Number.isFinite(time) || time <= 0) return null;
  return {
    time,
    lap: typeof lap === 'number' && Number.isInteger(lap) && lap >= 1 ? lap : 1,
    defeated: typeof defeated === 'number' && Number.isFinite(defeated) && defeated >= 0 ? defeated : 0,
  };
}

/** Reads a stored value. Each field is checked alone, so one bad field does not lose the others. */
export function parseSave(raw: string | null): SaveData {
  let data: unknown;
  try {
    data = raw === null ? null : JSON.parse(raw);
  } catch {
    return emptySave();
  }
  if (typeof data !== 'object' || data === null) return emptySave();
  const d = data as Record<string, unknown>;
  const items: ItemId[] = [];
  if (Array.isArray(d.items)) {
    for (const id of d.items) {
      if (ITEM_IDS.includes(id as ItemId) && !items.includes(id as ItemId)) items.push(id as ItemId);
    }
  }
  return { noteSeen: d.noteSeen === true, items, best: parseBest(d.best), cabin: d.cabin === true, muted: d.muted === true };
}

/** Both saves in one: every item of either, the longer best run, and each flag that either has,
 * except `muted`: the choice of `b` (the storage) wins, so a second tab can't turn the sound back on. */
export function mergeSaves(a: SaveData, b: SaveData): SaveData {
  const items = [...a.items, ...b.items.filter((id) => !a.items.includes(id))];
  const best = a.best === null ? b.best : b.best === null || a.best.time >= b.best.time ? a.best : b.best;
  return { noteSeen: a.noteSeen || b.noteSeen, items, best, cabin: a.cabin || b.cabin, muted: b.muted };
}

function storage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function loadSave(): SaveData {
  try {
    return parseSave(storage()?.getItem(SAVE_KEY) ?? null);
  } catch {
    return emptySave();
  }
}

/**
 * Stores `save`, joined with what the storage holds now, so that a second tab of the game
 * never takes progress away. The stored `muted` stays, unless `ownMuted` is true: only the mute
 * button writes it. Returns what it stored, or the joined save when storing failed.
 */
export function writeSave(save: SaveData, ownMuted = false): SaveData {
  const merged = mergeSaves(save, loadSave());
  if (ownMuted) merged.muted = save.muted;
  try {
    storage()?.setItem(SAVE_KEY, JSON.stringify({ version: 1, ...merged }));
  } catch {
    // Storage is full or refused: the progress lives on in this visit only.
  }
  return merged;
}

// Each function below returns the same object when nothing changes.

export function withNoteSeen(save: SaveData): SaveData {
  return save.noteSeen ? save : { ...save, noteSeen: true };
}

export function withItem(save: SaveData, id: ItemId): SaveData {
  return save.items.includes(id) ? save : { ...save, items: [...save.items, id] };
}

export function withCabin(save: SaveData): SaveData {
  return save.cabin ? save : { ...save, cabin: true };
}

export function withMuted(save: SaveData, muted: boolean): SaveData {
  return save.muted === muted ? save : { ...save, muted };
}

/** Keeps the longer of the best run and `run`. */
export function withBest(save: SaveData, run: BestRun): SaveData {
  if (!(run.time > 0) || (save.best !== null && save.best.time >= run.time)) return save;
  return { ...save, best: { time: run.time, lap: run.lap, defeated: run.defeated } };
}
