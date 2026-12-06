import { useId, useState, type FormEvent } from 'react';
import { today } from '../data/dates';
import { parseInput, toDisplay, unitLabel, type Quantity, type UnitSystem } from '../data/units';

interface Props {
  label: string;
  quantity: Quantity;
  units: UnitSystem;
  /** Initial values, for editing an existing entry. Value is metric. */
  initial?: { date: string; value: number };
  submitLabel?: string;
  onSubmit: (date: string, metricValue: number) => void;
  onCancel?: () => void;
}

/** A value and a date. Typed in the display unit, handed back in metric. */
export function EntryForm({ label, quantity, units, initial, submitLabel = 'Save', onSubmit, onCancel }: Props) {
  const id = useId();
  const [date, setDate] = useState(initial?.date ?? today());
  const prefill = initial ? String(Math.round(toDisplay(initial.value, quantity, units) * 10) / 10) : '';
  const [text, setText] = useState(prefill);
  const [error, setError] = useState<string | null>(null);
  const unit = unitLabel(quantity, units);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = parseInput(text, quantity, units);
    if ('error' in parsed) {
      setError(parsed.error);
      return;
    }
    // An untouched value keeps its stored precision instead of the rounded display value.
    onSubmit(date || today(), initial && text === prefill ? initial.value : parsed.value);
    setError(null);
    if (!initial) setText('');
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-wrap items-end gap-2">
      <label className="flex min-w-28 flex-1 flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
        {label} ({unit})
        <input
          id={`${id}-value`}
          inputMode="decimal"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="input"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
        Date
        <input
          type="date"
          value={date}
          max={today()}
          onChange={(event) => setDate(event.target.value)}
          className="input"
        />
      </label>
      <button type="submit" className="btn-primary">
        {submitLabel}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} className="btn-quiet">
          Cancel
        </button>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="w-full text-sm text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </form>
  );
}
