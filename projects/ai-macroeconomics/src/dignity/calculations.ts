// How each calculated figure on the page was calculated. Rich text opens one with {{calc:id}}; a chart or the
// funding table names one with `calc`. Inputs cite a page source (`source`) or a line of the cost model's output or
// code (`model`, from model-lines.json). Arithmetic the proposal or the report writes out is copied as they write it;
// nothing here is a new derivation. `figures` lists the figures, as the page writes them, that each text carrying the
// marker must contain (a test checks it). A figure the proposal states without showing how it was reached is a
// `stated` calculation: its dialog says so and points to where it is stated.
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
    result: '$22,800 a year',
    kind: 'arithmetic',
    inputs: [
      { label: 'Amount per adult', value: '$17,200', source: 'reportGuarantee' },
      { label: 'Extra for living alone', value: '$5,600', source: 'reportGuarantee' },
    ],
    steps: ['$17,200 + $5,600 = $22,800'],
    figures: ['$22,800'],
    note: 'The amounts match the cash a single adult needs once the home, health care and child care are provided: $22,823.',
  },
  householdAmounts: {
    title: 'The full standard for other households',
    result: 'Parent + 1 child $31,200, couple $34,400 and couple + 2 children $48,600 a year',
    kind: 'arithmetic',
    inputs: [
      { label: 'Full standard, single adult living alone', value: '$22,800', source: 'reportGuarantee' },
      { label: 'Amount per adult', value: '$17,200', source: 'reportGuarantee' },
      { label: 'Extra for living alone', value: '$5,600', source: 'reportGuarantee' },
      { label: 'First child', value: '$8,400', source: 'reportGuarantee' },
      { label: 'Each further child', value: '$5,800', source: 'reportGuarantee' },
    ],
    steps: [
      'Single adult: $22,800 ÷ 12 = $1,900 a month',
      'Parent + 1 child: $17,200 + $5,600 + $8,400 = $31,200',
      'Couple: 2 × $17,200 = $34,400',
      'Couple + 2 children: $34,400 + $8,400 + $5,800 = $48,600',
    ],
    figures: ['$1,900', '$31,200', '$34,400', '$48,600'],
  },
  seventy: {
    title: 'The 70% amount for other adults',
    result: '$15,960 for a single adult; $24,080 for a couple',
    kind: 'arithmetic',
    inputs: [
      { label: 'Full standard, single adult living alone', value: '$22,800', source: 'proposalHouseholds' },
      { label: 'Full standard, couple', value: '$34,400', source: 'proposalHouseholds' },
      { label: 'Share paid to other adults', value: '70%', source: 'proposalHouseholds' },
    ],
    steps: ['70% × $22,800 = $15,960', '$22,800 − $15,960 = $6,840 below the standard', 'Couple: 70% × $34,400 = $24,080'],
    figures: ['$15,960'],
  },
  disabilityGain: {
    title: 'What qualifying as disabled is worth to an adult living alone',
    result: 'about $13,200 a year',
    kind: 'arithmetic',
    inputs: [
      { label: 'Disability element', value: '$6,400', source: 'proposalN1' },
      { label: 'The step from the 70% amount to the full standard', value: '$6,840', source: 'proposalN1' },
    ],
    steps: ['$6,400 + $6,840 = $13,240, about $13,200'],
    figures: ['$13,200'],
  },
  foodCover: {
    title: 'How many times the 70% amount covers food',
    result: '3.7 times',
    kind: 'arithmetic',
    inputs: [
      { label: 'The 70% amount, single adult', value: '$15,960', source: 'proposalHouseholds' },
      { label: 'The floor’s food amount, single adult', value: '$4,288', source: 'proposalHouseholds' },
    ],
    steps: ['$15,960 ÷ $4,288 = 3.7'],
    figures: ['3.7'],
  },
  schedule: {
    title: 'The floor and housing help for a single adult on the 70% tier',
    result: '$15,960 of floor and the whole $17,568 rent with no earnings',
    kind: 'arithmetic',
    inputs: [
      { label: 'The 70% amount', value: '$15,960', source: 'proposalHouseholds' },
      { label: 'Median one-bedroom rent with utilities, a year', value: '$17,568', source: 'reportBudget' },
      { label: 'Withdrawal, per dollar of take-home pay', value: '50 cents', source: 'proposalN1' },
      {
        label: 'Rent paid, share of take-home income above the guarantee',
        parts: [{ label: 'Up to the floor’s breakeven', value: '30%' }, { label: 'Above the floor’s breakeven', value: '50%' }],
        source: 'proposalN3',
      },
    ],
    steps: [
      'Floor = $15,960 − 50% of take-home pay, down to zero',
      'Rent paid = 30% × (take-home pay + floor − $15,960), and 50% above the floor’s breakeven',
      'Housing help = $17,568 − rent paid',
      'With no earnings: floor $15,960, rent paid $0, housing help $17,568',
    ],
    figures: ['$15,960', '$17,568'],
    note: 'The page draws the curves from these rules with the 2026 income tax, payroll tax and the 27% levy. Where help ends, about $59,000 for the floor and $122,000 for housing help, is the proposal’s figure; the page does not derive it.',
  },

  // ---------- What a dignified life costs ----------
  budgetSingle: {
    title: 'A dignified budget for a single adult',
    result: '$50,857 a year after tax',
    kind: 'arithmetic',
    inputs: [
      { label: 'Housing with utilities', value: '$17,568', source: 'reportBudget' },
      { label: 'Health care', value: '$9,131', source: 'reportBudget' },
      { label: 'Child care (no children)', value: '$0', source: 'reportBudget' },
      {
        label: 'Everyday costs',
        parts: [{ label: 'Food', value: '$4,288' }, { label: 'Transport', value: '$8,611' }, { label: 'Phone', value: '$1,763' }, { label: 'Clothing', value: '$3,526' }, { label: 'Social life', value: '$3,549' }],
        source: 'reportBudget',
      },
      { label: 'Emergency reserve (5%)', value: '$2,422', source: 'reportBudget' },
    ],
    steps: ['$17,568 + $4,288 + $9,131 + $8,611 + $0 + $1,763 + $3,526 + $3,549 + $2,422 = $50,858', 'The report prints $50,857, because each item is rounded on its own.'],
    figures: ['$50,857'],
  },
  budgetFamily: {
    title: 'A dignified budget for a couple with two children',
    result: '$121,541 a year after tax',
    kind: 'arithmetic',
    inputs: [
      { label: 'Housing with utilities', value: '$21,564', source: 'reportBudget' },
      { label: 'Health care', value: '$27,160', source: 'reportBudget' },
      { label: 'Child care', value: '$20,678', source: 'reportBudget' },
      {
        label: 'Everyday costs',
        parts: [{ label: 'Food', value: '$12,445' }, { label: 'Transport', value: '$14,443' }, { label: 'Phone', value: '$2,354' }, { label: 'Clothing', value: '$8,112' }, { label: 'Social life', value: '$8,998' }],
        source: 'reportBudget',
      },
      { label: 'Emergency reserve (5%)', value: '$5,788', source: 'reportBudget' },
    ],
    steps: ['$21,564 + $12,445 + $27,160 + $14,443 + $20,678 + $2,354 + $8,112 + $8,998 + $5,788 = $121,542', 'The report prints $121,541, because each item is rounded on its own.'],
    figures: ['$121,541'],
  },
  shares: {
    title: 'Housing, health care and child care as a share of each budget',
    result: '50–58%',
    kind: 'arithmetic',
    inputs: [
      {
        label: 'Single adult',
        parts: [{ label: 'Housing', value: '$17,568' }, { label: 'Health care', value: '$9,131' }, { label: 'Child care', value: '$0' }, { label: 'Total', value: '$50,857' }],
        source: 'reportBudget',
      },
      {
        label: 'Parent + child',
        parts: [{ label: 'Housing', value: '$21,564' }, { label: 'Health care', value: '$13,385' }, { label: 'Child care', value: '$11,469' }, { label: 'Total', value: '$79,993' }],
        source: 'reportBudget',
      },
      {
        label: 'Couple',
        parts: [{ label: 'Housing', value: '$17,568' }, { label: 'Health care', value: '$18,153' }, { label: 'Total', value: '$71,919' }],
        source: 'reportBudget',
      },
      {
        label: 'Couple + 2',
        parts: [{ label: 'Housing', value: '$21,564' }, { label: 'Health care', value: '$27,160' }, { label: 'Child care', value: '$20,678' }, { label: 'Total', value: '$121,541' }],
        source: 'reportBudget',
      },
    ],
    steps: [
      'Single adult: ($17,568 + $9,131) ÷ $50,857 = 52%',
      'Parent + child: ($21,564 + $13,385 + $11,469) ÷ $79,993 = 58%',
      'Couple: ($17,568 + $18,153) ÷ $71,919 = 50%',
      'Couple + 2: ($21,564 + $27,160 + $20,678) ÷ $121,541 = 57%',
      'Lowest to highest: 50–58%',
    ],
    figures: ['50–58%'],
  },
  cashNeed: {
    title: 'What a single adult needs in cash once services are provided',
    result: '$22,823 a year',
    kind: 'arithmetic',
    inputs: [
      {
        label: 'Everyday costs',
        parts: [{ label: 'Food', value: '$4,288' }, { label: 'Transport', value: '$8,611' }, { label: 'Phone', value: '$1,763' }, { label: 'Clothing', value: '$3,526' }, { label: 'Social life', value: '$3,549' }],
        source: 'reportNeeds',
      },
      { label: 'Emergency reserve', value: '5%', source: 'reportBudget' },
      { label: 'The whole budget', value: '$50,857', source: 'reportBudget' },
      {
        label: 'The cash floor, single adult living alone',
        parts: [{ label: '70% tier', value: '$15,960' }, { label: 'Full standard', value: '$22,800' }],
        source: 'proposalHouseholds',
      },
    ],
    steps: [
      '($4,288 + $8,611 + $1,763 + $3,526 + $3,549) × 1.05 = $22,823',
      'In kind: $50,857 − $22,823 = $28,034',
      'The cash floor rows: $15,960 on the 70% tier, $22,800 at the full standard',
    ],
    figures: ['22,823', '28,034'],
    note: 'The other households’ rows follow the same rule. Their floors are on the step about the cash floor.',
  },
  povertyMultiple: {
    title: 'The dignified budget against the poverty guideline',
    result: '3.2 times for a single adult',
    kind: 'arithmetic',
    inputs: [
      { label: 'Dignified budget, single adult', value: '$50,857', source: 'reportBudget' },
      { label: '2026 poverty guideline, one person', value: '$15,960', source: 'proposalHouseholds' },
    ],
    steps: ['$50,857 ÷ $15,960 = 3.2'],
    figures: ['3.2'],
    note: 'The 3.7 for larger households divides by the guideline for their size, which the report uses but does not print.',
  },
  spread: {
    title: 'How much more a dignified life costs in New York, San Francisco and Boston',
    result: '22–54% more',
    kind: 'arithmetic',
    inputs: [
      { label: 'Boston, single adult', value: '$62,119', source: 'reportSpread' },
      { label: 'San Francisco, couple + 2', value: '$187,500', source: 'reportSpread' },
      {
        label: 'National median',
        parts: [{ label: 'Single adult', value: '$50,857' }, { label: 'Couple + 2', value: '$121,541' }],
        source: 'reportSpread',
      },
    ],
    steps: ['Boston, single adult: $62,119 ÷ $50,857 = 1.22, so 22% more', 'San Francisco, couple + 2: $187,500 ÷ $121,541 = 1.54, so 54% more'],
    figures: ['22–54%'],
    note: 'One case falls outside the range: a couple in Boston, $81,700 ÷ $71,919 = 1.14, needs 14% more.',
  },
  snap918: {
    title: 'What a jobless adult gets after unemployment insurance',
    result: '$918 a year, under 2% of a dignified budget',
    kind: 'arithmetic',
    inputs: [
      { label: 'SNAP, months in any 36', value: '3', source: 'reportJobless' },
      { label: 'SNAP a month', value: '$306', source: 'reportJobless' },
      { label: 'Dignified budget, single adult', value: '$50,857', source: 'reportJobless' },
    ],
    steps: ['3 × $306 = $918', '$918 ÷ $50,857 = 1.8%, under 2%'],
    figures: ['$918', '2%'],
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
    result: 'Launch +0.60, year 4 +0.91, year 8 +0.36 and year 15 +0.06% of GDP',
    kind: 'model',
    method: `${MODEL} Revenue is scored on the same changed earnings, net of the existing taxes the levy erodes and of the taxes lost with output.`,
    assumptions: CENTRAL,
    inputs: [
      {
        label: 'Launch',
        parts: [{ label: 'Revenue', value: '11.00' }, { label: 'Cost', value: '10.40' }],
        model: 'launchCentral',
      },
      {
        label: 'Year 4',
        parts: [{ label: 'Revenue', value: '12.28' }, { label: 'Cost', value: '11.37' }],
        model: 'phases',
      },
      {
        label: 'Year 8',
        parts: [{ label: 'Revenue', value: '12.43' }, { label: 'Cost', value: '12.07' }],
        model: 'fullCentral',
      },
      {
        label: 'Year 15',
        parts: [{ label: 'Revenue', value: '12.38' }, { label: 'Cost', value: '12.32' }],
        model: 'steadyCentral',
      },
    ],
    steps: ['Launch: 11.00 − 10.40 = +0.60', 'Year 4: 12.28 − 11.37 = +0.91', 'Year 8: 12.43 − 12.07 = +0.36', 'Year 15: 12.38 − 12.32 = +0.06'],
    output: 'phases',
    code: ['codePhase', 'codeRevenue'],
    figures: ['0.60%', '0.91%', '0.36%', '0.06%'],
  },
  balance8: {
    title: 'The year-8 balance after the work response',
    result: '+0.36% of GDP',
    kind: 'model',
    method: MODEL,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Revenue', value: '12.43% of GDP', model: 'fullCentral' },
      { label: 'Cost', value: '12.07% of GDP', model: 'fullCentral' },
    ],
    steps: ['12.43 − 12.07 = +0.36'],
    output: 'fullCentral',
    code: ['codePhase', 'codeRevenue'],
    figures: ['12.43', '12.07', '0.36%'],
  },
  balance15: {
    title: 'The year-15 margin',
    result: '+0.06% of GDP, about $20bn a year',
    kind: 'model',
    method: MODEL,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Revenue', value: '12.38% of GDP', model: 'steadyCentral' },
      { label: 'Cost', value: '12.32% of GDP', model: 'steadyCentral' },
      { label: '1% of GDP', value: '$331bn', source: 'proposalWork' },
    ],
    steps: ['12.38 − 12.32 = +0.06% of GDP', '0.06% × $331bn = about $20bn a year'],
    output: 'steadyCentral',
    code: ['codePhase', 'codeRevenue'],
    figures: ['0.06%'],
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
    result: '0.27% of GDP missing; 2.01% to pay it',
    kind: 'model',
    method: `${MODEL} Paying the missing cash raises what a person receives when not working, so the tax on work rises for everyone in the floor’s range and some stop working.`,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Cash the 27.9 million adults below the standard are missing', value: '0.27% of GDP', model: 'fullShortfall' },
      { label: 'Cost of the full standard for every adult, against the plan', value: '2.01% of GDP', model: 'steady100' },
    ],
    steps: ['2.01 ÷ 0.27 = 7.4, about seven times'],
    output: 'steady100',
    code: ['codeBehave'],
    figures: ['0.27%', '2.01%'],
  },

  // ---------- The work response (model outputs) ----------
  workResponse: {
    title: 'How many fewer people work at year 8',
    result: '20.1 million fewer',
    kind: 'model',
    method: MODEL,
    assumptions: [...CENTRAL, 'Tax rates are measured per dollar of what a job costs the employer, so the employer’s payroll tax and health contribution count.'],
    inputs: [
      { label: 'People in work without the plan', value: '172.6 million', model: 'fullCentral' },
      { label: 'People in work with it', value: '152.5 million', model: 'fullCentral' },
    ],
    steps: ['172.6 million − 152.5 million = 20.1 million'],
    output: 'fullCentral',
    code: ['codeBehave'],
    figures: ['20.1 million'],
  },
  levyYield: {
    title: 'What the levy raises at year 8',
    result: '7.44% of GDP, net',
    kind: 'model',
    method: `${MODEL} The levy is scored on the changed incomes, and the income and payroll taxes lost with them are taken off.`,
    assumptions: CENTRAL,
    inputs: [
      { label: 'Levy if nobody changed how much they work', value: '14.35% of GDP', model: 'fullCentral' },
      { label: 'Levy after the work response', value: '11.38', model: 'fullCentral' },
      { label: 'Existing taxes lost', value: '3.95', model: 'fullCentral' },
    ],
    steps: ['11.38 − 3.95 = 7.43, printed 7.44 because the model rounds after subtracting'],
    output: 'fullCentral',
    code: ['codeBehave'],
    figures: ['14.35%', '11.38'],
  },
  slowerWithdrawal: {
    title: 'The cost of withdrawing the floor at 20%',
    result: '$56,000 for each worker kept',
    kind: 'model',
    method: `${MODEL} Here the year-8 plan is run again with the floor withdrawn at 20 cents per take-home dollar in place of 50.`,
    assumptions: CENTRAL,
    inputs: [
      { label: 'People kept in work', value: '+5.2 million', model: 'designVariants' },
      { label: 'Change in the year-8 balance', value: '−0.88% of GDP', model: 'designVariants' },
      { label: '1% of GDP', value: '$331bn', source: 'proposalN1' },
    ],
    steps: ['0.88% × $331bn = $291bn a year', '$291bn ÷ 5.2 million = $56,000 each'],
    output: 'designVariants',
    code: ['codeBehave'],
    figures: ['5.2 million', '0.88%'],
  },
  workAllowance: {
    title: 'The work allowance, the first remaining step',
    result: '0.61% of GDP; 10.7 million reach the standard',
    kind: 'model',
    method: `${MODEL} Here the year-15 plan is run with the work allowance in force.`,
    assumptions: CENTRAL,
    inputs: [
      {
        label: 'People below the standard',
        parts: [{ label: 'The plan', value: '27.9 million' }, { label: 'With the allowance', value: '17.2 million' }],
        model: 'remainingSteps',
      },
      {
        label: 'People in work',
        parts: [{ label: 'The plan', value: '152.5 million' }, { label: 'With the allowance', value: '154.2 million' }],
        model: 'remainingSteps',
      },
      { label: 'Change in the balance', value: '−0.61% of GDP', model: 'steadyAllow' },
    ],
    steps: ['27.9 million − 17.2 million = 10.7 million reach the standard', '154.2 million − 152.5 million = 1.7 million more in work'],
    output: 'steadyAllow',
    code: ['codeBehave'],
    figures: ['0.61%', '1.7 million', '10.7 million'],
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
    result: '14.8%',
    kind: 'arithmetic',
    inputs: [
      { label: 'Year-15 cost, % of today’s GDP', value: '12.32', model: 'steadyCentral' },
      { label: 'Output lost with the work', value: '16.8%', model: 'lostOutput' },
    ],
    steps: ['12.32 ÷ (1 − 0.168) = 14.8%'],
    figures: ['14.8%'],
  },

  // ---------- Single risks (model sensitivities) ----------
  claimants: {
    title: 'If more adults claim than the survey shows',
    result: '0.14–0.41% of GDP',
    kind: 'model',
    method: 'Each extra claimant is costed with no income and renting alone, at the 70% amount, with housing, errors and health cover.',
    assumptions: ['$45,558 for each extra adult at the year-8 floor.'],
    inputs: [
      {
        label: 'More adults claiming than the survey shows',
        parts: [{ label: 'Low', value: '1 million' }, { label: 'High', value: '3 million' }],
        source: 'proposalN1',
      },
      { label: 'Cost of each extra adult', value: '$45,558', model: 'claimants' },
      { label: '1% of GDP', value: '$331bn', source: 'proposalN1' },
    ],
    steps: ['1 million × $45,558 = $45.6bn, 0.14% of GDP', '3 million × $45,558 = $136.7bn, 0.41% of GDP'],
    output: 'claimants',
    figures: ['0.14–0.41%'],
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
    result: 'Cap $13,045 a year, against a typical payment of $17,590',
    kind: 'arithmetic',
    inputs: [
      { label: 'National median two-bedroom rent', value: '$1,797 a month', source: 'reportMoving' },
      { label: 'Owner element at national prices', value: '$8,519 a year', source: 'reportMoving' },
      { label: 'Median principal and interest', value: '$17,590 a year', source: 'reportMoving' },
    ],
    steps: ['$1,797 × 12 = $21,564 a year', 'Cap: $21,564 − $8,519 = $13,045', 'Short: $17,590 − $13,045 = $4,545 a year'],
    figures: ['$13,045', '$17,590'],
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
    result: '10% of pay',
    kind: 'model',
    method: 'The model applies the contribution to pay after the work response, so it raises less than it would on today’s pay.',
    assumptions: CENTRAL,
    inputs: [
      { label: 'What employers spend on cover today', value: '3.44% of GDP', model: 'employer' },
      { label: 'What 10% raises on today’s pay', value: '4.40% of GDP', model: 'employer' },
      { label: 'What 10% raises at year 8', value: '3.36% of GDP', model: 'employer' },
    ],
    steps: ['3.44 ÷ 4.40 × 10% = 7.8%: the rate if nobody changed how much they worked', 'At 10%, after the work response: 3.36% of GDP'],
    output: 'employer',
    code: ['codeEmployer'],
    figures: ['7.8%', '10%'],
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
    result: '2.0–4.0% of GDP short a year',
    kind: 'model',
    method: `${MODEL} Each scenario re-runs the work response and the levy on that scenario’s incomes, with the rent tax on AI’s rise in excess profits and the land-gain tax collecting.`,
    assumptions: ['Labor income falls 25% and output does not rise.', 'Payroll taxes fall by 1.4% of GDP.', 'Reserve at year 8: 6.5% of GDP.'],
    inputs: [
      { label: 'Mildest scenario, best end', value: '−2.02', model: 'aiScenarios' },
      { label: 'Worst scenario, worst end', value: '−3.99', model: 'aiScenarios' },
      { label: 'Reserve at the end of year 8', value: '6.5% of GDP', model: 'reservePath' },
    ],
    steps: ['Balance: −2.02 to −3.99, about −2.0 to −4.0', '6.5 ÷ 3.99 = 1.6 years, about a year and a half', '6.5 ÷ 2.02 = 3.2 years, about three'],
    output: 'aiScenarios',
    code: ['codeAi'],
    figures: ['2.0', '4.0'],
  },
  wealthShare: {
    title: 'The wealth tax’s share of the plan’s revenue',
    result: '6%',
    kind: 'arithmetic',
    inputs: [
      { label: 'Wealth tax, year 8', value: '0.75% of GDP', model: 'fullRevenue' },
      { label: 'All revenue, year 8', value: '12.43% of GDP', model: 'fullRevenue' },
    ],
    steps: ['0.75 ÷ 12.43 = 6%'],
    figures: ['0.75%', '6%'],
  },
  levyPeak: {
    title: 'Three more points of levy at year 8',
    result: '+0.03% of GDP',
    kind: 'model',
    method: `${MODEL} Here the year-8 plan is run with a 30% levy.`,
    assumptions: CENTRAL,
    inputs: [
      {
        label: 'Central case',
        parts: [{ label: 'Extra revenue', value: '+0.58' }, { label: 'Extra cost', value: '+0.55' }],
        model: 'levers',
      },
      { label: 'High case: net', value: '−0.62', model: 'levers' },
    ],
    steps: ['0.58 − 0.55 = 0.03', 'High case: −0.62'],
    output: 'levers',
    code: ['codeBehave'],
    figures: ['0.58%', '0.03', '0.62'],
  },
  constitutional: {
    title: 'If the land value and wealth taxes were struck down',
    result: 'a year-8 balance of about −2.2% of GDP',
    kind: 'arithmetic',
    inputs: [
      { label: 'Land value tax, year 8', value: '1.80% of GDP', model: 'fullRevenue' },
      { label: 'Wealth tax, year 8', value: '0.75', model: 'fullRevenue' },
      { label: 'Year-8 balance', value: '+0.36', model: 'fullCentral' },
    ],
    steps: ['1.80 + 0.75 = 2.55', '0.36 − 2.55 = −2.19, about −2.2'],
    figures: ['2.55%', '2.2'],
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
    result: '$61,000 of value',
    kind: 'arithmetic',
    inputs: [
      { label: 'Average plot', value: '$272,000', source: 'proposalN10' },
      { label: 'Allowance', value: '$150,000', source: 'proposalN10' },
      { label: 'Fall in the price of taxed land', value: 'about half (50%)', source: 'proposalN10' },
    ],
    steps: ['($272,000 − $150,000) × 50% = $61,000'],
    figures: ['$61,000'],
  },
  vatNet: {
    title: 'What a VAT would net once the floor is protected',
    result: 'about 0.6% of GDP',
    kind: 'arithmetic',
    inputs: [
      { label: 'A 21% VAT raises', value: '2.87% of GDP', source: 'debateC11' },
      { label: 'Keeping the floor and housing help whole costs', value: '2.23% of GDP', source: 'debateC11' },
      { label: 'Net, as the log prints it', value: '0.63% of GDP', source: 'debateC11' },
    ],
    steps: ['2.87 − 2.23 = 0.64, printed as 0.63 from unrounded figures', '0.63 rounds to about 0.6% of GDP'],
    figures: ['0.6%'],
  },
  taxTake: {
    title: 'Tax as a share of GDP with the plan',
    result: 'about 38%, or 41% with the employers’ contribution',
    kind: 'arithmetic',
    inputs: [
      { label: 'OECD average', value: '34% of GDP', source: 'proposalRates' },
      { label: 'US gap to it', value: '8.7 points', source: 'proposalRates' },
      { label: 'New taxes', value: '12.4% of GDP', source: 'proposalRates' },
      { label: 'Employers’ health contribution', value: '3.4% of GDP', source: 'proposalRates' },
    ],
    steps: ['34 − 8.7 = 25.3, about 25%', '25.3 + 12.4 = 37.7, about 38%', '37.7 + 3.4 = 41.1, about 41%'],
    figures: ['25%', '38%', '41%'],
  },

  // ---------- Homes and the corps ----------
  gdpPerWorker: {
    title: 'How much the ceilings’ cap rose, October 2011 to October 2026',
    result: '81.6%',
    kind: 'arithmetic',
    inputs: [
      {
        label: '2026',
        parts: [{ label: 'Nominal GDP', value: '$33,056.2bn' }, { label: 'Employment', value: '162.7 million' }],
        source: 'proposalN3',
      },
      {
        label: '2011',
        parts: [{ label: 'Nominal GDP', value: '$15,647.7bn' }, { label: 'Employment', value: '139.9 million' }],
        source: 'proposalN3',
      },
    ],
    steps: ['($33,056.2bn ÷ 162.7 million) ÷ ($15,647.7bn ÷ 139.9 million) = 1.816, a rise of 81.6%'],
    figures: ['81.6%'],
    note: 'The proposal takes the GDP and employment series from FRED. Rents rose 76.6% over the same years.',
  },
  homesAdded: {
    title: 'Homes the program adds if private building is displaced',
    result: '4.2 million',
    kind: 'arithmetic',
    inputs: [
      { label: 'New social homes', value: '6 million', source: 'proposalN4' },
      { label: 'Share that replace private building', value: '30%', source: 'proposalN4' },
    ],
    steps: ['6 million × 0.7 = 4.2 million'],
    figures: ['4.2 million'],
    note: 'The 3 million bought homes add none, and if 100% are displaced the program adds none.',
  },
  lending: {
    title: 'The social-housing loans',
    result: '$2.43 trillion over fifteen years',
    kind: 'arithmetic',
    inputs: [
      { label: 'New homes', value: '6 million at $280,000', source: 'proposalN4' },
      { label: 'Bought homes', value: '3 million at $250,000', source: 'proposalN4' },
    ],
    steps: ['6 million × $280,000 = $1.68 trillion', '3 million × $250,000 = $0.75 trillion', '$1.68 trillion + $0.75 trillion = $2.43 trillion'],
    figures: ['$2.43 trillion'],
  },
  designTypes: {
    title: 'Homes for each building type',
    result: '300,000 a type',
    kind: 'arithmetic',
    inputs: [
      { label: 'New homes', value: '6 million', source: 'proposalN4' },
      { label: 'Building types', value: '20', source: 'proposalN4' },
    ],
    steps: ['6 million ÷ 20 = 300,000'],
    figures: ['300,000'],
  },
  buildout: {
    title: 'Social homes added, running total',
    result: '9 million by year 15',
    kind: 'arithmetic',
    inputs: [
      {
        label: 'Ceiling on homes a year',
        parts: [{ label: 'Years 1–2', value: '150,000' }, { label: 'Years 3–5', value: '400,000' }, { label: 'Years 6–15', value: '750,000' }],
        source: 'proposalN4',
      },
    ],
    steps: [
      'Years 1–2: 2 × 150,000 = 0.3 million',
      'Years 3–5: 0.3 million + 3 × 400,000 = 1.5 million',
      'Years 6–8: 1.5 million + 3 × 750,000 = 3.75 million',
      'Years 9–11: 3.75 million + 3 × 750,000 = 6 million',
      'Years 12–15: 6 million + 4 × 750,000 = 9 million',
    ],
    figures: ['0.3m', '1.5m', '3.75m', '6m', '9m'],
    note: 'The split of each year between new and bought homes is the page’s illustration of the pace; the proposal sets only the totals.',
  },
  inspections: {
    title: 'Inspecting every allowance home',
    result: 'about $2.8bn a year and 14,000 inspectors',
    kind: 'arithmetic',
    inputs: [
      { label: 'Private rentals let with an allowance', value: '41 million', source: 'proposalN5' },
      { label: 'Each home inspected at least every', value: '3 years', source: 'proposalN5' },
      { label: 'Cost of an inspection', value: '$200', source: 'proposalN5' },
      { label: 'Inspections one inspector does a year', value: 'roughly 1,000', source: 'proposalN5' },
    ],
    steps: ['41 million ÷ 3 ≈ 14 million inspections a year', '14 million × $200 = about $2.8bn', '14 million ÷ 1,000 = about 14,000 inspectors'],
    figures: ['14 million', '$200', '$2.8bn', '14,000'],
  },
  premiumYear: {
    title: 'The pay premium for a full-time worker',
    result: 'about $7,200 a year',
    kind: 'arithmetic',
    inputs: [
      { label: 'Pay premium', value: '$4 an hour', source: 'proposalN7' },
      { label: 'Hours a year, full time', value: '1,800', model: 'codePremium' },
    ],
    steps: ['$4 × 1,800 = $7,200'],
    figures: ['$7,200'],
  },
  corpsGain: {
    title: 'What a full-time corps place is worth, from year 8',
    result: '$18,500 for an owner, $15,100 for a renter',
    kind: 'arithmetic',
    inputs: [
      {
        label: 'Better off on $40,000 of pay',
        parts: [{ label: 'Owner', value: '$11,300' }, { label: 'Renter', value: '$7,900' }],
        source: 'proposalN13',
      },
      { label: 'Pay premium, not taxed or withdrawn', value: '$7,200', source: 'proposalN13' },
    ],
    steps: ['Owner: $11,300 + $7,200 = $18,500', 'Renter: $7,900 + $7,200 = $15,100'],
    figures: ['$18,500', '$15,100'],
    note: 'The $11,300 and $7,900 are stated in the proposal without a derivation.',
  },
  corpsShare: {
    title: 'The corps against the jobless',
    result: 'about 2%',
    kind: 'arithmetic',
    inputs: [
      { label: 'Places the program can use', value: '250,000–300,000', source: 'proposalN13' },
      { label: 'Jobless adults who want work', value: '12.3 million', source: 'proposalN13' },
    ],
    steps: ['250,000 ÷ 12.3 million = 2.0%', '300,000 ÷ 12.3 million = 2.4%'],
    figures: ['2%'],
  },
  doctors: {
    title: 'Residency applicants left without a post',
    result: '10,178, under 1% of licensed physicians',
    kind: 'arithmetic',
    inputs: [
      { label: 'Applicants for a first-year post, 2026', value: '51,108', source: 'proposalN6' },
      { label: 'Applicants who got one', value: '40,930', source: 'proposalN6' },
      { label: 'Licensed physicians', value: '1,082,187', source: 'proposalN6' },
    ],
    steps: ['51,108 − 40,930 = 10,178', '10,178 ÷ 1,082,187 = 0.94%, under 1%', '1,082,187 ≈ 1.08 million'],
    figures: ['10,178', '1.08 million'],
  },

  // ---------- Records that answer software ----------
  adminSavings: {
    title: 'What records that answer software could save in checking costs',
    result: '$2.8bn to $14.3bn a year, 0.008% to 0.043% of GDP',
    kind: 'arithmetic',
    inputs: [
      {
        label: 'SNAP, FY2023',
        source: 'fnsSnapSar',
        parts: [
          { label: 'States’ administrative cost before federal cost sharing', value: '$11.122bn' },
          { label: 'Federal reimbursement', value: '$5.2bn' },
          { label: 'Of which certification', value: '$3.4bn' },
        ],
      },
      { label: 'Medicaid eligibility systems, FY2023', value: '$8.501bn', source: 'macpacAdmin' },
      { label: 'Housing-voucher administrative fees, FY2023', value: '$2,777.6m', source: 'hudVoucherFees' },
      {
        label: 'Housing agencies’ front-line time',
        source: 'hudFeeStudy',
        parts: [
          { label: 'Existing tenants, mainly annual income re-checks', value: '50%' },
          { label: 'Intake, eligibility and lease-up', value: '16%' },
        ],
      },
      {
        label: 'IRS cost per case',
        source: 'gaoCaseCosts',
        parts: [
          { label: 'Worked from matched records', value: '$52' },
          { label: 'Correspondence exam that asks for proof', value: '$274' },
        ],
      },
      {
        label: 'Denmark’s mandatory digital post, central government',
        source: 'rigsrevisionen',
        parts: [
          { label: 'Saving realised in 2015', value: 'DKK 48m' },
          { label: 'Saving forecast', value: 'DKK 244m' },
        ],
      },
      {
        label: 'Universal Credit, 2022–23',
        source: 'naoUcProgress',
        parts: [
          { label: 'Estimated cost of the benefits it replaced', value: '£1,637m' },
          { label: 'Saving against that cost', value: '£349m' },
        ],
      },
      { label: '1% of GDP', value: '$331bn', source: 'proposalWork' },
    ],
    steps: [
      'SNAP: $3.4bn ÷ $5.2bn = 65.4% certification; 65.4% × $11.122bn = $7.27bn',
      'Medicaid: $8.50bn',
      'Housing vouchers: 50% + 16% = 66%; 66% × $2,777.6m = $1.83bn',
      'Today’s checking cost: $7.27bn + $8.50bn + $1.83bn = $17.6bn a year',
      'High rate: 1 − $52 ÷ $274 = 81.0% less per check',
      'High end: 81.0% × $17.6bn = $14.3bn a year; $14.3bn ÷ $331bn = 0.043% of GDP',
      'Share realised in Denmark: DKK 48m ÷ DKK 244m = 19.7%',
      'Low end: 81.0% × 19.7% = 15.9%; 15.9% × $17.6bn = $2.8bn a year; $2.8bn ÷ $331bn = 0.008% of GDP',
      'Check: £349m ÷ £1,637m = 21.3%; 21.3% × $17.6bn = $3.75bn, about $3.8bn a year',
    ],
    figures: ['$17.6bn', '$14.3bn', '$2.8bn'],
    note: 'A range of potential savings, not a costing, and not in the budget: the plan’s administration line already assumes checks this cheap. The high end assumes every check moves to a records match. Both rates come from other settings (US tax cases, Danish digital post), so the range shows size, not a forecast. The cost of building the interfaces is not modeled.',
  },
  adminPerAdult: {
    title: 'The plan’s administration line for each adult paid',
    result: 'about $78 a year for each adult paid, against SNAP’s $499 a household',
    kind: 'arithmetic',
    inputs: [
      { label: 'Administration of the floor at year 8 (0.7% of its cost)', value: '0.038% of GDP', model: 'fullBudget' },
      { label: 'Adults on the floor at year 8', value: '161.5 million', model: 'fullCentral' },
      { label: '1% of GDP', value: '$331bn', source: 'proposalWork' },
      { label: 'SNAP administration per household a month, FY2023', value: '$41.62', source: 'fnsSnapSar' },
    ],
    steps: ['0.038% × $331bn = $12.6bn a year', '$12.6bn ÷ 161.5 million = about $78 a year for each adult', 'SNAP: $41.62 × 12 = $499 a household a year'],
    figures: ['$78', '$499'],
  },

  housingAdmin: {
    title: 'Running the housing guarantee, which the budget books no administration for',
    result: 'about $8bn to $50.6bn a year at year 8 (0.025–0.15% of GDP)',
    kind: 'arithmetic',
    inputs: [
      { label: 'Administration charge on the cash floor', value: '0.7% of its cost', source: 'proposalCost' },
      { label: 'Housing guarantee at year 8', value: '3.51% of GDP', source: 'proposalCost' },
      { label: 'Renting households helped at year 8', value: '41.9 million', source: 'proposalN3' },
      { label: 'Housing-voucher fees per family, FY2023', value: 'about $1,208 a year', source: 'reportRecords' },
      { label: '1% of GDP', value: '$331bn', source: 'proposalWork' },
      { label: 'Year-15 margin', value: '0.06% of GDP', source: 'proposalCost' },
    ],
    steps: [
      'At the floor’s rate: 0.7% × 3.51% = 0.025% of GDP; 0.025% × $331bn = about $8bn a year',
      'At voucher fees: $1,208 × 41.9 million = $50.6bn a year; $50.6bn ÷ $331bn = 0.15% of GDP',
      'Year-15 margin: 0.06% × $331bn = about $20bn a year',
    ],
    figures: ['$8bn', '$50.6bn'],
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
