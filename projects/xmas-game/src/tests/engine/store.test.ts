import { endRun, getState, resetStore, startRun, subscribe } from '../../store';

beforeEach(() => resetStore());

test('a run goes from title to playing to over, and play again gets a new run id', () => {
  const seen: string[] = [];
  const unsubscribe = subscribe(() => seen.push(getState().screen));
  startRun();
  endRun({ time: 42, defeated: 7 });
  expect(getState()).toEqual({ screen: 'over', lastRun: { time: 42, defeated: 7 }, runId: 1 });
  startRun();
  expect(getState().runId).toBe(2);
  unsubscribe();
  expect(seen).toEqual(['playing', 'over', 'playing']);
});

test('endRun is ignored when no run is playing', () => {
  endRun({ time: 1, defeated: 0 });
  expect(getState().screen).toBe('title');
});
