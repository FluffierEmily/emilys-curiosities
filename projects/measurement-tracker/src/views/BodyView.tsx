import { useRef } from 'react';
import { BodyFigure, type SeriesSummary } from '../components/BodyFigure';
import { SeriesPopover } from '../components/SeriesPopover';
import { UnitSwitch } from '../components/UnitSwitch';
import { SERIES_IDS, type SeriesId } from '../data/parts';
import { seriesStatus } from '../data/status';
import { entriesOf, useStore } from '../data/store';

interface Props {
  onSelect: (id: SeriesId) => void;
  /** The series to show in a popover beside the figure. On narrow screens the app shows a sheet instead. */
  popover: SeriesId | null;
  onClosePopover: () => void;
}

export function BodyView({ onSelect, popover, onClosePopover }: Props) {
  const figureRef = useRef<HTMLDivElement>(null);
  const { data } = useStore();
  const { units, dueAfterDays } = data.settings;
  const summary = Object.fromEntries(
    SERIES_IDS.map((id) => {
      const entries = entriesOf(data, id);
      return [id, { status: seriesStatus(entries, dueAfterDays), latest: entries[0] }];
    }),
  ) as Record<SeriesId, SeriesSummary>;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
      <BodyFigure
        summary={summary}
        units={units}
        onSelect={onSelect}
        corner={<UnitSwitch units={units} />}
        wrapperRef={figureRef}
        aside={
          popover && <SeriesPopover key={popover} series={popover} onClose={onClosePopover} figureRef={figureRef} />
        }
      />
      <Legend />
    </div>
  );
}

function Legend() {
  const swatch = 'size-3 rounded-[4px] border-[1.5px]';
  return (
    <ul
      className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300"
      aria-label="Legend"
    >
      <li className="flex items-center gap-1.5">
        <span className={`${swatch} border-violet-500 bg-violet-200 dark:bg-violet-500/30`} /> Measured
      </li>
      <li className="flex items-center gap-1.5">
        <span className={`${swatch} border-amber-500 bg-amber-100 dark:bg-amber-400/20`} /> Due again
      </li>
      <li className="flex items-center gap-1.5">
        <span className={`${swatch} border-slate-400 bg-slate-100 dark:border-slate-600 dark:bg-slate-800/60`} /> Not
        measured
      </li>
    </ul>
  );
}
