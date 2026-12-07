import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SeriesSheet } from './components/SeriesPanel';
import { dismissRecovery, isSeriesId, useStore, type SeriesId } from './data/store';
import { BodyView } from './views/BodyView';
import { SettingsView } from './views/SettingsView';
import { SIDE_BY_SIDE, useMediaQuery } from './useMediaQuery';

interface Route {
  view: 'body' | 'settings';
  /** The series whose popover is open over the figure. */
  open: SeriesId | null;
}

/** Routes live in the hash ("#/waist", "#/settings") so the server only ever serves one page. */
function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, '');
  if (path === 'settings') return { view: 'settings', open: null };
  return { view: 'body', open: isSeriesId(path) ? path : null };
}

export default function App() {
  const { saveError, recoveredTo } = useStore();
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  /** True while the open popover added its own history entry, so closing it can step back over that entry. */
  const pushed = useRef(false);

  useEffect(() => {
    const onHash = () => {
      const next = parseHash(window.location.hash);
      if (!next.open) pushed.current = false;
      setRoute(next);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const sideBySide = useMediaQuery(SIDE_BY_SIDE);

  const open = (series: SeriesId) => {
    if (route.open === series) return;
    // Switching from one open part to another replaces the entry, so Back still closes in one step.
    if (route.open) {
      window.history.replaceState(null, '', `#/${series}`);
      setRoute({ view: 'body', open: series });
      return;
    }
    pushed.current = true;
    window.location.hash = `#/${series}`;
    setRoute({ view: 'body', open: series });
  };

  const close = () => {
    setRoute({ view: 'body', open: null });
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, '', '#/');
    }
  };

  const settings = route.view === 'settings';

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-[#faf9f6]/90 pt-[env(safe-area-inset-top)] backdrop-blur dark:border-slate-800 dark:bg-[#0f172a]/90">
        <div className="mx-auto grid max-w-lg grid-cols-[2.5rem_1fr_2.5rem] items-center px-4 py-2">
          {settings ? (
            <a href="#/" aria-label="Back to the figure" className="btn-quiet grid size-10 place-items-center text-lg">
              ←
            </a>
          ) : (
            <span />
          )}
          <h1 className="text-center text-lg font-semibold tracking-tight">
            {settings ? 'Settings' : 'Measurement Tracker'}
          </h1>
          {!settings && (
            <a href="#/settings" aria-label="Settings" className="btn-quiet grid size-10 place-items-center">
              <GearIcon />
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 px-4 pt-5 pb-[max(2rem,env(safe-area-inset-bottom))]">
        {saveError && <Banner tone="error">{saveError}</Banner>}
        {recoveredTo && (
          <Banner tone="warning" onDismiss={dismissRecovery}>
            Your saved data couldn’t be read, so the app started fresh. The unreadable copy is kept in this browser
            under the key “{recoveredTo}”.
          </Banner>
        )}
        {settings ? (
          <SettingsView />
        ) : (
          <BodyView onSelect={open} popover={sideBySide ? route.open : null} onClosePopover={close} />
        )}
      </main>

      {route.open && !sideBySide && <SeriesSheet key={route.open} series={route.open} onClose={close} />}
    </div>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.3 3.6a1.7 1.7 0 0 1 3.4 0l.1.6a1.7 1.7 0 0 0 2.5 1l.5-.3a1.7 1.7 0 0 1 2.4 2.4l-.3.5a1.7 1.7 0 0 0 1 2.5l.6.1a1.7 1.7 0 0 1 0 3.4l-.6.1a1.7 1.7 0 0 0-1 2.5l.3.5a1.7 1.7 0 0 1-2.4 2.4l-.5-.3a1.7 1.7 0 0 0-2.5 1l-.1.6a1.7 1.7 0 0 1-3.4 0l-.1-.6a1.7 1.7 0 0 0-2.5-1l-.5.3a1.7 1.7 0 0 1-2.4-2.4l.3-.5a1.7 1.7 0 0 0-1-2.5l-.6-.1a1.7 1.7 0 0 1 0-3.4l.6-.1a1.7 1.7 0 0 0 1-2.5l-.3-.5a1.7 1.7 0 0 1 2.4-2.4l.5.3a1.7 1.7 0 0 0 2.5-1z"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function Banner({
  tone,
  children,
  onDismiss,
}: {
  tone: 'error' | 'warning';
  children: ReactNode;
  onDismiss?: () => void;
}) {
  return (
    <div
      role="alert"
      className={`mb-6 flex items-start gap-3 rounded-lg px-4 py-3 text-sm ${
        tone === 'error'
          ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/30'
          : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-400/30'
      }`}
    >
      <span className="flex-1">{children}</span>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="font-medium underline">
          Dismiss
        </button>
      )}
    </div>
  );
}
