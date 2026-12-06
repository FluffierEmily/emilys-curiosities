// Content for the Dignity Guarantee page: overview, charts, the map's non-policy nodes and flows,
// the funding table, the walkthrough and its timeline. The policy cards are in policies.ts, the debate summaries in plain-debate.ts.
// Everything here comes from research/policy-proposal.md, research/report.md and
// research/charts/build-charts.mjs. Rich text: [[termId|shown]] = glossary tooltip; {{sourceId}} = citation.
// Figures the proposal or the report works out by hand are read from the calculations module (research/calculations).
import { budget as B, floor as F, funding as Fu, services as S, shared as Sh, num, pct, pctRange, usd } from '../../research/calculations/index.ts';
import debate1 from '../../research/debate/debate.json';
import debate2 from '../../research/debate-fable/debate.json';
import type { Actor, ChartSpec, Evidence, Flow, FundingTable, Problem, RawExchange, Rich, Step, Timeline } from '../landing/page';
import type { PolicyId } from './policies';
import { type SourceId } from './sources';

export type NodeId = PolicyId | 'ACCOUNT' | 'PEOPLE';

/** Page sections, in scroll order. Each one is a checkpoint in the progress nav. */
export const sections = [
  { id: 'overview', label: 'The problem' },
  { id: 'diagram', label: 'The package' },
  { id: 'walkthrough', label: 'Step by step' },
] as const;

export const headline: Rich =
  `Everyone in the US should be able to afford a modest, dignified life, whatever AI does to jobs. The Dignity Guarantee provides housing, health care and child care [[inKind|in kind]] and pays a monthly cash floor for everything else. The full standard, ${usd(F.standard.results.single)}{{calc:standard}} a year for a single adult living alone, goes first to children, older and disabled adults, people who just lost a job and parents; other working-age adults get ${pct(Sh.TIER_70)} (${usd(F.seventy.results.single)}{{calc:seventy}}) until the last steps are funded {{proposalN1}}. Up to nine million social homes are built under rules designed to prevent slums {{proposalN4}}.`;

// ---------- Overview ----------

export const problems: (Problem & { stat: { source: SourceId } })[] = [
  {
    id: 'cost',
    title: 'A dignified life costs about three times the poverty line',
    body: `An ordinary home at the local median rent, healthy food, full health cover, child care, transport, a phone and internet, a little for social life and a 5% emergency reserve {{reportBudget}}. At national median prices that is ${num(B.povertyMultiple.results.multiple, 1)}–3.7 times{{calc:povertyMultiple}} the 2026 [[povertyGuideline|poverty guideline]] {{reportBudget}}, and ${pctRange(B.spread.results.bostonSingle - 1, B.spread.results.sfCouplePlus2 - 1)} more{{calc:spread}} in New York, San Francisco and Boston {{reportSpread}}.`,
    stat: { value: usd(B.single.inputs.printed), label: `A year after tax for a single adult{{calc:budgetSingle}}; ${usd(B.couplePlus2.inputs.printed)}{{calc:budgetFamily}} for a couple with two children`, source: 'reportBudget' },
  },
  {
    id: 'gap',
    title: 'Many households fall short today',
    body: 'About 41–45% of US households have less than even a bare survival budget {{alice}}{{reportGap}}. Most single parents and half of working-age single adults fall short, so a dignified floor is not a program for a small group {{reportGap}}.',
    stat: { value: '41–45%', label: 'Of US households below a bare survival budget ([[alice|ALICE]])', source: 'alice' },
  },
  {
    id: 'three',
    title: 'Three costs make up most of it, and cash buys them badly',
    body: `Housing, health care and child care are ${pctRange(B.shares.results.low, B.shares.results.high)}{{calc:shares}} of each budget and cause almost all the difference between places: rent varies 2.7 times across counties {{proposalProblem}}. Cash for rent is captured where homes are scarce: in France each extra euro of housing benefit raised rents by 78 cents {{fack}}.`,
    stat: { value: pctRange(B.shares.results.low, B.shares.results.high), label: 'Of a dignified budget goes on housing, health care and child care{{calc:shares}}', source: 'reportBudget' },
  },
  {
    id: 'ai',
    title: 'If AI takes the work, today’s help goes with it',
    body: 'If AI lowers the [[laborShare|labor share]] of income, more people depend on support that today is tied to work: Medicaid from 2027, [[snap|SNAP]] beyond three months, the [[eitc|EITC]] {{proposalProblem}}. An adult who has run out of [[ui|unemployment insurance]] and has no children gets food aid and no cash {{crsSnap}}.',
    stat: { value: usd(B.snap918.results.year), label: 'A year for a jobless adult after unemployment insurance{{calc:snap918}}: under 2% of a dignified budget', source: 'reportGap' },
  },
  {
    id: 'slums',
    title: 'Building homes alone has gone wrong before',
    body: 'US public housing concentrated poverty and was starved of maintenance money; Sweden’s fast-built estates on cheap land lost their middle-income tenants {{proposalProblem}}. A guarantee that builds millions of homes has to be designed against slums from the start.',
    stat: { value: '2/3 empty', label: 'Pruitt-Igoe public housing by 1970, sixteen years after its first tenants arrived', source: 'proposalN5' },
    tone: 'indigo',
    wide: true,
  },
];

