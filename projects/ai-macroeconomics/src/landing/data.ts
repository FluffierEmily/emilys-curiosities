// derived lookups over the shared content. No new facts live here.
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

const allRich: Rich[] = [
  headline,
  ...problems.map((p) => p.body),
  ...observedTrends,
  ...policies.flatMap((p) => [...p.design, ...p.why, ...p.alternatives, ...p.risks]),
  ...actors.flatMap((a) => a.why),
  ...walkthrough.map((w) => w.body),
];

const ordered: SourceId[] = [];
const addSource = (id: SourceId) => {
  if (!ordered.includes(id)) ordered.push(id);
};
for (const p of problems) {
  for (const s of parseRich(p.body)) if (s.kind === 'cite') addSource(s.id);
  addSource(p.stat.source);
}
for (const r of allRich) {
  for (const s of parseRich(r)) {
    if (s.kind === 'cite') addSource(s.id);
    if (s.kind === 'term') {
      const g = glossary[s.id]?.source;
      if (g) addSource(g);
    }
  }
}
for (const c of Object.values(charts)) addSource(c.source);
addSource(funding.source);

/** Every source cited anywhere on the page, in first-appearance order. */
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

/** The landscape role each node plays on the map (UI wording only). */
export const mapRole: Record<NodeId, string> = {
  P1: 'Fountain',
  P2: 'Spring',
  P3: 'Spring',
  P4: 'Lighthouse',
  P5: 'Spring',
  P6: 'Windmill',
  P7: 'Spring',
  P8: 'Bridge',
  P9: 'Wall',
  ACCOUNT: 'Lake',
  HOUSEHOLDS: 'Village',
  FIRMS: 'Market town',
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
}
