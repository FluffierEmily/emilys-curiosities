// The page model: the content bundle the page supplies,
// the lookups derived from it, and the React context that hands it to the components.
// No facts live here; they are in dignity/.
import { createContext, useContext } from 'react';
import type { MapLayout } from './map-geometry';

/**
 * Rich text markup: [[termId]] or [[termId|shown text]] = glossary tooltip; {{sourceId}} = citation;
 * {{calc:calcId}} = a calculation marker, which opens a dialog that lays out how the figure before it was calculated.
 */
export type Rich = string;

export type Source = { label: string; url: string };
export type GlossaryEntry = { term: string; definition: string; source?: string };

/** One labelled figure. The label always comes first and stays with its figure. */
export type LabelledFigure = { label: string; value: string };
export type CalcInput = { label: string; source?: string; model?: string } & ({ value: string; parts?: never } | { parts: LabelledFigure[]; value?: never });

/**
 * How a figure was calculated. `kind` says what it is:
 * - `arithmetic`: arithmetic on published figures, each input with its own source;
 * - `model`: an output of the project's cost model, with what the model does, its driving assumptions and a link to the output line;
 * - `stated`: stated in the proposal without a derivation; the dialog says so and links to where it is stated.
 */
export type Calculation = {
  /** A plain title, such as "The full standard for a single adult". */
  title: string;
  /** The result as the page writes it, such as "$22,800 a year". */
  result: string;
  kind: 'arithmetic' | 'model' | 'stated';
  /**
   * Each input with its value, unit and own reference: a page source id or a model line id. An input that gives
   * several figures from one reference lists them as `parts`, each figure with its own label, never as a list of
   * labels followed by a list of figures.
   */
  inputs: CalcInput[];
  /** The arithmetic, one line per step, with the signs ×, ÷ and −. */
  steps: string[];
  /** Model outputs: what the model does, in one or two plain sentences. */
  method?: string;
  /** Model outputs: the assumptions that drive the result. */
  assumptions?: string[];
  /** Model outputs: the model line that prints the result. */
  output?: string;
  /** Model outputs: the code that computes it. */
  code?: string[];
  /** The figures as written in each text that carries this marker (checked by a test). */
  figures: string[];
  /** A short closing note, such as a rounding difference. */
  note?: string;
};

export type SectionId = 'overview' | 'diagram' | 'walkthrough';
export type Tone = 'blue' | 'green' | 'indigo';

/**
 * Problem tiles. `stat.label` may use [[term]] and {{calc:id}} markup but not citations; the stat's own source is cited after it.
 */
export type Problem = { id: string; title: string; body: Rich; stat: { value: string; label: Rich; source: string }; tone?: Tone; wide?: boolean };

// ---------- Charts ----------

/** `calc` names the calculation behind the values a chart plots, when they were calculated rather than quoted. */
type ChartBase = { title: string; source: string; takeaway?: Rich; calc?: string };

/** Piecewise-linear dollar schedules against income, with a picker for a few income levels. */
export type ScheduleChartSpec = ChartBase & {
  kind: 'schedule';
  xLabel: string;
  xMax: number;
  yMax: number;
  xTicks: number[];
  yTicks: number[];
  /** Income levels the reader can pick; each one is explained in `stopNotes`. */
  stops: number[];
  stopNotes: Record<number, string>;
  /** A series has no value outside its first and last point (shown as a dash in the readout). */
  series: { name: string; short: string; tone: Tone | 'slate'; dash?: boolean; points: [number, number][] }[];
  /** Dashed vertical markers; `anchor: 'end'` puts the label left of the line. */
  markers: { x: number; label: string; anchor?: 'start' | 'end' }[];
};

/** Fills for stacked charts: the page's three tones, each in a deep and a soft shade, plus slate. */
export type StackTone = 'blue' | 'blueSoft' | 'green' | 'greenSoft' | 'indigo' | 'indigoSoft' | 'slate';