export const trends: Rich[] = [
  '[[ui|Unemployment insurance]] pays an average of $496 a week and reaches only 23–25% of unemployed people {{dol}}. After it, a childless adult gets three months of [[snap|food aid]] in any 36 {{crsSnap}}.',
  '26.7 million people had no health insurance in 2025 {{censusUninsured}}, and the 2025 budget law adds 7.5 million more by 2034 {{crsMedicaid}}.',
  'Extremely low-income renters face a shortage of 7.2 million affordable homes {{nlihcGap}}, and 745,652 people were homeless in January 2025 {{ahar}}.',
  'Full-time care for a 4-year-old costs $11,469 a year at the national median and up to $28,609 in San Francisco {{epi}}. Only 37% of 4-year-olds are in state pre-K {{nieer}}.',
];

// ---------- Charts (data from research/charts/build-charts.mjs) ----------

/** Single adult on the 70% tier renting a median one-bedroom, 27% levy (from year 4): the cost model's take-home rule. */
const SCHEDULE = (() => {
  const G = 22800 * 0.7;
  const RENT = 17568;
  const BRACKETS: [number, number][] = [[0, 0.1], [12400, 0.12], [50400, 0.22], [105700, 0.24], [201775, 0.32], [256225, 0.35], [640600, 0.37]];
  const takeHome = (e: number) => {
    const taxable = Math.max(0, e - 16100);
    let fed = 0;
    BRACKETS.forEach(([lo, r], i) => {
      const hi = i + 1 < BRACKETS.length ? BRACKETS[i + 1][0] : Infinity;
      fed += r * Math.max(0, Math.min(taxable, hi) - lo);
    });
    const levy = 0.27 * Math.min(e, 201775) + 0.15 * Math.max(0, e - 201775);
    return e - fed - 0.04 * taxable - 0.0765 * e - levy;
  };
  // Rent paid: 30% of (take-home pay + floor − guarantee) up to the floor's breakeven, 50% above it.
  const rentPaid = (th: number, floor: number) => {
    const base = Math.max(0, th + floor - G);
    return 0.3 * Math.min(base, G) + 0.5 * Math.max(0, base - G);
  };
  const pts = { floor: [] as [number, number][], help: [] as [number, number][], left: [] as [number, number][], noHelp: [] as [number, number][] };
  for (let e = 0; e <= 160000; e += 2000) {
    const th = takeHome(e);
    const floor = Math.max(0, G - 0.5 * th);
    const help = Math.max(0, RENT - rentPaid(th, floor));
    pts.floor.push([e, floor]);
    pts.help.push([e, help]);
    pts.left.push([e, th + floor + help - RENT]);
    if (th - RENT >= 0) pts.noHelp.push([e, th - RENT]);
  }
  return pts;
})();

