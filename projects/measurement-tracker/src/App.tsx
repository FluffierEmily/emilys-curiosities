import { useEffect, useState, type ReactNode } from 'react';
import { isPartId, type PartId } from './data/parts';
import { dismissRecovery, useStore } from './data/store';
import { BodyView } from './views/BodyView';
import { CheckInView } from './views/CheckInView';
import { SettingsView } from './views/SettingsView';
import { WeightView } from './views/WeightView';

type Tab = 'body' | 'weight' | 'check-in' | 'settings';

interface Route {
  tab: Tab;
  part: PartId | null;
}

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'body', label: 'Body', icon: '◍' },
  { id: 'weight', label: 'Weight', icon: '⚖' },
  { id: 'check-in', label: 'Check-in', icon: '✓' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
];

/** Routes live in the hash ("#/body/waist") so the server only ever serves one page. */
function parseHash(hash: string): Route {
  const [tab, part] = hash.replace(/^#\/?/, '').split('/');
  if (tab === 'weight' || tab === 'check-in' || tab === 'settings') return { tab, part: null };
  return { tab: 'body', part: isPartId(part) ? part : null };
}

function toHash({ tab, part }: Route) {
  return `#/${tab}${part ? `/${part}` : ''}`;
}

export default function App() {
  const { saveError, recoveredTo } = useStore();
  const [route, setRoute] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (next: Route) => {
    if (toHash(next) !== window.location.hash) window.location.hash = toHash(next);
    setRoute(next);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-[#faf9f6]/90 pt-[env(safe-area-inset-top)] backdrop-blur dark:border-slate-800 dark:bg-[#0f172a]/90">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
          <h1 className="text-lg font-semibold tracking-tight">Measurement Tracker</h1>
          <nav aria-label="Sections" className="ml-auto hidden gap-1 sm:flex">
            {TABS.map((tab) => (
              <a
                key={tab.id}
                href={toHash({ tab: tab.id, part: null })}
                aria-current={route.tab === tab.id ? 'page' : undefined}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 aria-[current]:bg-violet-100 aria-[current]:text-violet-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:aria-[current]:bg-violet-500/15 dark:aria-[current]:text-violet-200"
              >
                {tab.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 sm:pb-12">
        {saveError && <Banner tone="error">{saveError}</Banner>}
        {recoveredTo && (
          <Banner tone="warning" onDismiss={dismissRecovery}>
            Your saved data couldn’t be read, so the app started fresh. The unreadable copy is kept in this browser
            under the key “{recoveredTo}”.
          </Banner>
        )}
        {route.tab === 'body' && <BodyView selected={route.part} onSelect={(part) => go({ tab: 'body', part })} />}
        {route.tab === 'weight' && <WeightView />}
        {route.tab === 'check-in' && <CheckInView onDone={() => go({ tab: 'body', part: null })} />}
        {route.tab === 'settings' && <SettingsView />}
      </main>

      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-slate-200 bg-[#faf9f6]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden dark:border-slate-800 dark:bg-[#0f172a]/95"
      >
        {TABS.map((tab) => (
          <a
            key={tab.id}
            href={toHash({ tab: tab.id, part: null })}
            aria-current={route.tab === tab.id ? 'page' : undefined}
            className="flex flex-col items-center gap-0.5 py-2 text-xs font-medium text-slate-500 aria-[current]:text-violet-700 dark:text-slate-400 dark:aria-[current]:text-violet-300"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              {tab.icon}
            </span>
            {tab.label}
          </a>
        ))}
      </nav>
    </div>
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
      className={`mb-6 flex items-start gap-3 rounded-xl px-4 py-3 text-sm ${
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
