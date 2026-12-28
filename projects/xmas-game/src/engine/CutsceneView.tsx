import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Cutscene } from './cutscene';

/** Above the game's canvas, which stays mounted and paused underneath. */
const ABOVE_GAME = 20;

/**
 * The cabin cutscene over the whole screen. Loads Pixi on mount and frees it on unmount. Once the
 * two of them are on the couch, the greeting comes down, and then `children` fade in: the buttons
 * that lead on. The room plays until one of them unmounts it.
 */
export default function CutsceneView({ children }: { children: ReactNode }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [greeting, setGreeting] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const controller = new AbortController();
    let scene: Cutscene | null = null;
    const greet = () => {
      if (!controller.signal.aborted) setGreeting(true);
    };
    import('./cutscene')
      .then(({ startCutscene }) => startCutscene(host, { signal: controller.signal, onGreeting: greet }))
      .then((started) => {
        if (controller.signal.aborted) started?.destroy();
        else scene = started;
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        // The ending is not worth a stuck screen: without Pixi, show the buttons at once.
        console.error(err);
        greet();
      });
    return () => {
      controller.abort();
      scene?.destroy();
    };
  }, []);

  return (
    <div ref={hostRef} className="game-host" style={{ zIndex: ABOVE_GAME }} data-testid="cutscene">
      {greeting && (
        <div className="cabin-greeting">
          <h2 className="cabin-words">
            <span>Merry Christmas</span> <span>my dearest</span>{' '}
            <svg viewBox="0 0 24 24" role="img" aria-label="love">
              <path d="M12 21C5 15.5 2 12 2 8a5.2 5.2 0 0 1 10-2 5.2 5.2 0 0 1 10 2c0 4-3 7.5-10 13z" />
            </svg>
          </h2>
          <div className="cabin-actions">{children}</div>
        </div>
      )}
    </div>
  );
}
