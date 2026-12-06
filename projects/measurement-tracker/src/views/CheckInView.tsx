import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { formatDay, isDay, today } from '../data/dates';
import { PART_IDS, PARTS } from '../data/parts';
import { addEntries, entriesOf, isSeriesId, useStore, type SeriesId } from '../data/store';
import { formatValue, parseInput, toDisplay, unitLabel, type Quantity } from '../data/units';

/** An unfinished check-in survives a reload or the app being closed. */
export const DRAFT_KEY = 'measurement-tracker:check-in-draft';

const STEPS: SeriesId[] = ['weight', ...PART_IDS];

interface Draft {
  date: string;
  step: number;
  /** Metric values entered so far. Skipped steps are absent. */
  values: Partial<Record<SeriesId, number>>;
}

function loadDraft(): Draft | null {
  try {
    const raw = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null') as Draft | null;
    if (!raw || !isDay(raw.date) || !Number.isInteger(raw.step) || typeof raw.values !== 'object') return null;
    const values: Draft['values'] = {};
    for (const [key, value] of Object.entries(raw.values ?? {})) {
      if (isSeriesId(key) && typeof value === 'number' && value > 0) values[key] = value;
    }
    return { date: raw.date, step: Math.min(Math.max(raw.step, 0), STEPS.length), values };
  } catch {
    return null;
  }
}

function saveDraft(draft: Draft | null) {
  try {
    if (draft) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    // A lost draft only costs re-typing; the check-in itself still works.
  }
}

function nameOf(series: SeriesId) {
  return series === 'weight' ? 'Weight' : PARTS[series].name;
}

function quantityOf(series: SeriesId): Quantity {
  return series === 'weight' ? 'mass' : 'length';
}

interface Props {
  onDone: () => void;
}

