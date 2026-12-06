// The walkthrough: one step per large card, centred, with its illustration, chart, funding table, short list or
// timeline below the text. The hard questions about a step follow it, each on a card of its own. A floating dot pager follows the reader through the steps.
// The steps carry the whole proposal on their own: the "Read the details" links open the map's dialogs as an optional extra.
import { ChartCard, FundingTable } from './Charts';
import { Illustration } from './Illustrations';
import { scrollToSection, usePage, type Question } from './page';
import { RichList, RichText } from './Rich';
import { stepId, type Progress } from './scroll';
import { Timeline } from './Timeline';

const panel = 'rounded-[22px] bg-[#f5f5f7]';

export function Walkthrough({ onOpen }: { onOpen: (id: string) => void }) {
  const { walkthrough, isPolicy, nodeName } = usePage();
  const { steps } = walkthrough;
  return (
    <ol className="mt-12 space-y-5" aria-label="Policy walkthrough">
      {steps.map((s, i) => (
        <li key={s.id} id={stepId(i)} data-step tabIndex={-1} className="scroll-mt-20 space-y-5 outline-none">
          <article data-reveal className="rounded-[28px] bg-white px-5 py-14 sm:px-14 sm:py-20">
            <div className="mx-auto max-w-3xl">
              <header className="text-center">
                <p className="text-[0.9rem] font-semibold text-green-600">
                  Step {i + 1} of {steps.length}
                </p>
                <h3 className="mt-3 text-[2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-[#1d1d1f] sm:text-[3rem]">{s.title}</h3>
              </header>
              <p className="mt-7 text-[1.08rem] leading-relaxed text-[#424245] sm:text-[1.2rem]">
                <RichText text={s.body} />
              </p>
              <div className={`${panel} mx-auto mt-10 max-w-md overflow-hidden p-2`}>
                <Illustration visual={s.visual} />
              </div>
              {s.chart && (
                <div className={`${panel} mt-10 p-4 sm:p-7`}>
                  <ChartCard k={s.chart} compact />
                </div>
              )}
              {s.funding && (
                <div className={`${panel} mt-10 p-3 sm:p-7`}>
                  <h4 className="mb-3 text-[1.2rem] font-semibold text-[#1d1d1f]">Where the money comes from</h4>
                  <FundingTable />
                </div>
              )}
              {s.points && (
                <div className={`${panel} mt-10 p-6 sm:p-8`}>
                  <h4 className="mb-4 text-[1.2rem] font-semibold text-[#1d1d1f]">{s.points.title}</h4>
                  <RichList items={s.points.items} marker="bg-green-500" />
                </div>
              )}
              {s.timeline && (
                <div className="mt-10">
                  <Timeline />
                </div>
              )}
              {s.policies.length > 0 && (
                <div className="mt-9 text-center">
                  <p className="text-[0.85rem] text-[#6e6e73]">Read the details</p>
                  <p className="mt-1 flex flex-wrap justify-center gap-x-6 gap-y-1 text-[1.02rem]">
                    {s.policies.map((id) => (
                      <button key={id} type="button" onClick={() => onOpen(id)} className="min-h-10 text-blue-600 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600">
                        {isPolicy(id) ? `${id} ` : ''}
                        {nodeName(id)} <span aria-hidden>›</span>
                      </button>
                    ))}
                  </p>
                </div>
              )}
            </div>
          </article>
          {s.questions?.map((q) => (
            <QuestionCard key={q.question} q={q} />
          ))}
        </li>
      ))}
    </ol>
  );
}

/**
 * A hard question about the step above it, then the answer: the question in near-black, the one-line verdict in grey.
 * A criticism the proposal does not solve, and that threatens the plan, is flagged in red.
 */
function QuestionCard({ q }: { q: Question }) {
  return (
    <section data-reveal data-unsolved={q.unsolved || undefined} className={`rounded-[28px] px-5 py-10 sm:px-14 sm:py-14 ${q.unsolved ? 'bg-[#fff2f1] ring-1 ring-[#ffb8b3]' : 'bg-white'}`}>
      <div className="mx-auto max-w-3xl">
        {q.unsolved && (
          <p className="mb-3 flex items-center gap-2 text-[0.9rem] font-semibold text-[#c4001a]">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-[#e30000]" />
            Not solved. This threatens the plan.
          </p>
        )}
        <h4 className="text-[1.45rem] leading-tight font-semibold tracking-[-0.022em] text-balance sm:text-[1.9rem]">
          <span className={q.unsolved ? 'text-[#c4001a]' : 'text-[#1d1d1f]'}>{q.question}</span> <span className="text-[#6e6e73]">{q.verdict}</span>
        </h4>
        <p className="mt-5 text-[1.05rem] leading-relaxed text-[#424245]">
          <RichText text={q.answer} />
        </p>
        {/* A small graph follows the answer where a comparison of magnitudes carries it. On a red card it sits on white. */}
        {q.chart && (
          <div data-question-chart className={`mt-6 rounded-[22px] p-4 sm:p-6 ${q.unsolved ? 'bg-white/80' : 'bg-[#f5f5f7]'}`}>
            <ChartCard k={q.chart} compact />
          </div>
        )}
      </div>
    </section>
  );
}

/** The floating dot pager: shown while the walkthrough is on screen; the current step's dot stretches. */
export function StepPager({ p, show }: { p: Progress; show: boolean }) {
  const { steps } = usePage().walkthrough;
  return (
    <nav
      aria-label="Walkthrough steps"
      aria-hidden={!show}
      className={`fixed bottom-4 left-1/2 z-[600] -translate-x-1/2 rounded-full bg-[#e8e8ed]/85 px-2 py-1 backdrop-blur-xl transition-all duration-500 ${show ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
    >
      <ol className="flex items-center">
        {steps.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              aria-label={`Step ${i + 1}: ${s.title}`}
              aria-current={p.step === i ? 'step' : undefined}
              tabIndex={show ? 0 : -1}
              onClick={() => scrollToSection(stepId(i))}
              className="grid h-9 w-6 place-items-center focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-7"
            >
              <span className={`block h-2 rounded-full transition-all duration-300 ${p.step === i ? 'w-6 bg-[#1d1d1f]' : i < p.step ? 'w-2 bg-[#1d1d1f]/55' : 'w-2 bg-[#1d1d1f]/25'}`} />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
