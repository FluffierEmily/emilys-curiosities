// Plain-language summaries of each stress-test exchange in research/debate/debate.json (first review)
// and research/debate-fable/debate.json (second review). Each restates the objection and the answer
// in a sentence or two, with no new facts. The full original text stays available behind a disclosure in the modal.
import { funding as Fu, num } from '../../research/calculations/index.ts';
import type { PlainExchange } from '../landing/page';

export const plainDebate: Record<string, PlainExchange> = {
  // First review (Claude Opus 5.5)
  'C1-1': {
    title: 'The funding table overstated what the taxes would raise',
    objection:
      'Several errors all pushed the same way. A [[vat|VAT]] with many exemptions raises less than booked, protecting the floor from its price rise costs far more, the Social Security tax legally belongs to Social Security, and the levy was costed as a tax on wages, not all income.',
    answer:
      `Agreed, and the cost model was re-run. Once the floor is protected from the price rise, the VAT would net only about ${num(Fu.VAT_NET_LOG, 1)}%{{calc:vatNet}} of GDP, not 3.1, so it was dropped, along with the Social Security tax {{debateC11}}. The levy was rebuilt as a tax on all income, at a much higher rate.`,
  },
  'C1-2': {
    title: 'Renters on the floor keep only 20–25 cents of a raise',
    objection:
      'The published tax rates left out the package’s own new taxes. Counting them, a renter on the floor would keep only 20–25 cents of each extra dollar earned, close to the rates the first draft itself said make extra work pointless {{debateC12}}.',
    answer:
      'Accepted as a limit. The rates now include the package’s own taxes and are published, and the VAT that pushed them higher is gone. They stay high: a renter on the floor loses about 83 cents of each extra dollar of pay {{debateC12}}. Lowering the guarantee or the housing standard to cut them was ruled out.',
  },
  'C1-3': {
    title: 'The rent allowance is permanent and invites landlords to raise rents',
    objection:
      'Most helped renters would stay on the private-landlord allowance for good, not as a bridge. Because the tenant’s share doesn’t depend on the rent, landlords could raise rents up to the ceiling, and the ceiling itself would climb with the rents it pays.',
    answer:
      'Agreed. Ceilings now start at pre-program median rents and are never re-measured from rents the allowance pays, landlord capture is costed, and the [[rentAllowance]] is described as permanent. Help is also withdrawn faster, at 50 cents per extra take-home dollar, which narrows its reach {{debateC13}}. How ceilings rise came back in a later round as “Ceilings tied to prices outside housing fall behind rents”.',
  },
  'C1-4': {
    title: 'Nine million social homes may add far fewer new homes',
    objection:
      'A third of the social homes would be bought, not built, and adding nothing. Public building on this scale would also bid workers and land away from private builders, so many new homes would simply replace private ones.',
    answer:
      'Accepted as a limit. Bought homes now count as a change of owner, building follows certified factory and labor capacity, and the costing no longer relies on any added supply. If new homes displace private building, net additions could be anywhere from 4.2 million to none, and queues may form in the tightest markets {{debateC14}}.',
  },
  'C1-5': {
    title: 'Homeowners, immigrant families and disabled people fell through',
    objection:
      'Only renters got housing help, so a jobless owner had to pay property tax and the mortgage out of the cash floor. Children of parents without a Social Security number got nothing, and disabled people got no more cash despite higher costs.',
    answer:
      'Agreed, and all three gaps are closed and costed. Owners get an [[ownerElement|owner element]] for running costs and a [[mortgageBridge]] after job loss, every resident child is covered whatever the parents’ status, people without a fixed address can be paid to a card, and each disabled adult gets an extra $6,400 a year {{debateC15}}.',
  },
  'C1-6': {
    title: 'States could opt out of the rights or ignore them',
    objection:
      'The US government can’t order state agencies to run its programs, and courts rarely let people sue states over them. The rules that make the rights enforceable also can’t pass in a simple-majority budget bill.',
    answer:
      'Agreed. Every right is now owed by a federal agency, which delivers directly wherever a state declines or misses a deadline. The law gives people an express right to sue, the United States pays any compensation, and the package is passed as two bills, with a plain statement of what still works if only the budget bill passes.',
  },
  'C1-7': {
    title: 'Most households in the top half pay far more than they get',
    objection:
      'The package asks for the largest peacetime tax rise in US history, while most adults get no cash floor. A guarantee a later Congress can repeal lasts only as long as enough voters gain from it.',
    answer:
      'Accepted as a limit. A table of who gains and who pays is now published: households at the bottom gain and the top half pays on net. The VAT was dropped and more money comes from capital, but no tax base this large spares the middle, so durability rests on universal services and protection against job loss for every household.',
  },
  'C1-8': {
    title: 'The package’s own tax rises could pause the floor’s step-ups',
    objection:
      'Each step up of the VAT would push up the [[necessitiesIndex|necessities price index]], which can pause the very step-up the tax was meant to pay for. Meanwhile, during the build years, a jobless adult without children would still get almost nothing.',
    answer:
      'Agreed on all points. The index now ignores the price effect of the package’s own tax changes, and the VAT is gone anyway. A step can pause only once, a paused step is added to the next one, and SNAP’s three-month time limit is waived while the package is being built.',
  },
  'C2-1': {
    title: 'A very high levy erodes other taxes and stops raising money',
    objection:
      'When people report less income because of the levy, the income, payroll and state taxes on that income are lost too. At the planned rates the top tax rate would pass the point where higher rates raise more money, and raising the levy in a shortfall would partly pay for itself.',
    answer:
      'Agreed. The levy is now scored with the [[eti|elasticity of taxable income]], counting the other taxes it erodes. A lower 15% rate on high incomes keeps the combined top rate near 60%, below the [[revenueMax]] {{debateC21}}. Because more levy now raises almost nothing extra, shortfalls are no longer met by raising it.',
  },
  'C2-2': {
    title: 'Ceilings tied to prices outside housing fall behind rents',
    objection:
      'Rents have risen much faster than other prices, so ceilings that rise only with other prices would sit about a fifth below market rents by year 15. Households would then be stuck in the cheapest homes, or the duty to house them would cost far more than booked.',
    answer:
      'Agreed. Ceilings now follow local rents on homes without an allowance, rising no faster than national income per worker and no slower than prices outside housing. Where no home can be found at the ceiling, the agency leases one at market rent, which is costed, and each metro’s results are published monthly.',
  },
  'C2-3': {
    title: 'Pensions and unemployment pay could leave people worse off',
    objection:
      'The floor withdrew 75 cents of each dollar of pension or unemployment pay before tax, on top of the levy and income tax {{debateC23}}. That took more than a dollar per dollar, so a bigger pension could leave a retiree poorer.',
    answer:
      'Agreed. Other income is now withdrawn only after the tax and levy it adds, so a pension or unemployment dollar leaves the household 14–18 cents better off and more income never makes it poorer {{debateC23}}.',
  },
  'C2-4': {
    title: '‘Resident’ was undefined and identity checks were weak',
    objection:
      'The floor went to any resident with an [[itin|ITIN]], but residence was never defined, and ITINs and self-declared living alone are weak checks. The cost could not allow for people who arrive because the guarantee exists.',
    answer:
      'Agreed. A [[resident]] is now defined in law: lawful status or 12 months of US records from two independent sources {{debateC24}}. Whatever the residence test, children’s amounts, housing, health care, child care and food help start from day one, ITIN claims need an in-person identity check, living alone is verified within 90 days, and 1–3 million extra claimants are costed {{debateC24}}.',
  },
  'C3-1': {
    title: 'The cost and revenue sides assumed different work responses',
    objection:
      'The cost side assumed workers on the floor give up about half their pay, while the revenue side assumed a much smaller fall. Both can’t be right, so the claimed balance wasn’t reliable either way.',
    answer:
      'Agreed. One [[behavioralModel]] now sets both: each household responds to its own full tax rates, and the same lost earnings raise the floor’s cost and cut the taxes collected. The honest result was that the full standard for everyone isn’t funded, so adults outside the groups paid in full get 70% of it until more money is found {{debateC31}}.',
  },
  'C3-2': {
    title: 'The capital taxes overlapped and shrank their own base',
    objection:
      'A high wealth tax plus a yearly share levy would take more than shares typically earn, invite heavy avoidance, push down share prices that the other taxes rely on, and give companies a reason to leave the stock market.',
    answer:
      'Agreed. The share levy and the citizen wealth fund were dropped, and the capital taxes are now scored together. The [[wealthTax|wealth tax]] was re-scored with its own avoidance rule and its rates lowered, and the documents say that large shortfalls need the reserve, then new taxes or borrowing.',
  },

  // Second review (Claude Fable 5.2)
  'F1-1': {
    title: 'A model slip overstated the tax rate on work',
    objection:
      'The model counted the employer’s half of payroll tax as a tax on the worker but measured it against pay alone. That overstated the rates on low-paid work, and with them the fall in jobs and the size of the funding gap.',
    answer:
      'Agreed. Rates are now measured per dollar of [[laborCost|labor cost]], and a test checks the model against the hand calculation every time it runs. Every table was re-run, but other fixes from the same round cost more than this freed, so other adults are still paid 70% of the cash standard {{debateF11}}.',
  },
  'F1-2': {
    title: 'Lost work lowers output and profits, but the model held them fixed',
    objection:
      'The model let millions stop working but kept output, profits and capital taxes at today’s level. When work falls, so do output and the taxes on it, while the cost of services stays the same.',
    answer:
      'Agreed. Lost output is now booked in every table: capital taxes and today’s corporate tax shrink with the work lost, and the balance is shown under several cases. The rent-ceiling cap now follows national income per worker, which doesn’t fall when the package itself lowers employment.',
  },
  'F1-3': {
    title: 'The rules pay adults to live apart and couples not to marry',
    objection:
      'An adult who shares a home gains a free home and more cash by moving out, and unmarried partners are treated as two people while married ones pool income. The costing assumed nobody would change how they live.',
    answer:
      'Partly fixed, and accepted as a limit. Moving out is now costed, assuming 5% of adults who share a home move by year 8 and 10% by year 15, and partners who have a child together or share a lease or mortgage are pooled as a couple {{debateF13}}. How many will really move is unknown, and unmarried partners with neither still count as two households.',
  },
  'F1-4': {
    title: 'A free public health plan would pull workers off employer cover',
    objection:
      'Free cover was costed only for today’s uninsured. Either workers with employer plans pay premiums out of a floor that assumes health care is provided, or firms and workers drop employer cover, at an uncosted public cost.',
    answer:
      'Agreed, and the shift is now funded. The public plan is open, free, to every household whose help has not ended, whether or not an employer offers cover, and employers pay a [[employerContribution|contribution]] for each worker close to what they spend on cover today {{debateF14}}. Round 2 turned it into one flat rate on all pay {{debateF22}}, and round 3 set that rate at 10% {{debateF31}}. The risk that hospitals resist public prices is stated.',
  },
  'F1-5': {
    title: 'Free health and child care ended at a cliff',
    objection:
      'Above a set income, one more dollar of pay brought thousands of dollars of new health and child-care bills, which the published rates and the model left out.',
    answer:
      'Agreed. Nothing is charged until the [[helpEnds|point where help ends]], and above it charges rise by 8.5 cents per extra take-home dollar for health and 7 cents for child care, up to a cap {{debateF15}}. The charges are inside the published rates and the model.',
  },
  'F1-6': {
    title: 'Holding back pensioners and disabled people saves almost nothing',
    objection:
      'The plan paid every household 80% of the cash standard because paying everyone in full costs too much {{debateF16}}. But most of that cost comes from working households, so holding back pensioners and disabled people saves almost nothing.',
    answer:
      'Agreed. Adults who are 65 or older or disabled now get the full cash standard from launch, at little cost in lost work {{debateF16}}. The other ways of lowering the tax on work were tested and published with their cost per job kept.',
  },
  'F1-7': {
    title: 'Care and building jobs leave workers only $3.40 an hour better off',
    objection:
      'Housing, health care and child care need many more care and building workers, yet a full-time child-care worker on the floor would end up only about $3.40 an hour better off than not working {{debateF17}}. Without higher pay the jobs won’t be filled.',
    answer:
      'Partly fixed, and accepted as a limit. Work that delivers the guarantee now earns a [[payPremium|pay premium]] of $4 an hour that isn’t taxed or withdrawn, and staffing plans are published each year {{debateF17}}. Whether $4 fills the jobs is an assumption, since the model has no wages in it {{debateF17}}.',
  },
  'F1-8': {
    title: 'The no-slum rules covered social homes but not allowance homes',
    objection:
      'Most helped renters live in private homes on the allowance, where there was no inspection or upkeep duty. A landlord was paid up to the median rent whatever the home’s condition.',
    answer:
      'Agreed. Every allowance home is registered and inspected, rent is held back while a home fails, results are published by landlord, and the poorest tenants can’t be concentrated in large buildings in poor areas. A tenant who rents a decent home below the ceiling also keeps half the saving, so tenants have a reason to shop around.',
  },
  'F2-1': {
    title: 'The 70% floor doesn’t meet the goal, and no step up is funded',
    objection:
      'Most working-age adults were paid 70% of the [[standard]], leaving tens of millions short, and the rule for raising it would in practice never trigger {{debateF21}}. The 70% amount had also been described as if it were the standard {{debateF21}}.',
    answer:
      'Partly fixed, and accepted as a limit. The full standard is now paid in a dated order fixed in law, children and the newly jobless first, paid for mainly by a [[lvt|land value tax]]. About 27.9 million adults under 65 without children stay at 70%, and the steps that would reach them cost about 2% of GDP a year with no named tax to pay for them {{debateF21}}.',
  },
  'F2-2': {
    title: 'The employers’ health charge was overcounted and left out of the rates',
    objection:
      'The charge was written as a share of payroll but booked as fixed dollars, and it was left out of the tax rates on work. Giving each firm its own permanent rate would also reward firms that never offered cover.',
    answer:
      'Agreed. The contribution is now one flat rate on all pay at every employer, set at 7.8% so that on today’s pay employers as a group pay what they spend on health cover now, and everyone under 65 is in the public plan {{debateF22}}. It counts as a tax on pay in the model, and its yield moves with the earnings left after people respond. Round 3 raised the rate to 10%, because with fewer people in work 7.8% raised less than employers spend today {{debateF31}}.',
  },
  'F2-3': {
    title: 'The plan didn’t balance in the long run',
    objection:
      'Once fully built, the plan ran a deficit and the reserve never reached its target. The small surplus was also smaller than each of the risks the proposal itself had priced.',
    answer:
      'Partly fixed, and accepted as a limit. Year 15 is now the headline: it balances with only 0.06% of GDP to spare, and the reserve reaches its 6% target in year 7 {{debateF23}}. A [[shortfallRule]] means no amount in force is ever cut, but the margin is smaller than several priced risks, and if people cut work as much as the high case assumes, the plan is far short.',
  },
  'F2-4': {
    title: 'Older or disabled adults living with a worker got the reduced amount',
    objection:
      'The full standard went only to households where every adult was 65 or older or disabled, so millions of older or disabled adults living with a working-age adult were left on 70% {{debateF24}}. It also paid couples to live apart.',
    answer:
      'Agreed. The full amount now follows each person: every adult who is 65 or older or disabled gets it, whoever they live with, and every other tier works the same way {{debateF24}}.',
  },
  'F3-1': {
    title: 'The land value tax was over-scored, leaving the plan in deficit',
    objection:
      'The land tax was scored as if buyers didn’t know the rate would rise, it ignored the other taxes it lowers, and it counted deferred tax as paid. Corrected, the plan ran a deficit.',
    answer:
      'Partly fixed, and accepted as a limit. Land is now priced on the whole legislated path, the taxes it lowers are counted, and deferred tax counts only when repaid; the gap was closed by moving to the full rates sooner and raising the employers’ contribution to 10% of pay {{debateF31}}. The year-15 margin is only 0.06% of GDP, and the land tax has no official score {{debateF31}}.',
  },
  'F3-2': {
    title: 'The land value tax takes trillions from owners, many unable to pay',
    objection:
      'The tax cuts about half the value of private land on the day the law passes, which the table of who pays left out. Recent buyers, older owners and farmers with loans can’t absorb the loss or the yearly bill.',
    answer:
      'Partly fixed, and accepted as a limit. The first $150,000 of land under every main home is tax-free, any owner-occupier can defer the tax, and a one-off [[transitionFund|transition fund]] helps owners left owing more than their home is worth, lenders and local governments, all inside the balance {{debateF32}}. The loss is now in the table of who pays, but owners above the allowance and owners of rented, farm and business land still lose much of their land’s value.',
  },
};

/**
 * Exchanges that target "SYSTEM" (the package as a whole) are also shown on one extra map card,
 * the most relevant one. Keyed by exchange id.
 */
export const systemRoutes: Record<string, string[]> = {
  'C1-7': ['ACCOUNT'],
  'C2-1': ['ACCOUNT'],
  'C3-1': ['ACCOUNT'],
  'F1-1': ['ACCOUNT'],
  'F1-2': ['ACCOUNT'],
  'F1-6': ['ACCOUNT'],
  'F1-7': ['N12'],
  'F2-1': ['ACCOUNT'],
  'F2-3': ['ACCOUNT'],
  'F3-1': ['ACCOUNT'],
  'F3-2': ['PEOPLE'],
};
