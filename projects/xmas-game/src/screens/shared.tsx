import type { ReactNode } from 'react';
import { audio } from '../audio/audio';
import { toggleMute, useGameStore } from '../store';

/** A red button for the main action, or a quieter one for the others. Always an icon with a label. */
export function IconButton({
  label,
  onClick,
  icon,
  quiet = false,
  showLabel = false,
  disabled = false,
}: {
  label: string;
  onClick: () => void;
  icon: ReactNode;
  quiet?: boolean;
  /** Shows the word next to the icon, for an action that cannot be undone or that needs the word. */
  showLabel?: boolean;
  disabled?: boolean;
}) {
  const look = quiet
    ? `${showLabel ? 'h-12 gap-2 px-4' : 'size-12'} bg-slate-700 hover:bg-slate-600 focus-visible:outline-slate-400`
    : `${showLabel ? 'h-14 gap-2 pl-4 pr-6' : 'size-14'} bg-red-600 hover:bg-red-700 focus-visible:outline-red-600`;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={() => {
        onClick();
        audio.play('click');
      }}
      className={`flex shrink-0 items-center justify-center rounded-md text-white disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 ${look}`}
    >
      {icon}
      {showLabel && <span className="font-medium">{label}</span>}
    </button>
  );
}

function Svg({ children, fill = false }: { children: ReactNode; fill?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-7"
      fill={fill ? 'currentColor' : 'none'}
      stroke={fill ? 'none' : 'currentColor'}
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function PlayIcon() {
  return (
    <Svg fill>
      <path d="M8 5.5v13l10.5-6.5z" />
    </Svg>
  );
}

export function ReplayIcon() {
  return (
    <Svg>
      <path d="M4 12a8 8 0 1 0 2.4-5.7" />
      <path d="M4 4v4.5h4.5" />
    </Svg>
  );
}

export function AlbumIcon() {
  return (
    <Svg>
      <rect x="5" y="4" width="14" height="16" rx="2" />
      <path d="M9 4v16" />
    </Svg>
  );
}

export function BackIcon() {
  return (
    <Svg>
      <path d="M15 5l-7 7 7 7" />
    </Svg>
  );
}

/** A question mark. */
export function HelpIcon() {
  return (
    <Svg>
      <path d="M8 8.5a4 4 0 1 1 5.8 3.6c-1.2.6-1.8 1.4-1.8 2.9" />
      <path d="M12 19.2v.1" />
    </Svg>
  );
}

export function StopIcon() {
  return (
    <Svg fill>
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
    </Svg>
  );
}

export function TrophyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
      <path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3" />
      <path d="M12 14v4M8.5 20h7" />
    </svg>
  );
}

export function NoteIcon() {
  return (
    <Svg>
      <rect x="4" y="6" width="16" height="12" rx="2" />
      <path d="M4.5 7.5L12 13l7.5-5.5" />
    </Svg>
  );
}

export function CabinIcon() {
  return (
    <Svg>
      <path d="M4 12l8-7 8 7" />
      <path d="M6.5 10.5V19h11v-8.5" />
    </Svg>
  );
}

export function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <Svg>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />}
    </Svg>
  );
}

/** The click plays after the toggle, so it is silent when the press turns the sound off. */
export function MuteButton() {
  const { save } = useGameStore();
  const label = save.muted ? 'Unmute' : 'Mute';
  return <IconButton label={label} onClick={toggleMute} icon={<SoundIcon muted={save.muted} />} quiet />;
}
