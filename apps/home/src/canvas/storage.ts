import type { Point } from './layout';

/**
 * Per-visitor preferences, kept in localStorage. Storage can be missing or
 * blocked (private windows, previews), so every access falls back quietly.
 */
export type View = 'canvas' | 'list';

interface Prefs {
  view?: View;
  positions?: Record<string, Point>;
}

const KEY = 'curiosities:home:v1';

function read(): Prefs {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Prefs) : {};
  } catch {
    return {};
  }
}

function write(patch: Prefs) {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify({ ...read(), ...patch }));
  } catch {
    // Not saving is fine; the page still works for this visit.
  }
}

export function loadView(): View | undefined {
  const { view } = read();
  return view === 'canvas' || view === 'list' ? view : undefined;
}

export function saveView(view: View) {
  write({ view });
}

/** Positions the visitor has dragged items to, keyed by item id. */
export function loadPositions(): Record<string, Point> {
  const positions = read().positions;
  if (!positions || typeof positions !== 'object') return {};

  const valid: Record<string, Point> = {};
  for (const [id, point] of Object.entries(positions)) {
    if (Number.isFinite(point?.x) && Number.isFinite(point?.y)) {
      valid[id] = { x: point.x, y: point.y };
    }
  }
  return valid;
}

export function savePositions(positions: Record<string, Point>) {
  write({ positions });
}
