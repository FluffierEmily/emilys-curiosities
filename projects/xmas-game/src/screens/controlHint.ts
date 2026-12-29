function isTouch(): boolean {
  try {
    return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

/** How she dashes or curls up, on a touch screen or with keys. */
export function controlHint(move: 'dash' | 'curl'): string {
  if (move === 'dash') return isTouch() ? 'Flick to dash' : 'Space to dash';
  return isTouch() ? 'Hold still to curl' : 'Shift to curl';
}
