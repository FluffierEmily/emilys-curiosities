import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { formatAgo, formatDay } from '../data/dates';
import { seriesHint, seriesName } from '../data/parts';
import { addEntry, deleteEntry, entriesOf, updateEntry, useStore, type SeriesId } from '../data/store';
import { formatDelta, formatValue, type Quantity } from '../data/units';
import { EntryForm } from './EntryForm';
import { TrendChart } from './TrendChart';

interface Props {
  series: SeriesId;
  onClose: () => void;
}

/**
 * A modal popover for one series: latest value, a form for a new one, the zoomable trend, and the full history.
 * A sheet from the bottom on phones, a centred card on wider screens.
 */
export function SeriesDialog({ series, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const { data } = useStore();
  const { units } = data.settings;
  const quantity: Quantity = series === 'weight' ? 'mass' : 'length';
  const name = seriesName(series);
  const entries = entriesOf(data, series);
  const [editing, setEditing] = useState<string | null>(null);
  const [latest, previous] = entries;
  const first = entries[entries.length - 1];
  const titleId = `${series}-title`;

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    // Keep the page behind still while the popover scrolls.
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
      aria-labelledby={titleId}
      onClose={onClose}
      onMouseDown={onBackdropDown}
      onClick={onBackdropClick}
      className="mx-0 mt-auto mb-0 [scrollbar-width:thin] max-h-[92dvh] w-full max-w-full overscroll-contain rounded-t-3xl bg-white text-slate-900 shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-[2px] sm:m-auto sm:max-h-[min(90dvh,860px)] sm:max-w-xl sm:rounded-3xl dark:bg-slate-900 dark:text-slate-100"
    >
      <div className="flex flex-col gap-5 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6">
        <header className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-xl font-semibold tracking-tight">
              {name}
            </h2>
            {latest ? (
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                <span className="text-3xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {formatValue(latest.value, quantity, units)}
                </span>{' '}
                <span className="text-sm">measured {formatAgo(latest.date)}</span>
              </p>
            ) : (
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">No measurements yet.</p>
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
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-quiet -mt-1 -mr-2 grid size-10 place-items-center text-xl leading-none"
          >
            ×
          </button>
        </header>

        <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700/60">
          <h3 className="mb-1 text-sm font-semibold">New measurement</h3>
          <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">{seriesHint(series)}</p>
          <EntryForm
            key={units}
            label={name}
            quantity={quantity}
            units={units}
            submitLabel="Add"
            onSubmit={(date, value) => addEntry(series, date, value)}
          />
        </div>

        {entries.length > 0 && <TrendChart title={name} entries={entries} quantity={quantity} units={units} />}

        {entries.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-semibold">History</h3>
            <ul className="divide-y divide-slate-200 rounded-2xl ring-1 ring-slate-200 dark:divide-slate-800 dark:ring-slate-800">
              {entries.map((entry) => (
                <li key={entry.id} className="px-4 py-2.5">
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
                      <button
                        type="button"
                        className="btn-quiet"
                        aria-label={`Edit ${formatDay(entry.date, 'long')} entry`}
                        onClick={() => setEditing(entry.id)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-quiet text-rose-600 dark:text-rose-400"
                        aria-label={`Delete ${formatDay(entry.date, 'long')} entry`}
                        onClick={() => {
                          if (window.confirm(`Delete the ${formatDay(entry.date, 'long')} measurement?`)) {
                            deleteEntry(series, entry.id);
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </dialog>
  );
}
