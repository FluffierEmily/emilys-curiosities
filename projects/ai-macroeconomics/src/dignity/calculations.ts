// How each calculated figure on the page was calculated. Rich text opens one with {{calc:id}}; a chart or the
// funding table names one with `calc`. Inputs cite a page source (`source`) or a line of the cost model's output or
// code (`model`, from model-lines.json). Arithmetic the proposal or the report writes out is copied as they write it;
// nothing here is a new derivation. An arithmetic dialog takes its inputs and results from the calculations module
// (research/calculations), and `code` links it to the function there. `figures` lists the figures, as the page writes
// them, that each text carrying the marker must contain (a test checks it). A figure the proposal states without
// showing how it was reached is a `stated` calculation: its dialog says so and points to where it is stated.
import { budget as B, building as Bu, floor as F, funding as Fu, housing as H, land as L, records as Re, services as S, shared as Sh, bn, mn, num, pct, pctRange, round, signed, tn, usd } from '../../research/calculations/index.ts';
import type { Calculation } from '../landing/page';
import type { ModelLineId } from './model-lines';
import type { SourceId } from './sources';

// Debate exchanges (`debateC11`, `debateF24`, …) are made from the logs’ headings, so their ids are checked by the figures test, not the type.
// An input with several figures from one reference lists them as `parts`, each with its own label (a test checks that a
// `value` never lists figures).
type Input = { label: string; source?: SourceId | `debate${'C' | 'F'}${number}`; model?: ModelLineId } & (
  | { value: string; parts?: never }
  | { parts: { label: string; value: string }[]; value?: never }
);
type Calc = Omit<Calculation, 'inputs' | 'output' | 'code'> & { inputs: Input[]; output?: ModelLineId; code?: ModelLineId[] };

// ---------- Figures from the calculations module ----------

const std = F.standard.results;
const sev = F.seventy.results;
const A = Re.adminSavings.results;
const HA = H.housingAdmin.results;

/** A figure to two decimals, as the model prints it: "12.07". */
const p2 = (x: number, dp = 2) => num(x, dp);
/** Millions as the build schedule writes them: 0.3, 3.75, 6. */
const short = (x: number) => String(round(x, 2));
/** Dollar amounts joined with plus signs. */
const plus = (xs: number[]) => xs.map((x) => usd(x)).join(' + ');
/** One phase's balance: "Launch: 11.00 − 10.40 = +0.60". */
const balanceStep = (label: string, v: { revenue: number; cost: number }, x: number) => `${label}: ${p2(v.revenue)} − ${p2(v.cost)} = ${signed(x)}`;

type Budget = typeof B.single;
type BudgetItems = Budget['inputs'];
const everyday = (b: BudgetItems) => [b.food, b.transport, b.phone, b.clothing, b.social];
const everydayParts = (b: BudgetItems) => [
  { label: 'Food', value: usd(b.food) },
  { label: 'Transport', value: usd(b.transport) },
  { label: 'Phone', value: usd(b.phone) },
  { label: 'Clothing', value: usd(b.clothing) },
  { label: 'Social life', value: usd(b.social) },
];

/** A budget dialog: the items, their sum, and the total the report prints. */
function budgetCalc(b: Budget, title: string, code: ModelLineId): Calc {
  const i = b.inputs;
  return {
    title,
    result: `${usd(i.printed)} a year after tax`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Housing with utilities', value: usd(i.housing), source: 'reportBudget' },
      { label: 'Health care', value: usd(i.health), source: 'reportBudget' },
      { label: i.childCare ? 'Child care' : 'Child care (no children)', value: usd(i.childCare), source: 'reportBudget' },
      { label: 'Everyday costs', parts: everydayParts(i), source: 'reportBudget' },
      { label: `Emergency reserve (${pct(B.RESERVE)})`, value: usd(i.reserve), source: 'reportBudget' },
    ],
    steps: [
      `${plus([i.housing, i.food, i.health, i.transport, i.childCare, i.phone, i.clothing, i.social, i.reserve])} = ${usd(b.results.sum)}`,
      `The report prints ${usd(i.printed)}, because each item is rounded on its own.`,
    ],
    figures: [usd(i.printed)],
    code: [code],
  };
}

/** Housing, health care and child care over the total: "Couple: ($17,568 + $18,153) ÷ $71,919 = 50%". */
const shareStep = (label: string, b: Budget) =>
  `${label}: (${plus([b.inputs.housing, b.inputs.health, b.inputs.childCare].filter((x) => x > 0))}) ÷ ${usd(b.inputs.printed)} = ${pct(b.results.servicesShare)}`;
const sharesRange = pctRange(B.shares.results.low, B.shares.results.high);
const spreadRange = pctRange(B.spread.results.bostonSingle - 1, B.spread.results.sfCouplePlus2 - 1);
const claimantsRange = `${p2(F.claimants.results.lowPctGdp)}–${p2(F.claimants.results.highPctGdp)}%`;

/** What the cost model does, in two sentences, for every model output. */
const MODEL =
  'The cost model applies the plan’s rules to every person in the Census survey (CPS ASEC 2026). Each household then changes how much it works in response to its own tax rates, and the changed earnings set the cost of the floor and housing help and the taxes that pay for them.';

/** The assumptions behind every central-case result. */
const CENTRAL = [
  'The central work response: people on the floor or housing help change their hours with an elasticity of 0.15 and their decision to work with 0.10; everyone else reports less taxable income with an elasticity of 0.25.',
  'Errors and fraud cost 10% of cash and housing payments.',
  'Output lost with the work is booked: 16.8% lower at year 8, which shrinks the land, capital and corporate taxes too.',
];

/** Sensitivities: one risk changed at a time against the year-8 plan, central case. */
const SENSITIVITY = 'The cost model re-runs the year-8 plan with one assumption changed and everything else at the central case, and reports the change in cost.';

