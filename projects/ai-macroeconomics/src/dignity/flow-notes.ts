// One plain sentence per map arrow, keyed `${from}>${to}` like map-layout ROUTES.
// Each note restates research/policy-proposal.md; no new facts or numbers.
export const flowNotes: Record<string, string> = {
  'N10>ACCOUNT':
    'Taxes that don’t fall on work go in first: a land value tax of 5% on main-home land above a $150,000 allowance and 8% on other land, and wealth, inheritance and excess-profit taxes. About 4.9% of GDP at year 15.',
  'N11>ACCOUNT':
    'A flat dignity levy on all income, 24% at launch and 27% from year 4 (15% at the top), brings in 7.44% of GDP at year 15 after its effect on work. Employers also pay a flat 10% of pay in place of the health premiums they pay today.',
  'ACCOUNT>N1': 'The account pays the cash floor, the largest single cost: 5.65% of GDP at year 15.',
  'N1>N2': 'The floor is paid monthly in advance and settled each quarter, withdrawn at 50 cents per dollar of take-home pay.',
  'N2>PEOPLE':
    'Payments arrive on the 1st of each month. Pay adjusts the floor at source through payroll withholding codes, and new jobs are spotted through new-hire matching.',
  'ACCOUNT>N6': 'The account pays the public health plan’s cost after employers’ contributions and charges: 1.98% of GDP at year 15.',
  'ACCOUNT>N7': 'Child care costs 0.63% of GDP at year 15, after fees.',
  'ACCOUNT>N8': 'Broadband, school meals, transit and the energy tariff cost 0.09% of GDP a year.',
  'ACCOUNT>N3': 'Housing help for renters and owners is the second-largest cost: 3.75% of GDP at year 15.',
  'N6>PEOPLE':
    'One public plan for every resident under 65, with no work test and no charge until a household’s floor and housing help have ended, and a Medicare top-up for people 65 or older.',
  'N7>PEOPLE': 'A child-care place or care allowance for every child, free until help ends, then a fee of 7 cents per extra take-home dollar up to a cap.',
  'N8>PEOPLE': 'A broadband credit, free school meals, better local transit and an energy social tariff, for everyone.',
  'N3>PEOPLE':
    'Every household is entitled to a decent home of the right size. Renters pay 30% of take-home income above the floor’s guarantee, rising to 50% above breakeven, so a household living on the floor alone pays no rent.',
  'N4>N3': 'The builder supplies social homes at cost rent, and the housing guarantee pays the gap between the cost rent and what the household pays.',
  'N5>N4': 'Every social home must meet the rules on income mix, estate size, location, upkeep money and inspection.',
  'N12>N4': 'Public land, by-right approval and factory frameworks let the builder grow, with each year’s orders set by measured capacity.',
  'N13>N4': 'Corps members build, retrofit and maintain the homes. Projects pay the corps the contractor value of its work, so the homes cost the same.',
  'N9>PEOPLE':
    'Each guarantee is a federal right with a deadline, a federal duty-holder, a right to sue and a federal fallback, and people are enrolled automatically from existing records.',
};