/** Horizontal stacked bars, one row per label; `total` is shown after the bar. */
export type StackChartSpec = ChartBase & {
  kind: 'stack';
  unit: string;
  max: number;
  series: { name: string; tone: StackTone }[];
  rows: { label: string; values: number[]; total: string; strong?: boolean; gapBefore?: boolean }[];
};

/** Vertical stacked columns over time, with a label above each column and a table to expand. */
export type ColumnChartSpec = ChartBase & {
  kind: 'columns';
  unit: string;
  max: number;
  ticks: number[];
  tickFormat: (v: number) => string;
  /** Each column's name; a second line may follow a newline. */
  columns: string[];
  series: { name: string; tone: StackTone; values: number[] }[];
  /** Label above each column (empty for none). */
  tops: string[];
  xLabel: string;
  /** Columns drawn paler, such as a case that is not funded. */
  muted?: number[];
  /** Dashed horizontal lines, such as a target, labelled in a gutter on the right; a newline breaks a label. */
  refs?: { value: number; label: string }[];
  /** The drawing's height in viewBox units (default 260); a question card's chart is shorter. */
  height?: number;
};

/**
 * Fills for bar charts: the page's three tones, slate for a reference row, and red,
 * which only a chart on an unsolved question card may use, for the one series that shows what is unsolved.
 */
export type BarTone = 'blue' | 'green' | 'indigo' | 'slate' | 'red';

/** One bar: a value, or a range drawn from its low to its high end. `display` is the label shown after the bar. */
export type BarRow = { label: string; value: number | [number, number]; display: string; tone?: BarTone };

/**
 * Horizontal bars with a value label on each, for a few magnitudes side by side.
 * Values below zero are drawn to the left of a zero line, so a deficit reads by position and sign.
 * Rows may sit in labelled groups (such as launch and year 15).
 */
export type BarChartSpec = ChartBase & {
  kind: 'bars';
  /** What the values measure, with the unit. */
  unit: string;
  /** The axis runs from `min` (default 0) to `max`. */
  min?: number;
  max: number;
  /** A group may measure something else (its label names the unit), so it may set its own scale: never one axis for two measures. */
  groups: { label?: string; min?: number; max?: number; rows: BarRow[] }[];
  /** A dashed vertical line across the bars, such as a threshold, with its label. */
  marker?: { value: number; label: string; tone?: 'slate' | 'red' };
  /** A legend for the tones, when tone carries meaning. */
  legend?: { name: string; tone: BarTone }[];
  /** Short row labels sit beside their bars at every width, in a column this wide (CSS); otherwise a phone puts each label above its bar. */
  labelWidth?: string;
};

export type ChartSpec = ScheduleChartSpec | StackChartSpec | ColumnChartSpec | BarChartSpec;

/** The funding table: one row per source, one column per phase. */
export type FundingTable = {
  note: string;
  source: string;
  columns: string[];
  rows: { label: string; values: string[] }[];
  total: { label: string; values: string[] };
  /** The closing green row, such as the amount per adult. */
  highlight: { label: string; values: string[] };
  /** The calculation behind the table's values. */
  calc?: string;
};

// ---------- The package ----------

export type Policy = {
  id: string;
  name: string;
  tagline: string;
  group: string;
  design: Rich[];
  why: Rich[];
  alternatives: Rich[];
  risks: Rich[];
  /** Extra accordions shown after "What it does", such as worked examples. */
  more?: { title: string; items: Rich[] }[];
};

export type Glyph = 'reservoir' | 'home';

/** Non-policy nodes in the map. */
export type Actor = { id: string; name: string; tagline: string; why: Rich[]; glyph: Glyph; kicker?: string };

export type FlowKind = 'money' | 'rule' | 'goods';
export type Flow = { from: string; to: string; label: string; kind: FlowKind };

// ---------- Counterarguments ----------

export type Evidence = { claim: string; url?: string };

