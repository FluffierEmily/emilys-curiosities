import {
  addEntries,
  addEntry,
  deleteEntry,
  entriesOf,
  parseData,
  resetStoreForTests,
  STORAGE_KEY,
  updateEntry,
} from '../data/store';
import { seriesStatus } from '../data/status';
import { formatDelta, formatValue, parseInput, toDisplay, toMetric } from '../data/units';
import { renderHook } from '@testing-library/react';
import { useStore } from '../data/store';

beforeEach(() => resetStoreForTests());

/** Numbers render in the browser's locale, so build expectations the same way. */
const n = (x: number) => x.toLocaleString(undefined, { maximumFractionDigits: 1 });

const read = () => renderHook(() => useStore()).result.current;

test('unit conversion round-trips imperial input to one decimal place', () => {
  const metric = toMetric(32.5, 'length', 'imperial');
  expect(metric).toBe(82.55);
  expect(formatValue(metric, 'length', 'imperial')).toBe(`${n(32.5)} in`);
  expect(formatValue(toMetric(180.4, 'mass', 'imperial'), 'mass', 'imperial')).toBe(`${n(180.4)} lb`);
  expect(toDisplay(100, 'length', 'metric')).toBe(100);
  expect(formatDelta(-0.5, 'mass', 'metric')).toBe(`−${n(0.5)} kg`);
});

test('input parsing accepts commas and rejects nonsense or implausible values', () => {
  expect(parseInput('81,2', 'length', 'metric')).toEqual({ value: 81.2 });
  expect(parseInput('', 'length', 'metric')).toHaveProperty('error');
  expect(parseInput('abc', 'mass', 'metric')).toHaveProperty('error');
  expect(parseInput('-3', 'mass', 'metric')).toHaveProperty('error');
  expect(parseInput('8000', 'length', 'metric')).toHaveProperty('error');
});

test('entries persist to localStorage newest first, and can be edited and deleted', () => {
  addEntry('waist', '2026-11-01', 80);
  addEntry('waist', '2026-12-01', 78);
  addEntry('waist', '2026-11-15', 79);
  expect(entriesOf(read().data, 'waist').map((e) => e.value)).toEqual([78, 79, 80]);

  resetStoreForTests();
  const stored = entriesOf(read().data, 'waist');
  expect(stored.map((e) => e.date)).toEqual(['2026-12-01', '2026-11-15', '2026-11-01']);

  updateEntry('waist', stored[2].id, { date: '2026-12-05', value: 77 });
  expect(entriesOf(read().data, 'waist').map((e) => e.value)).toEqual([77, 78, 79]);

  for (const entry of entriesOf(read().data, 'waist')) deleteEntry('waist', entry.id);
  expect(read().data.series.waist).toBeUndefined();
});

test('several entries on the same day stay newest first', () => {
  addEntries([{ series: 'weight', date: '2026-12-01', value: 70 }]);
  addEntries([{ series: 'weight', date: '2026-12-01', value: 71 }]);
  addEntries([{ series: 'weight', date: '2026-12-01', value: 72 }]);
  expect(entriesOf(read().data, 'weight').map((e) => e.value)).toEqual([72, 71, 70]);
});

test('unreadable stored data is moved aside, never overwritten', () => {
  localStorage.setItem(STORAGE_KEY, '{not json');
  const state = read();
  expect(state.recoveredTo).toMatch(/^measurement-tracker:v1:unreadable-/);
  expect(localStorage.getItem(state.recoveredTo!)).toBe('{not json');
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
});

test('parseData rejects foreign files and drops invalid entries', () => {
  expect(parseData({ hello: 'world' })).toBeNull();
  expect(parseData(null)).toBeNull();
  const data = parseData({
    version: 1,
    series: {
      chest: [
        { id: 'a', date: '2026-12-01', value: 100 },
        { id: 'b', date: '2026-02-31', value: 100 },
        { id: 'c', date: '2026-12-02', value: -1 },
      ],
      elbow: [{ id: 'd', date: '2026-12-01', value: 20 }],
    },
    settings: { units: 'imperial', dueAfterDays: 14 },
  });
  expect(data?.series.chest).toEqual([{ id: 'a', date: '2026-12-01', value: 100 }]);
  expect(data?.series).not.toHaveProperty('elbow');
  expect(data?.settings).toEqual({ units: 'imperial', dueAfterDays: 14 });
});

test('a series is due once its latest entry reaches the reminder age', () => {
  const entry = (date: string) => ({ id: date, date, value: 1 });
  expect(seriesStatus([], 7, '2026-12-06')).toBe('empty');
  expect(seriesStatus([entry('2026-12-01')], 7, '2026-12-06')).toBe('fresh');
  expect(seriesStatus([entry('2026-11-29')], 7, '2026-12-06')).toBe('due');
});
