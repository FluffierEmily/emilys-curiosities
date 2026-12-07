import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { formatAgo, formatDay } from '../data/dates';
import { seriesHint, seriesName, seriesTitleId } from '../data/parts';
import { seriesStatus } from '../data/status';
import { addEntry, deleteEntry, entriesOf, updateEntry, useStore, type SeriesId } from '../data/store';
import { formatDelta, formatValue, type Quantity } from '../data/units';
import { EntryForm } from './EntryForm';
import { CloseIcon, LogsIcon, PencilIcon, PlusIcon, TrashIcon } from './icons';
import { TrendChart } from './TrendChart';

interface Props {
  series: SeriesId;
  onClose: () => void;
}

/**
 * Everything for one series: latest value, a form for a new one, the zoomable trend, and the logs behind a button.
 * Shown in a bottom sheet on phones (SeriesSheet) and in a popover beside the figure on wide screens.
 */
export function SeriesPanel({ series, onClose }: Props) {
  const { data } = useStore();
  const { units, dueAfterDays } = data.settings;
  const quantity: Quantity = series === 'weight' ? 'mass' : 'length';
  const name = seriesName(series);
  const entries = entriesOf(data, series);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [latest, previous] = entries;
  const first = entries[entries.length - 1];
  const titleId = seriesTitleId(series);
  // The latest value takes its part's colour on the figure: violet while measured, amber once due again.
  const valueColor =
    seriesStatus(entries, dueAfterDays) === 'due'
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-violet-600 dark:text-violet-400';

  return (
    <div className="flex flex-col gap-5 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6">
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-2xl font-semibold tracking-tight">
            {name}
          </h2>
          {latest && (
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              <span className={`text-xl font-semibold tabular-nums ${valueColor}`}>
                {formatValue(latest.value, quantity, units)}
              </span>{' '}
              <span className="text-sm text-slate-500 dark:text-slate-400">({formatAgo(latest.date)})</span>
            </p>
          )}
          {previous && (
            <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex gap-1.5">
                <dt>Since last</dt>
                <dd className="font-medium text-slate-900 tabular-nums dark:text-slate-100">
                  {formatDelta(latest.value - previous.value, quantity, units)}
                </dd>
              </div>
              <div className="flex gap-1.5">
                <dt>Since {formatDay(first.date, 'long')}</dt>
                <dd className="font-medium text-slate-900 tabular-nums dark:text-slate-100">
                  {formatDelta(latest.value - first.value, quantity, units)}
                </dd>
              </div>
            </dl>
          )}
        </div>
        <div className="-mt-1 -mr-2 flex gap-1">
          {entries.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setShowLogs(!showLogs);
              }}
              aria-label="Logs"
              aria-expanded={showLogs}
              aria-controls={`${titleId}-logs`}
              title="Logs"
              className="btn-icon aria-expanded:bg-slate-100 aria-expanded:text-violet-700 dark:aria-expanded:bg-slate-800 dark:aria-expanded:text-violet-300"
            >
              <LogsIcon />
            </button>
          )}
          {!adding && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setAdding(true);
              }}
              aria-label="Add measurement"
              title="Add measurement"
              className="btn-icon bg-violet-600 text-white hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-400"
            >
              <PlusIcon />
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close" title="Close" className="btn-icon">
            <CloseIcon />
          </button>
        </div>
      </header>

      {adding && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-slate-500 dark:text-slate-400">{seriesHint(series)}</p>
          <EntryForm
            key={units}
            label={name}
            quantity={quantity}
            units={units}
            onSubmit={(date, value) => {
              addEntry(series, date, value);
              setAdding(false);
            }}
            onCancel={() => setAdding(false)}
          />
        </div>
      )}

      {entries.length > 1 && <TrendChart title={name} entries={entries} quantity={quantity} units={units} />}

      {showLogs && entries.length > 0 && (
        <section id={`${titleId}-logs`} aria-labelledby={`${titleId}-logs-title`} className="flex flex-col gap-2">
          <h3 id={`${titleId}-logs-title`} className="font-semibold">
            Logs
          </h3>
          <ul className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {entries.map((entry) => (
              <li key={entry.id} className="py-2">
                {editing === entry.id ? (
                  <EntryForm
                    key={units}
                    label={name}
                    quantity={quantity}
                    units={units}
                    initial={entry}
                    onSubmit={(date, value) => {
                      updateEntry(series, entry.id, { date, value });
                      setEditing(null);
                    }}
                    onCancel={() => setEditing(null)}
                  />
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="flex-1 text-sm text-slate-600 dark:text-slate-300">
                      {formatDay(entry.date, 'long')}
                    </span>
                    <span className="font-medium tabular-nums">{formatValue(entry.value, quantity, units)}</span>
                    <span className="flex gap-1">
                      <button
                        type="button"
                        className="btn-icon text-slate-500 dark:text-slate-400"
                        aria-label={`Edit ${formatDay(entry.date, 'long')} entry`}
                        title="Edit"
                        onClick={() => {
                          setAdding(false);
                          setEditing(entry.id);
                        }}
                      >
                        <PencilIcon />
                      </button>
                      <button
                        type="button"
                        className="btn-icon text-rose-600 dark:text-rose-400"
                        aria-label={`Delete ${formatDay(entry.date, 'long')} entry`}
                        title="Delete"
                        onClick={() => {
                          if (window.confirm(`Delete the ${formatDay(entry.date, 'long')} measurement?`)) {
                            deleteEntry(series, entry.id);
                          }
                        }}
                      >
                        <TrashIcon />
                      </button>
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** The panel as a modal sheet that slides up from the bottom of a phone screen. */
export function SeriesSheet({ series, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    // Keep the page behind still while the sheet scrolls.
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = overflow;
    };
  }, []);

  // A click that both starts and ends outside the card (on the backdrop, which is the dialog itself) closes it.
  const onBackdropDown = (event: MouseEvent) => {
    pressedBackdrop.current = event.target === event.currentTarget;
  };
  const onBackdropClick = (event: MouseEvent) => {
    if (pressedBackdrop.current && event.target === event.currentTarget) onClose();
    pressedBackdrop.current = false;
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={seriesTitleId(series)}
      onClose={onClose}
      onMouseDown={onBackdropDown}
      onClick={onBackdropClick}
      className="mx-0 mt-auto mb-0 max-h-[92dvh] w-full max-w-full overscroll-contain rounded-t-lg bg-white text-slate-900 shadow-2xl [scrollbar-width:thin] backdrop:bg-slate-950/50 backdrop:backdrop-blur-[2px] dark:bg-slate-900 dark:text-slate-100"
    >
      <SeriesPanel series={series} onClose={onClose} />
    </dialog>
  );
}
