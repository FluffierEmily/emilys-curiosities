import { ITEM_IDS } from '../game/items';
import { SAVE_KEY } from '../save';
import {
  endRun,
  foundItem,
  getState,
  lapOne,
  pauseRun,
  reportProgress,
  resetStore,
  resumeRun,
  startRun,
  subscribe,
  toggleMute,
} from '../store';

beforeEach(() => {
  localStorage.clear();
  resetStore();
});

test('a run goes from title to playing to over, and play again gets a new run id', () => {
  const seen: string[] = [];
  const unsubscribe = subscribe(() => seen.push(getState().screen));
  startRun();
  endRun({ time: 42, defeated: 7, lap: 1 });
  expect(getState()).toMatchObject({ screen: 'over', lastRun: { time: 42, defeated: 7, lap: 1 }, runId: 1 });
  startRun();
  expect(getState().runId).toBe(2);
  unsubscribe();
  expect(seen).toEqual(['playing', 'over', 'playing']);
});

test('endRun is ignored when no run is playing', () => {
  endRun({ time: 1, defeated: 0, lap: 1 });
  expect(getState().screen).toBe('note');
});

test('an item is in the storage before the run ends', () => {
  startRun();
  foundItem('mocha');
  expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).items).toEqual(['mocha']);
  expect(getState().screen).toBe('playing');
});

test('a longer run sets newBest, and a shorter one does not', () => {
  startRun();
  endRun({ time: 50, defeated: 1, lap: 1 });
  expect(getState().newBest).toBe(true);
  startRun();
  endRun({ time: 30, defeated: 1, lap: 1 });
  expect(getState().newBest).toBe(false);
  expect(getState().save.best?.time).toBe(50);
  startRun();
  endRun({ time: 80, defeated: 1, lap: 1 });
  expect(getState().newBest).toBe(true);
});

test('pauseRun is ignored while an overlay shows', () => {
  startRun();
  lapOne();
  pauseRun();
  expect(getState().overlay).toBe('cutscene');
});

test('resume clears how the paused run stood', () => {
  startRun();
  const items = Object.fromEntries(ITEM_IDS.map((id) => [id, 0])) as Record<(typeof ITEM_IDS)[number], number>;
  pauseRun({ time: 12, defeated: 1, lap: 1, items });
  expect(getState().paused?.time).toBe(12);
  resumeRun();
  expect(getState().paused).toBeNull();
});

test('lapOne stores the cabin flag', () => {
  startRun();
  lapOne();
  expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).cabin).toBe(true);
  expect(getState().overlay).toBe('cutscene');
});

test('a run that was better in the storage than before counts as a new best', () => {
  startRun();
  reportProgress({ time: 50, defeated: 3, lap: 1 });
  expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).best.time).toBe(50);
  // The same time as the stored progress: the page was hidden after her health reached zero.
  endRun({ time: 50, defeated: 3, lap: 1 });
  expect(getState().newBest).toBe(true);
});

test('a found item from a store that is not muted keeps a muted that another tab stored', () => {
  startRun();
  const stored = JSON.parse(localStorage.getItem(SAVE_KEY) ?? '{}');
  localStorage.setItem(SAVE_KEY, JSON.stringify({ ...stored, muted: true }));
  foundItem(ITEM_IDS[0]);
  expect(getState().save.muted).toBe(true);
  expect(JSON.parse(localStorage.getItem(SAVE_KEY)!)).toMatchObject({ muted: true, items: [ITEM_IDS[0]] });
  toggleMute();
  expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).muted).toBe(false);
});

test('toggleMute is in the storage at once, and a new visit starts muted', () => {
  startRun();
  toggleMute();
  expect(getState().save.muted).toBe(true);
  expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).muted).toBe(true);
  expect(getState().screen).toBe('playing');
  resetStore();
  expect(getState().save.muted).toBe(true);
  toggleMute();
  expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).muted).toBe(false);
});
