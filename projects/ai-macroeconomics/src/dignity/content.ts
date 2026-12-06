// Content for the Dignity Guarantee page: overview, charts, the map's non-policy nodes and flows,
// the funding table and the walkthrough. The policy cards are in policies.ts, the debate summaries in plain-debate.ts.
// Everything here comes from research/policy-proposal.md, research/report.md and
// research/charts/build-charts.mjs. Rich text: [[termId|shown]] = glossary tooltip; {{sourceId}} = citation.
import debate1 from '../../research/debate/debate.json';
import debate2 from '../../research/debate-fable/debate.json';
import type { Actor, ChartSpec, Evidence, Flow, FundingTable, Problem, RawExchange, Rich, Step } from '../landing/page';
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
  'Everyone in the US should be able to afford a modest, dignified life, whatever AI does to jobs. The Dignity Guarantee provides housing, health care and child care [[inKind|in kind]] and pays a monthly cash floor for everything else. The full standard, $22,800 a year for a single adult living alone, goes first to children, older and disabled adults, people who just lost a job and parents; other working-age adults get 70% ($15,960) until the last steps are funded {{proposalN1}}. Up to nine million social homes are built under rules designed to prevent slums {{proposalN4}}.';

// ---------- Overview ----------

export const problems: (Problem & { stat: { source: SourceId } })[] = [
  {
    id: 'cost',
    title: 'A dignified life costs about three times the poverty line',
    body: 'An ordinary home at the local median rent, healthy food, full health cover, child care, transport, a phone and internet, a little for social life and a 5% emergency reserve. At national median prices that is 3.2–3.7 times the 2026 [[povertyGuideline|poverty guideline]] {{reportBudget}}, and 22–54% more in New York, San Francisco and Boston {{reportSpread}}.',
    stat: { value: '$50,857', label: 'A year after tax for a single adult; $121,541 for a couple with two children', source: 'reportBudget' },
  },
  {
    id: 'gap',
    title: 'Many households fall short today',
    body: 'About 41–45% of US households have less than even a bare survival budget {{alice}}. Most single parents and half of working-age single adults fall short, so a dignified floor is not a program for a small group {{reportGap}}.',
    stat: { value: '41–45%', label: 'Of US households below a bare survival budget ([[alice|ALICE]])', source: 'alice' },
  },
  {
    id: 'three',
    title: 'Three costs make up most of it, and cash buys them badly',
    body: 'Housing, health care and child care are 50–58% of each budget and cause almost all the difference between places: rent varies 2.7 times across counties {{proposalProblem}}. Cash for rent is captured where homes are scarce: in France each extra euro of housing benefit raised rents by 78 cents {{fack}}.',
    stat: { value: '50–58%', label: 'Of a dignified budget goes on housing, health care and child care', source: 'reportBudget' },
  },
  {
    id: 'ai',
    title: 'If AI takes the work, today’s help goes with it',
    body: 'If AI lowers the [[laborShare|labor share]] of income, more people depend on support that today is tied to work: Medicaid from 2027, [[snap|SNAP]] beyond three months, the [[eitc|EITC]] {{proposalProblem}}. An adult who has run out of [[ui|unemployment insurance]] and has no children gets food aid and no cash {{crsSnap}}.',
    stat: { value: '$918', label: 'A year for a jobless adult after unemployment insurance: under 2% of a dignified budget', source: 'reportGap' },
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
    takeaway:
      'Housing, health care and child care are 50–58% of each budget {{reportBudget}}, so they come [[inKind|in kind]]. The cash floor matches what is left, and is paid in full to children, older and disabled adults, recent job losers and, by year 8, parents; other adults get 70% of the adult amount {{proposalHouseholds}}.',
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
    takeaway:
      'A single adult on the 70% tier renting a median one-bedroom ($17,568 a year) gets $15,960 of floor and the whole rent with no earnings. The floor ends at about $59,000 of pay and housing help at about $122,000, and money left after rent rises at every step {{proposalHouseholds}}.',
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
    takeaway:
      'At the central estimate the plan costs 10.4% of [[gdp|GDP]] at launch and 12.3% at year 15, and revenue covers it in every phase, with 0.06% to spare at year 15. Bringing every adult to the full standard would cost 14.0%, about 2% more than any named tax raises {{proposalCost}}.',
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
    takeaway:
      'Up to 6 million new homes, [[offsite|factory-built]] where possible, and 3 million existing homes bought and renovated, lent by a national bank and repaid from [[costRent|cost rents]]. The pace is a ceiling: each year’s orders follow measured factory and workforce capacity {{proposalN4}}.',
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
      'At the central estimate it runs a surplus in every phase: 0.60% of GDP at launch, 0.91% at year 4, 0.36% at year 8 and 0.06% at year 15 {{proposalCost}}.',
      'Its [[reserve]] reaches the target of 6% of GDP in year 7 and 8.8% at year 15 {{proposalCost}}, after paying a one-off [[transitionFund|transition fund]] of 0.8% of GDP for land owners, lenders and local governments {{proposalN10}}.',
      'The [[shortfallRule|shortfall rule]]: housing, health care, child care and every cash amount in force are never cut. If the reserve falls below 2% of GDP, the land value tax rises half a point a year, the remaining steps wait and the account borrows the rest {{proposalRollout}}.',
      'The three steps to the full standard for every adult take effect in order, in the first year an independent board certifies from measured earnings and revenue that the account can pay for them {{proposalRollout}}.',
      'If AI cuts labor income by a quarter, the year-8 balance falls to between −2.0% and −4.0% of GDP; the reserve covers that for about a year and a half to three years {{proposalSustain}}.',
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

/** Stress-test totals from report.md, "Stress test". */
export const stressStats = [
  {
    label: 'First review (Claude Opus 5.5)',
    stats: [
      { value: '3', label: 'rounds' },
      { value: '14', label: 'counterarguments' },
      { value: '11', label: 'resolved' },
      { value: '3', label: 'accepted limitations' },
    ],
  },
  {
    label: 'Second review (Claude Fable 5.2)',
    stats: [
      { value: '3', label: 'rounds' },
      { value: '14', label: 'counterarguments (13 issues)' },
      { value: '8', label: 'resolved' },
      { value: '5', label: 'accepted limitations' },
    ],
  },
];

// ---------- Walkthrough ----------

export const walkthrough: (Step & { policies: NodeId[]; chart?: keyof typeof charts })[] = [
  {
    id: 'w1',
    title: 'What a dignified life costs',
    body: 'At national median prices, a modest, [[dignifiedBudget|dignified life]] costs $50,857 a year after tax for a single adult and $121,541 for a couple with two children {{reportBudget}}. About 41–45% of households fall short of an even lower survival budget today {{alice}}.',
    visual: 'budget',
    policies: [],
    chart: 'budgets',
  },
  {
    id: 'w2',
    title: 'Three costs come in kind, the rest as cash',
    body: 'Housing, health care and child care vary most from place to place and are what cash buys worst: rent subsidies are captured where homes are scarce, health risk can’t be met with an average amount, and care places are scarce {{proposalProblem}}. So those three are provided [[inKind|in kind]]. A cash floor covers food, transport, phone, clothes and social life, which vary by 15% or less across places once the big three are covered {{proposalN1}}.',
    visual: 'split',
    policies: ['N3', 'N6', 'N7', 'N1'],
  },
  {
    id: 'w3',
    title: 'How the cash floor works',
    body: 'The floor is $17,200 per adult, plus $5,600 for living alone, $8,400 for the first child, $5,800 for each further child and $6,400 for each adult with a disability {{proposalN1}}. A single adult gets $22,800 ($1,900 a month), a parent with one child $31,200, a couple $34,400 and a couple with two children $48,600 {{proposalHouseholds}}. It is paid on the 1st, in advance, and [[withdrawal|withdrawn]] at 50 cents per dollar of [[takeHome|take-home pay]], so a worker on the floor keeps at least 25 cents of each extra dollar {{proposalN1}}.',
    visual: 'households',
    policies: ['N1', 'N2'],
    chart: 'schedule',
  },
  {
    id: 'w4',
    title: 'A decent home for every household',
    body: 'Every renting household is entitled to a decent home of the right size. Rent is 30% of take-home income above the floor’s [[guarantee]], rising to 50% above [[breakeven]], so a household living on the floor alone pays no rent {{proposalN3}}. Owners get the same help with property tax, insurance, utilities and upkeep (the [[ownerElement|owner element]]) and a [[mortgageBridge|mortgage bridge]] after a job loss. Everyone who is homeless is offered a permanent home through [[housingFirst|Housing First]].',
    visual: 'home',
    policies: ['N3', 'N9'],
  },
  {
    id: 'w5',
    title: 'How the homes get built',
    body: 'A national social-housing bank lends to public and limited-profit builders, repaid from [[costRent|cost rents]]: up to 6 million new homes, [[offsite|factory-built]] on multi-year orders from three or four factories per region, and 3 million bought and renovated {{proposalN4}}. Robots take precise, heavy and dangerous work, but the budget books only a small saving, 2.5% of a new home’s cost by year 15; anything more is upside {{proposalN4}}. A voluntary public building corps gives 250,000–300,000 jobless adults paid work on the homes at $20–24 an hour {{proposalN13}}.',
    visual: 'factory',
    policies: ['N4', 'N13', 'N12'],
    chart: 'buildout',
  },
  {
    id: 'w6',
    title: 'Rules that stop slums',
    body: 'US public housing failed through underfunded upkeep and concentrated poverty, not design alone {{proposalN5}}. So every social home carries a ring-fenced upkeep reserve of at least $4,700 a year; at most 40% of a building goes to the lowest incomes; estates stay below about 300–400 homes; and half of new homes go where children do well {{proposalN5}}. Every home let with a [[rentAllowance|rent allowance]] is registered and inspected, and a failing home’s allowance is held in escrow until it is fixed ([[stopLoss|stop-loss]]).',
    visual: 'estate',
    policies: ['N5', 'N3'],
  },
  {
    id: 'w7',
    title: 'Health and child care, with no cliffs',
    body: 'One public health plan covers every resident under 65, with no work test and no charge until a household’s floor and housing help have ended ([[helpEnds|the point where help ends]]); above it a capped charge phases in {{proposalN6}}. Every child gets a care place or a care allowance, free until help ends, then a fee of 7 cents per extra take-home dollar up to a cap {{proposalN7}}. Broadband, school meals, transit and an energy tariff come to everyone {{proposalN8}}.',
    visual: 'care',
    policies: ['N6', 'N7', 'N8'],
  },
  {
    id: 'w8',
    title: 'Who gets the full standard, and when',
    body: 'From launch, the full amount goes to every child, every adult who is 65 or older or disabled, and every adult for 24 months after losing a job (the [[jobLossTier|job-loss tier]]). Parents of a child under 6 follow in year 4 and all parents in year 8 {{proposalHouseholds}}. Other adults get 70% of the adult amount: $15,960 for a single adult living alone, which covers food in full but is $6,840 below [[standard|the standard]]. Three further steps reach them as measured revenue allows {{proposalN1}}.',
    visual: 'tiers',
    policies: ['N1', 'PEOPLE', 'ACCOUNT'],
  },
  {
    id: 'w9',
    title: 'Paying for it',
    body: 'First come taxes that don’t fall on work: a [[lvt|land value tax]] of 5% on main-home land above a $150,000 allowance and 8% on other land, and wealth, inheritance and [[rentTax|excess-profit]] taxes {{proposalN10}}. Owners on housing help have the land tax refunded, any owner-occupier may defer it, and a one-off [[transitionFund|transition fund]] helps owners left owing more than their home is worth {{proposalN10}}. Then a flat [[levy|dignity levy]] on all income, 24% at launch and 27% from year 4 {{proposalN11}}, and employers’ flat 10% of pay in place of health premiums ([[employerContribution|employers’ contribution]]) {{proposalN6}}.',
    visual: 'paying',
    policies: ['N10', 'N11', 'ACCOUNT'],
    funding: true,
  },
  {
    id: 'w10',
    title: 'The honest limits',
    body: 'Two independent stress tests argued against the plan. In the first, 11 of 14 counterarguments were resolved; in the second, 8 were, and the rest are accepted as limits {{reportStress}}. Three limits matter most.',
    visual: 'limits',
    policies: ['N1', 'N11', 'ACCOUNT'],
    points: {
      title: 'What the plan does not yet solve',
      items: [
        'From year 8, 27.9 million adults under 65 without children get 70% of the cash amount; their home, health care, child care and food are covered in full. The steps to the full standard cost about 2% of [[gdp|GDP]], and no named tax pays for them at the central estimate {{proposalCost}}.',
        'The margin is thin: the year-15 balance is +0.06% of GDP, several single risks are larger, and the [[reserve]] is what stands behind it. The land value tax has no official score {{reportStress}}.',
        'The work response is large: about 20 million fewer people in work, because people in the floor’s range keep only about 15 cents of each extra dollar of [[laborCost|labor cost]]. If people respond as strongly as the high case assumes, the package is 7–9% of GDP short {{reportStress}}.',
      ],
    },
  },
];
