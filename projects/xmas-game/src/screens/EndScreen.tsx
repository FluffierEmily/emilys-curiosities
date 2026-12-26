import { formatTime } from '../engine/math';
import { openAlbum, startRun, useGameStore } from '../store';
import { AlbumIcon, IconButton, CabinIcon, ReplayIcon, TrophyIcon } from './shared';

export function EndScreen() {
  const { lastRun, newBest, save, endedAtPrompt } = useGameStore();
  return (
    <main className="screen flex flex-col items-center justify-center gap-8 px-4 text-center">
      <div>
        <h1 className="sr-only">Run over</h1>
        <p className="font-mono text-5xl font-semibold tabular-nums" aria-label="Your time">
          {lastRun ? formatTime(lastRun.time) : '?'}
        </p>
        {newBest ? (
          <p className="mt-2 font-semibold text-red-400">New best</p>
        ) : (
          save.best && (
            <p
              className="mt-2 flex items-center justify-center gap-2 font-mono tabular-nums text-slate-300"
              aria-label="Best time"
            >
              <TrophyIcon />
              {formatTime(save.best.time)}
            </p>
          )
        )}
        {lastRun && (
          <p className="mt-4 text-sm text-slate-400">
            {endedAtPrompt ? (
              <span className="inline-flex items-center gap-1 align-middle">
                <span className="[&_svg]:size-4">
                  <CabinIcon />
                </span>
                Cabin
              </span>
            ) : (
              <span>Lap {lastRun.lap}</span>
            )}
            <span aria-hidden="true"> · </span>
            <span>{lastRun.defeated} defeated</span>
          </p>
        )}
      </div>
      <div className="flex items-center gap-4">
        <IconButton label="Play again" onClick={startRun} icon={<ReplayIcon />} />
        <IconButton label="Album" onClick={openAlbum} icon={<AlbumIcon />} quiet />
      </div>
    </main>
  );
}
