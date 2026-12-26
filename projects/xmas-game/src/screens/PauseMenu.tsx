import { useEffect } from 'react';
import { formatTime } from '../engine/math';
import { ITEM_IDS, ITEMS } from '../game/items';
import { quitRun, resumeRun, useGameStore } from '../store';
import { ItemPicture } from './ItemPicture';
import { IconButton, MuteButton, PlayIcon, StopIcon } from './shared';

function isTouch(): boolean {
  try {
    return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

export function PauseMenu() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') resumeRun();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const { paused } = useGameStore();
  const held = paused ? ITEM_IDS.filter((id) => paused.items[id] > 0) : [];
  const touch = isTouch();
  return (
    <div className="overlay" role="dialog" aria-label="Paused">
      {/* As high as the screen at most: only the item list gives way and scrolls. */}
      <div className="flex max-h-full w-full max-w-2xl flex-col items-center gap-4 text-center">
        {paused && (
          // The timer of the game counts down, so this one says what it counts.
          <p className="flex items-baseline gap-2">
            <span className="text-slate-300">Survived</span>
            <span className="font-mono text-2xl tabular-nums" aria-label="Time">
              {formatTime(paused.time)}
            </span>
          </p>
        )}
        {held.length > 0 && (
          <ul className="flex min-h-0 flex-wrap justify-center gap-x-3 gap-y-1 overflow-y-auto" aria-label="Items">
            {held.map((id) => {
              const label = `${ITEMS[id].name}, ${paused!.items[id]}`;
              return (
                <li key={id} className="flex items-center gap-1" aria-label={label} title={ITEMS[id].name}>
                  <ItemPicture id={id} />
                  <span className="font-mono tabular-nums" aria-hidden="true">
                    {paused!.items[id]}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <div className="flex items-center gap-4">
          <IconButton label="Resume" onClick={resumeRun} icon={<PlayIcon />} />
          <IconButton label="End run" onClick={quitRun} icon={<StopIcon />} quiet showLabel />
          <MuteButton />
        </div>
        <div className="space-y-1 text-slate-300">
          <p>{touch ? 'Double tap the left half to dash' : 'Space to dash'}</p>
          <p>{touch ? 'Hold the spiral button to curl' : 'Shift to curl'}</p>
        </div>
      </div>
    </div>
  );
}
