import { quitRun, resumeRun } from '../store';
import { IconButton, PlayIcon, StopIcon } from './shared';

export function KeepGoingPrompt() {
  return (
    <div className="overlay" role="dialog" aria-label="Keep going?">
      <div className="flex flex-col items-center gap-8 text-center">
        <h2 className="text-2xl font-semibold">Keep going?</h2>
        <div className="flex items-center gap-4">
          <IconButton label="Keep going" onClick={resumeRun} icon={<PlayIcon />} />
          <IconButton label="End run" onClick={quitRun} icon={<StopIcon />} quiet showLabel />
        </div>
      </div>
    </div>
  );
}
