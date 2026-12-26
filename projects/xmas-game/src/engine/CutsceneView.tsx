import { useEffect, useRef } from 'react';
import type { Cutscene } from './cutscene';

/** Above the game's canvas, which stays mounted and paused underneath. */
const ABOVE_GAME = 20;

/** The cabin cutscene over the whole screen. Loads Pixi on mount and frees it on unmount. */
export default function CutsceneView({ onDone }: { onDone: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  // The latest `onDone`, so a new callback does not restart the scene.
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const controller = new AbortController();
    let scene: Cutscene | null = null;
    const done = () => {
      if (!controller.signal.aborted) doneRef.current();
    };
    import('./cutscene')
      .then(({ startCutscene }) => startCutscene(host, { signal: controller.signal, onDone: done }))
      .then((started) => {
        if (controller.signal.aborted) started?.destroy();
        else scene = started;
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        // The ending is not worth a stuck screen: without Pixi, go straight on.
        console.error(err);
        doneRef.current();
      });
    return () => {
      controller.abort();
      scene?.destroy();
    };
  }, []);

  return <div ref={hostRef} className="game-host" style={{ zIndex: ABOVE_GAME }} data-testid="cutscene" />;
}
