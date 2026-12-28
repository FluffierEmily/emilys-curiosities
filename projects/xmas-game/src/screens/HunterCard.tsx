import { useEffect, useRef, useState } from 'react';
import type { HunterKind } from '../game/types';
import { HUNTER_TIPS } from '../hunter-tips';
import { resumeRun } from '../store';
import { controlHint } from './controlHint';
import { HunterScene } from './HunterScene';
import { IconButton, PlayIcon } from './shared';

/** The card comes in the middle of play, so for this long, ms, a tap or a key that was meant for the game does not close it. */
const GUARD_MS = 500;
const CLOSE_KEYS = ['Escape', 'Enter', ' '];
/** The hunters that a move of its own beats, which she may not know yet. */
const MOVES: Partial<Record<HunterKind, 'dash' | 'curl'>> = {
  tinselSnake: 'dash',
  jumperCables: 'dash',
  yuleCat: 'curl',
};

/** How to beat a hunter, over the field in which it has just come into view. */
export function HunterCard({ kind }: { kind: HunterKind }) {
  const [ready, setReady] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // She did not open it, so a screen reader needs the focus here to tell her of it.
    dialog.current?.focus();
    const timer = setTimeout(() => setReady(true), GUARD_MS);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!CLOSE_KEYS.includes(e.key)) return;
      e.preventDefault();
      if (ready && !e.repeat) resumeRun();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ready]);

  const { name, tip } = HUNTER_TIPS[kind];
  const move = MOVES[kind];
  return (
    // Lighter than the other menus, so that the hunter shows round the card.
    <div
      ref={dialog}
      className="overlay hunter-overlay outline-none"
      role="dialog"
      aria-modal="true"
      aria-label={name}
      aria-describedby="hunter-tip"
      tabIndex={-1}
    >
      <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-xl bg-slate-900 p-4 text-center landscape:max-w-xl landscape:flex-row landscape:gap-5">
        <div className="w-full landscape:flex-1">
          <HunterScene kind={kind} />
        </div>
        <div className="flex flex-col items-center gap-3 landscape:w-44">
          <div id="hunter-tip">
            <p className="text-slate-300">{name}</p>
            <h2 className="text-2xl font-semibold">{tip}</h2>
            {move && <p className="text-sm text-slate-300">{controlHint(move)}</p>}
          </div>
          <IconButton label="Go on" onClick={resumeRun} disabled={!ready} icon={<PlayIcon />} />
        </div>
      </div>
    </div>
  );
}