/** Each chart's `takeaway` is a one-line plain conclusion shown under its title. */
export const charts = {
  budgets: {
    kind: 'stack',
    title: 'Services cover most of a dignified budget; the floor covers the rest',
    source: 'reportBudget',
    calc: 'cashNeed',
    takeaway:
      `Housing, health care and child care are ${pctRange(B.shares.results.low, B.shares.results.high)}{{calc:shares}} of each budget {{reportBudget}}, so they come [[inKind|in kind]]. The cash floor matches what is left, and is paid in full to children, older and disabled adults, recent job losers and, by year 8, parents; other adults get 70% of the adult amount {{proposalHouseholds}}.`,
    unit: 'dollars a year after tax, national median prices, 2026',
    max: 130000,
    series: [
      { name: 'Housing, health, child care (in kind)', tone: 'blue' },
      { name: 'Cash needs', tone: 'blueSoft' },
      { name: 'Floor with adults at 70%', tone: 'indigo' },
      { name: 'To the floor in full', tone: 'indigoSoft' },
    ],
    rows: [
      { label: 'Single adult', values: [28034, 22823, 0, 0], total: '$50,857', strong: true },
      { label: 'Cash floor', values: [0, 0, 15960, 6840], total: '$15,960 → $22,800' },
      { label: 'Parent + child aged 4', values: [48739, 31254, 0, 0], total: '$79,993', strong: true, gapBefore: true },
      { label: 'Cash floor', values: [0, 0, 24360, 6840], total: '$24,360 → $31,200' },
      { label: 'Couple', values: [37507, 34412, 0, 0], total: '$71,919', strong: true, gapBefore: true },
      { label: 'Cash floor', values: [0, 0, 24080, 10320], total: '$24,080 → $34,400' },
      { label: 'Couple + children 4 and 8', values: [72872, 48669, 0, 0], total: '$121,541', strong: true, gapBefore: true },
      { label: 'Cash floor', values: [0, 0, 38280, 10320], total: '$38,280 → $48,600' },
    ],
  },
  schedule: {
    kind: 'schedule',
    title: 'Every extra dollar earned leaves the worker better off, but not by much',
    source: 'reportFloor',
    calc: 'schedule',
    takeaway:
      `A single adult on the 70% tier renting a median one-bedroom (${usd(Sh.RENT_1BR_YEAR)} a year) gets ${usd(F.seventy.results.single)}{{calc:schedule}} of floor and the whole rent with no earnings {{reportBudget}}{{proposalHouseholds}}. The floor ends at about $59,000 of pay and housing help at about $122,000{{calc:breakevens}}, and money left after rent rises at every step {{proposalHouseholds}}.`,
    xLabel: 'Gross earnings a year',
    xMax: 160000,
    yMax: 80000,
    xTicks: [0, 40000, 80000, 120000, 160000],
    yTicks: [0, 20000, 40000, 60000, 80000],
    stops: [0, 20000, 40000, 60000, 80000, 122000],
    stopNotes: {
      0: 'no earnings: the 70% floor, and housing help pays the whole rent.',
      20000: 'part-time pay: the floor and housing help both shrink, but money left after rent rises.',
      40000: 'without help, rent would take most of take-home pay.',
      60000: 'the floor has just ended (about $59,000); housing help continues.',
      80000: 'housing help now falls by 50 cents per take-home dollar.',
      122000: 'housing help ends; health and child-care charges start only above here.',
    },
    series: [
      { name: 'Money left after rent', short: 'Money left after rent', tone: 'indigo', points: SCHEDULE.left },
      { name: 'Cash floor (N1)', short: 'Cash floor', tone: 'blue', points: SCHEDULE.floor },
      { name: 'Housing help (N3)', short: 'Housing help', tone: 'green', points: SCHEDULE.help },
      { name: 'Take-home pay minus rent, no help', short: 'Take-home minus rent, no help', tone: 'slate', dash: true, points: SCHEDULE.noHelp },
    ],
    markers: [
      { x: 59000, label: 'Floor ends $59k' },
      { x: 122000, label: 'Help ends $122k', anchor: 'end' },
    ],
  },
  costByPhase: {
    kind: 'columns',
    title: 'The plan costs about 12% of GDP at year 15; the full standard for every adult about 14%',
    source: 'proposalCost',
    calc: 'costChart',
    takeaway:
      `At the central estimate the plan costs 10.4% of [[gdp|GDP]] at launch and 12.3% at year 15{{calc:costChart}}, and revenue covers it in every phase, with ${num(Fu.balance.results.year15, 2)}% to spare at year 15{{calc:balance15}} {{proposalCost}}. Bringing every adult to the full standard would cost 14.0%, about 2% more{{calc:fullStandard}} than any named tax raises {{proposalCost}}.`,
    unit: '% of today’s GDP, central case, after offsets, work responses and errors',
    max: 16,
    ticks: [0, 4, 8, 12, 16],
    tickFormat: (v: number) => `${Number(v.toFixed(2))}%`,
    columns: ['Phase 0\nyrs 0–2', 'Launch\nyr 2', 'Year 4', 'Year 6', 'Year 8', 'Year 15', 'All adults\nin full'],
    series: [
      { name: 'N1 cash floor', tone: 'blue', values: [0, 4.51, 5.11, 5.11, 5.65, 5.65, 7.09] },
      { name: 'N3–N5 housing', tone: 'green', values: [0.048, 3.23, 3.42, 3.47, 3.53, 3.78, 3.95] },
      { name: 'N6 health', tone: 'indigo', values: [0.958, 1.81, 1.96, 1.96, 1.98, 1.98, 2.07] },
      { name: 'N7 child care', tone: 'indigoSoft', values: [0, 0.6, 0.62, 0.62, 0.63, 0.63, 0.63] },
      { name: 'Essentials, corps, pay premium', tone: 'blueSoft', values: [0.247, 0.246, 0.258, 0.278, 0.278, 0.278, 0.278] },
    ],
    tops: ['1.3%', '10.4%', '11.4%', '11.4%', '12.1%', '12.3%', '14.0%'],
    xLabel: 'Phase; the last column is not funded',
    muted: [6],
  },
  buildout: {
    kind: 'columns',
    title: 'Up to nine million social homes in fifteen years',
    source: 'proposalN4',
    calc: 'buildout',
    takeaway:
      'Up to 6 million new homes, [[offsite|factory-built]] where possible, and 3 million existing homes bought and renovated, lent by a national bank and repaid from [[costRent|cost rents]] {{proposalN4}}. The pace is a ceiling: each year’s orders follow measured factory and workforce capacity {{proposalN4}}.',
    unit: 'thousand social homes added a year; labels show the running total',
    max: 800,
    ticks: [0, 250, 500, 750],
    tickFormat: (v: number) => `${v}k`,
    columns: Array.from({ length: 15 }, (_, i) => String(i + 1)),
    series: [
      { name: 'New homes', tone: 'blue', values: Array.from({ length: 15 }, (_, i) => (i < 2 ? 50 : i < 5 ? 250 : 500)) },
      { name: 'Bought and renovated', tone: 'greenSoft', values: Array.from({ length: 15 }, (_, i) => (i < 2 ? 100 : i < 5 ? 150 : 250)) },
    ],
    tops: ['', '0.3m', '', '', '1.5m', '', '', '3.75m', '', '', '6m', '', '', '', '9m'],
    xLabel: 'Year after enactment',
  },
} satisfies Record<string, ChartSpec & { source: SourceId }>;

// ---------- The map: the account, households and the flows between nodes ----------

