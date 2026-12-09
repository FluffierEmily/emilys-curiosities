import { useEffect } from 'react';
import { quitRun, resumeRun } from '../store';
import { IconButton, PlayIcon, StopIcon } from './shared';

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

  const touch = isTouch();
  return (
    <div className="overlay" role="dialog" aria-label="Paused">
      <div className="flex flex-col items-center gap-8 text-center">
        <div className="flex items-center gap-4">
          <IconButton label="Resume" onClick={resumeRun} icon={<PlayIcon />} />
          <IconButton label="End run" onClick={quitRun} icon={<StopIcon />} quiet />
        </div>
        <div className="space-y-1 text-slate-300">
          <p>{touch ? 'Double tap the left half to dash' : 'Space to dash'}</p>
          <p>{touch ? 'Hold the button to curl' : 'Shift to curl'}</p>
        </div>
      </div>
    </div>
  );
}
