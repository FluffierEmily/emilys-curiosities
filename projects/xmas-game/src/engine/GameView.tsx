import { useEffect, useRef, useState } from 'react';
import { endRun, foundItem, getState, lapOne, meetHunter, pauseRun, reportProgress, subscribe } from '../store';
import { parseSpeed } from './clock';
import type { Engine } from './engine';

/** Set in session storage by the one reload after the engine's chunk failed to load. */
const RELOAD_MARK = 'xmas-game:reloaded';

/**
 * Reloads the page, unless this tab has done so already. A new service worker deletes the old
 * chunks, so a page that was open before a deploy loads the new ones only after a reload.
 */
function reloadOnce(): boolean {
  try {
    if (sessionStorage.getItem(RELOAD_MARK) !== null) return false;
    sessionStorage.setItem(RELOAD_MARK, '1');
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

function forgetReload(): void {
  try {
    sessionStorage.removeItem(RELOAD_MARK);
  } catch {
    // Without storage, no mark was set.
  }
}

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
    // The cutscene's chunk is loaded now, so a deploy during the run cannot take it away.
    import('./cutscene').catch(() => {});
    // Pixi is loaded lazily so tests and the title screen never touch WebGL.
    import('./engine')
      .then(
        (engineModule) => {
          forgetReload();
          return engineModule;
        },
        (err: unknown) => {
          // The page reloads away; nothing more happens here.
          if (!controller.signal.aborted && reloadOnce()) return new Promise<never>(() => {});
          throw err;
        },
      )
      .then(({ startEngine }) =>
        startEngine(host, {
          signal: controller.signal,
          onOver: endRun,
          onPause: pauseRun,
          onLapOne: lapOne,
          onItem: foundItem,
          onHunter: meetHunter,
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
