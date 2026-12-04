// Derived lookups over the shared content. No new facts live here.
import {
  actors,
  charts,
  flows,
  funding,
  glossary,
  headline,
  observedTrends,
  parseRich,
  policies,
  problems,
  walkthrough,
  type Group,
  type NodeId,
  type Policy,
  type Rich,
  type SourceId,
} from './content';
import { plainDebate } from './plain-debate';

/** The chart carousel in the overview, in slide order. */
export const carouselCharts: (keyof typeof charts)[] = ['laborShare', 'moneyCapacity', 'inflationIncidence', 'relativePrices', 'genericCompetition'];

/** A chart's one-line takeaway, if it has one. */
export const chartTakeaway = (k: keyof typeof charts): Rich | undefined => (charts[k] as { takeaway?: Rich }).takeaway;

/**
 * Rich text in the order the page renders it, so citation bubbles count up as you read:
 * hero, problem tiles (stat label and its source, then the body), trends, carousel takeaways,
 * walkthrough steps (body, then its chart), and last the dialog content.
 */
const readingOrder: (Rich | { cite: SourceId })[] = [
  headline,
  ...problems.flatMap((p) => [p.stat.label, { cite: p.stat.source }, p.body]),
  ...observedTrends,
  ...carouselCharts.flatMap((k) => chartTakeaway(k) ?? []),
  ...walkthrough.flatMap((w) => [w.body, ...(w.chart ? (chartTakeaway(w.chart) ?? []) : [])]),
  ...policies.flatMap((p) => [...p.design, ...p.why, ...p.alternatives, ...p.risks]),
  ...actors.flatMap((a) => a.why),
  ...Object.values(plainDebate).flatMap((d) => [d.objection, d.answer]),
];

const ordered: SourceId[] = [];
const addSource = (id: SourceId) => {
  if (!ordered.includes(id)) ordered.push(id);
};
// Numbered bubbles first, in reading order.
for (const r of readingOrder) {
  if (typeof r !== 'string') addSource(r.cite);
  else for (const s of parseRich(r)) if (s.kind === 'cite') addSource(s.id);
}
// Then sources only named in tooltips and under charts, which carry no number.
for (const r of readingOrder) {
  if (typeof r !== 'string') continue;
  for (const s of parseRich(r)) {
    const g = s.kind === 'term' ? glossary[s.id]?.source : undefined;
    if (g) addSource(g);
  }
}
for (const c of Object.values(charts)) addSource(c.source);
addSource(funding.source);

/** Every source cited anywhere on the page: numbered citations in reading order, then the rest. */
export const citedSources: SourceId[] = ordered;
export const sourceNumber = (id: SourceId) => ordered.indexOf(id) + 1;

export type NodeView = {
  id: NodeId;
  name: string;
  tagline: string;
  policy?: Policy;
  why: Rich[];
};

export function nodeView(id: NodeId): NodeView {
  const policy = policies.find((p) => p.id === id);
  if (policy) return { id, name: policy.name, tagline: policy.tagline, policy, why: policy.why };
  const actor = actors.find((a) => a.id === id)!;
  return { id, name: actor.name, tagline: actor.tagline, why: actor.why };
}

export const nodeName = (id: NodeId) => nodeView(id).name;

export const flowsFor = (id: NodeId) => ({
  incoming: flows.filter((f) => f.to === id),
  outgoing: flows.filter((f) => f.from === id),
});

export const groupLabel: Record<Group, string> = {
  income: 'Income',
  funding: 'Funding',
  prices: 'Prices',
  scarcity: 'Scarcity',
  fairness: 'Tax fairness',
  transition: 'Transition',
  guardrails: 'Guardrails',
  actor: 'Part of the economy',
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
}