export type RawExchange = {
  round: number;
  objection: { id: string; targets: string[]; severity: string; title: string; argument: string; evidence?: Evidence[] };
  response: { type: 'fix' | 'rebuttal' | 'concession'; title: string; response: string; evidence?: Evidence[] } | null;
  finalStatus: string;
};

export type DebatePair = {
  id: string;
  /** Index into the page's debate.reviews. */
  review: number;
  round: number;
  severity: string;
  objection: string;
  argument: string;
  answerType: 'fix' | 'rebuttal' | 'concession';
  answerTitle: string;
  answer: string;
  status: string;
  evidence: Evidence[];
};

export type PlainExchange = {
  /** A short plain title shown in the collapsed row. Plain text: it sits inside a <summary>, so no markup. */
  title: string;
  objection: Rich;
  answer: Rich;
};

// ---------- Walkthrough ----------

export type Visual =
  | 'budget'
  | 'split'
  | 'households'
  | 'home'
  | 'factory'
  | 'estate'
  | 'care'
  | 'tiers'
  | 'paying'
  | 'corps'
  | 'health'
  | 'rails'
  | 'reserve';

export type Layout = 'left' | 'right' | 'center' | 'feature' | 'summary';

/**
 * A hard question about a step, shown straight after it. `verdict` is the one-line answer and `answer` the reasoning.
 * `unsolved` marks a criticism the proposal does not solve and that threatens whether the plan can be built or can last.
 * `chart` names a small chart in the page's charts, shown after the answer where a graph helps.
 */
export type Question = { question: string; verdict: string; answer: Rich; unsolved?: boolean; chart?: string };

export type Step = {
  id: string;
  title: string;
  body: Rich;
  visual: Visual;
  /** Map nodes the step links to. */
  policies: string[];
  chart?: string;
  /** Show the funding table with this step (summary and feature layouts). */
  funding?: boolean;
  /** A short list shown with this step (summary layout). */
  points?: { title: string; items: Rich[] };
  /** Show the page's timeline of phases with this step. */
  timeline?: boolean;
  /** Hard questions about this step, shown after it in order. */
  questions?: Question[];
};

/** One phase on the timeline. `pending` marks a phase with no date, one that waits for funding. */
export type Phase = { when: string; title: string; starts: Rich[]; taxes?: Rich; pending?: boolean };

/** The plan's timeline: the phases in order, then the rules that run in every phase. */
export type Timeline = { title: string; phases: Phase[]; rules: { title: string; items: Rich[] } };

/** Everything the page shows. The landing components render it. */
export type PageContent = {
  /** The page's h1, shown as the pill above the headline. */
  title: string;
  /** The hero: its first sentence is the big line, the rest the paragraph under it. */
  headline: Rich;
  /** Page sections, in scroll order. Each one is a checkpoint in the progress nav. */
  sections: readonly { id: SectionId; label: string }[];
  overview: { intro: string; problems: Problem[]; trendsTitle: string; trends: Rich[]; chartsTitle: string; carouselLabel: string };
  charts: Record<string, ChartSpec>;
  /** The chart carousel in the overview, in slide order. */
  carousel: string[];
  map: {
    intro: string;
    /** One plain sentence saying the map is optional, shown before the link that skips it. */
    optional: string;
    /** The stress-test note above the map; shown after a bold "How we stress-tested it:". */
    stressTest: Rich;
    /** Stress-test totals as rows of small figures, one row per review, each row with its source. */
    stressStats?: { label: string; source: string; stats: { value: string; label: string }[] }[];
    /** The badge letter of the policy cards and the legend line for them. */
    policyKey: { letter: string; label: string };
    layout: MapLayout;
  };
  policies: Policy[];
  actors: Actor[];
  /** Money and influence flows between map nodes. */
  flows: Flow[];
  /** One plain sentence per map arrow, keyed `${from}>${to}`. */
  flowNotes: Record<string, string>;
  groupLabel: Record<string, string>;
  /** The node whose dialog shows the funding table. */
  fundingNode: string;
  funding: FundingTable;
  debate: {
    /** One entry per stress test. With more than one, dialogs group counterarguments under each review's label. */
    reviews: { label: string; exchanges: RawExchange[] }[];
    plain: Record<string, PlainExchange>;
    /** Extra nodes per exchange id: where an exchange aimed at "SYSTEM" is also shown. */
    routes?: Record<string, string[]>;
  };
  /** `note` is the paragraph under the walkthrough heading: how to read the steps and their question cards. */
  walkthrough: { intro: string; note: Rich; steps: Step[]; layouts: Record<string, Layout> };
  /** Shown with the step whose `timeline` is set. */
  timeline: Timeline;
  glossary: Record<string, GlossaryEntry>;
  sources: Record<string, Source>;
  /** Calculations behind figures, opened from {{calc:id}} markers and from charts and tables that name one. */
  calculations: Record<string, Calculation>;
  /** Line-accurate links into the cost model's files, used by calculations. */
  modelLines: Record<string, Source>;
};

