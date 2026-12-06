// The Dignity Guarantee page, assembled from its content files.
import { buildPage, type Layout, type PageContent } from '../landing/page';
import { actors, charts, flows, funding, headline, problems, reviews, sections, stressStats, trends, walkthrough } from './content';
import { flowNotes } from './flow-notes';
import { layout } from './map-layout';
import { plainDebate, systemRoutes } from './plain-debate';
import { policies, policyGlossary, policySources } from './policies';
import { stepQuestions } from './questions';
import { glossary, sources } from './sources';

/** Which layout each walkthrough step uses (presentation only). */
const layouts: Record<string, Layout> = {
  w1: 'feature',
  w2: 'right',
  w3: 'center',
  w4: 'left',
  w5: 'feature',
  w6: 'right',
  w7: 'left',
  w8: 'center',
  w9: 'feature',
  w10: 'summary',
};

export const dignityContent: PageContent = {
  title: 'The Dignity Guarantee',
  headline,
  sections,
  overview: {
    intro: 'What a modest, dignified life costs, how many households fall short today, and why cash alone can’t close the gap.',
    problems,
    trendsTitle: 'What today’s safety net leaves out',
    trends,
    chartsTitle: 'The guarantee in pictures',
    carouselLabel: 'Dignity Guarantee charts',
  },
  charts,
  carousel: ['budgets', 'schedule', 'costByPhase', 'buildout'],
  map: {
    intro:
      'Thirteen parts around one reservoir. Taxes on land and capital and a flat levy on all income fill the dignity account. It pays the cash floor through the payment rails, and pays for homes, health care, child care and everyday essentials. The homes come from a social-housing builder, held to no-slum rules and helped by a public building corps. Tap any card to look closer.',
    stressTest:
      'two independent reviews argued against this package for three rounds each. In the first (Claude Opus 5.5), 11 of 14 counterarguments were resolved and 3 are accepted as limits {{debateLog1}}. In the second (Claude Fable 5.2), 14 counterarguments raised 13 issues: 8 were resolved and 5 are accepted as limits {{debateLog2}}. Open any card and expand Counterarguments to read both.',
    stressStats,
    policyKey: { letter: 'N', label: 'N1–N13: the thirteen parts' },
    layout,
  },
  policies,
  actors,
  flows,
  flowNotes,
  groupLabel: {
    cash: 'Cash',
    housing: 'Housing',
    services: 'Services',
    rights: 'Rights',
    funding: 'Funding',
    guardrails: 'Guardrails',
    actor: 'Part of the system',
  },
  fundingNode: 'ACCOUNT',
  funding,
  // Exchanges aimed at the whole package ("SYSTEM") are also shown on their most relevant card.
  debate: { reviews, plain: plainDebate, routes: systemRoutes },
  walkthrough: {
    intro: 'The guarantee as a short story: what it covers, how the homes get built, who gets the full standard and when, how it is paid for, and its honest limits.',
    steps: walkthrough.map((w) => ({ ...w, questions: stepQuestions[w.id] })),
    layouts,
  },
  glossary: { ...glossary, ...policyGlossary },
  sources: { ...sources, ...policySources },
};

export const dignityPage = buildPage(dignityContent);
