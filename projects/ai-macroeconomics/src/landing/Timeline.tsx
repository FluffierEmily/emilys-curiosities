// The plan's timeline, shown inside its walkthrough step: the phases in order on a vertical rail, each with what
// starts and the taxes that start, then the rules that run in every phase. Dated phases sit on a solid green rail;
// the phase that waits for funding has a dashed indigo one. Plain HTML, so it reads at any width and to a screen reader.
import { usePage } from './page';
import { RichList, RichText } from './Rich';

export function Timeline() {
  const { title, phases, rules } = usePage().timeline;
  return (
    <div className="rounded-[22px] bg-[#f5f5f7] p-5 sm:p-8">
      <h4 className="mb-6 text-[1.2rem] font-semibold text-[#1d1d1f]">{title}</h4>
      <ol aria-label="Phases of the plan" className="ml-2.5">
        {phases.map((ph) => (
          <li
            key={ph.when}
            data-phase={ph.when}
            className={`relative border-l-2 pb-8 pl-6 last:pb-1 sm:pl-8 ${ph.pending ? 'border-dashed border-indigo-300' : 'border-green-500/45'}`}
          >
            <span
              aria-hidden
              className={`absolute top-0.5 -left-[11px] h-5 w-5 rounded-full border-[3px] bg-white ${ph.pending ? 'border-dashed border-indigo-500' : 'border-green-500'}`}
            />
            <h5 className="leading-snug">
              <span className={`block text-[0.85rem] font-semibold ${ph.pending ? 'text-indigo-600' : 'text-green-600'}`}>{ph.when}</span>
              <span className="text-[1.15rem] font-semibold tracking-[-0.015em] text-[#1d1d1f]">{ph.title}</span>
            </h5>
            <div className="mt-3 text-[0.98rem] text-[#424245]">
              <RichList items={ph.starts} marker={ph.pending ? 'bg-indigo-400' : 'bg-green-500'} />
              {ph.taxes && (
                <p className="mt-3 rounded-2xl bg-white px-4 py-3 leading-relaxed">
                  <span className="font-semibold text-[#1d1d1f]">Taxes: </span>
                  <RichText text={ph.taxes} />
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8 rounded-[18px] bg-white p-5 sm:p-6">
        <h5 className="mb-4 text-[1.1rem] font-semibold text-[#1d1d1f]">{rules.title}</h5>
        <div className="text-[0.98rem] text-[#424245]">
          <RichList items={rules.items} marker="bg-blue-500" />
        </div>
      </div>
    </div>
  );
}
