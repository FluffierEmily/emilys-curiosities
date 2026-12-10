import { formatTime } from '../engine/math';
import { openAlbum, startRun, useGameStore } from '../store';
import { AlbumIcon, IconButton, MuteButton, PlayIcon, TrophyIcon } from './shared';

export function TitleScreen() {
  const { save } = useGameStore();
  return (
    <main className="screen flex flex-col items-center justify-center gap-8 px-4 text-center">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Xmas Game</h1>
        {save.best && (
          <p
            className="mt-3 flex items-center justify-center gap-2 font-mono text-xl tabular-nums text-slate-300"
            aria-label="Best time"
          >
            <TrophyIcon />
            {formatTime(save.best.time)}
          </p>
        )}
      </div>
      <div className="flex items-center gap-4">
        <IconButton label="Play" onClick={startRun} icon={<PlayIcon />} />
        <IconButton label="Album" onClick={openAlbum} icon={<AlbumIcon />} quiet />
        <MuteButton />
      </div>
    </main>
  );
}
