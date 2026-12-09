import { useEffect, useRef, useState } from 'react';
import { endRun, foundItem, getState, lapOne, pauseRun, reportProgress, subscribe } from '../store';
import { parseSpeed } from './clock';
import type { Engine } from './engine';

/** The full-screen play area. Loads Pixi on mount and frees it on unmount. */
export default function GameView() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const controller = new AbortController();
    let engine: Engine | null = null;
    // The store's listener runs in the same task as the change, so no step runs after the
    // cause. An engine that is still loading gets the store's state once it has started.
    const follow = () => {
      if (!engine) return;
      const { overlay, ending } = getState();
      engine.setPaused(overlay !== null);
      if (ending) engine.end();
    };
    const unsubscribe = subscribe(follow);
    // `?speed=` runs the game clock faster or slower, for playtests; read once per run.
    const speed = parseSpeed(window.location.search);
    // Pixi is loaded lazily so tests and the title screen never touch WebGL.
    import('./engine')
      .then(({ startEngine }) =>
        startEngine(host, {
          signal: controller.signal,
          onOver: endRun,
          onPause: pauseRun,
          onLapOne: lapOne,
          onItem: foundItem,
          onProgress: reportProgress,
          hints: getState().save.best === null,
          speed,
        }),
      )
      .then((started) => {
        if (controller.signal.aborted) started?.destroy();
        else {
          engine = started;
          follow();
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setFailed(true);
      });
    return () => {
      unsubscribe();
      controller.abort();
      engine?.destroy();
    };
  }, []);

  return (
    <div ref={hostRef} className="game-host" data-testid="game">
      {failed && <p className="px-4 text-center text-slate-300">The game couldn't start on this device.</p>}
    </div>
  );
}