/** Steps through weight and every body part on one date. Any step can be skipped. */
export function CheckInView({ onDone }: Props) {
  const { data } = useStore();
  const { units } = data.settings;
  const [draft, setDraft] = useState<Draft | null>(loadDraft);
  const [startDate, setStartDate] = useState(today());
  const [saved, setSaved] = useState<number | null>(null);

  useEffect(() => saveDraft(draft), [draft]);

  if (saved !== null) {
    return (
      <Card>
        <h2 className="text-2xl font-semibold tracking-tight">Check-in saved</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          {saved} {saved === 1 ? 'measurement' : 'measurements'} added.
        </p>
        <div className="mt-6 flex gap-2">
          <button type="button" className="btn-primary" onClick={onDone}>
            See the figure
          </button>
          <button type="button" className="btn-quiet" onClick={() => setSaved(null)}>
            Start another
          </button>
        </div>
      </Card>
    );
  }

  if (!draft) {
    return (
      <Card>
        <h2 className="text-2xl font-semibold tracking-tight">Check-in</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Measure your weight and all {PART_IDS.length} body parts in one go. Skip anything you don’t want to measure
          today. Nothing is saved until you finish.
        </p>
        <form
          className="mt-6 flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setDraft({ date: startDate || today(), step: 0, values: {} });
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Date
            <input
              type="date"
              value={startDate}
              max={today()}
              onChange={(e) => setStartDate(e.target.value)}
              className="input"
            />
          </label>
          <button type="submit" className="btn-primary">
            Start check-in
          </button>
        </form>
      </Card>
    );
  }

  const cancel = () => {
    if (
      Object.keys(draft.values).length === 0 ||
      window.confirm('Discard this check-in? Nothing from it will be saved.')
    ) {
      setDraft(null);
    }
  };

  if (draft.step >= STEPS.length) {
    const filled = STEPS.filter((s) => draft.values[s] !== undefined);
    const finish = () => {
      addEntries(filled.map((series) => ({ series, date: draft.date, value: draft.values[series]! })));
      setDraft(null);
      setSaved(filled.length);
    };
    return (
      <Card>
        <p className="text-sm text-slate-500 dark:text-slate-400">{formatDay(draft.date, 'long')}</p>
        <h2 className="text-2xl font-semibold tracking-tight">Review</h2>
        {filled.length === 0 ? (
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            You skipped every step, so there is nothing to save.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {filled.map((series) => (
              <li key={series} className="flex items-center gap-3 py-2">
                <span className="flex-1">{nameOf(series)}</span>
                <span className="font-medium tabular-nums">
                  {formatValue(draft.values[series]!, quantityOf(series), units)}
                </span>
                <button
                  type="button"
                  className="btn-quiet"
                  onClick={() => setDraft({ ...draft, step: STEPS.indexOf(series) })}
                >
                  Change
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={finish} disabled={filled.length === 0}>
            Save {filled.length} {filled.length === 1 ? 'measurement' : 'measurements'}
          </button>
          <button type="button" className="btn-quiet" onClick={() => setDraft({ ...draft, step: STEPS.length - 1 })}>
            Back
          </button>
          <button type="button" className="btn-quiet text-rose-600 dark:text-rose-400" onClick={cancel}>
            Discard
          </button>
        </div>
      </Card>
    );
  }

  const series = STEPS[draft.step];
  return (
    <Step
      key={`${draft.step}-${units}`}
      series={series}
      index={draft.step}
      date={draft.date}
      value={draft.values[series]}
      last={entriesOf(data, series)[0]?.value}
      units={units}
      onBack={draft.step > 0 ? () => setDraft({ ...draft, step: draft.step - 1 }) : undefined}
      onNext={(value) => {
        const values = { ...draft.values };
        if (value === undefined) delete values[series];
        else values[series] = value;
        setDraft({ ...draft, values, step: draft.step + 1 });
      }}
      onCancel={cancel}
    />
  );
}

interface StepProps {
  series: SeriesId;
  index: number;
  date: string;
  value: number | undefined;
  last: number | undefined;
  units: 'metric' | 'imperial';
  onBack?: () => void;
  onNext: (value: number | undefined) => void;
  onCancel: () => void;
}

function Step({ series, index, date, value, last, units, onBack, onNext, onCancel }: StepProps) {
  const quantity = quantityOf(series);
  const prefill = value === undefined ? '' : String(Math.round(toDisplay(value, quantity, units) * 10) / 10);
  const [text, setText] = useState(prefill);
  const [error, setError] = useState<string | null>(null);
  const name = nameOf(series);
  const hint = series === 'weight' ? 'Same scale and time of day as usual.' : PARTS[series].hint;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = parseInput(text, quantity, units);
    if ('error' in parsed) setError(parsed.error);
    // An untouched value keeps its stored precision instead of the rounded display value.
    else onNext(value !== undefined && text === prefill ? value : parsed.value);
  };

  return (
    <Card>
      <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>{formatDay(date, 'long')}</span>
        <span>
          Step {index + 1} of {STEPS.length}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" aria-hidden="true">
        <div
          className="h-full rounded-full bg-violet-500"
          style={{ width: `${((index + 1) / STEPS.length) * 100}%` }}
        />
      </div>
      <form onSubmit={submit} noValidate className="mt-5">
        <label htmlFor="check-in-value" className="text-2xl font-semibold tracking-tight">
          {name}
        </label>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{hint}</p>
        <div className="mt-4 flex items-center gap-2">
          <input
            id="check-in-value"
            inputMode="decimal"
            autoComplete="off"
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby="check-in-last"
            className="input w-40 text-lg"
          />
          <span className="text-slate-600 dark:text-slate-300">{unitLabel(quantity, units)}</span>
        </div>
        <p id="check-in-last" className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {last === undefined ? 'First time measuring this.' : `Last time: ${formatValue(last, quantity, units)}`}
        </p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="submit" className="btn-primary">
            Next
          </button>
          <button type="button" className="btn-quiet" onClick={() => onNext(undefined)}>
            Skip
          </button>
          {onBack && (
            <button type="button" className="btn-quiet" onClick={onBack}>
              Back
            </button>
          )}
          <button type="button" className="btn-quiet ml-auto text-rose-600 dark:text-rose-400" onClick={onCancel}>
            Discard
          </button>
        </div>
      </form>
    </Card>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      {children}
    </div>
  );
}