export const calculations = {
  // ---------- The cash floor's amounts ----------
  standard: {
    title: 'The full standard for a single adult',
    result: `${usd(std.single)} a year`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Amount per adult', value: usd(Sh.ADULT), source: 'reportGuarantee' },
      { label: 'Extra for living alone', value: usd(Sh.ALONE), source: 'reportGuarantee' },
    ],
    steps: [`${usd(Sh.ADULT)} + ${usd(Sh.ALONE)} = ${usd(std.single)}`],
    figures: [usd(std.single)],
    code: ['calcStandard'],
    note: `The amounts match the cash a single adult needs once the home, health care and child care are provided: ${usd(B.single.inputs.printedNeed)}.`,
  },
  householdAmounts: {
    title: 'The full standard for other households',
    result: `Parent + 1 child ${usd(std.parentChild)}, couple ${usd(std.couple)} and couple + 2 children ${usd(std.couplePlus2)} a year`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Full standard, single adult living alone', value: usd(std.single), source: 'reportGuarantee' },
      { label: 'Amount per adult', value: usd(Sh.ADULT), source: 'reportGuarantee' },
      { label: 'Extra for living alone', value: usd(Sh.ALONE), source: 'reportGuarantee' },
      { label: 'First child', value: usd(Sh.CHILD_FIRST), source: 'reportGuarantee' },
      { label: 'Each further child', value: usd(Sh.CHILD_MORE), source: 'reportGuarantee' },
    ],
    steps: [
      `Single adult: ${usd(std.single)} ÷ 12 = ${usd(std.singleMonth)} a month`,
      `Parent + 1 child: ${usd(Sh.ADULT)} + ${usd(Sh.ALONE)} + ${usd(Sh.CHILD_FIRST)} = ${usd(std.parentChild)}`,
      `Couple: 2 × ${usd(Sh.ADULT)} = ${usd(std.couple)}`,
      `Couple + 2 children: ${usd(std.couple)} + ${usd(Sh.CHILD_FIRST)} + ${usd(Sh.CHILD_MORE)} = ${usd(std.couplePlus2)}`,
    ],
    figures: [usd(std.singleMonth), usd(std.parentChild), usd(std.couple), usd(std.couplePlus2)],
    code: ['calcStandard'],
  },
  seventy: {
    title: 'The 70% amount for other adults',
    result: `${usd(sev.single)} for a single adult; ${usd(sev.couple)} for a couple`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Full standard, single adult living alone', value: usd(std.single), source: 'proposalHouseholds' },
      { label: 'Full standard, couple', value: usd(std.couple), source: 'proposalHouseholds' },
      { label: 'Share paid to other adults', value: pct(Sh.TIER_70), source: 'proposalHouseholds' },
    ],
    steps: [
      `${pct(Sh.TIER_70)} × ${usd(std.single)} = ${usd(sev.single)}`,
      `${usd(std.single)} − ${usd(sev.single)} = ${usd(sev.gap)} below the standard`,
      `Couple: ${pct(Sh.TIER_70)} × ${usd(std.couple)} = ${usd(sev.couple)}`,
    ],
    figures: [usd(sev.single)],
    code: ['calcSeventy'],
  },
  disabilityGain: {
    title: 'What qualifying as disabled is worth to an adult living alone',
    result: `about ${usd(F.disabilityGain.results.gain, -2)} a year`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Disability element', value: usd(Sh.DISABILITY), source: 'proposalN1' },
      { label: 'The step from the 70% amount to the full standard', value: usd(sev.gap), source: 'proposalN1' },
    ],
    steps: [`${usd(Sh.DISABILITY)} + ${usd(sev.gap)} = ${usd(F.disabilityGain.results.gain)}, about ${usd(F.disabilityGain.results.gain, -2)}`],
    figures: [usd(F.disabilityGain.results.gain, -2)],
    code: ['calcDisabilityGain'],
  },
  foodCover: {
    title: 'How many times the 70% amount covers food',
    result: `${num(F.foodCover.results.times, 1)} times`,
    kind: 'arithmetic',
    inputs: [
      { label: 'The 70% amount, single adult', value: usd(sev.single), source: 'proposalHouseholds' },
      { label: 'The floor’s food amount, single adult', value: usd(B.single.inputs.food), source: 'proposalHouseholds' },
    ],
    steps: [`${usd(sev.single)} ÷ ${usd(B.single.inputs.food)} = ${num(F.foodCover.results.times, 1)}`],
    figures: [num(F.foodCover.results.times, 1)],
    code: ['calcFoodCover'],
  },
  schedule: {
    title: 'The floor and housing help for a single adult on the 70% tier',
    result: `${usd(sev.single)} of floor and the whole ${usd(Sh.RENT_1BR_YEAR)} rent with no earnings`,
    kind: 'arithmetic',
    inputs: [
      { label: 'The 70% amount', value: usd(sev.single), source: 'proposalHouseholds' },
      { label: 'Median one-bedroom rent with utilities, a year', value: usd(Sh.RENT_1BR_YEAR), source: 'reportBudget' },
      { label: 'Withdrawal, per dollar of take-home pay', value: `${num(Sh.WITHDRAWAL * 100)} cents`, source: 'proposalN1' },
      {
        label: 'Rent paid, share of take-home income above the guarantee',
        parts: [{ label: 'Up to the floor’s breakeven', value: pct(Sh.RENT_SHARE) }, { label: 'Above the floor’s breakeven', value: pct(Sh.RENT_SHARE_ABOVE) }],
        source: 'proposalN3',
      },
    ],
    steps: [
      `Floor = ${usd(sev.single)} − ${pct(Sh.WITHDRAWAL)} of take-home pay, down to zero`,
      `Rent paid = ${pct(Sh.RENT_SHARE)} × (take-home pay + floor − ${usd(sev.single)}), and ${pct(Sh.RENT_SHARE_ABOVE)} above the floor’s breakeven`,
      `Housing help = ${usd(Sh.RENT_1BR_YEAR)} − rent paid`,
      `With no earnings: floor ${usd(sev.single)}, rent paid $0, housing help ${usd(Sh.RENT_1BR_YEAR)}`,
    ],
    figures: [usd(sev.single), usd(Sh.RENT_1BR_YEAR)],
    code: ['calcSeventy', 'calcRents'],
    note: 'The page draws the curves from these rules with the 2026 income tax, payroll tax and the 27% levy. Where help ends, about $59,000 for the floor and $122,000 for housing help, is the proposal’s figure; the page does not derive it.',
  },

  // ---------- What a dignified life costs ----------
  budgetSingle: budgetCalc(B.single, 'A dignified budget for a single adult', 'calcBudgetSingle'),
  budgetFamily: budgetCalc(B.couplePlus2, 'A dignified budget for a couple with two children', 'calcBudgetFamily'),
  shares: {
    title: 'Housing, health care and child care as a share of each budget',
    result: sharesRange,
    kind: 'arithmetic',
    inputs: [
      {
        label: 'Single adult',
        parts: [
          { label: 'Housing', value: usd(B.single.inputs.housing) },
          { label: 'Health care', value: usd(B.single.inputs.health) },
          { label: 'Child care', value: usd(B.single.inputs.childCare) },
          { label: 'Total', value: usd(B.single.inputs.printed) },
        ],
        source: 'reportBudget',
      },
      {
        label: 'Parent + child',
        parts: [
          { label: 'Housing', value: usd(B.parentChild.inputs.housing) },
          { label: 'Health care', value: usd(B.parentChild.inputs.health) },
          { label: 'Child care', value: usd(B.parentChild.inputs.childCare) },
          { label: 'Total', value: usd(B.parentChild.inputs.printed) },
        ],
        source: 'reportBudget',
      },
      {
        label: 'Couple',
        parts: [
          { label: 'Housing', value: usd(B.couple.inputs.housing) },
          { label: 'Health care', value: usd(B.couple.inputs.health) },
          { label: 'Total', value: usd(B.couple.inputs.printed) },
        ],
        source: 'reportBudget',
      },
      {
        label: 'Couple + 2',
        parts: [
          { label: 'Housing', value: usd(B.couplePlus2.inputs.housing) },
          { label: 'Health care', value: usd(B.couplePlus2.inputs.health) },
          { label: 'Child care', value: usd(B.couplePlus2.inputs.childCare) },
          { label: 'Total', value: usd(B.couplePlus2.inputs.printed) },
        ],
        source: 'reportBudget',
      },
    ],
    steps: [
      shareStep('Single adult', B.single),
      shareStep('Parent + child', B.parentChild),
      shareStep('Couple', B.couple),
      shareStep('Couple + 2', B.couplePlus2),
      `Lowest to highest: ${sharesRange}`,
    ],
    figures: [sharesRange],
    code: ['calcShares'],
  },
  cashNeed: {
    title: 'What a single adult needs in cash once services are provided',
    result: `${usd(B.single.inputs.printedNeed)} a year`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Everyday costs', parts: everydayParts(B.single.inputs), source: 'reportNeeds' },
      { label: 'Emergency reserve', value: pct(B.RESERVE), source: 'reportBudget' },
      { label: 'The whole budget', value: usd(B.single.inputs.printed), source: 'reportBudget' },
      {
        label: 'The cash floor, single adult living alone',
        parts: [{ label: '70% tier', value: usd(sev.single) }, { label: 'Full standard', value: usd(std.single) }],
        source: 'proposalHouseholds',
      },
    ],
    steps: [
      `(${plus(everyday(B.single.inputs))}) × ${1 + B.RESERVE} = ${usd(B.single.inputs.printedNeed)}`,
      `In kind: ${usd(B.single.inputs.printed)} − ${usd(B.single.inputs.printedNeed)} = ${usd(B.single.results.inKind)}`,
      `The cash floor rows: ${usd(sev.single)} on the 70% tier, ${usd(std.single)} at the full standard`,
    ],
    figures: [num(B.single.inputs.printedNeed), num(B.single.results.inKind)],
    code: ['calcBudgetSingle'],
    note: 'The other households’ rows follow the same rule. Their floors are on the step about the cash floor.',
  },
  povertyMultiple: {
    title: 'The dignified budget against the poverty guideline',
    result: `${num(B.povertyMultiple.results.multiple, 1)} times for a single adult`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Dignified budget, single adult', value: usd(B.single.inputs.printed), source: 'reportBudget' },
      { label: '2026 poverty guideline, one person', value: usd(B.POVERTY_GUIDELINE_1), source: 'proposalHouseholds' },
    ],
    steps: [`${usd(B.single.inputs.printed)} ÷ ${usd(B.POVERTY_GUIDELINE_1)} = ${num(B.povertyMultiple.results.multiple, 1)}`],
    figures: [num(B.povertyMultiple.results.multiple, 1)],
    code: ['calcPovertyMultiple'],
    note: 'The 3.7 for larger households divides by the guideline for their size, which the report uses but does not print.',
  },
  spread: {
    title: 'How much more a dignified life costs in New York, San Francisco and Boston',
    result: `${spreadRange} more`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Boston, single adult', value: usd(B.BOSTON_SINGLE), source: 'reportSpread' },
      { label: 'San Francisco, couple + 2', value: usd(B.SF_COUPLE_PLUS_2), source: 'reportSpread' },
      {
        label: 'National median',
        parts: [{ label: 'Single adult', value: usd(B.single.inputs.printed) }, { label: 'Couple + 2', value: usd(B.couplePlus2.inputs.printed) }],
        source: 'reportSpread',
      },
    ],
    steps: [
      `Boston, single adult: ${usd(B.BOSTON_SINGLE)} ÷ ${usd(B.single.inputs.printed)} = ${num(B.spread.results.bostonSingle, 2)}, so ${pct(B.spread.results.bostonSingle - 1)} more`,
      `San Francisco, couple + 2: ${usd(B.SF_COUPLE_PLUS_2)} ÷ ${usd(B.couplePlus2.inputs.printed)} = ${num(B.spread.results.sfCouplePlus2, 2)}, so ${pct(B.spread.results.sfCouplePlus2 - 1)} more`,
    ],
    figures: [spreadRange],
    code: ['calcSpread'],
    note: `One case falls outside the range: a couple in Boston, ${usd(B.BOSTON_COUPLE)} ÷ ${usd(B.couple.inputs.printed)} = ${num(B.spread.results.bostonCouple, 2)}, needs ${pct(B.spread.results.bostonCouple - 1)} more.`,
  },
  snap918: {
    title: 'What a jobless adult gets after unemployment insurance',
    result: `${usd(B.snap918.results.year)} a year, under 2% of a dignified budget`,
    kind: 'arithmetic',
    inputs: [
      { label: 'SNAP, months in any 36', value: String(B.SNAP_MONTHS), source: 'reportJobless' },
      { label: 'SNAP a month', value: usd(B.SNAP_MONTH), source: 'reportJobless' },
      { label: 'Dignified budget, single adult', value: usd(B.single.inputs.printed), source: 'reportJobless' },
    ],
    steps: [
      `${B.SNAP_MONTHS} × ${usd(B.SNAP_MONTH)} = ${usd(B.snap918.results.year)}`,
      `${usd(B.snap918.results.year)} ÷ ${usd(B.single.inputs.printed)} = ${pct(B.snap918.results.shareOfBudget, 1)}, under 2%`,
    ],
    figures: [usd(B.snap918.results.year), '2%'],
    code: ['calcSnap918'],
  },

  // ---------- Cost, revenue and the balance (model outputs) ----------
  planCost: {
    title: 'What the plan costs, phase by phase',
    result: '10.40% of GDP at launch to 12.32% at year 15',
    kind: 'model',
    method: MODEL,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Launch (year 2)', value: '10.40% of GDP', model: 'launchCentral' },
      { label: 'Year 4', value: '11.37%', model: 'phases' },
      { label: 'Year 8', value: '12.07%', model: 'fullCentral' },
      { label: 'Year 15', value: '12.32%', model: 'steadyCentral' },
    ],
    steps: [],
    output: 'phases',
    code: ['codePhase', 'codeFloor', 'codeHousing'],
    figures: ['10.40%', '12.32%'],
  },
  costChart: {
    title: 'The plan’s cost in each column of the chart',
    result: '10.4% at launch, 12.3% at year 15, 14.0% for the full standard',
    kind: 'model',
    method: MODEL,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Launch', value: '10.40% of GDP', model: 'launchCentral' },
      { label: 'Year 15', value: '12.32%', model: 'steadyCentral' },
      { label: 'Year 15, the full standard for every adult', value: '14.02%', model: 'steady100' },
    ],
    steps: ['Each column is the phase’s cost rounded to one decimal: 10.40 → 10.4, 12.32 → 12.3, 14.02 → 14.0'],
    output: 'phases',
    code: ['codePhase'],
    figures: ['10.4%', '12.3%'],
  },
  surplus: {
    title: 'The surplus in each phase',
    result: `Launch ${signed(Fu.balance.results.launch)}, year 4 ${signed(Fu.balance.results.year4)}, year 8 ${signed(Fu.balance.results.year8)} and year 15 ${signed(Fu.balance.results.year15)}% of GDP`,
    kind: 'model',
    method: `${MODEL} Revenue is scored on the same changed earnings, net of the existing taxes the levy erodes and of the taxes lost with output.`,
    assumptions: CENTRAL,
    inputs: [
      {
        label: 'Launch',
        parts: [{ label: 'Revenue', value: p2(Sh.LAUNCH.revenue) }, { label: 'Cost', value: p2(Sh.LAUNCH.cost) }],
        model: 'launchCentral',
      },
      {
        label: 'Year 4',
        parts: [{ label: 'Revenue', value: p2(Sh.YEAR4.revenue) }, { label: 'Cost', value: p2(Sh.YEAR4.cost) }],
        model: 'phases',
      },
      {
        label: 'Year 8',
        parts: [{ label: 'Revenue', value: p2(Sh.YEAR8.revenue) }, { label: 'Cost', value: p2(Sh.YEAR8.cost) }],
        model: 'fullCentral',
      },
      {
        label: 'Year 15',
        parts: [{ label: 'Revenue', value: p2(Sh.YEAR15.revenue) }, { label: 'Cost', value: p2(Sh.YEAR15.cost) }],
        model: 'steadyCentral',
      },
    ],
    steps: [
      balanceStep('Launch', Sh.LAUNCH, Fu.balance.results.launch),
      balanceStep('Year 4', Sh.YEAR4, Fu.balance.results.year4),
      balanceStep('Year 8', Sh.YEAR8, Fu.balance.results.year8),
      balanceStep('Year 15', Sh.YEAR15, Fu.balance.results.year15),
    ],
    output: 'phases',
    code: ['codePhase', 'codeRevenue', 'calcBalance'],
    figures: [Fu.balance.results.launch, Fu.balance.results.year4, Fu.balance.results.year8, Fu.balance.results.year15].map((x) => `${p2(x)}%`),
  },
  balance8: {
    title: 'The year-8 balance after the work response',
    result: `${signed(Fu.balance.results.year8)}% of GDP`,
    kind: 'model',
    method: MODEL,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Revenue', value: `${p2(Sh.YEAR8.revenue)}% of GDP`, model: 'fullCentral' },
      { label: 'Cost', value: `${p2(Sh.YEAR8.cost)}% of GDP`, model: 'fullCentral' },
    ],
    steps: [`${p2(Sh.YEAR8.revenue)} − ${p2(Sh.YEAR8.cost)} = ${signed(Fu.balance.results.year8)}`],
    output: 'fullCentral',
    code: ['codePhase', 'codeRevenue', 'calcBalance'],
    figures: [p2(Sh.YEAR8.revenue), p2(Sh.YEAR8.cost), `${p2(Fu.balance.results.year8)}%`],
  },
  balance15: {
    title: 'The year-15 margin',
    result: `${signed(Fu.balance.results.year15)}% of GDP, about ${bn(Fu.balance.results.year15Bn, 0)} a year`,
    kind: 'model',
    method: MODEL,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Revenue', value: `${p2(Sh.YEAR15.revenue)}% of GDP`, model: 'steadyCentral' },
      { label: 'Cost', value: `${p2(Sh.YEAR15.cost)}% of GDP`, model: 'steadyCentral' },
      { label: '1% of GDP', value: `$${Sh.ONE_PCT_GDP_BN}bn`, source: 'proposalWork' },
    ],
    steps: [
      `${p2(Sh.YEAR15.revenue)} − ${p2(Sh.YEAR15.cost)} = ${signed(Fu.balance.results.year15)}% of GDP`,
      `${p2(Fu.balance.results.year15)}% × $${Sh.ONE_PCT_GDP_BN}bn = about ${bn(Fu.balance.results.year15Bn, 0)} a year`,
    ],
    output: 'steadyCentral',
    code: ['codePhase', 'codeRevenue', 'calcBalance'],
    figures: [`${p2(Fu.balance.results.year15)}%`],
  },
  reserve: {
    title: 'The reserve',
    result: 'the 6% target in year 7, 8.8% of GDP at year 15',
    kind: 'model',
    method: 'Each year’s surplus goes into the reserve, after a one-off transition fund for land owners, lenders and local governments paid in years 0–5.',
    assumptions: [...CENTRAL, 'The transition fund is 0.80% of GDP in all.'],
    inputs: [
      {
        label: 'The surplus in each phase',
        parts: [{ label: 'Launch', value: '+0.60' }, { label: 'Year 4', value: '+0.91' }, { label: 'Year 6', value: '+0.85' }, { label: 'Year 8', value: '+0.36' }, { label: 'Year 15', value: '+0.06' }],
        model: 'phases',
      },
      { label: 'Transition fund', value: '0.80% of GDP', model: 'transitionFund' },
    ],
    steps: ['End of year 2 (launch): 2.4% of GDP', 'End of year 7: 6.2%, the first year at or above the 6% target', 'End of year 15: 8.8%'],
    output: 'reservePath',
    code: ['codeReserve'],
    figures: ['6%'],
  },
  fullStandard: {
    title: 'What the full standard for every adult would add',
    result: 'about 2.0% of GDP a year',
    kind: 'model',
    method: `${MODEL} Here it is run with every adult paid the full standard at year 15.`,
    assumptions: CENTRAL,
    inputs: [
      {
        label: 'Year 15, full standard for every adult',
        parts: [{ label: 'Cost', value: '14.02' }, { label: 'Revenue', value: '12.08' }],
        model: 'steady100',
      },
      { label: 'Change in the balance against the plan', value: '−2.01', model: 'steady100' },
      { label: 'The plan’s balance at year 15', value: '+0.06', model: 'steadyCentral' },
    ],
    steps: ['14.02 − 12.08 = 1.95 short, after rounding', 'Against the plan’s +0.06: 2.01% of GDP worse, about 2.0%'],
    output: 'steady100',
    code: ['codeBehave'],
    figures: ['2%'],
  },
  missingCash: {
    title: 'The missing cash against the cost of paying it',
    result: `${p2(F.MISSING_CASH)}% of GDP missing; ${p2(F.FULL_STANDARD_COST)}% to pay it`,
    kind: 'model',
    method: `${MODEL} Paying the missing cash raises what a person receives when not working, so the tax on work rises for everyone in the floor’s range and some stop working.`,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Cash the 27.9 million adults below the standard are missing', value: `${p2(F.MISSING_CASH)}% of GDP`, model: 'fullShortfall' },
      { label: 'Cost of the full standard for every adult, against the plan', value: `${p2(F.FULL_STANDARD_COST)}% of GDP`, model: 'steady100' },
    ],
    steps: [`${p2(F.FULL_STANDARD_COST)} ÷ ${p2(F.MISSING_CASH)} = ${num(F.missingCash.results.times, 1)}, about seven times`],
    output: 'steady100',
    code: ['codeBehave', 'calcMissingCash'],
    figures: [`${p2(F.MISSING_CASH)}%`, `${p2(F.FULL_STANDARD_COST)}%`],
  },

  // ---------- The work response (model outputs) ----------
  workResponse: {
    title: 'How many fewer people work at year 8',
    result: `${mn(F.workResponse.results.fewer)} fewer`,
    kind: 'model',
    method: MODEL,
    assumptions: [...CENTRAL, 'Tax rates are measured per dollar of what a job costs the employer, so the employer’s payroll tax and health contribution count.'],
    inputs: [
      { label: 'People in work without the plan', value: mn(F.WORKERS_BEFORE), model: 'fullCentral' },
      { label: 'People in work with it', value: mn(F.WORKERS_AFTER), model: 'fullCentral' },
    ],
    steps: [`${mn(F.WORKERS_BEFORE)} − ${mn(F.WORKERS_AFTER)} = ${mn(F.workResponse.results.fewer)}`],
    output: 'fullCentral',
    code: ['codeBehave', 'calcWorkResponse'],
    figures: [mn(F.workResponse.results.fewer)],
  },
  levyYield: {
    title: 'What the levy raises at year 8',
    result: `${p2(Fu.LEVY_NET)}% of GDP, net`,
    kind: 'model',
    method: `${MODEL} The levy is scored on the changed incomes, and the income and payroll taxes lost with them are taken off.`,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Levy if nobody changed how much they work', value: `${p2(Fu.LEVY_STATIC)}% of GDP`, model: 'fullCentral' },
      { label: 'Levy after the work response', value: p2(Fu.LEVY_AFTER), model: 'fullCentral' },
      { label: 'Existing taxes lost', value: p2(Fu.TAXES_LOST), model: 'fullCentral' },
    ],
    steps: [`${p2(Fu.LEVY_AFTER)} − ${p2(Fu.TAXES_LOST)} = ${p2(Fu.levy.results.net)}, printed ${p2(Fu.LEVY_NET)} because the model rounds after subtracting`],
    output: 'fullCentral',
    code: ['codeBehave', 'calcLevy'],
    figures: [`${p2(Fu.LEVY_STATIC)}%`, p2(Fu.LEVY_AFTER)],
  },
  slowerWithdrawal: {
    title: 'The cost of withdrawing the floor at 20%',
    result: `${usd(F.slowerWithdrawal.results.perWorker, -3)} for each worker kept`,
    kind: 'model',
    method: `${MODEL} Here the year-8 plan is run again with the floor withdrawn at 20 cents per take-home dollar in place of 50.`,
    assumptions: CENTRAL,
    inputs: [
      { label: 'People kept in work', value: `+${mn(F.SLOW_WITHDRAWAL_KEPT)}`, model: 'designVariants' },
      { label: 'Change in the year-8 balance', value: `−${p2(F.SLOW_WITHDRAWAL_COST)}% of GDP`, model: 'designVariants' },
      { label: '1% of GDP', value: `$${Sh.ONE_PCT_GDP_BN}bn`, source: 'proposalN1' },
    ],
    steps: [
      `${p2(F.SLOW_WITHDRAWAL_COST)}% × $${Sh.ONE_PCT_GDP_BN}bn = ${bn(F.slowerWithdrawal.results.bn, 0)} a year`,
      `${bn(F.slowerWithdrawal.results.bn, 0)} ÷ ${mn(F.SLOW_WITHDRAWAL_KEPT)} = ${usd(F.slowerWithdrawal.results.perWorker, -3)} each`,
    ],
    output: 'designVariants',
    code: ['codeBehave', 'calcSlowerWithdrawal'],
    figures: [mn(F.SLOW_WITHDRAWAL_KEPT), `${p2(F.SLOW_WITHDRAWAL_COST)}%`],
  },
  workAllowance: {
    title: 'The work allowance, the first remaining step',
    result: `${p2(Fu.WORK_ALLOWANCE_COST)}% of GDP; ${mn(F.workAllowance.results.reachStandard)} reach the standard`,
    kind: 'model',
    method: `${MODEL} Here the year-15 plan is run with the work allowance in force.`,
    assumptions: CENTRAL,
    inputs: [
      {
        label: 'People below the standard',
        parts: [{ label: 'The plan', value: mn(F.BELOW_PLAN) }, { label: 'With the allowance', value: mn(F.BELOW_ALLOWANCE) }],
        model: 'remainingSteps',
      },
      {
        label: 'People in work',
        parts: [{ label: 'The plan', value: mn(F.WORKERS_AFTER) }, { label: 'With the allowance', value: mn(F.WORKERS_ALLOWANCE) }],
        model: 'remainingSteps',
      },
      { label: 'Change in the balance', value: `−${p2(Fu.WORK_ALLOWANCE_COST)}% of GDP`, model: 'steadyAllow' },
    ],
    steps: [
      `${mn(F.BELOW_PLAN)} − ${mn(F.BELOW_ALLOWANCE)} = ${mn(F.workAllowance.results.reachStandard)} reach the standard`,
      `${mn(F.WORKERS_ALLOWANCE)} − ${mn(F.WORKERS_AFTER)} = ${mn(F.workAllowance.results.moreInWork)} more in work`,
    ],
    output: 'steadyAllow',
    code: ['codeBehave', 'calcWorkAllowance'],
    figures: [`${p2(Fu.WORK_ALLOWANCE_COST)}%`, mn(F.workAllowance.results.moreInWork), mn(F.workAllowance.results.reachStandard)],
  },
  workCases: {
    title: 'The balance if people cut work more or less',
    result: '7.2% of GDP short at launch in the high case',
    kind: 'model',
    method: `${MODEL} The low and high cases change only the work response.`,
    assumptions: [
      'Low case: elasticities of 0.08 (hours), 0.05 (working at all) and 0.12 (taxable income), close to the US experiments’ short-run results.',
      'High case: 0.30, 0.25 and 0.40, from long-run estimates.',
    ],
    inputs: [
      {
        label: 'High case, balance',
        parts: [{ label: 'Launch', value: '−7.16' }, { label: 'Year 15', value: '−8.74' }],
        model: 'phases',
      },
      { label: 'High case: earnings at year 8', value: '−42.2%', model: 'phases' },
      { label: 'Low case: launch balance', value: '+5.18', model: 'phases' },
    ],
    steps: ['High case, launch: −7.16, about 7.2% short', 'High case, year 15: −8.74, about 8.7% short', 'High case: earnings −42.2%, about 42%', 'Low case, launch: +5.18'],
    output: 'phases',
    code: ['codeBehave'],
    figures: ['42%', '7.2%', '8.7%', '5.18%'],
  },
  shrink: {
    title: 'The year-15 package as a share of the smaller economy',
    result: `${num(Fu.shrink.results.share, 1)}%`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Year-15 cost, % of today’s GDP', value: p2(Sh.YEAR15.cost), model: 'steadyCentral' },
      { label: 'Output lost with the work', value: pct(Sh.LOST_OUTPUT, 1), model: 'lostOutput' },
    ],
    steps: [`${p2(Sh.YEAR15.cost)} ÷ (1 − ${Sh.LOST_OUTPUT}) = ${num(Fu.shrink.results.share, 1)}%`],
    figures: [`${num(Fu.shrink.results.share, 1)}%`],
    code: ['calcShrink'],
  },

  // ---------- Single risks (model sensitivities) ----------
  claimants: {
    title: 'If more adults claim than the survey shows',
    result: `${claimantsRange} of GDP`,
    kind: 'model',
    method: 'Each extra claimant is costed with no income and renting alone, at the 70% amount, with housing, errors and health cover.',
    assumptions: [`${usd(F.claimants.results.perAdult)} for each extra adult at the year-8 floor.`],
    inputs: [
      {
        label: 'More adults claiming than the survey shows',
        parts: [{ label: 'Low', value: mn(F.EXTRA_CLAIMANTS_LOW, 0) }, { label: 'High', value: mn(F.EXTRA_CLAIMANTS_HIGH, 0) }],
        source: 'proposalN1',
      },
      { label: 'Cost of each extra adult', value: usd(F.claimants.results.perAdult), model: 'claimants' },
      { label: '1% of GDP', value: `$${Sh.ONE_PCT_GDP_BN}bn`, source: 'proposalN1' },
    ],
    steps: [
      `${mn(F.EXTRA_CLAIMANTS_LOW, 0)} × ${usd(F.claimants.results.perAdult)} = ${bn(F.claimants.results.lowBn)}, ${p2(F.claimants.results.lowPctGdp)}% of GDP`,
      `${mn(F.EXTRA_CLAIMANTS_HIGH, 0)} × ${usd(F.claimants.results.perAdult)} = ${bn(F.claimants.results.highBn)}, ${p2(F.claimants.results.highPctGdp)}% of GDP`,
    ],
    output: 'claimants',
    code: ['calcClaimants'],
    figures: [claimantsRange],
  },
  formation: {
    title: 'Adults who move out to live alone',
    result: '0.28% of GDP at year 8',
    kind: 'model',
    method: 'For each adult who shares a home today, the model costs the living-alone element and a home of the right size, less what the adult pays. The share who move is an assumption.',
    assumptions: ['5% of the 68.9 million sharing adults move by year 8, drawn from those with low incomes.', 'Errors at 10%.'],
    inputs: [
      { label: 'Adults who share a home today', value: '68.9 million', source: 'reportHousing' },
      { label: 'Share who move by year 8', value: '5%', source: 'reportHousing' },
      { label: 'Cost per mover', value: 'about $23,000 a year', source: 'reportHousing' },
      { label: 'Year-8 cost, central case', value: '12.07', model: 'fullCentral' },
      { label: 'Year-8 cost if 10% move', value: '12.34 (+0.28)', model: 'sensitivity' },
    ],
    steps: ['5% × 68.9 million = 3.4 million movers', 'Booked at year 8: 0.28% of GDP', 'If 10% move: year-8 cost 12.07 → 12.34, another 0.28'],
    output: 'sensitivity',
    code: ['codeFormation'],
    figures: ['0.28%'],
  },
  bridgeCap: {
    title: 'The mortgage bridge’s usual cap against a typical mortgage payment',
    result: `Cap ${usd(H.bridgeCap.results.cap)} a year, against a typical payment of ${usd(H.PRINCIPAL_INTEREST)}`,
    kind: 'arithmetic',
    inputs: [
      { label: 'National median two-bedroom rent', value: `${usd(Sh.RENT_2BR_MONTH)} a month`, source: 'reportMoving' },
      { label: 'Owner element at national prices', value: `${usd(H.OWNER_ELEMENT)} a year`, source: 'reportMoving' },
      { label: 'Median principal and interest', value: `${usd(H.PRINCIPAL_INTEREST)} a year`, source: 'reportMoving' },
    ],
    steps: [
      `${usd(Sh.RENT_2BR_MONTH)} × 12 = ${usd(H.bridgeCap.results.rentYear)} a year`,
      `Cap: ${usd(H.bridgeCap.results.rentYear)} − ${usd(H.OWNER_ELEMENT)} = ${usd(H.bridgeCap.results.cap)}`,
      `Short: ${usd(H.PRINCIPAL_INTEREST)} − ${usd(H.bridgeCap.results.cap)} = ${usd(H.bridgeCap.results.short)} a year`,
    ],
    figures: [usd(H.bridgeCap.results.cap), usd(H.PRINCIPAL_INTEREST)],
    code: ['calcOwnerElement', 'calcBridgeCap'],
    note: 'The cap is the local median rent for the right size less the owner element, here for a household whose right size is two bedrooms, with no income, at national prices.',
  },
  rentCapture: {
    title: 'If every rent moves to its ceiling',
    result: '+0.23% of GDP',
    kind: 'model',
    method: SENSITIVITY,
    assumptions: ['Full capture: every allowance rent rises to its ceiling, against half in the central case.'],
    inputs: [
      { label: 'Year-8 cost, central case', value: '12.07', model: 'fullCentral' },
      { label: 'Year-8 cost with full capture', value: '12.30 (+0.23)', model: 'sensitivity' },
    ],
    steps: ['12.30 − 12.07 = +0.23'],
    output: 'sensitivity',
    code: ['codeHousing'],
    figures: ['0.23%'],
  },
  marketRents: {
    title: 'If market rents run 10% above the ceilings',
    result: '+0.58% of GDP',
    kind: 'model',
    method: SENSITIVITY,
    assumptions: ['Every home is master-leased at a market rent 10% above its ceiling.'],
    inputs: [
      { label: 'Year-8 cost, central case', value: '12.07', model: 'fullCentral' },
      { label: 'Year-8 cost', value: '12.65 (+0.58)', model: 'sensitivity' },
    ],
    steps: ['12.65 − 12.07 = +0.58'],
    output: 'sensitivity',
    code: ['codeHousing'],
    figures: ['0.58%'],
  },
  homeCost: {
    title: 'If social homes cost 15% more',
    result: '+0.04% of GDP at year 8, +0.09% at year 15',
    kind: 'model',
    method: SENSITIVITY,
    assumptions: ['Each social home costs 15% more to build, which raises its cost rent.'],
    inputs: [
      { label: 'Year-8 cost, central case', value: '12.07', model: 'fullCentral' },
      { label: 'Year-15 cost, central case', value: '12.32', model: 'steadyCentral' },
      {
        label: 'Cost',
        parts: [{ label: 'Year 8', value: '12.11 (+0.04)' }, { label: 'Year 15', value: '12.41 (+0.09)' }],
        model: 'sensitivity',
      },
    ],
    steps: ['Year 8: 12.11 − 12.07 = +0.04', 'Year 15: 12.41 − 12.32 = +0.09'],
    output: 'sensitivity',
    code: ['codeHousing'],
    figures: ['0.04%', '0.09%'],
  },
  publicPrices: {
    title: 'If the public plan had to pay employer-plan prices',
    result: '+1.06% of GDP',
    kind: 'model',
    method: SENSITIVITY,
    assumptions: ['The central case pays Medicaid-level prices, 0.792 of what employer plans and their members spend.'],
    inputs: [
      { label: 'Public prices against employer-plan spending', value: '0.792', model: 'n6Plan' },
      { label: 'Year-8 cost, central case', value: '12.07', model: 'fullCentral' },
      { label: 'Year-8 cost at employer-plan prices', value: '13.13 (+1.06)', model: 'sensitivity' },
    ],
    steps: ['0.792 = 79%', '13.13 − 12.07 = +1.06'],
    output: 'sensitivity',
    code: ['codeEmployer'],
    figures: ['79%', '1.06%'],
  },
  employerRate: {
    title: 'Why the employers’ contribution is 10% of pay',
    result: `${S.EMPLOYER_RATE}% of pay`,
    kind: 'model',
    method: 'The model applies the contribution to pay after the work response, so it raises less than it would on today’s pay.',
    assumptions: CENTRAL,
    inputs: [
      { label: 'What employers spend on cover today', value: `${p2(S.EMPLOYERS_SPEND)}% of GDP`, model: 'employer' },
      { label: `What ${S.EMPLOYER_RATE}% raises on today’s pay`, value: `${p2(S.TEN_PCT_TODAY)}% of GDP`, model: 'employer' },
      { label: `What ${S.EMPLOYER_RATE}% raises at year 8`, value: `${p2(S.TEN_PCT_Y8)}% of GDP`, model: 'employer' },
    ],
    steps: [
      `${p2(S.EMPLOYERS_SPEND)} ÷ ${p2(S.TEN_PCT_TODAY)} × ${S.EMPLOYER_RATE}% = ${num(S.employerRate.results.matchRate, 1)}%: the rate if nobody changed how much they worked`,
      `At ${S.EMPLOYER_RATE}%, after the work response: ${p2(S.TEN_PCT_Y8)}% of GDP`,
    ],
    output: 'employer',
    code: ['codeEmployer', 'calcEmployerRate'],
    figures: [`${num(S.employerRate.results.matchRate, 1)}%`, `${S.EMPLOYER_RATE}%`],
  },
  employerLower: {
    title: 'If the employers’ contribution brings in 20% less',
    result: '+0.67% of GDP',
    kind: 'model',
    method: SENSITIVITY,
    assumptions: ['Employers’ contributions are 20% below the model’s estimate.'],
    inputs: [
      { label: 'Year-8 cost, central case', value: '12.07', model: 'fullCentral' },
      { label: 'Year-8 cost', value: '12.74 (+0.67)', model: 'sensitivity' },
    ],
    steps: ['12.74 − 12.07 = +0.67'],
    output: 'sensitivity',
    code: ['codeEmployer'],
    figures: ['0.67'],
  },
  premiumStep: {
    title: 'Each extra $2 an hour of pay premium',
    result: '+0.08% of GDP',
    kind: 'model',
    method: SENSITIVITY,
    assumptions: ['The premium is $6 an hour in place of $4, for every care and building worker who gets it.'],
    inputs: [
      { label: 'Pay premium in the plan', value: '$4 an hour', source: 'proposalN7' },
      { label: 'Pay premium tested', value: '$6 an hour', model: 'sensitivity' },
      { label: 'Year-8 cost, central case', value: '12.07', model: 'fullCentral' },
      { label: 'Year-8 cost with a $6 premium', value: '12.15 (+0.08)', model: 'sensitivity' },
    ],
    steps: ['$6 − $4 = $2 an hour more', '12.15 − 12.07 = +0.08'],
    output: 'sensitivity',
    figures: ['$2', '0.08%'],
  },
  thinMargin: {
    title: 'Single risks larger than the year-15 margin',
    result: 'Household formation +0.28 and employers’ contribution +0.67, against a margin of +0.06',
    kind: 'model',
    method: SENSITIVITY,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Year-15 margin', value: '+0.06', model: 'steadyCentral' },
      { label: 'Twice the booked household formation', value: '+0.28', model: 'sensitivity' },
      { label: 'Employers’ contribution 20% lower', value: '+0.67', model: 'sensitivity' },
      { label: 'Employer-plan prices', value: '+1.06', model: 'sensitivity' },
    ],
    steps: ['0.06 − 0.28 = −0.22', '0.06 − 0.67 = −0.61', '0.06 − 1.06 = −1.00'],
    output: 'sensitivity',
    figures: ['0.28', '0.67'],
  },
  aiGap: {
    title: 'The year-8 plan if AI cuts labor income by a quarter',
    result: `${num(-Fu.AI_MILDEST, 1)}–${num(-Fu.AI_WORST, 1)}% of GDP short a year`,
    kind: 'model',
    method: `${MODEL} Each scenario re-runs the work response and the levy on that scenario’s incomes, with the rent tax on AI’s rise in excess profits and the land-gain tax collecting.`,
    assumptions: ['Labor income falls 25% and output does not rise.', 'Payroll taxes fall by 1.4% of GDP.', `Reserve at year 8: ${Fu.RESERVE_Y8}% of GDP.`],
    inputs: [
      { label: 'Mildest scenario, best end', value: num(Fu.AI_MILDEST, 2), model: 'aiScenarios' },
      { label: 'Worst scenario, worst end', value: num(Fu.AI_WORST, 2), model: 'aiScenarios' },
      { label: 'Reserve at the end of year 8', value: `${Fu.RESERVE_Y8}% of GDP`, model: 'reservePath' },
    ],
    steps: [
      `Balance: ${num(Fu.AI_MILDEST, 2)} to ${num(Fu.AI_WORST, 2)}, about ${num(Fu.AI_MILDEST, 1)} to ${num(Fu.AI_WORST, 1)}`,
      `${Fu.RESERVE_Y8} ÷ ${p2(-Fu.AI_WORST)} = ${num(Fu.aiGap.results.worstYears, 1)} years, about a year and a half`,
      `${Fu.RESERVE_Y8} ÷ ${p2(-Fu.AI_MILDEST)} = ${num(Fu.aiGap.results.mildestYears, 1)} years, about three`,
    ],
    output: 'aiScenarios',
    code: ['codeAi', 'calcAiGap'],
    figures: [num(-Fu.AI_MILDEST, 1), num(-Fu.AI_WORST, 1)],
  },
  wealthShare: {
    title: 'The wealth tax’s share of the plan’s revenue',
    result: pct(Fu.wealthShare.results.share),
    kind: 'arithmetic',
    inputs: [
      { label: 'Wealth tax, year 8', value: `${p2(Fu.WEALTH_TAX_Y8)}% of GDP`, model: 'fullRevenue' },
      { label: 'All revenue, year 8', value: `${p2(Sh.YEAR8.revenue)}% of GDP`, model: 'fullRevenue' },
    ],
    steps: [`${p2(Fu.WEALTH_TAX_Y8)} ÷ ${p2(Sh.YEAR8.revenue)} = ${pct(Fu.wealthShare.results.share)}`],
    figures: [`${p2(Fu.WEALTH_TAX_Y8)}%`, pct(Fu.wealthShare.results.share)],
    code: ['calcWealthShare'],
  },
  levyPeak: {
    title: 'Three more points of levy at year 8',
    result: `${signed(Fu.levyLevers.results.threePoints)}% of GDP`,
    kind: 'model',
    method: `${MODEL} Here the year-8 plan is run with a 30% levy.`,
    assumptions: CENTRAL,
    inputs: [
      {
        label: 'Central case',
        parts: [{ label: 'Extra revenue', value: signed(Fu.LEVY_3_REVENUE) }, { label: 'Extra cost', value: signed(Fu.LEVY_3_COST) }],
        model: 'levers',
      },
      { label: 'High case: net', value: '−0.62', model: 'levers' },
    ],
    steps: [`${p2(Fu.LEVY_3_REVENUE)} − ${p2(Fu.LEVY_3_COST)} = ${p2(Fu.levyLevers.results.threePoints)}`, 'High case: −0.62'],
    output: 'levers',
    code: ['codeBehave', 'calcLevyLevers'],
    figures: [`${p2(Fu.LEVY_3_REVENUE)}%`, p2(Fu.levyLevers.results.threePoints), '0.62'],
  },
  constitutional: {
    title: 'If the land value and wealth taxes were struck down',
    result: `a year-8 balance of about ${num(Fu.constitutional.results.balance, 1)}% of GDP`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Land value tax, year 8', value: `${p2(Fu.LAND_TAX_Y8)}% of GDP`, model: 'fullRevenue' },
      { label: 'Wealth tax, year 8', value: p2(Fu.WEALTH_TAX_Y8), model: 'fullRevenue' },
      { label: 'Year-8 balance', value: signed(Fu.balance.results.year8), model: 'fullCentral' },
    ],
    steps: [
      `${p2(Fu.LAND_TAX_Y8)} + ${p2(Fu.WEALTH_TAX_Y8)} = ${p2(Fu.constitutional.results.lost)}`,
      `${p2(Fu.balance.results.year8)} − ${p2(Fu.constitutional.results.lost)} = ${num(Fu.constitutional.results.balance, 2)}, about ${num(Fu.constitutional.results.balance, 1)}`,
    ],
    figures: [`${p2(Fu.constitutional.results.lost)}%`, num(-Fu.constitutional.results.balance, 1)],
    code: ['calcConstitutional'],
  },
  whoPays: {
    title: 'Who gains and who pays at year 8',
    result: 'about −$4,400 a year in the middle tenth',
    kind: 'model',
    method: 'For each household the model adds the cash floor, housing help and owner element it receives and takes off the levy it pays, before any work response. Health care, child care and other taxes are left out.',
    assumptions: ['Today’s incomes, the year-8 rules.'],
    inputs: [
      {
        label: 'Middle (5th) tenth',
        parts: [{ label: 'Gain', value: '$15,622.824' }, { label: 'Levy', value: '$20,004.355' }],
        model: 'whoPays',
      },
      {
        label: 'Sixth tenth',
        parts: [{ label: 'Gain', value: '$12,447.791' }, { label: 'Levy', value: '$25,988.621' }],
        model: 'whoPays',
      },
      {
        label: 'Top tenth',
        parts: [{ label: 'Gain', value: '$2,026.625' }, { label: 'Levy', value: '$109,744.911' }],
        model: 'whoPays',
      },
    ],
    steps: [
      'Middle tenth: $15,623 − $20,004 = −$4,381, about −$4,400',
      'Sixth tenth: $12,448 − $25,989 = −$13,541, about −$13,500',
      'Top tenth: $2,027 − $109,745 = −$107,718, about −$107,700',
    ],
    output: 'whoPays',
    figures: ['$4,400', '$13,500', '$107,700'],
  },
  plotLoss: {
    title: 'What the land value tax takes from an owner with the average plot',
    result: `${usd(L.plotLoss.results.averageLoss)} of value`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Average plot', value: usd(L.AVERAGE_PLOT), source: 'proposalN10' },
      { label: 'Allowance', value: usd(L.PLOT_ALLOWANCE), source: 'proposalN10' },
      { label: 'Fall in the price of taxed land', value: `about half (${pct(L.plotLoss.inputs.fall)})`, source: 'proposalN10' },
    ],
    steps: [`(${usd(L.AVERAGE_PLOT)} − ${usd(L.PLOT_ALLOWANCE)}) × ${pct(L.plotLoss.inputs.fall)} = ${usd(L.plotLoss.results.averageLoss)}`],
    figures: [usd(L.plotLoss.results.averageLoss)],
    code: ['calcPlotLoss'],
  },
  vatNet: {
    title: 'What a VAT would net once the floor is protected',
    result: `about ${num(Fu.VAT_NET_LOG, 1)}% of GDP`,
    kind: 'arithmetic',
    inputs: [
      { label: 'A 21% VAT raises', value: `${p2(Fu.VAT_RAISED_LOG)}% of GDP`, source: 'debateC11' },
      { label: 'Keeping the floor and housing help whole costs', value: `${p2(Fu.VAT_PROTECT)}% of GDP`, source: 'debateC11' },
      { label: 'Net, as the log prints it', value: `${p2(Fu.VAT_NET_LOG)}% of GDP`, source: 'debateC11' },
    ],
    steps: [
      `${p2(Fu.VAT_RAISED_LOG)} − ${p2(Fu.VAT_PROTECT)} = ${p2(Fu.vat.results.net)}, printed as ${p2(Fu.VAT_NET_LOG)} from unrounded figures`,
      `${p2(Fu.VAT_NET_LOG)} rounds to about ${num(Fu.VAT_NET_LOG, 1)}% of GDP`,
    ],
    figures: [`${num(Fu.VAT_NET_LOG, 1)}%`],
    code: ['calcVat'],
  },
  taxTake: {
    title: 'Tax as a share of GDP with the plan',
    result: `about ${num(Fu.taxTake.results.withPlan)}%, or ${num(Fu.taxTake.results.withEmployers)}% with the employers’ contribution`,
    kind: 'arithmetic',
    inputs: [
      { label: 'OECD average', value: `${Fu.OECD_AVERAGE}% of GDP`, source: 'proposalRates' },
      { label: 'US gap to it', value: `${Fu.US_GAP} points`, source: 'proposalRates' },
      { label: 'New taxes', value: `${Fu.NEW_TAXES}% of GDP`, source: 'proposalRates' },
      { label: 'Employers’ health contribution', value: `${Fu.EMPLOYER_CONTRIBUTION}% of GDP`, source: 'proposalRates' },
    ],
    steps: [
      `${Fu.OECD_AVERAGE} − ${Fu.US_GAP} = ${num(Fu.taxTake.results.today, 1)}, about ${num(Fu.taxTake.results.today)}%`,
      `${num(Fu.taxTake.results.today, 1)} + ${Fu.NEW_TAXES} = ${num(Fu.taxTake.results.withPlan, 1)}, about ${num(Fu.taxTake.results.withPlan)}%`,
      `${num(Fu.taxTake.results.withPlan, 1)} + ${Fu.EMPLOYER_CONTRIBUTION} = ${num(Fu.taxTake.results.withEmployers, 1)}, about ${num(Fu.taxTake.results.withEmployers)}%`,
    ],
    figures: [Fu.taxTake.results.today, Fu.taxTake.results.withPlan, Fu.taxTake.results.withEmployers].map((x) => `${num(x)}%`),
    code: ['calcTaxTake'],
  },

  // ---------- Homes and the corps ----------
  gdpPerWorker: {
    title: 'How much the ceilings’ cap rose, October 2011 to October 2026',
    result: pct(H.gdpPerWorker.results.ratio - 1, 1),
    kind: 'arithmetic',
    inputs: [
      {
        label: '2026',
        parts: [{ label: 'Nominal GDP', value: `$${num(H.GDP_2026, 1)}bn` }, { label: 'Employment', value: mn(H.EMPLOYMENT_2026) }],
        source: 'proposalN3',
      },
      {
        label: '2011',
        parts: [{ label: 'Nominal GDP', value: `$${num(H.GDP_2011, 1)}bn` }, { label: 'Employment', value: mn(H.EMPLOYMENT_2011) }],
        source: 'proposalN3',
      },
    ],
    steps: [
      `($${num(H.GDP_2026, 1)}bn ÷ ${mn(H.EMPLOYMENT_2026)}) ÷ ($${num(H.GDP_2011, 1)}bn ÷ ${mn(H.EMPLOYMENT_2011)}) = ${num(H.gdpPerWorker.results.ratioRounded, 3)}, a rise of ${pct(H.gdpPerWorker.results.ratio - 1, 1)}`,
    ],
    figures: [pct(H.gdpPerWorker.results.ratio - 1, 1)],
    code: ['calcGdpPerWorker'],
    note: `The proposal takes the GDP and employment series from FRED. Rents rose ${pct(H.ceilingIndex.results.rent - 1, 1)} over the same years.`,
  },
  homesAdded: {
    title: 'Homes the program adds if private building is displaced',
    result: mn(Bu.homesAdded.results.added),
    kind: 'arithmetic',
    inputs: [
      { label: 'New social homes', value: mn(Bu.NEW_HOMES, 0), source: 'proposalN4' },
      { label: 'Share that replace private building', value: pct(Bu.DISPLACED_SHARE), source: 'proposalN4' },
    ],
    steps: [`${mn(Bu.NEW_HOMES, 0)} × ${1 - Bu.DISPLACED_SHARE} = ${mn(Bu.homesAdded.results.added)}`],
    figures: [mn(Bu.homesAdded.results.added)],
    code: ['calcHomesAdded'],
    note: `The ${mn(Bu.BOUGHT_HOMES, 0)} bought homes add none, and if 100% are displaced the program adds none.`,
  },
  lending: {
    title: 'The social-housing loans',
    result: `${tn(Bu.lending.results.totalTn)} over fifteen years`,
    kind: 'arithmetic',
    inputs: [
      { label: 'New homes', value: `${mn(Bu.NEW_HOMES, 0)} at ${usd(Bu.NEW_HOME_COST)}`, source: 'proposalN4' },
      { label: 'Bought homes', value: `${mn(Bu.BOUGHT_HOMES, 0)} at ${usd(Bu.BOUGHT_HOME_COST)}`, source: 'proposalN4' },
    ],
    steps: [
      `${mn(Bu.NEW_HOMES, 0)} × ${usd(Bu.NEW_HOME_COST)} = ${tn(Bu.lending.results.newTn)}`,
      `${mn(Bu.BOUGHT_HOMES, 0)} × ${usd(Bu.BOUGHT_HOME_COST)} = ${tn(Bu.lending.results.boughtTn)}`,
      `${tn(Bu.lending.results.newTn)} + ${tn(Bu.lending.results.boughtTn)} = ${tn(Bu.lending.results.totalTn)}`,
    ],
    figures: [tn(Bu.lending.results.totalTn)],
    code: ['calcLending'],
  },
  designTypes: {
    title: 'Homes for each building type',
    result: `${num(Bu.designTypes.results.perType)} a type`,
    kind: 'arithmetic',
    inputs: [
      { label: 'New homes', value: mn(Bu.NEW_HOMES, 0), source: 'proposalN4' },
      { label: 'Building types', value: String(Bu.BUILDING_TYPES), source: 'proposalN4' },
    ],
    steps: [`${mn(Bu.NEW_HOMES, 0)} ÷ ${Bu.BUILDING_TYPES} = ${num(Bu.designTypes.results.perType)}`],
    figures: [num(Bu.designTypes.results.perType)],
    code: ['calcDesignTypes'],
  },
  buildout: {
    title: 'Social homes added, running total',
    result: `${short(Bu.buildout.results.y15)} million by year 15`,
    kind: 'arithmetic',
    inputs: [
      {
        label: 'Ceiling on homes a year',
        parts: [
          { label: 'Years 1–2', value: num(Bu.PACE_Y1_2) },
          { label: 'Years 3–5', value: num(Bu.PACE_Y3_5) },
          { label: 'Years 6–15', value: num(Bu.PACE_Y6_15) },
        ],
        source: 'proposalN4',
      },
    ],
    steps: [
      `Years 1–2: 2 × ${num(Bu.PACE_Y1_2)} = ${short(Bu.buildout.results.y2)} million`,
      `Years 3–5: ${short(Bu.buildout.results.y2)} million + 3 × ${num(Bu.PACE_Y3_5)} = ${short(Bu.buildout.results.y5)} million`,
      `Years 6–8: ${short(Bu.buildout.results.y5)} million + 3 × ${num(Bu.PACE_Y6_15)} = ${short(Bu.buildout.results.y8)} million`,
      `Years 9–11: ${short(Bu.buildout.results.y8)} million + 3 × ${num(Bu.PACE_Y6_15)} = ${short(Bu.buildout.results.y11)} million`,
      `Years 12–15: ${short(Bu.buildout.results.y11)} million + 4 × ${num(Bu.PACE_Y6_15)} = ${short(Bu.buildout.results.y15)} million`,
    ],
    figures: [Bu.buildout.results.y2, Bu.buildout.results.y5, Bu.buildout.results.y8, Bu.buildout.results.y11, Bu.buildout.results.y15].map((x) => `${short(x)}m`),
    code: ['calcBuildout'],
    note: 'The split of each year between new and bought homes is the page’s illustration of the pace; the proposal sets only the totals.',
  },
  inspections: {
    title: 'Inspecting every allowance home',
    result: `about ${bn(Bu.inspections.results.bn)} a year and ${num(Bu.inspections.results.inspectors)} inspectors`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Private rentals let with an allowance', value: mn(Bu.ALLOWANCE_HOMES, 0), source: 'proposalN5' },
      { label: 'Each home inspected at least every', value: `${Bu.INSPECTION_YEARS} years`, source: 'proposalN5' },
      { label: 'Cost of an inspection', value: usd(Bu.INSPECTION_COST), source: 'proposalN5' },
      { label: 'Inspections one inspector does a year', value: `roughly ${num(Bu.INSPECTIONS_PER_INSPECTOR)}`, source: 'proposalN5' },
    ],
    steps: [
      `${mn(Bu.ALLOWANCE_HOMES, 0)} ÷ ${Bu.INSPECTION_YEARS} ≈ ${mn(Bu.inspections.results.perYear, 0)} inspections a year`,
      `${mn(Bu.inspections.results.perYear, 0)} × ${usd(Bu.INSPECTION_COST)} = about ${bn(Bu.inspections.results.bn)}`,
      `${mn(Bu.inspections.results.perYear, 0)} ÷ ${num(Bu.INSPECTIONS_PER_INSPECTOR)} = about ${num(Bu.inspections.results.inspectors)} inspectors`,
    ],
    figures: [mn(Bu.inspections.results.perYear, 0), usd(Bu.INSPECTION_COST), bn(Bu.inspections.results.bn), num(Bu.inspections.results.inspectors)],
    code: ['calcInspections'],
  },
  premiumYear: {
    title: 'The pay premium for a full-time worker',
    result: `about ${usd(S.premium.results.year)} a year`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Pay premium', value: `${usd(S.PREMIUM)} an hour`, source: 'proposalN7' },
      { label: 'Hours a year, full time', value: num(S.PREMIUM_HOURS), model: 'codePremium' },
    ],
    steps: [`${usd(S.PREMIUM)} × ${num(S.PREMIUM_HOURS)} = ${usd(S.premium.results.year)}`],
    figures: [usd(S.premium.results.year)],
    code: ['calcPremium'],
  },
  corpsGain: {
    title: 'What a full-time corps place is worth, from year 8',
    result: `${usd(S.corpsGain.results.owner)} for an owner, ${usd(S.corpsGain.results.renter)} for a renter`,
    kind: 'arithmetic',
    inputs: [
      {
        label: 'Better off on $40,000 of pay',
        parts: [{ label: 'Owner', value: usd(S.CORPS_OWNER_GAIN) }, { label: 'Renter', value: usd(S.CORPS_RENTER_GAIN) }],
        source: 'proposalN13',
      },
      { label: 'Pay premium, not taxed or withdrawn', value: usd(S.premium.results.year), source: 'proposalN13' },
    ],
    steps: [
      `Owner: ${usd(S.CORPS_OWNER_GAIN)} + ${usd(S.premium.results.year)} = ${usd(S.corpsGain.results.owner)}`,
      `Renter: ${usd(S.CORPS_RENTER_GAIN)} + ${usd(S.premium.results.year)} = ${usd(S.corpsGain.results.renter)}`,
    ],
    figures: [usd(S.corpsGain.results.owner), usd(S.corpsGain.results.renter)],
    code: ['calcCorpsGain'],
    note: `The ${usd(S.CORPS_OWNER_GAIN)} and ${usd(S.CORPS_RENTER_GAIN)} are stated in the proposal without a derivation.`,
  },
  corpsShare: {
    title: 'The corps against the jobless',
    result: `about ${pct(S.corpsShare.results.low)}`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Places the program can use', value: `${num(S.CORPS_MEMBERS_LOW)}–${num(S.CORPS_MEMBERS_HIGH)}`, source: 'proposalN13' },
      { label: 'Jobless adults who want work', value: mn(S.JOBLESS_WANT_WORK), source: 'proposalN13' },
    ],
    steps: [
      `${num(S.CORPS_MEMBERS_LOW)} ÷ ${mn(S.JOBLESS_WANT_WORK)} = ${pct(S.corpsShare.results.low, 1)}`,
      `${num(S.CORPS_MEMBERS_HIGH)} ÷ ${mn(S.JOBLESS_WANT_WORK)} = ${pct(S.corpsShare.results.high, 1)}`,
    ],
    figures: [pct(S.corpsShare.results.low)],
    code: ['calcCorpsShare'],
  },
  doctors: {
    title: 'Residency applicants left without a post',
    result: `${num(S.doctors.results.unmatched)}, under 1% of licensed physicians`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Applicants for a first-year post, 2026', value: num(S.RESIDENCY_APPLICANTS), source: 'proposalN6' },
      { label: 'Applicants who got one', value: num(S.RESIDENCY_MATCHED), source: 'proposalN6' },
      { label: 'Licensed physicians', value: num(S.LICENSED_PHYSICIANS), source: 'proposalN6' },
    ],
    steps: [
      `${num(S.RESIDENCY_APPLICANTS)} − ${num(S.RESIDENCY_MATCHED)} = ${num(S.doctors.results.unmatched)}`,
      `${num(S.doctors.results.unmatched)} ÷ ${num(S.LICENSED_PHYSICIANS)} = ${pct(S.doctors.results.shareOfPhysicians, 2)}, under 1%`,
      `${num(S.LICENSED_PHYSICIANS)} ≈ ${mn(S.doctors.results.physiciansMillions, 2)}`,
    ],
    figures: [num(S.doctors.results.unmatched), mn(S.doctors.results.physiciansMillions, 2)],
    code: ['calcDoctors'],
  },

  // ---------- Records that answer software ----------
  adminSavings: {
    title: 'What records that answer software could save in checking costs',
    result: `${bn(A.low)} to ${bn(A.high)} a year, ${p2(A.lowPctGdp, 3)}% to ${p2(A.highPctGdp, 3)}% of GDP`,
    kind: 'arithmetic',
    inputs: [
      {
        label: 'SNAP, FY2023',
        source: 'fnsSnapSar',
        parts: [
          { label: 'States’ administrative cost before federal cost sharing', value: bn(Re.SNAP_ADMIN, 3) },
          { label: 'Federal reimbursement', value: bn(Re.SNAP_FEDERAL) },
          { label: 'Of which certification', value: bn(Re.SNAP_CERTIFICATION) },
        ],
      },
      { label: 'Medicaid eligibility systems, FY2023', value: bn(Re.MEDICAID_ELIGIBILITY, 3), source: 'macpacAdmin' },
      { label: 'Housing-voucher administrative fees, FY2023', value: `${usd(Re.VOUCHER_FEES * 1000, 1)}m`, source: 'hudVoucherFees' },
      {
        label: 'Housing agencies’ front-line time',
        source: 'hudFeeStudy',
        parts: [
          { label: 'Existing tenants, mainly annual income re-checks', value: pct(Re.VOUCHER_RECHECKS) },
          { label: 'Intake, eligibility and lease-up', value: pct(Re.VOUCHER_INTAKE) },
        ],
      },
      {
        label: 'IRS cost per case',
        source: 'gaoCaseCosts',
        parts: [
          { label: 'Worked from matched records', value: usd(Re.IRS_MATCHED) },
          { label: 'Correspondence exam that asks for proof', value: usd(Re.IRS_CORRESPONDENCE) },
        ],
      },
      {
        label: 'Denmark’s mandatory digital post, central government',
        source: 'rigsrevisionen',
        parts: [
          { label: 'Saving realised in 2015', value: `DKK ${Re.DENMARK_REALISED}m` },
          { label: 'Saving forecast', value: `DKK ${Re.DENMARK_FORECAST}m` },
        ],
      },
      {
        label: 'Universal Credit, 2022–23',
        source: 'naoUcProgress',
        parts: [
          { label: 'Estimated cost of the benefits it replaced', value: `£${num(Re.UC_LEGACY)}m` },
          { label: 'Saving against that cost', value: `£${Re.UC_SAVING}m` },
        ],
      },
      { label: '1% of GDP', value: `$${Sh.ONE_PCT_GDP_BN}bn`, source: 'proposalWork' },
    ],
    steps: [
      `SNAP: ${bn(Re.SNAP_CERTIFICATION)} ÷ ${bn(Re.SNAP_FEDERAL)} = ${pct(A.certShare, 1)} certification; ${pct(A.certShare, 1)} × ${bn(Re.SNAP_ADMIN, 3)} = ${bn(A.snap, 2)}`,
      `Medicaid: ${bn(Re.MEDICAID_ELIGIBILITY, 2)}`,
      `Housing vouchers: ${pct(Re.VOUCHER_RECHECKS)} + ${pct(Re.VOUCHER_INTAKE)} = ${pct(A.voucherShare)}; ${pct(A.voucherShare)} × ${usd(Re.VOUCHER_FEES * 1000, 1)}m = ${bn(A.vouchers, 2)}`,
      `Today’s checking cost: ${bn(A.snap, 2)} + ${bn(Re.MEDICAID_ELIGIBILITY, 2)} + ${bn(A.vouchers, 2)} = ${bn(A.base)} a year`,
      `High rate: 1 − ${usd(Re.IRS_MATCHED)} ÷ ${usd(Re.IRS_CORRESPONDENCE)} = ${pct(A.highRate, 1)} less per check`,
      `High end: ${pct(A.highRate, 1)} × ${bn(A.base)} = ${bn(A.high)} a year; ${bn(A.high)} ÷ $${Sh.ONE_PCT_GDP_BN}bn = ${p2(A.highPctGdp, 3)}% of GDP`,
      `Share realised in Denmark: DKK ${Re.DENMARK_REALISED}m ÷ DKK ${Re.DENMARK_FORECAST}m = ${pct(A.realised, 1)}`,
      `Low end: ${pct(A.highRate, 1)} × ${pct(A.realised, 1)} = ${pct(A.lowRate, 1)}; ${pct(A.lowRate, 1)} × ${bn(A.base)} = ${bn(A.low)} a year; ${bn(A.low)} ÷ $${Sh.ONE_PCT_GDP_BN}bn = ${p2(A.lowPctGdp, 3)}% of GDP`,
      `Check: £${Re.UC_SAVING}m ÷ £${num(Re.UC_LEGACY)}m = ${pct(A.ucRate, 1)}; ${pct(A.ucRate, 1)} × ${bn(A.base)} = ${bn(A.uc, 2)}, about ${bn(A.uc)} a year`,
    ],
    figures: [bn(A.base), bn(A.high), bn(A.low)],
    code: ['calcAdminSavings'],
    note: 'A range of potential savings, not a costing, and not in the budget: the plan’s administration line already assumes checks this cheap. The high end assumes every check moves to a records match. Both rates come from other settings (US tax cases, Danish digital post), so the range shows size, not a forecast. The cost of building the interfaces is not modeled.',
  },
  adminPerAdult: {
    title: 'The plan’s administration line for each adult paid',
    result: `about ${usd(Re.adminPerAdult.results.perAdult)} a year for each adult paid, against SNAP’s ${usd(Re.adminPerAdult.results.snapPerHousehold)} a household`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Administration of the floor at year 8 (0.7% of its cost)', value: `${Re.ADMIN_Y8}% of GDP`, model: 'fullBudget' },
      { label: 'Adults on the floor at year 8', value: mn(Re.ADULTS_ON_FLOOR_Y8), model: 'fullCentral' },
      { label: '1% of GDP', value: `$${Sh.ONE_PCT_GDP_BN}bn`, source: 'proposalWork' },
      { label: 'SNAP administration per household a month, FY2023', value: usd(Re.SNAP_PER_HOUSEHOLD_MONTH, 2), source: 'fnsSnapSar' },
    ],
    steps: [
      `${Re.ADMIN_Y8}% × $${Sh.ONE_PCT_GDP_BN}bn = ${bn(Re.adminPerAdult.results.bn)} a year`,
      `${bn(Re.adminPerAdult.results.bn)} ÷ ${mn(Re.ADULTS_ON_FLOOR_Y8)} = about ${usd(Re.adminPerAdult.results.perAdult)} a year for each adult`,
      `SNAP: ${usd(Re.SNAP_PER_HOUSEHOLD_MONTH, 2)} × 12 = ${usd(Re.adminPerAdult.results.snapPerHousehold)} a household a year`,
    ],
    figures: [usd(Re.adminPerAdult.results.perAdult), usd(Re.adminPerAdult.results.snapPerHousehold)],
    code: ['calcAdminPerAdult'],
  },

  housingAdmin: {
    title: 'Running the housing guarantee, which the budget books no administration for',
    result: `about ${bn(HA.lowBn, 0)} to ${bn(HA.highBn)} a year at year 8 (${p2(HA.lowPctGdp, 3)}–${p2(HA.highPctGdp)}% of GDP)`,
    kind: 'arithmetic',
    inputs: [
      { label: 'Administration charge on the cash floor', value: `${pct(H.ADMIN_RATE, 1)} of its cost`, source: 'proposalCost' },
      { label: 'Housing guarantee at year 8', value: `${p2(H.HOUSING_Y8)}% of GDP`, source: 'proposalCost' },
      { label: 'Renting households helped at year 8', value: mn(H.RENTERS_HELPED_Y8), source: 'proposalN3' },
      { label: 'Housing-voucher fees per family, FY2023', value: `about ${usd(H.VOUCHER_PER_FAMILY)} a year`, source: 'reportRecords' },
      { label: '1% of GDP', value: `$${Sh.ONE_PCT_GDP_BN}bn`, source: 'proposalWork' },
      { label: 'Year-15 margin', value: `${p2(HA.margin15)}% of GDP`, source: 'proposalCost' },
    ],
    steps: [
      `At the floor’s rate: ${pct(H.ADMIN_RATE, 1)} × ${p2(H.HOUSING_Y8)}% = ${p2(HA.lowPctGdp, 3)}% of GDP; ${p2(HA.lowPctGdp, 3)}% × $${Sh.ONE_PCT_GDP_BN}bn = about ${bn(HA.lowBn, 0)} a year`,
      `At voucher fees: ${usd(H.VOUCHER_PER_FAMILY)} × ${mn(H.RENTERS_HELPED_Y8)} = ${bn(HA.highBn)} a year; ${bn(HA.highBn)} ÷ $${Sh.ONE_PCT_GDP_BN}bn = ${p2(HA.highPctGdp)}% of GDP`,
      `Year-15 margin: ${p2(HA.margin15)}% × $${Sh.ONE_PCT_GDP_BN}bn = about ${bn(HA.margin15Bn, 0)} a year`,
    ],
    figures: [bn(HA.lowBn, 0), bn(HA.highBn)],
    code: ['calcHousingAdmin'],
    note: 'Neither end is in the budget. The low end assumes housing help costs as little to run as the cash floor; the high end assumes it costs what voucher agencies charge today, which includes intake, income re-checks and inspections. The owner element is left out of the high end.',
  },

  // ---------- Figures the proposal states without a derivation ----------
  breakevens: {
    title: 'Where help ends for a single adult on the 70% tier',
    result: 'about $59,000 for the floor; about $122,000 for housing help',
    kind: 'stated',
    inputs: [
      {
        label: 'Gross pay where help ends, at the 27% levy',
        parts: [{ label: 'Floor ends', value: 'about $59,000' }, { label: 'Housing help ends', value: 'about $122,000' }],
        source: 'proposalHouseholds',
      },
    ],
    steps: [],
    figures: ['$59,000', '$122,000'],
    note: 'The proposal gives these points but not the arithmetic behind them. The chart’s curves are computed from the rules and cross these points.',
  },
  careBetterOff: {
    title: 'What a median child-care job is worth on the floor',
    result: 'about $7,000 a year better off',
    kind: 'stated',
    inputs: [{ label: 'Gain over not working, single renter, $34,980 job', value: 'about $7,000', source: 'proposalN7' }],
    steps: [],
    figures: ['$7,000'],
    note: 'The proposal states the gain; the report gives the take-home pay it starts from, $20,087, but not every step to $7,000.',
  },
  buildWorkforce: {
    title: 'The workers the building program needs',
    result: '440,000–530,000 full-time workers; a draw of about 300,000',
    kind: 'stated',
    inputs: [
      {
        label: 'The building program',
        parts: [{ label: 'Workers needed', value: '440,000–530,000' }, { label: 'Draw on the existing trades', value: 'about 300,000' }],
        source: 'proposalN4',
      },
    ],
    steps: [],
    figures: ['440,000', '530,000', '300,000'],
    note: 'The proposal states these figures without the arithmetic behind them.',
  },
} satisfies Record<string, Calc>;

export type CalcId = keyof typeof calculations;
