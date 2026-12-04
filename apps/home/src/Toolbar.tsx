import type { ReactNode } from 'react';

/** The floating pill of controls at the bottom of the screen. */
export function Toolbar({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-white/85 p-1 text-ink shadow-[0_10px_28px_-6px_rgb(214_120_160/0.35)] ring-1 ring-sakura/70 backdrop-blur dark:bg-[#3a2e48]/85 dark:text-moon dark:ring-lilac/30"
    >
      {children}
    </div>
  );
}

export function ToolButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-sm font-medium transition-colors hover:bg-blush focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sakura dark:hover:bg-white/10"
    >
      {children}
    </button>
  );
}

export function ToolDivider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px bg-sakura/70 dark:bg-lilac/30" />;
}
