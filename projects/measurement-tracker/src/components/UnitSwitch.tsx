import { updateSettings } from '../data/store';
import type { UnitSystem } from '../data/units';

const OPTIONS: { units: UnitSystem; label: string; title: string }[] = [
  { units: 'metric', label: 'cm', title: 'Metric: centimetres and kilograms' },
  { units: 'imperial', label: 'in', title: 'Imperial: inches and pounds' },
];

/** Changes only how values are shown and typed. Everything is stored in metric. */
export function UnitSwitch({ units }: { units: UnitSystem }) {
  return (
    <div
      role="radiogroup"
      aria-label="Units"
      className="inline-flex rounded-full bg-slate-200/70 p-0.5 text-sm font-semibold dark:bg-slate-800"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.units}
          type="button"
          role="radio"
          aria-checked={units === option.units}
          title={option.title}
          onClick={() => updateSettings({ units: option.units })}
          className="rounded-full px-3 py-1 text-slate-500 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:outline-none aria-checked:bg-white aria-checked:text-violet-700 aria-checked:shadow-sm dark:text-slate-400 dark:aria-checked:bg-slate-950 dark:aria-checked:text-violet-300"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
