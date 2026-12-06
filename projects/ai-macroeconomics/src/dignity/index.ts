// The Dignity Guarantee page, assembled from its content files.
import { buildPage, type Layout, type PageContent } from '../landing/page';
import { calculations } from './calculations';
import { actors, charts, flows, funding, headline, problems, reviews, sections, stressStats, timeline, trends, walkthrough, walkthroughNote } from './content';
import { flowNotes } from './flow-notes';
import { layout } from './map-layout';
import { modelLines } from './model-lines';
import { plainDebate, systemRoutes } from './plain-debate';
import { policies, policyGlossary, policySources } from './policies';
import { questionCharts } from './question-charts';
import { stepQuestions } from './questions';
import { glossary, sources } from './sources';

/** Which layout each walkthrough step uses (presentation only). */
const layouts: Record<string, Layout> = {
  cost: 'feature',
  split: 'right',
  floor: 'center',
  home: 'left',
  build: 'feature',
  corps: 'right',
  slums: 'right',
  health: 'left',
  care: 'left',
  delivery: 'center',
  taxes: 'feature',
  balance: 'feature',
  when: 'summary',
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
  // The steps' charts and the question cards' smaller ones share one table of charts.
  charts: { ...charts, ...questionCharts },
  carousel: ['budgets', 'schedule', 'costByPhase', 'buildout'],
  map: {
    intro:
      'Thirteen parts around one reservoir. Taxes on land and capital and a flat levy on all income fill the dignity account. It pays the cash floor through the payment rails, and pays for homes, health care, child care and everyday essentials. The homes come from a social-housing builder, held to no-slum rules and helped by a public building corps. Tap any card to look closer.',
    optional: 'The map is an optional overview: every part, its limits and the timeline are explained step by step below it.',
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
    intro: 'The whole proposal, one part at a time: what it covers, how the homes get built, how people are paid, who pays, and who gets the full standard when.',
    note: walkthroughNote,
    steps: walkthrough.map((w) => ({ ...w, questions: stepQuestions[w.id] })),
    layouts,
  },
  timeline,
  glossary: { ...glossary, ...policyGlossary },
  sources: { ...sources, ...policySources },
  calculations,
  modelLines,
};

export const dignityPage = buildPage(dignityContent);
