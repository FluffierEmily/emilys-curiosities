import { daysBetween, today } from './dates';
import type { Entry } from './store';

export type SeriesStatus = 'empty' | 'fresh' | 'due';

/** "due" once the latest entry is at least `dueAfterDays` old. Entries are newest first. */
export function seriesStatus(entries: Entry[], dueAfterDays: number, now = today()): SeriesStatus {
  const latest = entries[0];
  if (!latest) return 'empty';
  return daysBetween(latest.date, now) >= dueAfterDays ? 'due' : 'fresh';
}