/** Non-policy nodes in the map. */
export const actors: (Actor & { id: Exclude<NodeId, PolicyId> })[] = [
  {
    id: 'ACCOUNT',
    name: 'The dignity account',
    kicker: 'The reservoir',
    glyph: 'reservoir',
    tagline: 'All the money in and out, with a 6%-of-GDP reserve and a rule that never cuts help.',
    why: [
      'One account takes in the land and capital taxes, the [[levy|dignity levy]] and the employers’ contribution, and pays the cash floor and the services {{proposalN11}}.',
      `At the central estimate it runs a surplus in every phase: ${num(Fu.balance.results.launch, 2)}% of GDP at launch, ${num(Fu.balance.results.year4, 2)}% at year 4, ${num(Fu.balance.results.year8, 2)}% at year 8 and ${num(Fu.balance.results.year15, 2)}% at year 15{{calc:surplus}} {{proposalCost}}.`,
      'Its [[reserve]] reaches the target of 6% of GDP in year 7{{calc:reserve}} and 8.8% at year 15 {{proposalCost}}, after paying a one-off [[transitionFund|transition fund]] of 0.8% of GDP for land owners, lenders and local governments {{proposalN10}}.',
      'The [[shortfallRule|shortfall rule]]: housing, health care, child care and every cash amount in force are never cut. If the reserve falls below 2% of GDP, the land value tax rises half a point a year, the remaining steps wait and the account borrows the rest {{proposalRollout}}.',
      'The three steps to the full standard for every adult take effect in order, in the first year an independent board certifies from measured earnings and revenue that the account can pay for them {{proposalRollout}}.',
      `If AI cuts labor income by a quarter, the year-8 balance falls to between ${num(Fu.AI_MILDEST, 1)}% and ${num(Fu.AI_WORST, 1)}% of GDP{{calc:aiGap}}; the reserve covers that for about a year and a half to three years {{proposalSustain}}.`,
    ],
  },
  {
    id: 'PEOPLE',
    name: 'Every resident',
    kicker: 'Households',
    glyph: 'home',
    tagline: 'A home, health care, child care and a cash floor for every household, on a dated path.',
    why: [
      'From launch, 72.1 million children and 78.6 million adults who are 65 or older or disabled are paid the full standard, and about 3.6 million adults a year get the [[jobLossTier|job-loss tier]] {{proposalHouseholds}}.',
      'From year 8, 146 million of the 267 million adults are paid the full adult amount; every other adult gets 70% of it {{proposalHouseholds}}.',
      'Food is covered in full on every tier, and the home, health care, child care and the essentials are guaranteed in full to everyone from launch {{proposalHouseholds}}.',
      'Every [[resident]] qualifies. Children, homeless people and everyone present get the in-kind guarantees from day one; only the adult cash waits for 12 months of records {{proposalN1}}.',
    ],
  },
];

/** Money, rules and services between map nodes. */
export const flows: (Flow & { from: NodeId; to: NodeId })[] = [
  { from: 'N10', to: 'ACCOUNT', label: 'land and capital taxes', kind: 'money' },
  { from: 'N11', to: 'ACCOUNT', label: 'levy + employers’ 10%', kind: 'money' },
  { from: 'ACCOUNT', to: 'N1', label: 'cash floor', kind: 'money' },
  { from: 'N1', to: 'N2', label: 'paid monthly', kind: 'money' },
  { from: 'N2', to: 'PEOPLE', label: 'paid on the 1st', kind: 'money' },
  { from: 'ACCOUNT', to: 'N6', label: 'health plan', kind: 'money' },
  { from: 'ACCOUNT', to: 'N7', label: 'care places', kind: 'money' },
  { from: 'ACCOUNT', to: 'N8', label: 'essentials', kind: 'money' },
  { from: 'ACCOUNT', to: 'N3', label: 'housing help', kind: 'money' },
  { from: 'N6', to: 'PEOPLE', label: 'full health cover', kind: 'goods' },
  { from: 'N7', to: 'PEOPLE', label: 'a care place', kind: 'goods' },
  { from: 'N8', to: 'PEOPLE', label: 'broadband, meals, transit', kind: 'goods' },
  { from: 'N3', to: 'PEOPLE', label: 'a decent home', kind: 'goods' },
  { from: 'N4', to: 'N3', label: 'social homes', kind: 'goods' },
  { from: 'N5', to: 'N4', label: 'no-slum rules', kind: 'rule' },
  { from: 'N12', to: 'N4', label: 'land, by-right approval', kind: 'rule' },
  { from: 'N13', to: 'N4', label: 'paid crews', kind: 'rule' },
  { from: 'N9', to: 'PEOPLE', label: 'legal rights', kind: 'rule' },
];