// ---------- Derived lookups ----------

export type Segment =
  | { kind: 'text'; text: string }
  | { kind: 'term'; id: string; text: string }
  | { kind: 'cite'; id: string }
  | { kind: 'calc'; id: string };

/** Splits rich text into plain text, glossary terms, citations and calculation markers. */
export function parseRich(rich: Rich, glossary: Record<string, GlossaryEntry>): Segment[] {
  const out: Segment[] = [];
  const re = /\[\[([a-zA-Z]+)(?:\|([^\]]+))?\]\]|\{\{(calc:)?([a-zA-Z0-9]+)\}\}/g;
  let last = 0;
  for (const m of rich.matchAll(re)) {
    if (m.index > last) out.push({ kind: 'text', text: rich.slice(last, m.index) });
    if (m[1]) out.push({ kind: 'term', id: m[1], text: m[2] ?? glossary[m[1]]?.term ?? m[1] });
    else if (m[3]) out.push({ kind: 'calc', id: m[4] });
    else out.push({ kind: 'cite', id: m[4] });
    last = m.index + m[0].length;
  }
  if (last < rich.length) out.push({ kind: 'text', text: rich.slice(last) });
  return out;
}

export type NodeView = { id: string; name: string; tagline: string; kicker: string; policy?: Policy; actor?: Actor; why: Rich[] };

export type Page = PageContent & {
  parse: (rich: Rich) => Segment[];
  /** Every source cited anywhere on the page: numbered citations in reading order, then the rest. */
  citedSources: string[];
  sourceNumber: (id: string) => number;
  chartTakeaway: (k: string) => Rich | undefined;
  nodeView: (id: string) => NodeView;
  nodeName: (id: string) => string;
  isPolicy: (id: string) => boolean;
  flowsFor: (id: string) => { incoming: Flow[]; outgoing: Flow[] };
  /** Counterargument/answer pairs for a map node. */
  debateFor: (id: string) => DebatePair[];
  /** All rich text on the page, in reading order (for checks). */
  readingOrder: (Rich | { cite: string })[];
};

