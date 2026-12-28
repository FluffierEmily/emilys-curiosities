function isTouch(): boolean {
  try {
    return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

/** How she dashes or curls up, on a touch screen or with keys. */
export function controlHint(move: 'dash' | 'curl'): string {
  if (move === 'dash') return isTouch() ? 'Double tap the left half to dash' : 'Space to dash';
  return isTouch() ? 'Hold the spiral button to curl' : 'Shift to curl';
}
