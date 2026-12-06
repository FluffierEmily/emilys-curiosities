// The hard questions about each walkthrough step, with the proposal's answers, keyed by step id.
// Each follows its step on the page. The text is shortened from research/policy-proposal.md
// (the objections in sections 4 to 7); every figure is the proposal's.
// `unsolved` marks a criticism the proposal does not solve and that threatens whether the plan
// can be built or can last. The page shows those in red.
import type { Question } from '../landing/page';

export const stepQuestions: Record<string, Question[]> = {
  w3: [
    {
      question: 'Won’t people stop working?',
      verdict: 'Partly, yes, and the cost of that is inside every number.',
      answer:
        'Counting the package’s own levy, a working owner on the floor loses 67–75% of an extra dollar of pay and a working renter 77–83%. The model lets each household respond to its own rates. At year 8, 20.1 million fewer people work and earnings fall 23.8%. That adds 1.67% of GDP to the cost of the floor and housing help and cuts the levy’s yield from 14.35% of GDP to 11.38. After all of it, the year-8 budget still balances: revenue 12.43 − cost 12.07 = +0.36% of GDP {{proposalN1}}.',
    },
    {
      question: 'Then why not withdraw the floor more slowly?',
      verdict: 'Because it costs a lot and moves the total rate only a little.',
      answer:
        'Existing taxes and the levy already take 51–61% of an extra dollar before any withdrawal. Withdrawing at 20% instead of 50% would keep 5.2 million people in work, at 0.88% of GDP a year: $56,000 for each. The work allowance in the first remaining step is the better-aimed version. It costs 0.61% of GDP, keeps 1.7 million more people in work and lifts 10.7 million people to the standard {{proposalN1}}.',
    },
    {
      question: 'The US has no real-time wage data. How can a monthly payment follow pay?',
      verdict: 'It does not need a real-time feed.',
      answer:
        'The adjustment is made at source: the IRS issues a withholding code, and the employer withholds half of a worker’s take-home pay from the next payroll. Each quarter is then settled. If payroll withholding is not ready by launch, the floor starts on monthly payments set from the last tax return and reconciled each quarter {{proposalN2}}.',
    },
    {
      question: 'How do you stop false claims?',
      verdict: 'With records, not interviews, and by costing the leakage.',
      answer:
        'The costing budgets errors and fraud at 10% of cash and housing payments. Residence needs twelve months of records from two independent sources, and living alone is checked against postal, lease, utility or shelter records within 90 days. One gap is not closed: an employer and a worker could agree to call a quit a layoff to reach the job-loss tier {{proposalN1}}.',
    },
  ],
  w4: [
    {
      question: 'Won’t landlords raise rents and pocket the allowance?',
      verdict: 'Some will try, and part of that is in the budget.',
      answer:
        'In France each extra euro of housing benefit raised rents by 78 cents {{fack}}. Here the ceilings start at pre-program median rents and are never re-measured from rents the allowance itself pays, the tenant keeps half of any saving below the ceiling, and a public register limits rent rises. If every rent still moves to its ceiling, the cost rises by 0.23% of GDP {{proposalN3}}.',
    },
    {
      question: 'Won’t capped ceilings fall behind real rents, so that people cannot find a home?',
      verdict: 'Not on the last fifteen years’ numbers, and the duty holds if they do.',
      answer:
        'From October 2011 to October 2026 rents rose 76.6% {{fredRent}}. The cap used here, nominal GDP per worker, rose 81.6%, so it would not have bound nationally. Where a ceiling is below what homes can be found for, the agency master-leases at the market rent and the household’s contribution does not change. That has a price: if market rents run 10% above the ceilings everywhere, the cost rises by 0.58% of GDP {{proposalN3}}.',
    },
    {
      question: 'Doesn’t this pay adults to move out and live alone?',
      verdict: 'Yes, and the moves are costed, but their true size is unknown.',
      answer:
        '68.9 million adults share a home today, and each may claim a home of their own. The costing books 5% of them moving by year 8, at about $23,000 a year each: 0.28% of GDP. If twice as many move, the cost rises by another 0.28% of GDP. No study measures this response for a guarantee of this kind {{proposalN3}}.',
    },
  ],
  w5: [
    {
      question: 'Will nine million social homes add nine million homes?',
      verdict: 'No.',
      answer:
        'The 3 million bought homes add none: they change who owns existing homes. Of the 6 million new homes, some will replace homes that private builders would have built {{eriksenRosenthal}}. If 30% are displaced, the program adds 4.2 million homes; if 100%, none. The budget does not count on added supply {{proposalN4}}.',
    },
    {
      question: 'Won’t social homes undercut private landlords and lower rents and house prices?',
      verdict: 'A little, and mostly in particular places, and the budget does not count on it.',
      answer:
        'In Austria, where non-profit rentals are 24% of homes, they make private rents about 5% cheaper, and the effect is weak where the sector is small {{proposalN4}}. Nine million homes are about 6% of the US stock {{proposalN4}}. Nearby house prices tend to rise in poor areas and fall 2.5% in richer ones, and at least half of the new homes go to richer ones {{proposalN4}}. In Europe private landlords challenged middle-income social housing and won income caps, and the main US landlords’ group already opposes it {{proposalN4}}.',
    },
    {
      question: 'Who builds them? The industry is already short of workers.',
      verdict: 'This is the binding limit, and the schedule gives way to it.',
      answer:
        'With retrofits, upkeep and site work the program needs about 440,000–530,000 full-time workers, when the industry is already short about 350,000 a year. Robotics and the building corps hold its draw on the existing workforce to about 300,000 a year from year 6. That narrows the bottleneck and does not close it. So 750,000 homes a year is a ceiling: building that capacity cannot support is postponed, and the rent allowance carries those households meanwhile {{proposalN4}}.',
    },
    {
      question: 'Factory housing firms keep going bankrupt. Why would this be different?',
      verdict: 'Because the failures came from owning factories without steady orders, and the plan does neither.',
      answer:
        'Katerra lost $2 billion, and Veev shut down in 2023. The bank buys homes, not companies: take-or-pay orders keep each plant at about 70% use, each region has at least three or four independent factories, and the designs are public so they survive any supplier’s failure. Nor does the budget count on robots to cut costs: it books only 2.5% of a new home’s cost by year 15 {{proposalN4}}.',
    },
    {
      question: 'Won’t factory-built estates all look the same?',
      verdict: 'They need not, but no program has shown good, varied design at this scale.',
      answer:
        'Past monotony came from what programs asked for: Sweden’s 1966 loan rules rewarded uniform estates, and site-built English estates are criticized for the same thing {{proposalN4}}. Factories can vary what people see: Lindbäcks runs about 80% standard and 20% custom {{ternerLindbacks}}. So the design library fixes the structure and offers several facades for each building type, and every estate passes a design competition or review that scores appearance {{proposalN5}}. But 6 million homes from 20 types is 300,000 a type, on 15,000–20,000 estates {{proposalN4}}.',
    },
  ],
  w6: [
    {
      question: 'US public housing became slums. Why would this not?',
      verdict: 'Because each cause of that failure has a rule against it.',
      answer:
        'Against underfunded upkeep, the reserve sits inside the cost rent and never depends on the poorest tenants’ rent. Against concentrated poverty, the income mix, the estate size limit and the location rule apply to every building. Against slow decline, vacancy above 5% or a reserve shortfall triggers review. The rules have a cost: they slow building where need is greatest, raise land costs and meet local opposition {{proposalN5}}.',
    },
    {
      question: 'Won’t the market pull the social homes back out over time?',
      verdict: 'It has wherever the law allowed sale, expiry or a profit mandate; the plan forbids all three, but a later Congress could change that.',
      answer:
        'England sold over 2 million council homes to tenants. In London 42% of those sold were later let privately, and only 38% of sales since 2012–13 have been replaced {{proposalN5}}. Germany lost 243,261 social homes to expiring terms in five years, and Sweden sold blocks to tenants and told the rest to run like businesses {{proposalN5}}. Here tenants have no right to buy, a home can be sold only to another public or limited-profit owner with the terms on its title, and income is tested only at entry. None of that binds a later Congress {{proposalN5}}.',
      unsolved: true,
    },
    {
      question: 'Can anyone inspect 41 million private rentals?',
      verdict: 'Yes, at a known cost, if the inspectors are hired in time.',
      answer:
        'Each home is inspected at least every three years: about 14 million inspections a year × $200 = about $2.8bn, which is in the budget. That is about 14,000 inspectors, who must be hired and trained before launch. Landlords in tight markets may leave the allowance rather than repair, which shifts those households to master leases and acquisitions {{proposalN5}}.',
    },
  ],
  w7: [
    {
      question: 'Will hospitals and doctors accept public prices?',
      verdict: 'This is not known, and it is the largest cost risk in the health plan.',
      answer:
        'The plan is costed at Medicaid-level prices, 79% of what employer plans and their members spend. If it had to pay employer-plan prices for the people who come from them, the cost would rise by 1.06% of GDP, more than the surplus in any phase after launch. Hospitals paid public prices for 154 million more people will resist or cut capacity. Public price-setting is the tool; the proposal does not show that it holds {{proposalN6}}.',
      unsolved: true,
    },
    {
      question: 'Couldn’t the public plan hire the people that training limits keep out of medicine?',
      verdict: 'At the margin and in time, but not soon enough to settle whether hospitals and doctors accept public prices.',
      answer:
        'In 2026, 10,178 residency applicants got no training post, about 8,140 of them trained abroad {{proposalN6}}. Even if all of them trained, that is under 1% of 1.08 million licensed physicians, and residency takes three to five more years {{proposalN6}}. Programs that trade service for training support are oversubscribed, so posts tied to service in the public plan could build a public workforce over a decade. They are not in the budget {{proposalN6}}.',
    },
    {
      question: 'Isn’t the 10% employers’ contribution just a new payroll tax?',
      verdict: 'Yes, and the model scores it as one.',
      answer:
        'Employers spend 3.44% of GDP on health cover today {{kffEmployer}}. A rate of 7.8% would raise that much only if nobody changed how much they worked; because the package lowers earnings, the rate is 10%. A firm that offered no cover pays more than today, and in time the difference would come out of pay. If the contribution brings in 20% less than scored, the cost rises by 0.67% of GDP {{proposalN6}}.',
    },
    {
      question: 'Who will take 0.8 million more child-care jobs when the floor withdraws half of their pay?',
      verdict: 'That is the reason for the pay premium, and whether $4 an hour is enough is an assumption.',
      answer:
        'Without it, a single renter who takes a median child-care job ($34,980 a year) is about $7,000 a year better off than not working. The premium is not taxed and not withdrawn, so a full-time worker gains about $7,200 more. If vacancies stay high the premium rises by formula, and each extra $2 an hour costs 0.08% of GDP {{proposalN7}}.',
    },
    {
      question: 'Why not add the essentials to the cash floor?',
      verdict: 'It would cost about the same and buy less.',
      answer:
        'Cash loses the bargaining power of a single buyer (broadband) and the universality that removes stigma (school meals). Grants that people must apply for do not reach them: LIHEAP-style energy grants reach only 17% of eligible households {{proposalN8}}.',
    },
  ],
  w8: [
    {
      question: 'Why are 27.9 million adults paid less than the standard?',
      verdict: 'Because bringing them to it costs seven times the cash they are missing, and no tax named here pays for it.',
      answer:
        'All the missing cash together is 0.27% of GDP. Paying it costs 2.01%, because raising what a person receives when not working raises the tax on work for everyone in the floor’s range. So the full amount goes first to children and to adults who cannot make up a shortfall by working. The 70% amount covers food 3.7 times over, and housing, health care and child care are met in full. It still does not meet the standard, and the law says so {{proposalN1}}.',
    },
    {
      question: 'What if AI takes the jobs?',
      verdict: 'Costs rise automatically and the taxes on AI’s gains rise with them, but not by enough unless output rises too.',
      answer:
        'A displaced worker gets the full amount for 24 months, then falls to the 70% amount unless a remaining step has taken effect. If labor income falls 25% and output does not rise, the year-8 plan runs 2.0–4.0% of GDP short each year. The reserve covers that for about a year and a half to three years. After that Congress must add taxes on capital or let the account borrow. Where AI raises output as well, the plan runs a surplus of 1.92–3.10% of GDP {{proposalSustain}}.',
      unsolved: true,
    },
    {
      question: 'What if growth comes to depend on scarce resources, not on work?',
      verdict: 'Then the money must come from rents, not pay, and the plan does not yet do that.',
      answer:
        'The levy and the employers’ contribution shrink with pay. In the scenario where AI raises output, they fall from 7.44% and 3.36% of GDP to 5.70 and 2.57 {{proposalScarce}}. The land and rent taxes grow. The bigger risk is to growth: the plan taxes the return on new power plants, chip plants and mines. The proposal sets out what would need to change, such as deducting that investment at once and auctioning public resources. None of it is in the budget or modeled {{proposalScarce}}.',
      unsolved: true,
    },
  ],
  w9: [
    {
      question: 'Does it really balance, or only on paper?',
      verdict: 'At the central estimate it balances, with almost nothing to spare.',
      answer:
        'At year 15: revenue 12.38 − cost 12.32 = +0.06% of GDP, about $20bn a year. Several single risks are larger than that margin, such as twice the booked household formation (+0.28 to cost) or an employers’ contribution 20% lower (+0.67). Any one of them turns the year-15 balance negative. What stands behind the margin is the reserve, 8.8% of GDP by year 15, and then the shortfall rule {{proposalCost}}.',
      unsolved: true,
    },
    {
      question: 'What if people cut work more than the central estimate?',
      verdict: 'Then the plan does not balance, and the proposal does not resolve that.',
      answer:
        'In the high case earnings fall 42%, and the package runs 7.2% of GDP short at launch and 8.7% at year 15. The shortfall rule raises a few tenths; the rest is borrowing until Congress adds taxes. In the low case, closer to what the US experiments measured, the surplus is 5.18% of GDP at launch. The board measures the actual response each year, so the country learns which case it is in from the first year {{proposalN11}}.',
      unsolved: true,
    },
    {
      question: 'Is a federal tax on land or wealth constitutional?',
      verdict: 'That is not settled, and the proposal does not resolve it.',
      answer:
        'The Constitution requires any “direct” federal tax to be apportioned among the states by population. A land value tax at one national rate is a tax on property that is not apportioned, and a wealth tax raises the same question. If the courts struck both down, the plan would lose about 2.55% of GDP of its year-8 revenue, and the year-8 balance of +0.36 would become about −2.2. No fallback is costed {{proposalN10}}.',
      unsolved: true,
    },
    {
      question: 'Doesn’t the land value tax wipe out homeowners’ wealth?',
      verdict: 'For many owners it takes a large part, and the protections limit the harm without undoing it.',
      answer:
        'The price of taxed land falls by about half on the day the law passes. For an owner with the average plot, that is $61,000 lost. About half of owners (49%) have a plot worth less than the $150,000 allowance; they pay nothing and lose nothing. Owner-occupiers with plots above the allowance lose half of the value above it for good, and owners of rented housing, farms and business land bear the whole fall {{proposalN10}}.',
    },
    {
      question: 'Isn’t a 27% levy on top of existing taxes past the point where higher rates lose money?',
      verdict: 'It is at that point, which is why it stops there.',
      answer:
        'Three more points would raise 0.58% of GDP but add 0.55 to the floor and housing help: 0.58 − 0.55 = 0.03. In the high case the same 3 points lose 0.62. The levy cannot go higher, so the rest of the money comes from land and capital {{proposalN11}}.',
    },
    {
      question: 'Doesn’t the middle of the income scale pay for this?',
      verdict: 'From the middle tenth upward, yes.',
      answer:
        'In the middle tenth (incomes of $70,900–90,300) 31% of households gain and the average is −$4,400 a year. The top half pays on net, from $13,500 a year in the sixth tenth to $107,700 in the top tenth. These figures leave out health care and child care, which every household receives {{proposalCost}}.',
    },
  ],
  w10: [
    {
      question: 'Won’t trillions of dollars of new spending cause inflation?',
      verdict: 'It is paid for by taxes, not borrowing, and most of it does not arrive as cash.',
      answer:
        'Rent, health care and child care are supplied in kind, and the full cash amount arrives in dated steps. If the necessities price index runs above its band for a year, the next step of the floor pauses for one year. One caution is not answered by design: in the booked case output is 16.8% lower while the guarantee does not shrink, and the cost model does not forecast prices {{proposalN12}}.',
    },
    {
      question: 'The rights need 60 Senate votes. What is left if they fail?',
      verdict: 'The money.',
      answer:
        'If only the budget bill passes, every household still gets its floor, housing help, health cover and care place, paid by federal agencies. What is lost is the power to sue over deadlines and quality, and the zoning rules. The guarantees then depend on administration and on Congress {{proposalN9}}.',
    },
    {
      question: 'What stops a later Congress from repealing it?',
      verdict: 'Nothing in law.',
      answer:
        'A later Congress can repeal the statute by simple majority, as it cut SNAP in 2025. The design makes that harder: the formula, steps, indexation and taxes are in one statute, payments are mandatory spending, and health care, school meals and child care are universal. But the top half of households pays on net {{proposalN12}}.',
      unsolved: true,
    },
  ],
};
