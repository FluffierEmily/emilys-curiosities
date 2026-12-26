import { startRun } from '../store';
import { Note } from './Note';
import { IconButton, PlayIcon } from './shared';

export function NoteScreen() {
  return (
    <main className="screen flex flex-col items-center justify-center gap-8 px-4 py-8">
      <Note />
      <div className="landscape:fixed landscape:top-1/2 landscape:right-[max(1.5rem,calc(env(safe-area-inset-right)_+_0.5rem))] landscape:-translate-y-1/2">
        <IconButton label="Play" onClick={startRun} icon={<PlayIcon />} />
      </div>
    </main>
  );
}
