// @vitest-environment node
import {
  SAVE_KEY,
  emptySave,
  loadSave,
  withBest,
  withItem,
  writeSave,
} from '../save';
import type { SaveData } from '../save';
import { ITEM_IDS } from '../game/items';

const [A, B, C] = ITEM_IDS;
const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

/** Replaces localStorage with a map, or with a storage that throws. */
function useStorage(throws = false): Map<string, string> {
  const data = new Map<string, string>();
  const fake = {
    getItem: (k: string) => {
      if (throws) throw new Error('refused');
      return data.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      if (throws) throw new Error('full');
      data.set(k, v);
    },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: fake, configurable: true });
  return data;
}

afterEach(() => {
  if (original) Object.defineProperty(globalThis, 'localStorage', original);
  else delete (globalThis as { localStorage?: unknown }).localStorage;
});

test('text that is not JSON gives an empty save and no error', () => {
  const data = useStorage();
  data.set(SAVE_KEY, '{nope');
  expect(loadSave()).toEqual(emptySave());
});

test('a bad best run keeps the items, and unknown or repeated items are dropped', () => {
  const data = useStorage();
  for (const best of ['long', { time: 'x' }, { time: 0 }, { time: -3 }, { time: Infinity }, { time: NaN }]) {
    data.set(SAVE_KEY, JSON.stringify({ items: [A], best }));
    expect(loadSave()).toMatchObject({ items: [A], best: null });
  }
  data.set(SAVE_KEY, JSON.stringify({ items: [A, 'nonsense', A, B] }));
  expect(loadSave().items).toEqual([A, B]);
});

test('the hunters she has met are kept, and an older save without them loads', () => {
  const data = useStorage();
  data.set(SAVE_KEY, JSON.stringify({ items: [A] }));
  expect(loadSave()).toMatchObject({ items: [A], hunters: [] });
  data.set(SAVE_KEY, JSON.stringify({ hunters: ['lemon', 'snowman', 'lemon'] }));
  expect(loadSave().hunters).toEqual(['lemon']);
  expect(writeSave({ ...emptySave(), hunters: ['krampus'] }).hunters.sort()).toEqual(['krampus', 'lemon']);
});

test('a storage that throws on read and on write gives an empty save, and writeSave returns the save', () => {
  useStorage(true);
  expect(loadSave()).toEqual(emptySave());
  const save: SaveData = { ...emptySave(), items: [A] };
  expect(() => writeSave(save)).not.toThrow();
  expect(writeSave(save)).toEqual(save);
});

test('a write joins the save with what the storage holds', () => {
  const data = useStorage();
  data.set(SAVE_KEY, JSON.stringify({ items: [A, B], best: { time: 90, lap: 2, defeated: 5 } }));
  const result = writeSave({ ...emptySave(), items: [B, C], best: { time: 60, lap: 1, defeated: 3 } });
  expect(result.items.slice().sort()).toEqual([A, B, C].sort());
  expect(result.best?.time).toBe(90);
  const stored = loadSave();
  expect(stored.items.slice().sort()).toEqual([A, B, C].sort());
  expect(stored.best?.time).toBe(90);
});

test('withBest keeps the longer run, and withItem returns the same object for an item it has', () => {
  const save = withBest(emptySave(), { time: 50, lap: 1, defeated: 1 });
  expect(withBest(save, { time: 40, lap: 3, defeated: 9 })).toBe(save);
  expect(withBest(save, { time: 70, lap: 2, defeated: 4 }).best?.time).toBe(70);
  const withA = withItem(save, A);
  expect(withItem(withA, A)).toBe(withA);
});

test('only a write with ownMuted changes the stored muted', () => {
  useStorage();
  writeSave({ ...emptySave(), muted: true }, true);
  expect(loadSave().muted).toBe(true);
  writeSave({ ...emptySave(), items: [A], muted: false });
  expect(loadSave().muted).toBe(true);
  writeSave({ ...emptySave(), muted: false }, true);
  expect(loadSave().muted).toBe(false);
});
