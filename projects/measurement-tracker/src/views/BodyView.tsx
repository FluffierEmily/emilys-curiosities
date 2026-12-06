import { useEffect, useRef } from 'react';
import { BodyFigure } from '../components/BodyFigure';
import { SeriesPanel } from '../components/SeriesPanel';
import { formatAgo } from '../data/dates';
import { PART_IDS, PARTS, type PartId } from '../data/parts';
import { seriesStatus, type SeriesStatus } from '../data/status';
import { entriesOf, useStore } from '../data/store';
import { formatValue } from '../data/units';

interface Props {
  selected: PartId | null;
  onSelect: (id: PartId | null) => void;
}

export function BodyView({ selected, onSelect }: Props) {
  const { data } = useStore();
  const panelRef = useRef<HTMLDivElement>(null);
  const status = Object.fromEntries(
    PART_IDS.map((id) => [id, seriesStatus(entriesOf(data, id), data.settings.dueAfterDays)]),
  ) as Record<PartId, SeriesStatus>;
  const dueCount = PART_IDS.filter((id) => status[id] === 'due').length;

  // On narrow screens the panel sits below the figure, so bring it into view when a part is chosen.
  useEffect(() => {
    if (selected && window.matchMedia?.('(max-width: 767px)').matches) {
      panelRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }
  }, [selected]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Tap a tape band to see its history or add a measurement.
          {dueCount > 0 && (
            <>
              {' '}
              <span className="font-medium text-amber-700 dark:text-amber-300">
                {dueCount} {dueCount === 1 ? 'part is' : 'parts are'} due.
              </span>
            </>
          )}
        </p>
        <BodyFigure status={status} selected={selected} onSelect={onSelect} />
        <Legend />
        <ul className="divide-y divide-slate-200 rounded-2xl bg-white ring-1 ring-slate-200 dark:divide-slate-800 dark:bg-slate-900 dark:ring-slate-800">
          {PART_IDS.map((id) => {
            const latest = entriesOf(data, id)[0];
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onSelect(id)}
                  aria-current={selected === id ? 'true' : undefined}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-slate-50 aria-[current]:bg-violet-50 dark:hover:bg-slate-800/60 dark:aria-[current]:bg-violet-500/10"
                >
                  <span className="flex-1 font-medium">{PARTS[id].name}</span>
                  {status[id] === 'due' && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                      ⏱ Due
                    </span>
                  )}
                  {latest ? (
                    <span className="text-right">
                      <span className="tabular-nums">{formatValue(latest.value, 'length', data.settings.units)}</span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">{formatAgo(latest.date)}</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">—</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div ref={panelRef} className="scroll-mt-4 md:sticky md:top-6 md:self-start">
        {selected ? (
          <>
            <button type="button" onClick={() => onSelect(null)} className="btn-quiet mb-2 -ml-2 md:hidden">
              ← Back to the figure
            </button>
            <SeriesPanel key={selected} series={selected} title={PARTS[selected].name} hint={PARTS[selected].hint} />
          </>
        ) : (
          <div className="hidden h-full place-items-center rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500 md:grid dark:border-slate-700 dark:text-slate-400">
            Choose a body part on the figure to see its history.
          </div>
        )}
      </div>
    </div>
  );
}

function Legend() {
  return (
    <ul
      className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300"
      aria-label="Legend"
    >
      <li className="flex items-center gap-1.5">
        <span className="h-1.5 w-5 rounded-full bg-violet-500" /> Measured
      </li>
      <li className="flex items-center gap-1.5">
        <span className="h-1.5 w-5 rounded-full bg-amber-400" /> Due
      </li>
      <li className="flex items-center gap-1.5">
        <span className="h-1.5 w-5 rounded-full border border-dashed border-slate-400" /> Not measured
      </li>
    </ul>
  );
}
