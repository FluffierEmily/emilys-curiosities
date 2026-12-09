import { startRun } from '../store';
import { Note } from './Note';
import { IconButton, PlayIcon } from './shared';

export function NoteScreen() {
  return (
    <main className="screen flex flex-col items-center justify-center gap-8 px-4 py-8">
      <Note />
      <IconButton label="Play" onClick={startRun} icon={<PlayIcon />} />
    </main>
  );
}