/** The dignity account's money by phase, shown in its card and the walkthrough. From policy-proposal.md section 5. */
export const funding: FundingTable & { source: SourceId } = {
  note: '% of today’s GDP, central case, net of the work response and of the existing taxes the levy erodes. Cost: 10.40% at launch, 11.37% at year 4, 12.07% at year 8 and 12.32% at year 15. 1% of GDP ≈ $331bn',
  source: 'proposalCost',
  calc: 'surplus',
  columns: ['Launch', 'Year 4', 'Year 8', 'Year 15'],
  rows: [
    { label: 'Dignity levy (N11)', values: ['6.77%', '7.48%', '7.44%', '7.44%'] },
    { label: 'Land, wealth, inheritance and profit taxes (N10)', values: ['4.23%', '4.79%', '4.99%', '4.94%'] },
  ],
  total: { label: 'Revenue', values: ['11.00%', '12.28%', '12.43%', '12.38%'] },
  highlight: { label: 'Balance, to the reserve', values: ['+0.60%', '+0.91%', '+0.36%', '+0.06%'] },
};

// ---------- Counterarguments from the two stress tests ----------

// Some evidence in the debates points at a whole file in this repository (such as model/tables.txt) without naming lines.
// A repository link must name its lines, so that evidence keeps its claim and loses its link.
const linkEvidence = (list?: Evidence[]) =>
  list?.map((e) => (e.url && (!/^https?:/.test(e.url) || (e.url.includes('github.com') && !/#L\d+/.test(e.url))) ? { claim: e.claim } : e));
const withLinks = (d: unknown) =>
  (d as { exchanges: RawExchange[] }).exchanges.map((ex) => ({
    ...ex,
    objection: { ...ex.objection, evidence: linkEvidence(ex.objection.evidence) },
    response: ex.response && { ...ex.response, evidence: linkEvidence(ex.response.evidence) },
  }));

export const reviews = [
  { label: 'First review (Claude Opus 5.5)', exchanges: withLinks(debate1) },
  { label: 'Second review (Claude Fable 5.2)', exchanges: withLinks(debate2) },
];

/** Stress-test totals, each review's from the result section of its debate log. */
export const stressStats = [
  {
    label: 'First review (Claude Opus 5.5)',
    source: 'debateLog1',
    stats: [
      { value: '3', label: 'rounds' },
      { value: '14', label: 'counterarguments' },
      { value: '11', label: 'resolved' },
      { value: '3', label: 'accepted limitations' },
    ],
  },
  {
    label: 'Second review (Claude Fable 5.2)',
    source: 'debateLog2',
    stats: [
      { value: '3', label: 'rounds' },
      { value: '14', label: 'counterarguments (13 issues)' },
      { value: '8', label: 'resolved' },
      { value: '5', label: 'accepted limitations' },
    ],
  },
];

// ---------- Walkthrough ----------

/** The paragraph under the walkthrough heading. */
export const walkthroughNote: Rich =
  'The package has thirteen parts, N1 to N13, and each step names the parts it explains. After each step come the hardest questions about it, each with the proposal’s answer. A red card marks a criticism the proposal does not solve and that threatens whether the plan can be built or can last, or that leaves a large group short of the plan’s own standard. Two independent stress tests argued against the plan: in the first, 11 of 14 counterarguments were resolved, and in the second 8 of 14; the rest are accepted as limits {{reportStress}}.';

export const walkthrough: (Step & { policies: NodeId[]; chart?: keyof typeof charts })[] = [
  {
    id: 'cost',
    title: 'What a dignified life costs',
    body: `At national median prices, a modest, [[dignifiedBudget|dignified life]] costs ${usd(B.single.inputs.printed)}{{calc:budgetSingle}} a year after tax for a single adult and ${usd(B.couplePlus2.inputs.printed)}{{calc:budgetFamily}} for a couple with two children {{reportBudget}}. About 41–45% of households fall short of an even lower survival budget today {{alice}}.`,
    visual: 'budget',
    policies: [],
    chart: 'budgets',
  },
  {
    id: 'split',
    title: 'Three costs come in kind, the rest as cash',
    body: 'Housing, health care and child care vary most from place to place and are what cash buys worst: rent subsidies are captured where homes are scarce, health risk can’t be met with an average amount, and care places are scarce {{proposalProblem}}. So those three are provided [[inKind|in kind]]. A cash floor covers food, transport, phone, clothes and social life, which vary by 15% or less across places once the big three are covered {{proposalN1}}.',
    visual: 'split',
    policies: ['N3', 'N6', 'N7', 'N1'],
  },
  {
    id: 'floor',
    title: 'How the cash floor works',
    body: `The floor is ${usd(Sh.ADULT)} per adult, plus ${usd(Sh.ALONE)} for living alone, ${usd(Sh.CHILD_FIRST)} for the first child, ${usd(Sh.CHILD_MORE)} for each further child and ${usd(Sh.DISABILITY)} for each adult with a disability {{proposalN1}}. A single adult gets ${usd(F.standard.results.single)} (${usd(F.standard.results.singleMonth)} a month), a parent with one child ${usd(F.standard.results.parentChild)}, a couple ${usd(F.standard.results.couple)} and a couple with two children ${usd(F.standard.results.couplePlus2)}{{calc:householdAmounts}}, and an adult 65 or older who is not on Medicaid gets ${usd(Sh.SENIOR_HEALTH)} more for Medicare costs {{proposalHouseholds}}. It is paid on the 1st, in advance, with no work test and no asset test, and [[withdrawal|withdrawn]] at 50 cents per dollar of [[takeHome|take-home pay]] and 75 cents per dollar of other income after tax, so a worker on the floor keeps at least 25 cents of each extra dollar {{proposalN1}}. It replaces [[snap|SNAP]], the [[eitc|EITC]] and [[tanf|TANF]] cash, and the child tax credit is folded into the children’s amounts. Every [[resident]] qualifies; while an adult’s 12 months of records build up, everyone present gets the children’s amounts, a home, health care, child care and a food card {{proposalN1}}. Adults who are not yet paid in full get 70% of the adult amount; the last step shows who is paid in full, and when {{proposalN1}}.`,
    visual: 'households',
    policies: ['N1'],
    chart: 'schedule',
  },
  {
    id: 'home',
    title: 'A decent home for every household',
    body: 'Every renting household is entitled to a decent home of the right size. Rent is 30% of take-home income above the floor’s [[guarantee]], rising to 50% above [[breakeven]], so a household living on the floor alone pays no rent {{proposalN3}}. Renters are housed in a [[socialHome|social home]] at [[costRent|cost rent]] where one exists, otherwise in a [[masterLease|master-leased]] private home or with a [[rentAllowance|rent allowance]] paid to the landlord, and a stay in unsuitable temporary housing beyond 7 days breaches the duty {{proposalN3}}. Owners get the same help with property tax, insurance, utilities and upkeep, up to $8,519 a year at national prices (the [[ownerElement|owner element]]), and a [[mortgageBridge|mortgage bridge]] for up to two years after a job loss {{proposalN3}}. Everyone who is homeless is offered a permanent home through [[housingFirst|Housing First]].',
    visual: 'home',
    policies: ['N3'],
  },
  {
    id: 'build',
    title: 'How the homes get built',
    body: 'A national social-housing bank lends to public and limited-profit builders, repaid from [[costRent|cost rents]]: up to 6 million new homes, [[offsite|factory-built]] on multi-year orders from three or four factories per region, and 3 million bought and renovated {{proposalN4}}. The pace is a ceiling, 150,000 homes a year in years 1–2, 400,000 in years 3–5 and 750,000 from year 6, and each year’s orders follow the capacity an independent board measures {{proposalN4}}. Public land, [[byRight|by-right approval]], fee waivers and a public library of pre-approved designs cut costs. Robots take precise, heavy and dangerous work, but the budget books only a small saving, 2.5% of a new home’s cost by year 15; anything more is upside {{proposalN4}}.',
    visual: 'factory',
    policies: ['N4', 'N12'],
    chart: 'buildout',
  },
  {
    id: 'corps',
    title: 'Paid work building the homes',
    body: `A voluntary public building corps gives any adult on the floor who has been jobless for 3 months or more, or displaced by automation, the right to a place within 60 days {{proposalN13}}. Members work in the home factories, on retrofit and maintenance crews and as site helpers, at $20–24 an hour, plus a [[payPremium|pay premium]] worth about ${usd(S.premium.results.year)}{{calc:premiumYear}} a year, with a path into [[apprenticeship|registered apprenticeships]] {{proposalN13}}. The floor never depends on taking a place, and there is no sanction for declining or leaving. The corps grows from 25,000–50,000 members in years 0–2 to 250,000–300,000 from year 6, and building projects pay it the contractor value of its work, so the homes cost the same {{proposalN13}}.`,
    visual: 'corps',
    policies: ['N13', 'N4'],
  },
  {
    id: 'slums',
    title: 'Rules that stop slums',
    body: 'US public housing failed through underfunded upkeep and concentrated poverty, not design alone {{proposalN5}}. So every social home carries a ring-fenced upkeep reserve of at least $4,700 a year; at most 40% of a building goes to the lowest incomes; estates stay below about 300–400 homes; and half of new homes go where children do well {{proposalN5}}. Every home let with a [[rentAllowance|rent allowance]] is registered and inspected, and a failing home’s allowance is held in escrow until it is fixed ([[stopLoss|stop-loss]]).',
    visual: 'estate',
    policies: ['N5', 'N3'],
  },
  {
    id: 'health',
    title: 'Health care for everyone',
    body: 'The Medicaid cuts in the 2025 budget law are reversed, every uninsured resident is enrolled automatically, and one public plan covers every resident under 65, at work or not, with no work test {{proposalN6}}. A household pays nothing until its floor and housing help have ended ([[helpEnds|the point where help ends]]); above it, it pays 8.5 cents of each extra take-home dollar, up to $3,071 a year for an adult and $2,000 for a child {{proposalN6}}. Every employer pays a flat [[employerContribution|10% of pay]] in place of premiums, and the public sets the prices the plan pays {{proposalN6}}. Where a state declines, a federal plan enrols its residents directly. People 65 and over keep [[medicare|Medicare]], with a $5,388 top-up on the floor, and the waiting lists for [[hcbs|home and community care]], about 607,000 people, are cleared before launch {{proposalN6}}.',
    visual: 'health',
    policies: ['N6', 'N12'],
  },
  {
    id: 'care',
    title: 'Child care and everyday essentials',
    body: 'Every child under 5 is entitled to a licensed care place, free until a household’s help ends, then 7 cents of each extra take-home dollar, up to the cost of the places used and never more than 7% of income {{proposalN7}}. Where no place exists nearby, a care allowance of the same value, about $12,800 a year per child, pays for licensed or registered home care while places are built; children aged 5–12 whose parents work, study or look for work get before- and after-school and summer care {{proposalN7}}. Child-care workers, home-care aides and the people who build the social homes get a $4-an-hour [[payPremium|pay premium]] that is not taxed or withdrawn {{proposalN7}}. Four everyday essentials cost 0.09% of GDP together: $30 a month toward home internet for households up to 200% of the poverty line, free breakfast and lunch for every pupil, a transit grant capped at $10bn a year, and an energy [[socialTariff|social tariff]] for low-income households {{proposalN8}}.',
    visual: 'care',
    policies: ['N7', 'N8'],
  },
  {
    id: 'delivery',
    title: 'Paid automatically, owed by law',
    body: 'Treasury pays the floor on the 1st of each month to an account or a prepaid card, and people are enrolled automatically from tax, benefit and health records {{proposalN2}}. Federal agencies, the public rent register and large utilities must answer these checks through secure, logged software interfaces, so households stop sending forms, letters and uploads {{proposalN2}}. Payroll providers and large employers answer pay checks by year 4 and other employers above a set size by year 8, through payday wage reporting as it is built; smaller employers use a free federal portal {{proposalN2}}. Software may enrol a person or raise a payment; only a named official can cut or stop one, after telling the household why {{proposalN2}}. When pay changes, the floor is adjusted at source: the IRS gives the employer a [[withholdingCode|withholding code]], every new hire is matched within 20 days, and each quarter is settled {{proposalN2}}. In a sharp downturn, [[shockMode|shock mode]] lets people switch the floor on by declaring their circumstances, with checks after payment. The cash floor, the home, health care and child care are each an individual federal right, owed by a named federal agency by a deadline, with a right to sue and compensation paid by the United States. A state may opt in to deliver a guarantee; where it declines or misses a deadline, the federal agency delivers there directly {{proposalN9}}.',
    visual: 'rails',
    policies: ['N2', 'N9'],
  },
  {
    id: 'taxes',
    title: 'Who pays, and at what rates',
    body: 'First come taxes that don’t fall on work. A [[lvt|land value tax]] on land, not buildings, is charged at 3% from launch and 5% from year 4 on main-home land above a $150,000 allowance, and at 5% and then 8% on other land {{proposalN10}}. A [[wealthTax|wealth tax]] takes 3% above $50 million (4% from year 8) and 4% above $1 billion (5% from year 8), heirs pay tax on large inheritances, and a [[rentTax|rent tax]] takes 60% of excess corporate profits, 75% from year 8 {{proposalN10}}. Owners on housing help have the land tax refunded, any owner-occupier may defer it, and a one-off [[transitionFund|transition fund]] helps owners left owing more than their home is worth {{proposalN10}}. Then a flat [[levy|dignity levy]] on all income: 24% at launch and 27% from year 4, and 14% and then 15% above $201,775 for a single person {{proposalN11}}. A carbon tax of $25 a ton, rising 5% a year, and the repeal of itemized deductions broaden the base {{proposalN11}}. Employers pay a flat 10% of pay in place of health premiums ([[employerContribution|employers’ contribution]]) {{proposalN6}}.',
    visual: 'paying',
    policies: ['N10', 'N11'],
  },
  {
    id: 'balance',
    title: 'Does it add up?',
    body: 'All the money flows into one [[dignityAccount|dignity account]], which pays the guarantees as mandatory spending, with no yearly vote {{proposalN11}}. One [[behavioralModel|behavioral model]] scores cost and revenue together, because the same lost earnings raise the floor’s cost and cut the taxes that fund it. At the central estimate the plan costs 10.40% of [[gdp|GDP]] at launch and 12.32% at year 15{{calc:planCost}}, and revenue covers it in every phase {{proposalCost}}. The [[reserve]] reaches its target of 6% of GDP in year 7{{calc:reserve}} and 8.8% at year 15, after a one-off transition fund of 0.80% of GDP for land owners, lenders and local governments {{proposalCost}}.',
    visual: 'reserve',
    policies: ['N11', 'N10', 'ACCOUNT'],
    chart: 'costByPhase',
    funding: true,
  },
  {
    id: 'when',
    title: 'Who gets the full standard, and when',
    body: `From launch in year 2, the full amount goes to every child, every adult who is 65 or older or disabled, and every adult for 24 months after losing a job (the [[jobLossTier|job-loss tier]]); parents of a child under 6 follow in year 4 and all parents in year 8 {{proposalHouseholds}}. Other adults get ${pct(Sh.TIER_70)} of the adult amount: ${usd(F.seventy.results.single)}{{calc:seventy}} for a single adult living alone, which covers food in full but is ${usd(F.seventy.results.gap)} below [[standard|the standard]], and ${usd(F.seventy.results.couple)} for a couple {{proposalHouseholds}}. From year 8, 146 million of the 267 million adults are paid in full {{proposalHouseholds}}. The rest of the plan starts on the same dated path, and three further steps follow when measured revenue pays for them.`,
    visual: 'tiers',
    policies: ['N1', 'N11', 'N12', 'PEOPLE', 'ACCOUNT'],
    timeline: true,
  },
];

/** The phases from enactment to year 15, from policy-proposal.md section 3, shown with the last step. */
export const timeline: Timeline = {
  title: 'The timeline',
  phases: [
    {
      when: 'Years 0–2',
      title: 'Enact and build',
      starts: [
        'Health care for every resident: the Medicaid cuts reversed, premium credits restored, the uninsured enrolled automatically and a federal plan where a state declines.',
        'Home-care waiting lists cleared, SNAP’s three-month time limit waived, Housing First for everyone homeless, free school meals, the broadband credit, the energy tariff and the pay premium for home-care workers {{proposalRollout}}.',
        'The machinery: the social-housing bank, land inventory, design library and factory frameworks; the rent register and inspectors; the payment rails; and the building corps at 25,000–50,000 places {{proposalRollout}}.',
      ],
      taxes: 'The wealth tax, the inheritance tax, gains taxed at death and the other capital taxes start, itemized deductions are repealed, and every county assesses land separately from buildings, ready for the land value tax {{proposalRollout}}.',
    },
    {
      when: 'Year 2',
      title: 'Launch',
      starts: [
        'The cash floor: in full for every child, every adult who is 65 or older or disabled and every adult within 24 months of a job loss, and 70% of the adult amount for other adults {{proposalRollout}}.',
        'The housing guarantee everywhere, for renters and owners; the public health plan for everyone under 65; a child-care place or care allowance; the pay premium for child-care and building workers; the transit grant; the Medicare top-up {{proposalRollout}}.',
        'If payroll withholding is not ready, the floor starts on monthly payments set from the last tax return and settled each quarter.',
      ],
      taxes: 'The levy at 24% (14% at the top), the employers’ 10%, the land value tax at 3% on main homes and 5% on other land, the rent tax and the carbon tax; the child tax credit ends {{proposalRollout}}.',
    },
    {
      when: 'Year 4',
      title: 'Parents of young children',
      starts: [
        'The full adult amount for parents of a child under 6 {{proposalRollout}}.',
        'Payroll providers and large employers answer the guarantee’s pay checks through software, as payday wage reporting is built {{proposalRollout}}.',
      ],
      taxes: 'The levy rises to 27% (15% at the top), and the land value tax to 5% on main homes and 8% on other land {{proposalRollout}}.',
    },
    {
      when: 'Year 8',
      title: 'All parents',
      starts: [
        'The full adult amount for all parents, so that no child lives in a household below the standard.',
        'Social-home building at up to 750,000 a year from year 6, up to 3.75 million social homes in all, and the building corps at full size, 250,000–300,000 members {{proposalRollout}}.',
        'Other employers above the size set in law answer pay checks too; smaller employers keep using a free federal portal {{proposalN2}}.',
      ],
      taxes: 'The rent tax on excess profits rises to 75% {{proposalRollout}}, and the wealth tax to 4% above $50 million and 5% above $1 billion {{proposalN10}}.',
    },
    {
      when: 'Year 15',
      title: 'Steady state',
      starts: [
        'Up to 9 million social homes; the rent allowance still serves most renters who get help; the corps turns toward permanent maintenance teams {{proposalRollout}}.',
        'The account balances and the reserve is above its target, but the three remaining steps need 2.0% of GDP more{{calc:fullStandard}} at the central estimate {{proposalRollout}}.',
      ],
    },
    {
      when: 'When funded',
      title: 'The three remaining steps',
      pending: true,
      starts: [
        'In order: the [[workAllowance|work allowance]], then the full amount from age 60, then the full amount for every adult {{proposalRollout}}.',
        'Each takes effect in the first year the independent board certifies, from measured earnings and revenue, that the account pays for it with the reserve at its target. Receipts from the AI-linked taxes and any reserve above the target go to these steps first {{proposalRollout}}.',
        'If all three are not in force by year 12, the board publishes the gap and the options, and Congress must vote on them under fast-track rules {{proposalN11}}.',
      ],
    },
  ],
  rules: {
    title: 'Rules that run in every phase',
    items: [
      '[[shortfallRule|The shortfall rule]]: housing, health care, child care and every cash amount in force, the 70% amount included, are never cut or delayed {{proposalRollout}}. If the reserve falls below 2% of GDP, both land value tax rates rise half a point a year and the remaining steps wait; the account borrows any remaining gap and repays it from later surpluses {{proposalRollout}}.',
      'The price pause: if the [[necessitiesIndex|necessities price index]] runs above its band for a year, the next step of the floor pauses for one year. A step can pause only once, and a paused step is added to the next {{proposalN12}}.',
      'The [[allowanceBrake|allowance brake]]: rent ceilings rise no faster than national income per worker, and where few homes are vacant, delivery shifts to master leases and bought homes.',
      '[[shockMode|Shock mode]] when employment falls sharply; federal delivery where a state declines or misses a deadline; review of any estate whose vacancy passes 5%; corps intake that rises with construction unemployment; and a procurement review if a factory runs below 60% of capacity {{proposalRollout}}.',
      'Each year an independent board certifies the account’s trend revenue and reserve, each step of the floor and the builder’s capacity, and publishes staffing against plan for care and building {{proposalN12}}.',
    ],
  },
};
