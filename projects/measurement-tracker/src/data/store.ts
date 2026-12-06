import { useSyncExternalStore } from 'react';
import { isDay } from './dates';
import { isPartId, type PartId } from './parts';
import type { UnitSystem } from './units';

/**
 * All app data lives in one localStorage key. Nothing leaves the device.
 * Values are metric: centimetres for body parts, kilograms for weight.
 */
export const STORAGE_KEY = 'measurement-tracker:v1';

export type SeriesId = 'weight' | PartId;

export interface Entry {
  id: string;
  /** Local calendar day, "YYYY-MM-DD". */
  date: string;
  /** cm for body parts, kg for weight. */
  value: number;
}

export interface Settings {
  units: UnitSystem;
  /** A series is "due" when its latest entry is at least this many days old. */
  dueAfterDays: number;
}

export interface Data {
  version: 1;
  series: Partial<Record<SeriesId, Entry[]>>;
  settings: Settings;
}

export interface StoreState {
  data: Data;
  /** Set when the last write to localStorage failed, for example because storage is full. */
  saveError: string | null;
  /** Set when stored data could not be read and was moved aside to this backup key. */
  recoveredTo: string | null;
}

export const DEFAULT_SETTINGS: Settings = { units: 'metric', dueAfterDays: 7 };

export function emptyData(): Data {
  return { version: 1, series: {}, settings: { ...DEFAULT_SETTINGS } };
}

export function isSeriesId(value: unknown): value is SeriesId {
  return value === 'weight' || isPartId(value);
}

/** Newest first. A stable sort, so entries on the same day keep their order (newest first). */
function sortEntries(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date));
}

function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Checks untrusted data (from localStorage or an imported file) and keeps only valid parts.
 * Returns null when the input is not Measurement Tracker data at all.
 */
export function parseData(input: unknown): Data | null {
  if (typeof input !== 'object' || input === null) return null;
  const raw = input as Record<string, unknown>;
  if (raw.version !== 1 || typeof raw.series !== 'object' || raw.series === null) return null;

  const data = emptyData();
  for (const [key, list] of Object.entries(raw.series as Record<string, unknown>)) {
    if (!isSeriesId(key) || !Array.isArray(list)) continue;
    const entries = list.flatMap((item): Entry[] => {
      if (typeof item !== 'object' || item === null) return [];
      const { id, date, value } = item as Record<string, unknown>;
      if (!isDay(date) || typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return [];
      return [{ id: typeof id === 'string' && id ? id : newId(), date, value }];
    });
    if (entries.length > 0) data.series[key] = sortEntries(entries);
  }

  const settings = (raw.settings ?? {}) as Record<string, unknown>;
  if (settings.units === 'metric' || settings.units === 'imperial') data.settings.units = settings.units;
  if (Number.isInteger(settings.dueAfterDays) && (settings.dueAfterDays as number) >= 1) {
    data.settings.dueAfterDays = Math.min(settings.dueAfterDays as number, 365);
  }
  return data;
}

function storage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function readState(): StoreState {
  const ls = storage();
  const raw = ls?.getItem(STORAGE_KEY);
  if (!raw) return { data: emptyData(), saveError: null, recoveredTo: null };

  let parsed: Data | null;
  try {
    parsed = parseData(JSON.parse(raw));
  } catch {
    parsed = null;
  }
  if (parsed) return { data: parsed, saveError: null, recoveredTo: null };

  // Never overwrite data we can't read. Move it aside so it can still be recovered by hand.
  const backupKey = `${STORAGE_KEY}:unreadable-${Date.now()}`;
  try {
    ls?.setItem(backupKey, raw);
    ls?.removeItem(STORAGE_KEY);
  } catch {
    return {
      data: emptyData(),
      saveError: 'Saved data could not be read, and could not be backed up.',
      recoveredTo: null,
    };
  }
  return { data: emptyData(), saveError: null, recoveredTo: backupKey };
}

let state: StoreState | null = null;
const listeners = new Set<() => void>();
let askedToPersist = false;

function getState(): StoreState {
  state ??= readState();
  return state;
}

function emit() {
  for (const listener of listeners) listener();
}

function commit(data: Data) {
  let saveError: string | null = null;
  try {
    const ls = storage();
    if (!ls) throw new Error('unavailable');
    ls.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    saveError = 'Could not save to this browser’s storage. Export a backup from Settings before closing the app.';
  }
  state = { ...getState(), data, saveError };
  emit();

  // Ask the browser not to evict our storage under pressure. It may say no; that's fine.
  if (!askedToPersist && !saveError) {
    askedToPersist = true;
    void globalThis.navigator?.storage?.persist?.().catch(() => undefined);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    // Another tab changed the data. Re-read it so both tabs agree.
    if (event.key === STORAGE_KEY || event.key === null) {
      state = readState();
      emit();
    }
  };
  globalThis.addEventListener?.('storage', onStorage);
  return () => {
    listeners.delete(listener);
    globalThis.removeEventListener?.('storage', onStorage);
  };
}

export function useStore(): StoreState {
  return useSyncExternalStore(subscribe, getState, getState);
}

/** Entries for one series, newest first. */
export function entriesOf(data: Data, series: SeriesId): Entry[] {
  return data.series[series] ?? [];
}

export function addEntries(items: { series: SeriesId; date: string; value: number }[]) {
  const { data } = getState();
  const series = { ...data.series };
  for (const item of items) {
    series[item.series] = sortEntries([
      { id: newId(), date: item.date, value: item.value },
      ...(series[item.series] ?? []),
    ]);
  }
  commit({ ...data, series });
}

export function addEntry(seriesId: SeriesId, date: string, value: number) {
  addEntries([{ series: seriesId, date, value }]);
}

export function updateEntry(seriesId: SeriesId, id: string, changes: Pick<Entry, 'date' | 'value'>) {
  const { data } = getState();
  const list = entriesOf(data, seriesId).map((entry) => (entry.id === id ? { ...entry, ...changes } : entry));
  commit({ ...data, series: { ...data.series, [seriesId]: sortEntries(list) } });
}

export function deleteEntry(seriesId: SeriesId, id: string) {
  const { data } = getState();
  const list = entriesOf(data, seriesId).filter((entry) => entry.id !== id);
  const series = { ...data.series, [seriesId]: list };
  if (list.length === 0) delete series[seriesId];
  commit({ ...data, series });
}

export function updateSettings(changes: Partial<Settings>) {
  const { data } = getState();
  commit({ ...data, settings: { ...data.settings, ...changes } });
}

export function replaceData(data: Data) {
  commit(data);
}

export function clearData() {
  commit(emptyData());
}

export function dismissRecovery() {
  state = { ...getState(), recoveredTo: null };
  emit();
}

/** For tests: forget the in-memory copy so the next read comes from localStorage. */
export function resetStoreForTests() {
  state = null;
  askedToPersist = false;
}
