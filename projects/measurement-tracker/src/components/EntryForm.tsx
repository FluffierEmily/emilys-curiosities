import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { formatDay, today } from '../data/dates';
import { parseInput, toDisplay, unitLabel, type Quantity, type UnitSystem } from '../data/units';
import { CheckIcon, CloseIcon } from './icons';

interface Props {
  /** Names the value field for screen readers, such as "Waist". */
  label: string;
  quantity: Quantity;
  units: UnitSystem;
  /** Initial values, for editing an existing entry. Value is metric. */
  initial?: { date: string; value: number };
  onSubmit: (date: string, metricValue: number) => void;
  onCancel: () => void;
}

/** A value and a date with ✓ and ✗. Typed in the display unit, handed back in metric. */
export function EntryForm({ label, quantity, units, initial, onSubmit, onCancel }: Props) {
  const id = useId();
  const dateRef = useRef<HTMLInputElement>(null);
  const [date, setDate] = useState(initial?.date ?? today());
  const prefill = initial ? String(Math.round(toDisplay(initial.value, quantity, units) * 10) / 10) : '';
  const [text, setText] = useState(prefill);
  const [error, setError] = useState<string | null>(null);
  const unit = unitLabel(quantity, units);
  const dateText = date === today() ? 'today' : formatDay(date, 'long');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = parseInput(text, quantity, units);
    if ('error' in parsed) {
      setError(parsed.error);
      return;
    }
    // An untouched value keeps its stored precision instead of the rounded display value.
    onSubmit(date || today(), initial && text === prefill ? initial.value : parsed.value);
  };

  // Escape cancels the edit only, not the popover or sheet around it.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    onCancel();
  };

  const pickDate = () => {
    const input = dateRef.current;
    if (!input) return;
    try {
      input.showPicker();
    } catch {
      input.focus();
    }
  };

  return (
    <form onSubmit={submit} onKeyDown={onKeyDown} noValidate className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1.5">
        <input
          inputMode="decimal"
          autoComplete="off"
          autoFocus
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label={`${label} (${unit})`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="input w-24"
        />
        <span className="text-sm text-slate-500 dark:text-slate-400">{unit}</span>
      </span>
      {/* The native date field can't say "today", so a button shows the date and opens its picker. */}
      <span className="relative">
        <button type="button" onClick={pickDate} aria-label={`Date: ${dateText}`} className="btn-quiet">
          {dateText}
        </button>
        <input
          ref={dateRef}
          type="date"
          value={date}
          max={today()}
          onChange={(event) => setDate(event.target.value)}
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0"
        />
      </span>
      <span className="ml-auto flex gap-1">
        <button
          type="submit"
          aria-label="Save"
          title="Save"
          className="btn-icon text-emerald-600 dark:text-emerald-400"
        >
          <CheckIcon />
        </button>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel"
          title="Cancel"
          className="btn-icon text-rose-600 dark:text-rose-400"
        >
          <CloseIcon />
        </button>
      </span>
      {error && (
        <p id={`${id}-error`} role="alert" className="w-full text-sm text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </form>
  );
}