export function buildPage(c: PageContent): Page {
  const parse = (rich: Rich) => parseRich(rich, c.glossary);
  const chartTakeaway = (k: string) => c.charts[k]?.takeaway;

  /**
   * Rich text in the order the page renders it, so citation bubbles count up as you read:
   * hero, problem tiles (stat label and its source, then the body), trends, carousel takeaways,
   * the map's notes, the walkthrough's note, walkthrough steps (body, its chart, its points, its timeline, its questions),
   * and last the dialog content.
   */
  const timelineText = [
    ...c.timeline.phases.flatMap((ph) => [...ph.starts, ...(ph.taxes ? [ph.taxes] : [])]),
    ...c.timeline.rules.items,
  ];
  const readingOrder: (Rich | { cite: string })[] = [
    c.headline,
    ...c.overview.problems.flatMap((p) => [p.stat.label, { cite: p.stat.source }, p.body]),
    ...c.overview.trends,
    ...c.carousel.flatMap((k) => chartTakeaway(k) ?? []),
    c.map.stressTest,
    ...(c.map.stressStats ?? []).map((row) => ({ cite: row.source })),
    c.walkthrough.note,
    ...c.walkthrough.steps.flatMap((w) => [
      w.body,
      ...(w.chart ? (chartTakeaway(w.chart) ?? []) : []),
      ...(w.points?.items ?? []),
      ...(w.timeline ? timelineText : []),
      ...(w.questions ?? []).flatMap((q) => [q.answer, ...(q.chart ? (chartTakeaway(q.chart) ?? []) : [])]),
    ]),
    ...c.policies.flatMap((p) => [...p.design, ...(p.more ?? []).flatMap((m) => m.items), ...p.why, ...p.alternatives, ...p.risks]),
    ...c.actors.flatMap((a) => a.why),
    ...Object.values(c.debate.plain).flatMap((d) => [d.objection, d.answer]),
  ];

  const ordered: string[] = [];
  const addSource = (id: string) => {
    if (!ordered.includes(id)) ordered.push(id);
  };
  // Numbered bubbles first, in reading order.
  for (const r of readingOrder) {
    if (typeof r !== 'string') addSource(r.cite);
    else for (const s of parse(r)) if (s.kind === 'cite') addSource(s.id);
  }
  // Then sources only named in tooltips and under charts, which carry no number.
  for (const r of readingOrder) {
    if (typeof r !== 'string') continue;
    for (const s of parse(r)) {
      const g = s.kind === 'term' ? c.glossary[s.id]?.source : undefined;
      if (g) addSource(g);
    }
  }
  for (const ch of Object.values(c.charts)) addSource(ch.source);
  addSource(c.funding.source);
  // Then the sources only named inside calculation dialogs.
  for (const calc of Object.values(c.calculations)) for (const i of calc.inputs) if (i.source) addSource(i.source);

  const nodeView = (id: string): NodeView => {
    const policy = c.policies.find((p) => p.id === id);
    if (policy) return { id, name: policy.name, tagline: policy.tagline, kicker: c.groupLabel[policy.group], policy, why: policy.why };
    const actor = c.actors.find((a) => a.id === id)!;
    return { id, name: actor.name, tagline: actor.tagline, kicker: actor.kicker ?? 'The economy', actor, why: actor.why };
  };

  const debateFor = (node: string): DebatePair[] => {
    return c.debate.reviews.flatMap(({ exchanges }, review) =>
      exchanges
      .filter((ex) => (ex.objection.targets.includes(node) || c.debate.routes?.[ex.objection.id]?.includes(node)) && ex.response)
      .map((ex) => ({
        id: ex.objection.id,
        review,
        round: ex.round,
        severity: ex.objection.severity,
        objection: ex.objection.title,
        argument: ex.objection.argument,
        answerType: ex.response!.type,
        answerTitle: ex.response!.title,
        answer: ex.response!.response,
        status: ex.finalStatus,
        evidence: [...(ex.objection.evidence ?? []), ...(ex.response!.evidence ?? [])],
      })),
    );
  };

  return {
    ...c,
    parse,
    citedSources: ordered,
    sourceNumber: (id) => ordered.indexOf(id) + 1,
    chartTakeaway,
    nodeView,
    nodeName: (id) => nodeView(id).name,
    isPolicy: (id) => c.policies.some((p) => p.id === id),
    flowsFor: (id) => ({ incoming: c.flows.filter((f) => f.to === id), outgoing: c.flows.filter((f) => f.from === id) }),
    debateFor,
    readingOrder,
  };
}

export const PageContext = createContext<Page | null>(null);

/** The page being rendered. Every landing component reads its content from here. */
export function usePage(): Page {
  const page = useContext(PageContext);
  if (!page) throw new Error('usePage needs a <PageContext> provider (see Landing).');
  return page;
}

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
}
