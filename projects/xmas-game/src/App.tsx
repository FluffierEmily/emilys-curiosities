import type { ReactNode } from 'react';
import GameView from './engine/GameView';
import { formatTime } from './engine/math';
import { startRun, useGameStore } from './store';

export default function App() {
  const { screen, lastRun, runId } = useGameStore();

  if (screen === 'playing') return <GameView key={runId} />;

  return (
    <main className="screen flex flex-col items-center justify-center gap-8 px-4 text-center">
      {screen === 'title' ? (
        <>
          <h1 className="text-3xl font-semibold tracking-tight">Xmas Game</h1>
          <IconButton label="Play" onClick={startRun} icon={<PlayIcon />} />
        </>
      ) : (
        <>
          <div>
            <h1 className="text-sm text-slate-400">Survived</h1>
            <p className="mt-1 font-mono text-5xl font-semibold tabular-nums">
              {lastRun ? formatTime(lastRun.time) : '?'}
            </p>
          </div>
          <IconButton label="Play again" onClick={startRun} icon={<ReplayIcon />} />
        </>
      )}
    </main>
  );
}

function IconButton({ label, onClick, icon }: { label: string; onClick: () => void; icon: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex size-14 items-center justify-center rounded-md bg-red-600 text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
    >
      {icon}
    </button>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  );
}

function ReplayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-7"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12a8 8 0 1 0 2.4-5.7" />
      <path d="M4 4v4.5h4.5" />
    </svg>
  );
}
