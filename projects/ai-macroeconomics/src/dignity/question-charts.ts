// Small charts for the question cards: shown after an answer whose point is a comparison of magnitudes,
// a range of cases, a trend or a threshold. Every number is copied from the section its `source` names
// (research/policy-proposal.md or research/report.md); none is computed here. A range is drawn as a range.
// Red marks only the series that shows what is unsolved, and only on a red card (see DESIGN.md).
import type { BarChartSpec, ColumnChartSpec } from '../landing/page';
import type { SourceId } from './sources';

type QuestionChart = (BarChartSpec | ColumnChartSpec) & { source: SourceId };

export const questionCharts = {
  // floor: Won't people stop working? (proposal 5.2)
  levyYield: {
    kind: 'bars',
    title: 'What the levy raises at year 8, before and after the work response',
    source: 'proposalCost',
    calc: 'levyYield',
    unit: '% of GDP, year 8, central case',
    max: 16,
    groups: [
      {
        rows: [
          { label: 'If nobody changed how much they work', value: 14.35, display: '14.35%', tone: 'slate' },
          { label: 'After the work response', value: 11.38, display: '11.38%', tone: 'blue' },
          { label: 'Net, after 3.95 lost from existing taxes', value: 7.44, display: '7.44%', tone: 'indigo' },
        ],
      },
    ],
  },
  // floor: Then why not withdraw the floor more slowly? (proposal N1, the table of withdrawal rates)
  slowerWithdrawal: {
    kind: 'bars',
    title: 'Other withdrawal rates against the plan’s 50%: people kept in work and the cost',
    source: 'proposalN1',
    calc: 'slowerWithdrawal',
    unit: 'Year 8, central case; each rate compared with the plan’s 50% of take-home pay',
    max: 6,
    groups: [
      {
        label: 'People kept in work, million',
        min: -2,
        max: 6,
        rows: [
          { label: 'Withdraw at 40%', value: 1.7, display: '+1.7m', tone: 'green' },
          { label: 'At 30%', value: 3.4, display: '+3.4m', tone: 'green' },
          { label: 'At 20%', value: 5.2, display: '+5.2m', tone: 'green' },
          { label: 'At 60%', value: -1.6, display: '−1.6m', tone: 'green' },
        ],
      },
      {
        label: 'Change in the year-8 balance, % of GDP',
        min: -1,
        max: 0.3,
        rows: [
          { label: 'Withdraw at 40%', value: -0.24, display: '−0.24', tone: 'indigo' },
          { label: 'At 30%', value: -0.54, display: '−0.54', tone: 'indigo' },
          { label: 'At 20%', value: -0.88, display: '−0.88', tone: 'indigo' },
          { label: 'At 60%', value: 0.18, display: '+0.18', tone: 'indigo' },
        ],
      },
    ],
  },
  // home: Won't capped ceilings fall behind real rents? (proposal N3)
  ceilings: {
    kind: 'bars',
    title: 'Rents against the ceilings’ cap and lower bound, October 2011 to October 2026',
    source: 'proposalN3',
    calc: 'gdpPerWorker',
    unit: 'Rise over the fifteen years, %',
    max: 90,
    groups: [
      {
        rows: [
          { label: 'Nominal GDP per worker (the cap)', value: 81.6, display: '+81.6%', tone: 'blue' },
          { label: 'Rents', value: 76.6, display: '+76.6%', tone: 'indigo' },
          { label: 'Prices outside shelter (the lower bound)', value: 39.1, display: '+39.1%', tone: 'slate' },
        ],
      },
    ],
  },
  // build: Will nine million social homes add nine million homes? (proposal N4)
  homesAdded: {
    kind: 'bars',
    title: 'Homes the program adds to the stock, by how far new homes displace private building',
    source: 'proposalN4',
    calc: 'homesAdded',
    unit: 'Million homes over fifteen years',
    max: 10,
    groups: [
      {
        rows: [
          { label: 'Social homes planned', value: 9, display: '9m', tone: 'slate' },
          { label: 'Added by the 3m bought homes', value: 0, display: 'none', tone: 'blue' },
          { label: 'Added by the 6m new homes, if 30% are displaced', value: 4.2, display: '4.2m', tone: 'blue' },
          { label: 'Added by the 6m new homes, if 100% are displaced', value: 0, display: 'none', tone: 'blue' },
        ],
      },
    ],
  },
  // build: Who builds them? (proposal N4)
  buildWorkers: {
    kind: 'bars',
    title: 'Workers the program needs at its full rate, against the industry’s shortage',
    source: 'proposalN4',
    calc: 'buildWorkforce',
    unit: 'Thousand full-time workers; a bar from one end to the other is a range',
    max: 600,
    groups: [
      {
        rows: [
          { label: 'Needed for the new homes alone', value: [250, 350], display: '250k–350k', tone: 'blue' },
          { label: 'Needed with retrofits, upkeep and site work', value: [440, 530], display: '440k–530k', tone: 'blue' },
          { label: 'The industry’s existing shortage, a year', value: 350, display: 'about 350k', tone: 'slate' },
          { label: 'Draw on existing workers with robots and the corps, from year 6', value: 300, display: 'about 300k', tone: 'green' },
        ],
      },
    ],
  },
  // corps: With the floor withdrawn, is a place worth taking? (proposal N13)
  corpsGain: {
    kind: 'bars',
    title: 'How much better off a full-time $40,000 corps place leaves a member, from year 8',
    source: 'proposalN13',
    calc: 'corpsGain',
    unit: 'Dollars a year, against not working',
    max: 20000,
    legend: [
      { name: 'From the pay, after tax and reduced help', tone: 'blue' },
      { name: 'With the $4-an-hour pay premium', tone: 'green' },
    ],
    groups: [
      {
        label: 'Owner on the floor',
        rows: [
          { label: 'From the pay', value: 11300, display: '$11,300', tone: 'blue' },
          { label: 'With the premium', value: 18500, display: '$18,500', tone: 'green' },
        ],
      },
      {
        label: 'Renter on the floor',
        rows: [
          { label: 'From the pay', value: 7900, display: '$7,900', tone: 'blue' },
          { label: 'With the premium', value: 15100, display: '$15,100', tone: 'green' },
        ],
      },
    ],
  },
  // health: Will hospitals and doctors accept public prices? (proposal 5.1 and 5.2) Red card: the red line is the unsolved risk.
  publicPrices: {
    kind: 'bars',
    title: 'The surplus in each phase, against the cost of paying employer-plan prices',
    source: 'proposalCost',
    calc: 'publicPrices',
    unit: '% of GDP, central case',
    max: 1.2,
    labelWidth: '4.5rem',
    marker: { value: 1.06, label: 'Employer-plan prices would add 1.06', tone: 'red' },
    groups: [
      {
        rows: [
          { label: 'Launch', value: 0.6, display: '+0.60', tone: 'green' },
          { label: 'Year 4', value: 0.91, display: '+0.91', tone: 'green' },
          { label: 'Year 6', value: 0.85, display: '+0.85', tone: 'green' },
          { label: 'Year 8', value: 0.36, display: '+0.36', tone: 'green' },
          { label: 'Year 15', value: 0.06, display: '+0.06', tone: 'green' },
        ],
      },
    ],
  },
  // health: Couldn't the public plan hire the people that training limits keep out of medicine? (proposal N6)
  doctors: {
    kind: 'bars',
    title: 'Residency applicants left without a post, against all licensed physicians',
    source: 'proposalN6',
    calc: 'doctors',
    unit: 'People; the 2026 residency match',
    max: 1100000,
    groups: [
      {
        rows: [
          { label: 'Licensed physicians', value: 1082187, display: '1,082,187', tone: 'slate' },
          { label: 'Sought a first-year residency post', value: 51108, display: '51,108', tone: 'blue' },
          { label: 'Got one', value: 40930, display: '40,930', tone: 'blue' },
          { label: 'Left without a post', value: 10178, display: '10,178', tone: 'indigo' },
        ],
      },
    ],
  },
  // delivery: Will records that answer software save money? (report 3.3, records that answer software)
  adminSavings: {
    kind: 'bars',
    title: 'What checking eligibility costs today, and what records that answer software could save',
    source: 'reportRecords',
    calc: 'adminSavings',
    unit: '$bn a year; a range of potential savings, not a costing, and not in the budget',
    max: 20,
    groups: [
      {
        rows: [
          { label: 'Checking eligibility today: SNAP, Medicaid and housing vouchers', value: 17.6, display: '$17.6bn', tone: 'slate' },
          { label: 'Possible saving, high: the IRS’s cost gap for matched records', value: 14.3, display: '$14.3bn', tone: 'blue' },
          { label: 'Check: Universal Credit’s 21% lower running cost', value: 3.8, display: '$3.8bn', tone: 'indigo' },
          { label: 'Possible saving, low: a fifth realised, as in Denmark', value: 2.8, display: '$2.8bn', tone: 'blue' },
        ],
      },
    ],
  },
  // taxes: Is a federal tax on land or wealth constitutional? (proposal N10)
  constitutional: {
    kind: 'bars',
    title: 'The year-8 balance, with and without the land value and wealth taxes',
    source: 'proposalN10',
    calc: 'constitutional',
    unit: '% of GDP, year 8, central case',
    min: -2.5,
    max: 0.5,
    groups: [
      {
        rows: [
          { label: 'As planned', value: 0.36, display: '+0.36', tone: 'blue' },
          { label: 'If the courts struck down both (2.55 of revenue lost)', value: -2.2, display: 'about −2.2', tone: 'indigo' },
        ],
      },
    ],
  },
  // taxes: Isn't a 27% levy past the point where higher rates lose money? (proposal N11)
  levyPeak: {
    kind: 'bars',
    title: 'What 3 more points of levy would do to the year-8 balance',
    source: 'proposalN11',
    calc: 'levyPeak',
    unit: 'Effect on the balance, % of GDP',
    min: -0.8,
    max: 0.8,
    groups: [
      {
        rows: [
          { label: 'Extra levy raised', value: 0.58, display: '+0.58', tone: 'blue' },
          { label: 'Extra floor and housing help', value: -0.55, display: '−0.55', tone: 'indigo' },
          { label: 'Net, central case', value: 0.03, display: '+0.03', tone: 'green' },
          { label: 'Net, high work-response case', value: -0.62, display: '−0.62', tone: 'green' },
        ],
      },
    ],
  },
  // taxes: Has the US ever taxed this much? (proposal 5.3)
  taxTake: {
    kind: 'bars',
    title: 'Tax as a share of GDP: the US today and with the plan, against the OECD average',
    source: 'proposalCost',
    calc: 'taxTake',
    unit: '% of GDP',
    max: 45,
    marker: { value: 34, label: 'OECD average, 34%' },
    groups: [
      {
        rows: [
          { label: 'US today', value: 25, display: 'about 25%', tone: 'slate' },
          { label: 'With the plan’s new taxes', value: 38, display: 'about 38%', tone: 'blue' },
          { label: 'Counting the employers’ health contribution', value: 41, display: 'about 41%', tone: 'indigo' },
        ],
      },
    ],
  },
  // taxes: Doesn't the middle of the income scale pay for this? (report 6.5, the table of tenths)
  whoPays: {
    kind: 'bars',
    title: 'Average gain or loss a year by income tenth, at year 8',
    source: 'reportDurability',
    calc: 'whoPays',
    unit: 'Dollars a household a year: floor, housing help and owner element, less the levy; before any work response; health care, child care and the land value tax not counted',
    min: -110000,
    max: 40000,
    labelWidth: '2.25rem',
    groups: [
      {
        rows: [
          { label: '1st', value: 34500, display: '+$34,500' },
          { label: '2nd', value: 21100, display: '+$21,100' },
          { label: '3rd', value: 12800, display: '+$12,800' },
          { label: '4th', value: 3900, display: '+$3,900' },
          { label: '5th', value: -4400, display: '−$4,400' },
          { label: '6th', value: -13500, display: '−$13,500' },
          { label: '7th', value: -23200, display: '−$23,200' },
          { label: '8th', value: -37100, display: '−$37,100' },
          { label: '9th', value: -55300, display: '−$55,300' },
          { label: '10th', value: -107700, display: '−$107,700' },
        ],
      },
    ],
  },
  // balance: Does it really balance, or only on paper? (proposal 5.2) Red card: the risks are what is unsolved.
  thinMargin: {
    kind: 'bars',
    title: 'The year-15 surplus against each single risk larger than it',
    source: 'proposalCost',
    calc: 'thinMargin',
    unit: '% of GDP a year, central case: the surplus, and how much each risk adds to cost or takes off the balance',
    max: 1.2,
    marker: { value: 0.06, label: 'The surplus, 0.06' },
    legend: [
      { name: 'Surplus', tone: 'green' },
      { name: 'Risk', tone: 'red' },
    ],
    groups: [
      {
        rows: [
          { label: 'Year-15 surplus', value: 0.06, display: '0.06', tone: 'green' },
          { label: 'Twice the booked household formation', value: 0.28, display: '0.28', tone: 'red' },
          { label: 'Employers’ contribution 20% lower', value: 0.67, display: '0.67', tone: 'red' },
          { label: 'Public plan paying employer-plan prices', value: 1.06, display: '1.06', tone: 'red' },
          { label: 'The long lost-output case', value: 0.41, display: '0.41', tone: 'red' },
          { label: 'Half of the land tax on other land coming back through other taxes', value: 0.12, display: '0.12', tone: 'red' },
        ],
      },
    ],
  },
  // balance: What if people cut work more than the central estimate? (proposal 6.1)
  workCases: {
    kind: 'bars',
    title: 'The balance in each work-response case, at launch and at year 15',
    source: 'proposalSustain',
    calc: 'workCases',
    unit: '% of GDP',
    min: -9,
    max: 6,
    labelWidth: '5.5rem',
    groups: [
      {
        label: 'Launch (year 2)',
        rows: [
          { label: 'Low response', value: 5.18, display: '+5.18', tone: 'green' },
          { label: 'Central', value: 0.6, display: '+0.60', tone: 'blue' },
          { label: 'High response', value: -7.16, display: '−7.16', tone: 'indigo' },
        ],
      },
      {
        label: 'Year 15',
        rows: [
          { label: 'Low response', value: 5.3, display: '+5.30', tone: 'green' },
          { label: 'Central', value: 0.06, display: '+0.06', tone: 'blue' },
          { label: 'High response', value: -8.74, display: '−8.74', tone: 'indigo' },
        ],
      },
    ],
  },
  // balance: What happens in a recession? (proposal 5.1, the reserve row)
  reserve: {
    kind: 'columns',
    title: 'The reserve at the end of each phase',
    source: 'proposalCost',
    calc: 'reserve',
    unit: '% of GDP, central case, after the transition fund for land owners',
    max: 10,
    ticks: [0, 2, 4, 6, 8, 10],
    tickFormat: (v: number) => `${v}%`,
    columns: ['Phase 0', 'Launch\nyr 2', 'Year 4', 'Year 6', 'Year 8', 'Year 15'],
    series: [{ name: 'Reserve', tone: 'blue', values: [1.9, 2.4, 3.7, 5.3, 6.5, 8.8] }],
    tops: ['1.9%', '2.4%', '3.7%', '5.3%', '6.5%', '8.8%'],
    xLabel: 'End of each phase',
    refs: [
      { value: 6, label: 'Target' },
      { value: 2, label: 'Shortfall\nrule below' },
    ],
    height: 210,
  },
  // when: Why are 27.9 million adults paid less than the standard? (proposal N1)
  missingCash: {
    kind: 'bars',
    title: 'The cash 27.9 million adults are missing, against the cost of paying it',
    source: 'proposalN1',
    calc: 'missingCash',
    unit: '% of GDP a year, central case',
    max: 2.2,
    groups: [
      {
        rows: [
          { label: 'All the missing cash together', value: 0.27, display: '0.27%', tone: 'slate' },
          { label: 'Cost of paying it, counting the work it discourages', value: 2.01, display: '2.01%', tone: 'indigo' },
        ],
      },
    ],
  },
  // when: What if AI takes the jobs? (proposal 6.2)
  aiScenarios: {
    kind: 'bars',
    title: 'The year-8 plan’s balance in four AI scenarios',
    source: 'proposalSustain',
    calc: 'aiGap',
    unit: '% of each scenario’s GDP; each bar spans the range the model gives',
    min: -4.5,
    max: 3.5,
    groups: [
      {
        rows: [
          { label: 'Labor income −25%, spread evenly', value: [-3.19, -2.02], display: '−3.19 to −2.02', tone: 'blue' },
          { label: '−25%, a random quarter of workers lose all', value: [-3.51, -2.33], display: '−3.51 to −2.33', tone: 'blue' },
          { label: '−25%, falling on lower earners', value: [-3.99, -2.81], display: '−3.99 to −2.81', tone: 'blue' },
          { label: 'GDP +32.4%, earnings flat in total', value: [1.92, 3.1], display: '+1.92 to +3.10', tone: 'blue' },
        ],
      },
    ],
  },
} satisfies Record<string, QuestionChart>;

export type QuestionChartId = keyof typeof questionCharts;
