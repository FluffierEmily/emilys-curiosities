/**
 * Initialize Firebase and Analytics once the main thread is idle,
 * so they never compete with the first render.
 */
export function initFirebaseWhenIdle(): void {
  if (typeof window === 'undefined') return;

  const init = () => {
    void import('./firebase');
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(init, { timeout: 2500 });
  } else {
    globalThis.setTimeout(init, 1500);
  }
}
