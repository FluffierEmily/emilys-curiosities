import { useState } from 'react';
import { formatAgo, formatDay } from '../data/dates';
import { addEntry, deleteEntry, entriesOf, updateEntry, useStore, type SeriesId } from '../data/store';
import { formatDelta, formatValue, type Quantity } from '../data/units';
import { EntryForm } from './EntryForm';
import { TrendChart } from './TrendChart';

interface Props {
  series: SeriesId;
  title: string;
  hint?: string;
}

/** Everything for one series: latest value, a form for a new one, the trend, and the full history. */
export function SeriesPanel({ series, title, hint }: Props) {
  const { data } = useStore();
  const { units } = data.settings;
  const quantity: Quantity = series === 'weight' ? 'mass' : 'length';
  const entries = entriesOf(data, series);
  const [editing, setEditing] = useState<string | null>(null);
  const [latest, previous] = entries;
  const first = entries[entries.length - 1];

  return (
    <section aria-labelledby={`${series}-title`} className="flex flex-col gap-5">
      <header>
        <h2 id={`${series}-title`} className="text-2xl font-semibold tracking-tight">
          {title}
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
      </header>

      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h3 className="mb-1 text-sm font-semibold">New measurement</h3>
        {hint && <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">{hint}</p>}
        <EntryForm
          key={`${series}-${units}`}
          label={title}
          quantity={quantity}
          units={units}
          submitLabel="Add"
          onSubmit={(date, value) => addEntry(series, date, value)}
        />
      </div>

      <TrendChart title={title} entries={entries} quantity={quantity} units={units} />

      {entries.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold">History</h3>
          <ul className="divide-y divide-slate-200 rounded-2xl bg-white ring-1 ring-slate-200 dark:divide-slate-800 dark:bg-slate-900 dark:ring-slate-800">
            {entries.map((entry) => (
              <li key={entry.id} className="px-4 py-2.5">
                {editing === entry.id ? (
                  <EntryForm
                    key={units}
                    label={title}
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
    </section>
  );
}
