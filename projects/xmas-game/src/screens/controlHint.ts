/** True on a phone or a tablet, where she plays with her thumbs. */
export function isTouch(): boolean {
  try {
    return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

/** How she runs, dashes, or curls up, on a touch screen or with keys. */
export function controlHint(move: 'run' | 'dash' | 'curl'): string {
  if (move === 'run') return isTouch() ? 'Slide to run' : 'WASD to run';
  if (move === 'dash') return isTouch() ? 'Flick to dash' : 'Space to dash';
  return isTouch() ? 'Hold still to curl' : 'Shift to curl';
}
