import { useSyncExternalStore } from 'react';

/** Wide enough for a usable popover (about 22rem) in the space right of the centred figure. */
export const SIDE_BY_SIDE = '(min-width: 1120px)';

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia?.(query);
      list?.addEventListener('change', onChange);
      return () => list?.removeEventListener('change', onChange);
    },
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  );
}
