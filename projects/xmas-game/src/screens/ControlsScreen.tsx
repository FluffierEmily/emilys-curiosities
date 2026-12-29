import { useEffect, useRef } from 'react';
import { closeControls, useGameStore } from '../store';
import { controlHint, isTouch } from './controlHint';
import { GestureScene } from './GestureScene';
import { BackIcon, IconButton, PlayIcon } from './shared';

/** How to run, dash, and curl, in pictures. It opens before her first run, and from the pause menu. */
export function ControlsScreen() {
  const { controlsFromPause } = useGameStore();
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.repeat) closeControls();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const touch = isTouch();
  return (
    <div ref={dialog} className="overlay controls-overlay outline-none" role="dialog" aria-modal="true" aria-label="Controls" tabIndex={-1}>
      <div className="m-auto flex flex-col items-center gap-5">
        <div className="controls-scenes">
          {(['run', 'dash', 'curl'] as const).map((move) => (
            <figure key={move} className="flex flex-col gap-1 text-center">
              <GestureScene move={move} touch={touch} />
              <figcaption className="font-medium">{controlHint(move)}</figcaption>
            </figure>
          ))}
        </div>
        {controlsFromPause ? (
          <IconButton label="Back" onClick={closeControls} icon={<BackIcon />} quiet />
        ) : (
          <IconButton label="Start" onClick={closeControls} icon={<PlayIcon />} />
        )}
      </div>
    </div>
  );
}
