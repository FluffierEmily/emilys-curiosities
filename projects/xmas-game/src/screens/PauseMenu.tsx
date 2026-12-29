import { useEffect } from 'react';
import { formatTime } from '../engine/math';
import { ITEM_IDS, ITEMS } from '../game/items';
import { openControls, quitRun, resumeRun, useGameStore } from '../store';
import { itemEffectText } from './itemEffect';
import { ItemPicture } from './ItemPicture';
import { HelpIcon, IconButton, MuteButton, PlayIcon, StopIcon } from './shared';

export function PauseMenu() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // An Escape still held from the controls does not close this menu too.
      if (e.key === 'Escape' && !e.repeat) resumeRun();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const { paused } = useGameStore();
  const held = paused ? ITEM_IDS.filter((id) => paused.items[id] > 0) : [];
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
          <ul className="grid min-h-0 w-full max-w-md gap-x-6 overflow-y-auto pt-px text-left sm:max-w-none sm:grid-cols-2" aria-label="Items" tabIndex={0}>
            {held.map((id) => {
              const count = paused!.items[id];
              return (
                <li key={id} className="-mt-px flex items-center gap-4 border-y border-slate-700 py-2">
                  <ItemPicture id={id} />
                  <div className="min-w-0">
                    <p className="font-medium">
                      {ITEMS[id].name}
                      {count > 1 && <span className="font-mono tabular-nums text-slate-300"> ×{count}</span>}
                    </p>
                    {/* What all copies do together. A revive that is used does nothing any more. */}
                    <p className="text-sm text-slate-300">
                      {!ITEMS[id].effect.revives
                        ? itemEffectText(id, count)
                        : paused!.revivesLeft > 0
                          ? itemEffectText(id, paused!.revivesLeft)
                          : 'Revive used'}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <IconButton label="Resume" onClick={resumeRun} icon={<PlayIcon />} />
          <IconButton label="End run" onClick={quitRun} icon={<StopIcon />} quiet showLabel />
          <IconButton label="Controls" onClick={openControls} icon={<HelpIcon />} quiet />
          <MuteButton />
        </div>
      </div>
    </div>
  );
}
