// The hard questions about each walkthrough step, with the proposal's answers, keyed by step id.
// Each follows its step on the page. The text is shortened from research/policy-proposal.md
// (the hard questions in sections 4 to 6 and the risks in section 7); every figure is the proposal's.
// Figures the proposal works out by hand are read from the calculations module (research/calculations).
// `unsolved` marks a criticism the proposal does not solve and that threatens whether the plan
// can be built or can last. The page shows those in red.
// `chart` names a small chart in question-charts.ts, shown after the answer where a graph helps.
import { building as Bu, floor as F, funding as Fu, housing as H, land as L, records as Re, services as S, shared as Sh, bn, mn, num, pct, signed, tn, usd } from '../../research/calculations/index.ts';
import type { Question } from '../landing/page';
import type { QuestionChartId } from './question-charts';

export const stepQuestions: Record<string, (Question & { chart?: QuestionChartId })[]> = {
  floor: [
    {
      question: 'Won’t people stop working?',
      verdict: 'Partly, yes, and the cost of that is inside every number.',
      answer:
        `Counting the package’s own levy, a working owner on the floor loses 67–75% of an extra dollar of pay and a working renter 77–83% {{proposalN1}}. The model lets each household respond to its own rates. At year 8, ${mn(F.workResponse.results.fewer)}{{calc:workResponse}} fewer people work and earnings fall 23.8% {{proposalN1}}. That adds 1.67% of GDP to the cost of the floor and housing help and cuts the levy’s yield from ${num(Fu.LEVY_STATIC, 2)}% of GDP to ${num(Fu.LEVY_AFTER, 2)}{{calc:levyYield}} {{proposalN1}}. After all of it, the year-8 budget still balances: revenue ${num(Sh.YEAR8.revenue, 2)} − cost ${num(Sh.YEAR8.cost, 2)} = ${signed(Fu.balance.results.year8)}% of GDP{{calc:balance8}} {{proposalN1}}.`,
      chart: 'levyYield',
    },
    {
      question: 'Then why not withdraw the floor more slowly?',
      verdict: 'Because it costs a lot and moves the total rate only a little.',
      answer:
        `Existing taxes and the levy already take 51–61% of an extra dollar before any withdrawal {{proposalN1}}. Withdrawing at 20% instead of 50% would keep ${mn(F.SLOW_WITHDRAWAL_KEPT)} people in work, at ${num(F.SLOW_WITHDRAWAL_COST, 2)}% of GDP a year: ${usd(F.slowerWithdrawal.results.perWorker, -3)} for each{{calc:slowerWithdrawal}} {{proposalN1}}. The work allowance in the first remaining step is the better-aimed version. It costs ${num(Fu.WORK_ALLOWANCE_COST, 2)}% of GDP, keeps ${mn(F.workAllowance.results.moreInWork)} more people in work and lifts ${mn(F.workAllowance.results.reachStandard)} people to the standard{{calc:workAllowance}} {{proposalN1}}.`,
      chart: 'slowerWithdrawal',
    },
    {
      question: 'How do you stop false claims?',
      verdict: 'With records, not interviews, and by costing the leakage.',
      answer:
        `The costing budgets errors and fraud at 10% of cash and housing payments {{proposalN1}}. Residence needs twelve months of records from two independent sources, and living alone is checked against postal, lease, utility or shelter records within 90 days {{proposalN1}}. If ${num(F.EXTRA_CLAIMANTS_LOW)}–${mn(F.EXTRA_CLAIMANTS_HIGH, 0)} more adults claim than the survey shows, the cost rises by ${num(F.claimants.results.lowPctGdp, 2)}–${num(F.claimants.results.highPctGdp, 2)}% of GDP{{calc:claimants}}, which the reserve and the shortfall rule carry {{proposalN1}}. Some gaps stay open. Qualifying as disabled is worth about ${usd(F.disabilityGain.results.gain, -2)}{{calc:disabilityGain}} a year to an adult living alone, an employer and a worker could agree to call a quit a layoff to reach the job-loss tier, and self-employment income is misreported at 55% today {{proposalN1}}.`,
    },
  ],
  home: [
    {
      question: 'Won’t landlords raise rents and pocket the allowance?',
      verdict: 'Some will try, and part of that is in the budget.',
      answer:
        'In France each extra euro of housing benefit raised rents by 78 cents {{fack}}. Here the ceilings start at pre-program median rents and are never re-measured from rents the allowance itself pays, the tenant keeps half of any saving below the ceiling, and a public register limits rent rises. If every rent still moves to its ceiling, the cost rises by 0.23% of GDP{{calc:rentCapture}} {{proposalN3}}.',
    },
    {
      question: 'Won’t capped ceilings fall behind real rents, so that people cannot find a home?',
      verdict: 'Not on the last fifteen years’ numbers, and the duty holds if they do.',
      answer:
        `From October 2011 to October 2026 rents rose ${pct(H.ceilingIndex.results.rent - 1, 1)} {{fredRent}}. The cap used here, nominal GDP per worker, rose ${pct(H.gdpPerWorker.results.ratio - 1, 1)}{{calc:gdpPerWorker}}, so it would not have bound nationally {{proposalN3}}. Where a ceiling is below what homes can be found for, the agency master-leases at the market rent and the household’s contribution does not change. That has a price: if market rents run 10% above the ceilings everywhere, the cost rises by 0.58% of GDP{{calc:marketRents}} {{proposalN3}}.`,
      chart: 'ceilings',
    },
    {
      question: 'Doesn’t losing a job force people out of their home, and who pays for the move?',
      verdict: 'Not for 24 months, and after that the plan pays for any move its rules require.',
      answer:
        `Renters within the ceiling and owners whose mortgage the bridge covers stay put {{proposalN3}}. Others would pay a gap from the floor: the bridge’s cap, ${usd(H.bridgeCap.results.cap)} a year for a two-bedroom household, is below a typical payment of ${usd(H.PRINCIPAL_INTEREST)}{{calc:bridgeCap}}. For 24 months after a job loss the allowance pays the rent, and the bridge the payment, up to one and a half times the ceiling {{proposalN3}}. After that, a move the rules require has its costs paid, and no sitting tenant is moved into a social home. Neither cost is modeled {{proposalN3}}.`,
    },
    {
      question: 'Doesn’t this pay adults to move out and live alone?',
      verdict: 'Yes, and the moves are costed, but their true size is unknown.',
      answer:
        '68.9 million adults share a home today, and each may claim a home of their own {{proposalN3}}. The costing books 5% of them moving by year 8, at about $23,000 a year each: 0.28% of GDP{{calc:formation}} {{proposalN3}}. If twice as many move, the cost rises by another 0.28% of GDP {{proposalN3}}. No study measures this response for a guarantee of this kind {{proposalN3}}.',
    },
    {
      question: 'Will the rent allowance ever shrink?',
      verdict: 'No. It stays the main way most renters are helped.',
      answer:
        'About 41.9 million renting households get help at year 8, and social homes house at most 9 million by year 15, so at least three-quarters of helped renters stay on the allowance {{proposalN3}}. Help ends by taper, not by cliff: on the 70% tier a single renter’s help ends at about $122,000 of gross pay at the median rent, and at about $236,900 in San Francisco {{proposalN3}}. The housing line rises from 3.51% of GDP at year 8 to 3.75% at year 15 as new households form {{proposalN3}}.',
    },
    {
      question: 'Who pays to run the housing guarantee?',
      verdict: 'Nobody yet: the budget books no administration for it.',
      answer:
        `The costing charges ${pct(H.ADMIN_RATE, 1)} for administration on the cash floor only {{proposalCost}}. At that rate the housing guarantee would add about ${bn(H.housingAdmin.results.lowBn, 0)} a year at year 8{{calc:housingAdmin}}. At today’s housing-voucher fees, about ${usd(H.VOUCHER_PER_FAMILY)} a family {{reportRecords}}, the ${mn(H.RENTERS_HELPED_Y8)} renting households helped would cost about ${bn(H.housingAdmin.results.highBn)}{{calc:housingAdmin}}, more than the year-15 margin of about ${bn(H.housingAdmin.results.margin15Bn, 0)} {{proposalN3}}. Where the cost falls depends on how much checking the rent register and records that answer software take over, which is not known {{proposalN3}}.`,
    },
  ],
  build: [
    {
      question: 'Will nine million social homes add nine million homes?',
      verdict: 'No.',
      answer:
        `The ${mn(Bu.BOUGHT_HOMES, 0)} bought homes add none: they change who owns existing homes {{proposalN4}}. Of the ${mn(Bu.NEW_HOMES, 0)} new homes, some will replace homes that private builders would have built {{eriksenRosenthal}}. If ${pct(Bu.DISPLACED_SHARE)} are displaced, the program adds ${mn(Bu.homesAdded.results.added)}{{calc:homesAdded}} homes; if 100%, none {{proposalN4}}. The budget does not count on added supply {{proposalN4}}.`,
      chart: 'homesAdded',
    },
    {
      question: 'Won’t social homes undercut private landlords and lower rents and house prices?',
      verdict: 'A little, and mostly in particular places, and the budget does not count on it.',
      answer:
        'In Austria, where non-profit rentals are 24% of homes, they make private rents about 5% cheaper, and the effect is weak where the sector is small {{proposalN4}}. Nine million homes are about 6% of the US stock {{proposalN4}}. Nearby house prices tend to rise in poor areas and fall 2.5% in richer ones, and at least half of the new homes go to richer ones {{proposalN4}}. In Europe private landlords challenged middle-income social housing and won income caps, and the main US landlords’ group already opposes it {{proposalN4}}.',
    },
    {
      question: 'Is $2.43 trillion of lending a hidden cost?',
      verdict: 'It is lending, and the budget carries its credit cost.',
      answer:
        `${mn(Bu.NEW_HOMES, 0)} new homes at ${usd(Bu.NEW_HOME_COST)} and ${mn(Bu.BOUGHT_HOMES, 0)} bought homes at ${usd(Bu.BOUGHT_HOME_COST)} come to ${tn(Bu.lending.results.totalTn)}{{calc:lending}} over fifteen years, repaid by cost rents; the budget books a credit cost of 0.01% of GDP at year 8 and 0.02% at year 15 {{proposalN4}}. The $280,000 assumes that public land, by-right approval, standard designs and factory production cut costs 20–35% below today’s subsidized $300,000–400,000, which is an estimate, not a measurement {{proposalN4}}. If homes cost 15% more, the guarantee costs 0.04% of GDP more at year 8 and 0.09%{{calc:homeCost}} more at year 15 {{proposalN4}}.`,
    },
    {
      question: 'Factory housing firms keep going bankrupt. Why would this be different?',
      verdict: 'Because the failures came from owning factories without steady orders, and the plan does neither.',
      answer:
        'Katerra lost $2 billion, and Veev shut down in 2023 {{proposalN4}}. The bank buys homes, not companies: take-or-pay orders keep each plant at about 70% use, each region has at least three or four independent factories, and the designs are public so they survive any supplier’s failure {{proposalN4}}. Nor does the budget count on robots to cut costs: it books only 2.5% of a new home’s cost by year 15 {{proposalN4}}.',
    },
    {
      question: 'Won’t factory-built estates all look the same?',
      verdict: 'They need not, but no program has shown good, varied design at this scale.',
      answer:
        `Past monotony came from what programs asked for: Sweden’s 1966 loan rules rewarded uniform estates, and site-built English estates are criticized for the same thing {{proposalN4}}. Factories can vary what people see: Lindbäcks runs about 80% standard and 20% custom {{ternerLindbacks}}. So the design library fixes the structure and offers several facades for each building type, and every estate passes a design competition or review that scores appearance {{proposalN5}}. But ${mn(Bu.NEW_HOMES, 0)} homes from ${Bu.BUILDING_TYPES} types is ${num(Bu.designTypes.results.perType)}{{calc:designTypes}} a type, on 15,000–20,000 estates {{proposalN4}}.`,
    },
    {
      question: 'Cities block new housing. Why would by-right approval survive?',
      verdict: 'It may not.',
      answer:
        'By-right approval for social housing sits in the second bill, which needs 60 Senate votes, and it will meet local resistance {{proposalN12}}. Without it, building falls back on public land, fee waivers and pre-approved building types, and each year’s orders follow whatever capacity results.',
    },
    {
      question: 'Who builds them? The industry is already short of workers.',
      verdict: 'This is the binding limit, and the schedule gives way to it.',
      answer:
        'With retrofits, upkeep and site work the program needs about 440,000–530,000 full-time workers, when the industry is already short about 350,000 a year{{calc:buildWorkforce}} {{proposalN4}}. Robotics and the building corps hold its draw on the existing workforce to about 300,000 a year from year 6 {{proposalN4}}. That narrows the bottleneck and does not close it. So 750,000 homes a year is a ceiling: building that capacity cannot support is postponed, and the rent allowance carries those households meanwhile {{proposalN4}}.',
      chart: 'buildWorkers',
    },
  ],
  corps: [
    {
      question: 'Isn’t this make-work? Relief programs build badly and expensively.',
      verdict: 'The design assumes low productivity and pays only for what is built.',
      answer:
        'Members are assumed to be 65% as productive as skilled workers; they work beside contractors and robots, and projects pay the corps only the contractor value of its work {{proposalN13}}. The budget books a net cost of $8bn a year at full size, 0.024% of GDP {{proposalN13}}. The 65% rests on European apprenticeship data, and injuries are a real risk: new workers make up about 45% of injured construction workers, hence one experienced lead per 4–5 members and no work at height for the first 6 months {{proposalN13}}.',
    },
    {
      question: 'With the floor withdrawn, is a place worth taking?',
      verdict: 'Yes, mainly because of the pay premium.',
      answer:
        `From year 8 a full-time $40,000 place leaves an owner on the floor ${usd(S.CORPS_OWNER_GAIN)} a year better off and a renter ${usd(S.CORPS_RENTER_GAIN)}, because 72% and 80% of the pay is lost to tax and reduced help {{proposalN13}}. The premium adds about ${usd(S.premium.results.year)} that is not taxed or withdrawn, taking the gain to ${usd(S.corpsGain.results.owner)}, or ${usd(S.corpsGain.results.renter)}{{calc:corpsGain}} for a renter {{proposalN13}}.`,
      chart: 'corpsGain',
    },
    {
      question: 'Won’t it undercut construction wages and unions?',
      verdict: 'The rules are written to prevent it; unions may still object.',
      answer:
        'Recruits come from the jobless, not from construction, and on federally funded sites members work only as registered apprentices, as [[davisBacon|Davis-Bacon]] requires. Intake rises when construction unemployment rises and slows when the trades are short. Crowd-out in tight trades remains a risk, and so do factory places that vanish if orders falter {{proposalN13}}.',
    },
    {
      question: 'Is this the answer to AI unemployment?',
      verdict: 'No.',
      answer:
        `The program can usefully employ ${num(S.CORPS_MEMBERS_LOW)}–${num(S.CORPS_MEMBERS_HIGH)} people, about ${pct(S.corpsShare.results.low)}{{calc:corpsShare}} of the ${mn(S.JOBLESS_WANT_WORK)} jobless adults who want work {{proposalN13}}. A guarantee of work for millions would need other public work, such as care and local services.`,
    },
  ],
  slums: [
    {
      question: 'US public housing became slums. Why would this not?',
      verdict: 'Because each cause of that failure has a rule against it.',
      answer:
        'Against underfunded upkeep, the reserve sits inside the cost rent and never depends on the poorest tenants’ rent. Against concentrated poverty, the income mix, the estate size limit and the location rule apply to every building. Against slow decline, vacancy above 5% or a reserve shortfall triggers review {{proposalN5}}. The rules have a cost: they slow building where need is greatest, raise land costs and meet local opposition {{proposalN5}}.',
    },
    {
      question: 'Won’t the market pull the social homes back out over time?',
      verdict: 'It has wherever the law allowed sale, expiry or a profit mandate; the plan forbids all three, but a later Congress could change that.',
      answer:
        'England sold over 2 million council homes to tenants {{proposalN5}}. In London 42% of those sold were later let privately, and only 38% of sales since 2012–13 have been replaced {{proposalN5}}. Germany lost 243,261 social homes to expiring terms in five years, and Sweden sold blocks to tenants and told the rest to run like businesses {{proposalN5}}. Here tenants have no right to buy, a home can be sold only to another public or limited-profit owner with the terms on its title, and income is tested only at entry. None of that binds a later Congress {{proposalN5}}.',
      unsolved: true,
    },
    {
      question: 'Can anyone inspect 41 million private rentals?',
      verdict: 'Yes, at a known cost, if the inspectors are hired in time.',
      answer:
        `Each home is inspected at least every three years: ${mn(Bu.ALLOWANCE_HOMES, 0)} ÷ ${Bu.INSPECTION_YEARS} ≈ ${mn(Bu.inspections.results.perYear, 0)} inspections a year × ${usd(Bu.INSPECTION_COST)} = about ${bn(Bu.inspections.results.bn)}{{calc:inspections}}, which is in the budget {{proposalN5}}. That is about ${num(Bu.inspections.results.inspectors)} inspectors, who must be hired and trained before launch {{proposalN5}}. Landlords in tight markets may leave the allowance rather than repair, which shifts those households to master leases and acquisitions {{proposalN5}}.`,
    },
  ],
  health: [
    {
      question: 'Will hospitals and doctors accept public prices?',
      verdict: 'This is not known, and it is the largest cost risk in the health plan.',
      answer:
        'The plan is costed at Medicaid-level prices, 79% of what employer plans and their members spend {{proposalN6}}. If it had to pay employer-plan prices for the people who come from them, the cost would rise by 1.06% of GDP{{calc:publicPrices}}, more than the surplus in any phase after launch {{proposalN6}}. Hospitals paid public prices for 154 million more people will resist or cut capacity {{proposalN6}}. Public price-setting is the tool; the proposal does not show that it holds {{proposalN6}}.',
      unsolved: true,
      chart: 'publicPrices',
    },
    {
      question: 'Couldn’t the public plan hire the people that training limits keep out of medicine?',
      verdict: 'At the margin and in time, but not soon enough to settle whether hospitals and doctors accept public prices.',
      answer:
        `In 2026, ${num(S.doctors.results.unmatched)} residency applicants got no training post, about 8,140 of them trained abroad {{proposalN6}}. Even if all of them trained, that is under 1% of ${mn(S.doctors.results.physiciansMillions, 2)}{{calc:doctors}} licensed physicians, and residency takes three to five more years {{proposalN6}}. Programs that trade service for training support are oversubscribed, so posts tied to service in the public plan could build a public workforce over a decade. They are not in the budget {{proposalN6}}.`,
      chart: 'doctors',
    },
    {
      question: 'Isn’t the 10% employers’ contribution just a new payroll tax?',
      verdict: 'Yes, and the model scores it as one.',
      answer:
        `Employers spend ${num(S.EMPLOYERS_SPEND, 2)}% of GDP on health cover today {{kffEmployer}}. A rate of ${num(S.employerRate.results.matchRate, 1)}% would raise that much only if nobody changed how much they worked; because the package lowers earnings, the rate is ${S.EMPLOYER_RATE}%{{calc:employerRate}} {{proposalN6}}. A firm that offered no cover pays more than today, and in time the difference would come out of pay. If the contribution brings in 20% less than scored, the cost rises by 0.67% of GDP{{calc:employerLower}} {{proposalN6}}.`,
    },
    {
      question: 'How firm is the rest of the health cost?',
      verdict: 'Not very.',
      answer:
        'The cost of reversing the Medicaid cuts, restoring the premium credits and covering the uninsured, 0.71–1.06% of GDP, rests on research-note arithmetic, not a CBO estimate {{proposalN6}}. Clearing the home-care waiting lists needs about 300,000 more aides on top of the 4.7 million employed today, and the $4 pay premium may not be enough to hire them {{proposalN6}}.',
    },
  ],
  care: [
    {
      question: 'Who will take 0.8 million more child-care jobs when the floor withdraws half of their pay?',
      verdict: 'That is the reason for the pay premium, and whether $4 an hour is enough is an assumption.',
      answer:
        `Without it, a single renter who takes a median child-care job ($34,980 a year) is about $7,000{{calc:careBetterOff}} a year better off than not working {{proposalN7}}. The premium is not taxed and not withdrawn, so a full-time worker gains about ${usd(S.premium.results.year)}{{calc:premiumYear}} more {{proposalN7}}. If vacancies stay high the premium rises by formula, and each extra $2 an hour costs 0.08% of GDP{{calc:premiumStep}} {{proposalN7}}.`,
    },
    {
      question: 'Won’t providers raise their fees, as they do when parents get cash?',
      verdict: 'Less than under cash, because the guarantee is a place, not a payment.',
      answer:
        'Providers are funded directly, with funding tied to staff wages of $18–21 an hour on New Mexico’s model, and the care allowance is paid only where no place exists nearby {{proposalN7}}. Where places are scarce, providers may still capture that allowance.',
    },
    {
      question: 'Does fast expansion harm quality?',
      verdict: 'It can.',
      answer:
        'Fast expansion harmed some Quebec children {{bakerGruberMilligan}}. Licensed places, funding tied to wages and a staffing plan published each year reduce the risk; they do not remove it {{proposalN7}}.',
    },
    {
      question: 'Is the child-care fee another tax on work?',
      verdict: 'Yes, for households above the point where help ends.',
      answer:
        'With the health charge of 8.5 cents, a family there pays 15.5 cents of each extra take-home dollar in charges {{proposalN7}}. At year 8, 53.5 million workers are in households in the range where a charge is still rising, and their marginal rate averages 68% of [[laborCost|labor cost]] {{proposalN7}}. Both charges start only where the floor and housing help have ended, so no family faces the floor’s withdrawal, the rent taper and the charges at once.',
    },
    {
      question: 'Why not add the essentials to the cash floor?',
      verdict: 'It would cost about the same and buy less.',
      answer:
        'Cash loses the bargaining power of a single buyer (broadband) and the universality that removes stigma (school meals). Grants that people must apply for do not reach them: LIHEAP-style energy grants reach only 17% of eligible households {{proposalN8}}.',
    },
    {
      question: 'Who pays for the energy discount?',
      verdict: 'Other customers, through a surcharge on their bills.',
      answer:
        'The essentials’ budget line, $28–33bn a year, leaves the energy tariff out: a surcharge on other customers pays for it, which is a real cost to them {{proposalN8}}. The $10bn cap on the transit grant is a design choice, not an estimate of need {{proposalN8}}.',
    },
  ],
  delivery: [
    {
      question: 'The US has no real-time wage data. How can a monthly payment follow pay?',
      verdict: 'It does not need a real-time feed.',
      answer:
        'The adjustment is made at source: the IRS issues a withholding code, and the employer withholds half of a worker’s take-home pay from the next payroll. Each quarter is then settled, and payday wage reporting by employers is built over several years {{proposalN2}}.',
    },
    {
      question: 'Can the government build the payment system by launch?',
      verdict: 'Possibly not, and the law plans for that.',
      answer:
        'This is an IT build on the scale of the UK’s Universal Credit, and it depends on employers applying the codes correctly. If payroll withholding is not ready, the floor launches on monthly payments set from the last tax return and reconciled each quarter {{proposalN2}}.',
    },
    {
      question: 'Won’t self-declared claims in a downturn be defrauded?',
      verdict: 'Some will, and the trade is deliberate.',
      answer:
        'Canada’s pandemic benefit, built the same way, overpaid about 6% {{proposalN2}}. Shock mode applies only when prime-age employment falls sharply, when a late payment does more harm than a wrong one. In normal times claims rest on tax, wage and benefit records {{proposalN2}}.',
    },
    {
      question: 'Won’t automated checks wrongly cut people off, as Robodebt did?',
      verdict: 'Not if software can grant help but only a person can take it away.',
      answer:
        'Australia’s Robodebt raised debts from averaged income and was called “a crude and cruel mechanism, neither fair nor legal” {{robodebt}}. In 2023 faulty automatic Medicaid renewals in 30 states removed nearly 500,000 people, who had to be reinstated {{cmsReinstated}}. Here an automatic match may enrol a person or raise a payment; a cut, stop or debt needs a named official, plain reasons and 30 days to answer {{proposalN2}}. The rules are published, and an independent board audits error rates and can suspend a rule {{proposalN12}}. One access point to everyone’s records is also a target for fraud, which narrow, logged, read-only answers reduce but do not remove {{reportRecords}}.',
    },
    {
      question: 'Will records that answer software save money?',
      verdict: 'Somewhat: about $2.8bn to $14.3bn a year in checking costs, none of it booked.',
      answer:
        `SNAP, Medicaid and housing vouchers spend about ${bn(Re.adminSavings.results.base)}{{calc:adminSavings}} a year checking who is eligible {{reportRecords}}. A tax case worked from matched records cost the IRS ${usd(Re.IRS_MATCHED)}, against ${usd(Re.IRS_CORRESPONDENCE)} for one that writes to ask for proof {{gaoCaseCosts}}. At that ratio, the most that could be saved is ${bn(Re.adminSavings.results.high)}{{calc:adminSavings}} a year. Denmark’s auditor found that only about a fifth of a forecast digital saving reached budgets {{rigsrevisionen}}, which gives ${bn(Re.adminSavings.results.low)}{{calc:adminSavings}}. The UK’s Universal Credit cost ${pct(Re.adminSavings.results.ucRate)} less to run than the benefits it replaced {{naoUcProgress}}, which would give ${bn(Re.adminSavings.results.uc)} here {{reportRecords}}. The plan’s administration line, about ${usd(Re.adminPerAdult.results.perAdult)} a year for each adult paid against SNAP’s ${usd(Re.adminPerAdult.results.snapPerHousehold)} a household{{calc:adminPerAdult}}, already assumes checks this cheap, so nothing is added on top {{reportRecords}}. The cost of building the interfaces is not modeled.`,
      chart: 'adminSavings',
    },
    {
      question: 'Congress cannot order states to run a federal program. What if a state refuses?',
      verdict: 'Then the federal government delivers there directly.',
      answer:
        'Every right is owed by a federal agency that controls the means, so a state cannot leave a hole by saying no. In 2025 the Supreme Court held that spending laws create enforceable rights only in “atypical” cases, so the statute writes the right to sue in expressly {{medina}}. Federal delivery in a state that declines needs federal staff and offices there {{proposalN9}}.',
    },
    {
      question: 'The rights need 60 Senate votes. What is left if they fail?',
      verdict: 'The money.',
      answer:
        'The money is in a budget bill passed under [[reconciliation]]; the rights, deadlines, remedies and zoning rules are in a second bill that needs 60 Senate votes {{proposalN9}}. If only the budget bill passes, every household still gets its floor, housing help, health cover and care place, paid by federal agencies. What is lost is the power to sue over deadlines and quality, and the zoning rules. The guarantees then depend on administration and on Congress {{proposalN9}}.',
    },
    {
      question: 'A court order does not build a home. What is the right worth where there are none?',
      verdict: 'Compensation and public pressure, not a home.',
      answer:
        'Courts cannot create supply, so the rights must be matched by building, and lawsuits cost money. What the right adds is a named body that pays when it fails, and delivery data published each month by metro: the households owed a home, the share housed within the deadline and the number waiting {{proposalN9}}.',
    },
  ],
  taxes: [
    {
      question: 'Is a federal tax on land or wealth constitutional?',
      verdict: 'That is not settled, and the proposal does not resolve it.',
      answer:
        `The Constitution requires any “direct” federal tax to be apportioned among the states by population. A land value tax at one national rate is a tax on property that is not apportioned, and a wealth tax raises the same question. If the courts struck both down, the plan would lose about ${num(Fu.constitutional.results.lost, 2)}% of GDP of its year-8 revenue, and the year-8 balance of ${signed(Fu.balance.results.year8)} would become about ${num(Fu.constitutional.results.balance, 1)}{{calc:constitutional}} {{proposalN10}}. No fallback is costed {{proposalN10}}.`,
      unsolved: true,
      chart: 'constitutional',
    },
    {
      question: 'Doesn’t the land value tax wipe out homeowners’ wealth?',
      verdict: 'For many owners it takes a large part, and the protections limit the harm without undoing it.',
      answer:
        `The price of taxed land falls by about half on the day the law passes. For an owner with the average plot, that is ${usd(L.plotLoss.results.averageLoss)}{{calc:plotLoss}} lost {{proposalN10}}. About half of owners (49%) have a plot worth less than the ${usd(L.PLOT_ALLOWANCE)} allowance; they pay nothing and lose nothing {{proposalN10}}. Owner-occupiers with plots above the allowance lose half of the value above it for good, and owners of rented housing, farms and business land bear the whole fall {{proposalN10}}.`,
    },
    {
      question: 'The land value tax has no official score. Why believe its yield?',
      verdict: 'Each step of the arithmetic is published with its assumptions marked, and the assumptions are the weak point.',
      answer:
        'Its yield of 1.80% of GDP at year 8 rests on a 2009 land estimate moved forward, on half of land lying under main homes, on 40% coming back through other taxes and on 15% lost in collection {{proposalN10}}. If half came back through other taxes in place of 40%, the yield would fall by 0.12% of GDP, twice the year-15 surplus {{proposalN10}}. Separate land assessments must also be built in every county before launch.',
    },
    {
      question: 'Wouldn’t a wealth tax cause capital flight and avoidance?',
      verdict: 'Yes, and the score assumes it.',
      answer:
        `The wealth tax loses 8% of its base to avoidance for each point of rate, so it is booked at only ${num(Fu.WEALTH_TAX_Y8, 2)}% of GDP at year 8, ${pct(Fu.wealthShare.results.share)} of the plan’s revenue{{calc:wealthShare}} {{proposalN10}}. Most OECD countries that had a wealth tax have repealed it, so the plan does not rely on it. Avoidance beyond that, valuing assets that rarely sell and capital flight remain risks, and the capital and land taxes also shrink with output, by 1.0% of GDP in the booked case {{proposalN10}}.`,
    },
    {
      question: 'Isn’t a 27% levy on top of existing taxes past the point where higher rates lose money?',
      verdict: 'It is at that point, which is why it stops there.',
      answer:
        `Three more points would raise ${num(Fu.LEVY_3_REVENUE, 2)}% of GDP but add ${num(Fu.LEVY_3_COST, 2)} to the floor and housing help: ${num(Fu.LEVY_3_REVENUE, 2)} − ${num(Fu.LEVY_3_COST, 2)} = ${num(Fu.levyLevers.results.threePoints, 2)}{{calc:levyPeak}} {{proposalN11}}. In the high case the same 3 points lose 0.62 {{proposalN11}}. The levy cannot go higher, so the rest of the money comes from land and capital {{proposalN11}}.`,
      chart: 'levyPeak',
    },
    {
      question: 'Has the US ever taxed this much?',
      verdict: 'Not outside wartime.',
      answer:
        `The US raises about ${num(Fu.taxTake.results.today)}% of GDP in tax, ${Fu.US_GAP} points below the OECD average {{proposalCost}}. New taxes of ${Fu.NEW_TAXES}% of GDP take it to about ${num(Fu.taxTake.results.withPlan)}%, or about ${num(Fu.taxTake.results.withEmployers)}%{{calc:taxTake}} counting the employers’ health contribution, which replaces premiums employers pay today {{proposalCost}}.`,
      chart: 'taxTake',
    },
    {
      question: 'Doesn’t the middle of the income scale pay for this?',
      verdict: 'From the middle tenth upward, yes.',
      answer:
        'In the middle tenth (incomes of $70,900–90,300) 31% of households gain and the average is −$4,400 a year {{proposalWho}}. The top half pays on net, from $13,500 a year in the sixth tenth to $107,700{{calc:whoPays}} in the top tenth {{proposalWho}}. These figures leave out health care and child care, which every household receives {{proposalCost}}.',
      chart: 'whoPays',
    },
  ],
  balance: [
    {
      question: 'Does it really balance, or only on paper?',
      verdict: 'At the central estimate it balances, with almost nothing to spare.',
      answer:
        `At year 15: revenue ${num(Sh.YEAR15.revenue, 2)} − cost ${num(Sh.YEAR15.cost, 2)} = ${signed(Fu.balance.results.year15)}% of GDP, about ${bn(Fu.balance.results.year15Bn, 0)} a year{{calc:balance15}} {{proposalCost}}. Several single risks are larger than that margin, such as twice the booked household formation (+0.28 to cost) or an employers’ contribution 20% lower (+0.67){{calc:thinMargin}} {{proposalCost}}. Any one of them turns the year-15 balance negative. What stands behind the margin is the reserve, 8.8% of GDP by year 15, and then the shortfall rule {{proposalCost}}. In the high case of the work response, the reserve is spent within the first year after launch {{proposalRisks}}.`,
      unsolved: true,
      chart: 'thinMargin',
    },
    {
      question: 'What if people cut work more than the central estimate?',
      verdict: 'Then the plan does not balance, and the proposal does not resolve that.',
      answer:
        'In the high case earnings fall 42%, and the package runs 7.2% of GDP short at launch and 8.7% at year 15{{calc:workCases}} {{proposalWorkCases}}. The shortfall rule raises a few tenths; the rest is borrowing until Congress adds taxes. In the low case, closer to what the US experiments measured, the surplus is 5.18% of GDP at launch {{proposalWorkCases}}. The board measures the actual response each year, so the country learns which case it is in from the first year {{proposalN11}}.',
      unsolved: true,
      chart: 'workCases',
    },
    {
      question: 'Doesn’t the plan shrink the economy it depends on?',
      verdict: 'Yes, by about a sixth, and the tables count it.',
      answer:
        `Output is ${pct(Sh.LOST_OUTPUT, 1)} lower than it would have been, because people work less and the capital that goes with that work shrinks too {{proposalSustain}}. Health care, child care and rents do not shrink with the economy, so the year-15 package is ${num(Fu.shrink.results.share, 1)}%{{calc:shrink}} of the smaller economy {{proposalSustain}}.`,
    },
    {
      question: 'What happens in a recession?',
      verdict: 'The guarantees are paid, the reserve is drawn, and then the account borrows.',
      answer:
        'The floor and housing help rise by themselves as earnings fall, and the shortfall rule fixes the order: the reserve first, then a higher land value tax, then borrowing. The early years are the weak point: the reserve holds 2.4% of GDP at launch and reaches its 6% target only in year 7{{calc:reserve}} {{proposalN11}}. The cost model does not simulate a recession, so there is no figure for one.',
      chart: 'reserve',
    },
    {
      question: 'What if growth comes to depend on scarce resources, not on work?',
      verdict: 'Then the money must come from rents, not pay, and the plan does not yet do that.',
      answer:
        'The levy and the employers’ contribution shrink with pay. In the scenario where AI raises output, they fall from 7.44% and 3.36% of GDP to 5.70 and 2.57 {{proposalScarce}}. The land and rent taxes grow. The bigger risk is to growth: the plan taxes the return on new power plants, chip plants and mines. The proposal sets out what would need to change, such as deducting that investment at once and auctioning public resources. None of it is in the budget or modeled {{proposalScarce}}.',
      unsolved: true,
    },
  ],
  when: [
    {
      question: 'Why are 27.9 million adults paid less than the standard?',
      verdict: 'Because bringing them to it costs seven times the cash they are missing, and no tax named here pays for it.',
      answer:
        `All the missing cash together is ${num(F.MISSING_CASH, 2)}% of GDP {{proposalN1}}. Paying it costs ${num(F.FULL_STANDARD_COST, 2)}%{{calc:missingCash}}, because raising what a person receives when not working raises the tax on work for everyone in the floor’s range {{proposalN1}}. So the full amount goes first to children and to adults who cannot make up a shortfall by working. The 70% amount covers food ${num(F.foodCover.results.times, 1)} times{{calc:foodCover}} over, and housing, health care and child care are met in full {{proposalN1}}. It still does not meet the standard, and the law says so {{proposalN1}}.`,
      chart: 'missingCash',
      unsolved: true,
    },
    {
      question: 'What if AI takes the jobs?',
      verdict: 'Costs rise automatically and the taxes on AI’s gains rise with them, but not by enough unless output rises too.',
      answer:
        `A displaced worker gets the full amount for 24 months, then falls to the 70% amount unless a remaining step has taken effect {{proposalN1}}. If labor income falls 25% and output does not rise, the year-8 plan runs ${num(-Fu.AI_MILDEST, 1)}–${num(-Fu.AI_WORST, 1)}% of GDP short each year{{calc:aiGap}} {{proposalSustain}}. The reserve covers that for about a year and a half to three years. After that Congress must add taxes on capital or let the account borrow. Where AI raises output as well, the plan runs a surplus of 1.92–3.10% of GDP {{proposalSustain}}.`,
      unsolved: true,
      chart: 'aiScenarios',
    },
    {
      question: 'Won’t trillions of dollars of new spending cause inflation?',
      verdict: 'It is paid for by taxes, not borrowing, and most of it does not arrive as cash.',
      answer:
        'Rent, health care and child care are supplied in kind, and the full cash amount arrives in dated steps. If the necessities price index runs above its band for a year, the next step of the floor pauses for one year. One caution is not answered by design: in the booked case output is 16.8% lower while the guarantee does not shrink, and the cost model does not forecast prices {{proposalN12}}.',
    },
    {
      question: 'Can a price pause delay the floor without limit?',
      verdict: 'No.',
      answer:
        'A step can pause only once for prices, for one year, and a paused step is added to the next {{proposalN12}}. The index leaves out the price effect of the package’s own taxes, such as the carbon tax, so a tax cannot pause the step it helps fund.',
    },
    {
      question: 'What sets off shock mode, the shortfall rule and the move to master leases?',
      verdict: 'Only the shortfall rule’s line is set; the other two are left to the statute.',
      answer:
        'The shortfall rule starts when the reserve falls below 2% of GDP {{proposalRisks}}. The employment line for shock mode and the vacancy line at which allowances give way to master leases are not set in the proposal.',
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
