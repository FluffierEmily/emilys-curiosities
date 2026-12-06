# The Dignity Guarantee

A US policy proposal, 5 December 2026. The evidence, the cost model and the sources are in [report.md](report.md). All dollar figures are 2026 dollars; 1% of GDP is about $331bn.

## Summary

- **The guarantee.** Everyone living in the US is guaranteed what a modest, dignified life needs. Housing, health care and child care are provided directly, because they vary most from place to place and cash buys them worst. A monthly cash floor covers everything else: $22,800 a year for a single adult living alone, $31,200 for a single parent with one child, $34,400 for a couple and $48,600 for a couple with two children, plus $6,400 for each adult with a disability. These amounts are the standard.
- **Who is paid the standard in full, and when.** From launch: every child, every adult who is 65 or older or disabled, and every adult for 24 months after losing a job. From year 4: parents of a child under 6. From year 8: all parents. Other adults are paid 70% of the adult amount.
- **Homes.** Renters pay a capped share of their income above the floor; owners get the same help with property tax, insurance, utilities and upkeep. Up to nine million social homes are built or bought over fifteen years, under rules designed to prevent slums.
- **Who pays.** Taxes that do not fall on work, as far as they stretch: a land value tax (5% on the land under main homes above a $150,000 allowance, 8% on other land) and taxes on wealth, inheritances and excess profits. A flat 10% contribution from employers replaces the health premiums they pay today. A flat dignity levy on all income funds the rest: 24% at launch and 27% from year 4, falling to 15% on income above $201,775 ($403,550 for a couple).
- **Does it add up?** One behavioral model scores cost and revenue together, because the same lost earnings raise the floor's cost and cut the taxes that fund it. At its central estimate the plan costs 12.3% of GDP at year 15 and runs a surplus in every phase: 0.60% of GDP at launch, 0.91 at year 4, 0.06 at year 15. The reserve reaches its target of 6% of GDP in year 7.
- **What it does not do.** From year 8 the cash standard is met for everyone except 27.9 million adults under 65 without children, who are paid 70% of it. Bringing them to the standard costs 2.0% of GDP a year, and at the central estimate no tax named here pays for it. The steps are in law, in order, and take effect when measured revenue covers them.
- **What could break it.** If people cut work as much as long-run estimates suggest, even the funded plan runs a deficit of 7–9% of GDP. The land value tax takes about $7 trillion off the value of land under homes and $12 trillion off other land on the day the law passes, has no official score, and may need to survive a constitutional challenge. If AI cuts earnings by a quarter without raising output, the plan runs 2–4% of GDP short each year. If growth comes to depend on scarce resources such as energy, chips and land rather than on work, the levy, about 60% of year-8 revenue, shrinks with pay, and the changes this would need are not modeled (section 6.3).

**How to read this proposal.** Each policy is described plainly. Then it answers the hardest questions about it, with the arithmetic. The objections are sorted by priority: **primary** objections could sink the policy or the budget if the answer were wrong; **secondary** objections matter but are narrower. Where the honest answer is "partly" or "this is not solved", it says so.

**Words used in this proposal.**

| Term | Meaning |
|---|---|
| Guarantee | The cash a household receives if it has no other income |
| Withdrawal (phase-out) rate | How much of the floor is withdrawn for each extra dollar of income |
| Breakeven | The income at which the floor reaches zero |
| Take-home pay | Pay after income tax, payroll tax and the dignity levy |
| Resident | A person whose main home is in the US and who is a citizen, lawful permanent resident, refugee or asylee, or has 12 months of US records (section N1) |
| Standard | The full cash floor the guarantee aims at ($22,800 for a single adult living alone). It is paid in full to every child, every adult who is 65 or older or disabled, every adult for 24 months after a job loss and, by year 8, every parent. Other adults are paid 70% of the adult amount until the remaining steps are funded |
| Dignity levy | A flat tax on all income, wages and capital alike: 24% at launch and 27% from year 4; 14% and then 15% on income above $201,775 for a single person and $403,550 for a couple |
| Elasticity of taxable income | How much reported income falls when the share of it kept after tax falls: 0.25 means a 10% fall in the kept share cuts reported income by 2.5% |
| Revenue-maximizing rate | The combined top tax rate above which a higher rate raises less money, not more |
| Effective marginal tax rate | The share of an extra dollar of pay lost to taxes, reduced help and charges together. The behavioral model measures it per dollar of labor cost |
| Labor cost | What a job costs the employer: pay plus the employer's payroll tax and its health contribution (pay × 1.1765) |
| Employers' health contribution | A flat 10% of all pay, paid by every employer to the dignity account in place of the health premiums employers pay today |
| Land value tax | An annual tax on the value of land alone, not the buildings on it: 5% on the land under a main home above a $150,000 allowance, 8% on other land |
| Job-loss tier | The full adult amount, paid for 24 months to an adult who loses a job through no fault of their own |
| Point where help ends | The take-home income at which a household's cash floor and its housing help have both reached zero. Health and child-care charges start only above it |
| Participation tax rate | The share of a person's earnings lost to taxes and reduced help when they work rather than not |
| Behavioral model | The part of the cost model in which each household changes how much it works in response to its own effective tax rates, and the changed earnings then set the cost of help, the taxes collected and the output lost |
| In kind | Provided as a service or a home, not as cash |
| Social home | A permanently affordable home owned by a public or limited-profit body and let at cost rent |
| Cost rent | The rent that repays a home's construction loan and pays for upkeep, with no profit |
| Area median income (AMI) | The middle household income in an area, used to set the income mix in social homes |
| Rent allowance | Rent help paid to a private landlord for a household not in a social home |
| Mortgage bridge | A loan that pays a jobless homeowner's mortgage, repaid when the home is sold or income recovers |
| ITIN | Individual Taxpayer Identification Number: the IRS number for people who cannot get a Social Security number |
| Registered apprenticeship | A paid, government-registered training job in a trade, with wages rising toward the skilled (journey) rate |
| Davis-Bacon | The federal law requiring local prevailing wages on federally funded construction |
| VAT | Value-added tax: a tax on consumption, collected in stages along the supply chain |
| Automatic stabilizer | Spending that rises by itself when incomes fall, without a new law |

---

## 1. The problem

**A dignified life costs about three times the poverty line.** At national median prices, with an ordinary home at the local median rent, healthy food, full health cover, child care, transport, a phone and internet, a little for social life and a 5% emergency reserve, it costs after tax ([report, section 1](report.md#1-the-dignified-life-standard)):

| Household | National median | New York | San Francisco | Boston |
|---|---:|---:|---:|---:|
| Single adult | $50,857 | $68,297 | $74,327 | $62,119 |
| Parent + child aged 4 | $79,993 | $103,385 | $126,405 | $102,333 |
| Couple | $71,919 | $91,811 | $95,875 | $81,700 |
| Couple + children aged 4 and 8 | $121,541 | $153,333 | $187,500 | $144,968 |

**Most of it is three items.** Housing, health care and child care are 50–58% of each budget nationally and up to 71% in expensive cities. They also cause almost all of the difference between places: rent varies 2.7 times across counties.

**Many households fall short today.** About 41–45% of US households have less than even a bare survival budget ([United For ALICE](https://unitedforalice.org/national-overview)). 26.7 million people have no health insurance ([Census](https://www.census.gov/library/publications/2026/demo/p60-291.html)), and the 2025 budget law will add 7.5 million more by 2034. Extremely low-income renters face a shortage of 7.2 million affordable homes ([NLIHC](https://nlihc.org/news/nlihc-releases-gap-2026-shortage-affordable-homes)), and 745,652 people were homeless in January 2025. An adult who has run out of unemployment insurance and has no children gets about $918 a year in food aid and no cash.

**AI makes this more urgent.** If AI lowers labor's share of income, more people will depend on support that today is tied to work: Medicaid from 2027, SNAP beyond three months, the EITC. A guarantee must hold whatever happens to jobs.

**Cash alone cannot solve it.** A cash floor high enough to buy a median home, full health cover and child care would be about $50,000 for a single adult, and one national amount would be too little in San Francisco and too much in rural Texas. Cash for rent is captured by landlords where homes are scarce: in France each extra euro of housing benefit raised rents by 78 cents ([Fack](https://ideas.repec.org/p/hal/journl/hal-00813573.html)). Health risk cannot be covered by an average cash amount. Child-care places are scarce.

**Building homes alone has gone wrong before.** US public housing concentrated poverty and was starved of maintenance money; Pruitt-Igoe was demolished within twenty years. Sweden's fast-built estates on cheap land lost their middle-income tenants. A guarantee must be designed against slums from the start.

---

## 2. The package at a glance

### 2.1 Components

| ID | Component | Tagline | Main tools |
|---|---|---|---|
| **N1** | **Cash floor** | Monthly cash for food, transport and daily life, paid in advance and withdrawn gradually | $17,200 per adult + $5,600 living alone + $8,400 first child + $5,800 each further child + $6,400 per disabled adult; paid in full to children, adults 65+ or disabled, adults for 24 months after a job loss and (by year 8) parents; 70% of the adult amount for other adults until three further steps are funded; withdrawn at 50% of take-home pay and 75% of other income after tax; every resident (defined in law) |
| **N2** | **Payment rails and wage data** | Pays on the 1st, adjusts through payroll at source, and settles fairly each quarter | Withholding codes, new-hire matching, benefit netting, payday wage reports, shock mode |
| **N3** | **Housing guarantee** | A decent home for every household: renters pay a capped share of income above the floor, owners get help with running costs and a mortgage bridge | Legal right, rent rule with a taper, owner element, mortgage bridge, Housing First, rent allowance with ceilings that follow rents but not faster than income per worker, half of any saving below the ceiling kept by the tenant, federal fallback |
| **N4** | **Social housing builder** | A national bank and factory-built homes: up to nine million social homes in fifteen years, paced by measured capacity | National social-housing bank, public and limited-profit developers, multi-factory frameworks, robotics by performance contract, public land |
| **N5** | **No-slum standards** | Mixed incomes, modest estates, good places, inspected homes and upkeep money that never runs dry, in social homes and allowance homes alike | Income mix, estate size, location, reserves, governance; a public rent register, inspection and escrow for every allowance home; stop-loss |
| **N6** | **Health care for all** | One public plan for every resident under 65, with no work test and no charge until a household's floor and housing help have ended | Reverse 2025 Medicaid cuts, restore premium credits, auto-enrol the uninsured, a public plan for everyone under 65, a flat 10% employers' contribution in place of premiums, a charge phased in above the point where help ends and capped, federal plan where a state declines, Medicare top-up, home and community care waiting lists cleared |
| **N7** | **Child care and early learning** | A care place for every child, free until a household's help has ended and then phased in to a capped fee | Place or care allowance from launch, fee of 7 cents per extra take-home dollar up to the cap, quality wage floor, pay premium for care workers, school-age care |
| **N8** | **Everyday essentials** | Broadband, free school meals, better local transit and cheaper energy for all | Broadband credit, universal school meals, transit grant, energy social tariff |
| **N9** | **Enforceable rights and automatic enrolment** | Each guarantee is a federal legal right with a deadline, a duty-holder, a federal fallback and automatic sign-up | Federal duty-holders, express cause of action, compensation paid by the United States, data matching, two-bill enactment |
| **N10** | **Capital and land revenue** | Taxes that do not fall on work: land, wealth, inheritances, gains at death, investment income and excess profits, scored together | Land value tax (5% on main homes above an allowance, 8% on other land), wealth tax, inheritance tax, gains at death, investment income tax on pass-through profits, rent tax on excess profits, land-gain tax |
| **N11** | **The dignity levy and the dignity account** | A flat levy on all income funds the rest; one behavioral model scores it with the cost and the lost output; a reserve, dated steps to the full standard and a shortfall rule | Dignity levy, base-broadeners, dignity account, reserve, legislated steps, shortfall rule |
| **N12** | **Supply, competition and guardrails** | More homes and care places, fair prices, and brakes that stop money turning into rent | By-right zoning, public price-setting, necessities price index, step-up pause with catch-up, published delivery data, statute |
| **N13** | **Public building corps** | Paid, voluntary jobs for jobless adults building and maintaining the social homes | Right to a place within 60 days, $20–24 an hour plus the $4 pay premium, registered apprenticeships, factory and retrofit crews, no sanctions |

### 2.2 How the pieces fit

```text
  N10 land & capital taxes ──┐                    ┌─────────── N9 rights: federal duty-holders,
  land value, wealth,        │                    │            deadlines, remedies, auto-enrolment
  inheritance, rent tax      ├──► N11 DIGNITY ────┤
  N6 employers' 10%          │    ACCOUNT          │
  N11 dignity levy on all    ┘    reserve 6% GDP   │
  income (27%; 15% at the top)    + dated steps    │
                                                   ▼
        ┌─────────────────────┬────────────────────┬──────────────────┬──────────────────┐
        │ N1 CASH FLOOR       │ N3 HOUSING         │ N6 HEALTH CARE   │ N7 CHILD CARE    │
        │ food, transport,    │ GUARANTEE          │ FOR ALL          │ place or care    │
        │ phone, clothes,     │ renters: capped    │ no work test     │ allowance;       │
        │ social life;        │ rent; owners: help │ Medicare top-up; │ fee phased in    │
        │ disability element  │ with running costs │ home care        │ after help ends  │
        └─────────────────────┴─────────┬──────────┴──────────────────┴──────────────────┘
                                        │ homes from
                       ┌────────────────┴────────────────┐
                       │ N4 SOCIAL HOUSING BUILDER       │  ◄── N12 supply: land, by-right
                       │ national bank → cost-rent loans │      approval, factory frameworks
                       │ up to 9m homes in 15 years      │
                       │ factories + robots on multi-    │
                       │ year orders; design library     │
                       │ N5 NO-SLUM STANDARDS            │
                       └────────────────┬────────────────┘
                                        │ pays the corps contractor rates
                       ┌────────────────┴────────────────┐
  N1 floor: 3+ months  │ N13 PUBLIC BUILDING CORPS       │
  jobless may claim ──►│ 250,000–300,000 paid volunteers │
  a place in 60 days   │ factory, retrofit, finishing,   │
  pay reduces floor ◄──│ upkeep; apprenticeships         │
                       └─────────────────────────────────┘
        N8 essentials: broadband, school meals, transit, energy tariff
        N12 guardrails: necessities price index, step-up pause with catch-up, capped allowance ceilings
```

1. Taxes on land, wealth, inheritances, excess profits and all income, and employers' health contributions, fill the dignity account.
2. The account pays the cash floor and the services. Housing, health care and child care are supplied directly, so extra spending does not bid up rents and fees.
3. As people lose earnings, the floor, housing help and the owner element rise automatically. As AI raises capital income, the rent tax and land-gain tax rise with it.
4. The full standard is paid first to those who cannot make up a shortfall by working: children, adults who are 65 or older or disabled, and adults who have just lost a job from launch; parents of young children from year 4; all parents from year 8. Three further steps bring every other adult to the standard and take effect as measured revenue covers them. The reserve, the land value tax and borrowing by the account cover years when costs rise faster than revenue; housing, health care, child care and every cash amount in force are never cut.
5. The building corps (N13) gives jobless adults on the floor a right to a paid place building, retrofitting and maintaining the homes. N4 projects pay for the work at contractor rates, and corps pay reduces or ends the member's floor payment.
6. Work that delivers the guarantee (home care, child care, building and keeping up the social homes) carries a pay premium of $4 an hour that is not taxed and not withdrawn, so these jobs pay noticeably more than not working.

### 2.3 What each household is guaranteed

The standard. Breakevens are gross pay, after income tax, payroll tax and the 27% levy, for a household paid the standard in full:

| Household | Cash floor, no other income | Home | Health care | Child care | Withdrawal ends at gross pay of |
|---|---|---|---|---|---|
| Single adult living alone | **$22,800** ($1,900 a month) | 1-bedroom, rent-free with no income | Full cover, no charge until the floor and housing help have ended | — | ≈$91,800 (floor); ≈$147,600 (housing help, median rent) |
| Parent + 1 child | **$31,200** | 2-bedroom | Full cover | Place, no fee until help has ended | ≈$135,200 |
| Couple | **$34,400** | 1-bedroom | Full cover | — | ≈$128,000 |
| Couple + 2 children | **$48,600** | 2-bedroom | Full cover | Places, no fee until help has ended; school meals | ≈$198,900 |
| Single adult 65+ not on Medicaid | **$28,188** ($22,800 + $5,388 for Medicare costs), in full from launch | 1-bedroom | Medicare plus the top-up | — | — |
| Any adult with a disability | **+$6,400** on top of the household's amount, and the adult's own amount at the full standard, from launch, whoever they live with | Accessible home | Full cover; home and community care without a waiting list | — | Withdrawn with the floor |
| Homeowner household | The same floor | **Owner element:** help with property tax, insurance, utilities and upkeep (up to $8,519 a year at national prices, scaled to local costs) under the renters' rule; a **mortgage bridge** loan after job loss | Full cover | As above | As for renters |

**Who is paid the standard in full, and when** (section 3). The share is set person by person, in this order:

| From | Paid in full | People |
|---|---|---|
| Launch (year 2) | Every adult who is 65 or older or meets N1's disability test, whoever they live with | 78.6 million adults |
| Launch | Every child: the children's amounts are paid in full, and the child tax credit is folded into them | 72.1 million children |
| Launch | Every adult for 24 months after losing a job through no fault of their own (the job-loss tier) | about 3.6 million adults a year |
| Year 4 | Parents of a child under 6 | |
| Year 8 | All parents of a child under 18 | 68.9 million adults in households with children |
| When funded (N11) | Every other adult: the work allowance, then the full amount from age 60, then everyone | 27.9 million adults are below the standard until then |

From year 8, 146 million of the 267 million adults are paid the full adult amount. **Every other adult is paid 70% of it: $15,960 for a single adult living alone and $24,080 for a couple.** That is the 2026 poverty guideline for one person. It is $6,840 a year below this proposal's own standard, and it does not meet it. The floor on this tier ends at gross pay of about $55,600 for a single adult and $81,200 for a couple under the 24% launch levy, and about $59,000 and $86,100 under the 27% levy from year 4, with a single renter's housing help ending at about $122,000. A parent with one child is guaranteed $24,360 at launch (the child's amount in full, the parent's at 70%) and $31,200 once the parents' step reaches them; a couple with two children $38,280 and then $48,600.

**Who is still below the standard.** At today's earnings, 48.7 million people live on less cash than the standard at launch, 11.9 million of them children. From year 8 it is 27.9 million, none of them children: adults under 65 without children who have not lost a job in the past two years. 13.0 million have no earnings. The other 14.9 million work, because a single renter on this tier reaches the standard's cash amount only at about $33,900 of pay, close to full time at the median child-care wage. **Food is covered in full on every tier**: the floor's food amount is $4,288 a year for a single adult, and the 70% amount is 3.7 times that. The disability element, the Medicare top-up, the home, the owner element, health care, child care and the essentials are guaranteed in full to everyone from launch.

A household's cash floor plus the in-kind services reproduce the dignified budget: the floor equals the national cash need once housing, health care and child care are provided ($22,823, $31,254, $34,412 and $48,669). The disability element covers the extra living costs of disability: households with a disabled adult need about 28% more income for the same standard of living ([National Disability Institute](https://www.nationaldisabilityinstitute.org/wp-content/uploads/2020/10/extra-costs-living-with-disability-brief.pdf)), and 28% of a single adult's $22,823 is $6,400.

---

## 3. Rollout and triggers

| Phase | When | What starts | Taxes that start | Trigger to move on |
|---|---|---|---|---|
| **0: Enact and build** | Years 0–2 | Health care for all residents (Medicaid cuts reversed, premium credits restored, uninsured auto-enrolled, federal plan where a state declines); home and community care waiting lists cleared; SNAP's three-month time limit waived; Housing First for everyone homeless; free school meals; broadband credit; energy tariff; the pay premium for home-care workers; the public rent register and inspectors for allowance homes; the social-housing bank, land inventory, design library and factory frameworks; the building corps at 25,000–50,000 places (retrofits, Housing First rehabilitation, pre-apprenticeship); N2's rails and data links | Wealth tax, gains at death, investment income tax on pass-through profits, foreign-income rule, transactions tax, repeal of itemized deductions, inheritance tax; land assessed separately from buildings in every county, ready for the land value tax | Launch date fixed in law. If N2's payroll withholding is not ready, the floor launches on monthly payments set from the last tax return and reconciled each quarter |
| **1: Launch** | Year 2 | Cash floor at the full standard for every child, every adult who is 65 or older or disabled and every adult within 24 months of a job loss, and at 70% of the adult amount for other adults; disability element in full; housing guarantee live everywhere for renters and owners (social homes as built, rent allowance at capped ceilings, master leases, owner element, mortgage bridge); the public health plan for everyone under 65; child-care place or care allowance; the pay premium for child-care and building workers; transit grant; Medicare top-up | Dignity levy 24% (14% at the top); employers' health contribution of 10% of pay in place of premiums; land value tax at 3% on the land under main homes above a $150,000 allowance and 5% on other land; the child tax credit ends; rent tax on excess profits; carbon tax; land-gain tax enacted (it collects as land values rise) | — |
| **2: Step up** | Years 3–8 | **Year 4:** the full adult amount for parents of a child under 6; payroll providers and large employers answer pay checks through payday wage reporting (N2). **Year 8:** the full adult amount for all parents, so that no child lives in a household below the standard; other employers above the size set in the statute answer pay checks too (N2). Social-home building rises toward 750,000 a year from year 6 as measured capacity allows. Building corps grows to 100,000–150,000 in years 3–5 and 250,000–300,000 from year 6; robot pilots scale only after independent evaluation | Levy to 27% in year 4; top rate 15%. Land value tax 5% on main homes and 8% on other land from year 4. From year 8 the rent tax's rate on excess profits is 75% and the wealth tax 4% and 5% | The dates are fixed in law and each step is paid for at the central estimate. N12's necessities price index can pause a step for a year |
| **3: Year 8** | Year 8 | Every child, every parent, every adult 65 or older or disabled and every adult within 24 months of a job loss at the full standard; other adults at 70% of the adult amount; up to 3.75 million social homes; corps at full size | Levy 27%, 15% at the top; land value tax 5% and 8% | **Remaining steps (N11):** the work allowance, then the full amount from age 60, then the full amount for every adult. Each takes effect in the first year the independent board certifies, from measured earnings and revenue, that the account pays for it with the reserve at its target |
| **Steady state** | Year 15 | Up to 9 million social homes; the rent allowance still serves most renters who get help; the corps shifts toward permanent maintenance teams | Levy 27%, 15% at the top; land value tax 5% and 8% | The account balances and the reserve is above its target. The three remaining steps need 2.0% of GDP more at the central estimate (section 5); receipts from the AI-linked taxes and any reserve above target go to them first |

**Automatic triggers at any time:**

- **Shock mode (N2):** when the prime-age employment rate falls a set amount below its 12-month average, switch-on works by self-declaration and checks follow payment.
- **Shortfall rule (N11):** housing, health care, child care and every cash amount in force are never cut or delayed, including the 70% amount. If the reserve falls below 2% of GDP, both rates of the land value tax rise half a point a year and the remaining steps wait. The levy rises only if the independent board certifies that a higher rate still raises money after its effect on work, on the floor and on the existing taxes; at the central estimate it does not. The account borrows to cover any remaining gap and repays from later surpluses.
- **Allowance brake (N12):** allowance ceilings start at pre-program median rents and follow local rents on homes without an allowance, but rise no faster than national income per worker and no slower than prices outside housing. Where rental vacancy is below a set threshold, delivery shifts to master leases and acquisitions.
- **Federal fallback (N9):** where a state declines to run a guarantee or misses a statutory deadline, the federal duty-holder takes over delivery in that state.
- **Slum stop-loss (N5):** vacancy above 5% or a reserve shortfall in any social estate triggers review and intervention. An allowance home that fails inspection has its allowance held in escrow until it is repaired.
- **Corps intake (N13):** intake rises when construction unemployment rises and slows when the trades are short.
- **Factory red flags (N4):** plant use below 60%, any supplier above 20% of volume, a supplier with under 12 months of cash, or labor hours not falling by year 5 trigger a procurement review.

---

## 4. The policies

Each policy has three parts: what it does, the rules, and the hard questions.

### N1: Cash floor

**What it does.** A monthly cash payment for everything the services do not cover: food, transport, clothes, a phone, a social life. A household with no other income gets its full amount on the 1st of each month. As the household earns, the payment is withdrawn at 50 cents for each dollar of take-home pay. There is no work test and no asset test.

**The rules.**

- **Guarantee:** $17,200 per adult, plus $5,600 if the unit's only adult is the household's only adult (checked by address), plus $8,400 for the first child and $5,800 for each further child. Adults 65+ who are not on Medicaid get $5,388 more for Medicare costs (N6).
- **Disability element:** $6,400 a year for each adult aged 18–64 with a cognitive, mobility, self-care or independent-living difficulty, and each adult 65+ with a self-care or independent-living difficulty, shown by existing SSI, disability insurance or veterans' records or by a functional assessment. It is paid in full from launch and withdrawn with the rest of the floor. About 21 million adults qualify.
- **Who is paid the full amount, person by person.** The share of the standard is set for each person, not for the household:
  - *From launch, every adult who is 65 or older or qualifies for the disability element* gets the full adult amount (and the full living-alone amount if they live alone), whoever they live with. 78.6 million adults: 65.2 million are 65 or older and 13.4 million under 65 meet the disability test. 8.6 million of them live with an adult who is neither; a household-wide test would leave them out and would pay a couple to live apart. The same records and assessment decide both the element and this tier, with a right of appeal and re-assessment no more than once every three years unless the person asks.
  - *From launch, every child.* The children's amounts are paid in full for all 72.1 million children. The federal child tax credit ($2,200 a child) is folded into them and ends.
  - *From launch, the job-loss tier.* An adult who loses a job through no fault of their own, by the test unemployment insurance already applies, gets the full adult amount for 24 months from the loss, with no job-search condition. About 3.6 million adults drew unemployment benefit in the survey year.
  - *From year 4, parents of a child under 6; from year 8, all parents of a child under 18* (68.9 million adults live in households with children). From year 8 no child lives in a household below the standard.
- **Other adults are paid 70% of the adult amount** ($15,960 for a single adult living alone, $24,080 for a couple). This is below the standard, and the law says so: it sets three further steps, in order, that end it (N11).
  1. *The work allowance.* Pay first tops the floor up to the standard. A household on this tier keeps its take-home pay, with no withdrawal of the floor and no rent contribution, until that pay has filled the gap between its floor and its standard ($6,840 a year for a single adult, about 12 hours a week at the median child-care wage after tax). Every worker who earns at least that is then at the standard.
  2. *The full amount from age 60.*
  3. *The full amount for every adult.*
- Amounts are re-set each January for prices, excluding shelter, health care and child care, which are provided in kind.
- **Withdrawal:** 50 cents per dollar of take-home pay and 75 cents per dollar of other income (Social Security, pensions, UI, SSI, investment income) left after the income tax and levy that income adds. No dollar of income is withdrawn more than once.
- **Units:** married couples pool income (spouses apart under a protection order are separate). So do two adults who live at the same address and either have a child together or hold the lease or mortgage jointly: the rule follows recorded facts, not a judgment about relationships. Adults 18–21 stay with a parent's unit unless they meet the federal student-aid tests of independence. Every other adult is a unit alone.
- **Paid monthly, in advance**, on the 1st; **settled by quarter**, with the amount above a quarter's breakeven counting once against the next quarter.
- **Annual limit:** the year's payments cannot exceed the guarantee minus two-thirds of the year's withdrawal amount, so payment stops at take-home income of three times the guarantee.
- **No asset test, no work test.** Floor payments are tax-free, outside the levy and **disregarded** for SSI, Medicaid and other federal programs.
- **Replaces** SNAP, the EITC and TANF basic cash (0.52% of GDP).
- **Eligibility: every resident, defined in the statute.** A resident is a person whose main home is in the US and who either (a) is a citizen, national, lawful permanent resident, refugee or asylee, or (b) has lived in the US for the past 12 months, shown by records from at least two independent sources covering that period: tax returns or wage records, school enrolment, a lease, mortgage or utility account, or health, shelter or outreach records. Each adult needs a Social Security number or an ITIN. Immigration status beyond that is not asked.
- **From day one, for everyone present:** the child elements in cash for every child, whatever the parents' status; a home through Housing First for anyone homeless; health care (N6); a child-care place and school meals (N7, N8); and, for adults still completing the 12 months, a food card worth the floor's food amount ($4,288 a year for a single adult) and a transit pass. The essentials are covered while residence is shown; only the adult cash elements wait.
- **Identity standard:** a claim resting on an ITIN alone needs an in-person check, at a federal office or a contracted post office, against an original passport or two other original documents (the IRS's ITIN standard), with one claim per identity, a photo on file and payment only to an account or card in the claimant's name. Data matching across tax, wage, benefit and address records flags duplicate identities and addresses.
- **Living-alone element:** checked within 90 days of the claim against postal, lease, utility or shelter records, or by a visit. If it cannot be checked, the element stops (the rest of the floor does not) and any amount paid is recovered at no more than 10% of each later payment. People with no fixed address are paid to an account or prepaid card and keep the element on a shelter's or outreach worker's confirmation.
- **Costing:** all residents the Census survey counts, whatever their status, plus the full single floor for the 745,652 people counted as homeless. If 1–3 million more adults claim than the survey shows, each with no income and renting alone, the cost rises by 0.14–0.41% of GDP ($45,558 each at the 70% amount, with housing, errors and health cover); the reserve and the shortfall rule carry it. The costing also books adults who share a home today moving into homes of their own (N3).

**Why this design.**

- **One national amount works.** With housing, health care and child care in kind, a household's remaining cash needs vary by 15% or less across places. The four elements reproduce those needs within $70 a year for each household type.
- **Taxes and withdrawal do not stack.** The floor is withdrawn from take-home pay, not gross pay. With the levy at 27%, a worker on the floor keeps at least 25 cents of each extra dollar, and at least 17 cents if also receiving housing help (20 and 14 cents in the 22% federal bracket).
- **Pensions and UI are withdrawn faster, but after tax.** Retirees and UI recipients cannot change that income by working less, so the 75% rate saves 0.73% of GDP against 50% (full standard, before any work response). It is applied after the tax and levy the income adds, so a retiree or laid-off worker keeps about 14–18 cents of each extra pension or UI dollar and is never worse off for receiving more. Withdrawing gross income would take more than 100% of each pension dollar; the after-tax rule costs 0.98% of GDP (full standard, before any work response).
- **Payment in advance, settled by quarter.** Monthly payment in advance avoids Universal Credit's five-week wait. Quarterly settlement protects a worker laid off mid-year from being judged on a good first half. The annual limit stops high earners collecting by bunching pay.
- **Not a universal basic income.** Paying $22,800 to each of 267 million adults would cost about $6.1 trillion a year before taxes claw it back, 18% of GDP, and most of it would go to people who need none of it. The floor pays only the net amount.
- **Not a poverty-line floor.** Without the services, a poverty-line floor leaves a single adult $35,000 short of a dignified budget. A cash floor that covered rent, health care and child care would be about $50,900 for a single adult and would still be wrong in most places.
- **No work test, no second benefit.** A work test cuts coverage through paperwork and fails the people AI displaces. Keeping SNAP beside the floor, or a separate disability benefit with its own test, would stack a second withdrawal on the first.

**Hard questions**

Primary objections:

- *Won't people stop working?*
  Partly, yes, and the cost of that is inside every number in this proposal. Counting the package's own levy, a working owner on the floor loses 67–75% of an extra dollar of pay and a working renter 77–83% (about 80% and 86% in the 22% federal bracket). A renter on the floor in the 12% bracket keeps 17.3 cents of an extra dollar. The behavioral model lets each household respond to its own rates: people on the floor or housing help change their hours with an elasticity of 0.15 and their decision to work with 0.10 (section 5.2). The result at year 8:
  - 172.6 million workers − 152.5 million = **20.1 million fewer people work**, and earnings fall 23.8% (10.3% of GDP). For people on the floor or housing help, earnings fall 29%.
  - That adds 1.67% of GDP to the cost of the floor and housing help and cuts the levy's yield from 14.35% of GDP to 11.38.
  - After all of it, the year-8 budget still balances: revenue 12.43 − cost 12.07 = +0.36% of GDP.

  This is an accepted limitation, not a solved problem. If people respond as long-run estimates suggest (0.30 for hours, 0.25 for working at all), earnings fall 42% and the plan runs a deficit in every phase (section 6).
- *Why are 27.9 million adults paid less than your own standard?*
  Because bringing them to it costs seven times the cash they are missing, and no tax named here pays for it. An adult on the 70% tier living alone gets $15,960, which is $22,800 − $6,840. All the missing cash together is 0.27% of GDP. Paying it costs 2.01%, because raising what a person receives when not working raises the tax on work for everyone in the floor's range, and the lost work costs floor payments, levy, existing taxes and output. So the full amount goes first where it buys the standard at the least cost in lost work: to children, and to adults who cannot make up a shortfall by working. Bringing all parents to the standard costs 1.21% of GDP and 0.4 million fewer people work; the same step for the remaining adults costs 2.00 at year 8. The 70% amount covers food 3.7 times over ($15,960 ÷ $4,288), and housing, health care and child care are met in full. It still does not meet the standard, and the law says so. People displaced by AI are covered for 24 months and then fall to the 70% amount unless a step has taken effect by then. This is an accepted limitation (section 7).

Secondary objections:

- *Then why not withdraw the floor more slowly?*
  Because it costs a lot and moves the total rate only a little. Existing taxes and the levy already take 51–61% of an extra dollar before any withdrawal. Tested in the behavioral model against the year-8 plan (central case):

  | Change to the plan | People kept in work | Balance, % of GDP | Cost per worker kept, a year | Mean marginal rate in the floor's range, of pay |
  |---|---:|---:|---:|---:|
  | Withdraw the floor at 40% of take-home pay | +1.7m | −0.24 | $49,000 | 75% |
  | At 30% | +3.4m | −0.54 | $53,000 | 71% |
  | At 20% | +5.2m | −0.88 | $56,000 | 67% |
  | No rent contribution while the floor is paid | +2.6m | −1.20 | $154,000 | 75% |
  | Withdraw at 60% | −1.6m | +0.18 | — | 81% |

  At a 20% rate, 0.88% of GDP × $331bn = $291bn a year keeps 5.2 million people in work: $56,000 for each. It also spreads the floor to 211 million adults instead of 161 million. A 60% rate would improve the balance by 0.18% of GDP, but 1.6 million more people would stop working and renters on the floor would lose 82–86% of each extra dollar. The work allowance in the first remaining step is the better-aimed version: it lowers the rate only on the first dollars of pay of people below the standard. It costs 0.61% of GDP, keeps 1.7 million more people in work and lifts 10.7 million people to the standard.
- *How do you stop false claims?*
  With records, not interviews, and by costing the leakage. The costing budgets errors and fraud at 10% of cash and housing payments (UK Universal Credit overpaid 8.5%; [report, section 3.2](report.md#32-the-cash-floor-n1)).
  - *Residence.* Twelve months of records from two independent sources, and an in-person identity check for a claim resting on an ITIN alone. If 1–3 million more adults claim than the survey shows, each with no income and renting alone: 1 million × $45,558 = $45.6bn, 0.14% of GDP; 3 million, 0.41%. The reserve and the shortfall rule carry it.
  - *Disability.* A working-age adult living alone on the 70% tier gains $6,400 + $6,840 = about $13,200 a year by qualifying. If 10% more working-age adults qualify than the survey shows (1.3 million), the cost rises 0.06% of GDP. The test uses existing records and a functional assessment, with audits of assessors.
  - *Living alone.* Checked against postal, lease, utility or shelter records within 90 days. A married couple can gain by separating on paper only if they actually keep two addresses that pass the check.
  - *Job loss.* The tier pays $6,840 a year more for 24 months to an adult who is laid off than to one who quits. It relies on unemployment insurance's existing test of why a job ended, and an employer and worker could agree to call a quit a layoff. That risk is not closed.
  - *Self-employment.* Income is misreported at 55% today where there is little reporting. N2's no-threshold payment reporting narrows this; it does not end it.
  - *Partners.* Unmarried partners with no child and no joint lease are separate units, so one partner's pay does not reduce the other's floor. Pooling them would need a test of who lives as a couple, one of the main sources of error in the UK's Universal Credit.

### N2: Payment rails and wage data

**What it does.** The machinery that pays the floor on the 1st of each month and adjusts it as pay changes. Employers withhold the floor's withdrawal from a worker's pay, as they withhold income tax, so the payment tracks earnings without a monthly means test. The records the guarantee checks, from pay to tenancy, answer software through secure, logged interfaces, so households stop sending forms, letters and uploads. That paperwork is a large burden today: the public spent 10,503 million hours on federal paperwork in FY2023 ([OMB](https://bidenwhitehouse.archives.gov/wp-content/uploads/2024/10/FINAL_REV_2023-ICB-Appendix-C-FY-2023-Paperwork-Burden-Accounting.pdf)), and 69% of the 25.2 million people removed from Medicaid in 2023–24 lost cover for procedural reasons, such as a form not returned, not because they were found ineligible ([KFF](https://www.kff.org/medicaid/medicaid-enrollment-and-unwinding-tracker/)).

**The rules.**

- Treasury pays N1 on the 1st of each month to an account on file or a prepaid card.
- The IRS issues a **withholding code**: employers withhold half of a switched-on worker's take-home pay from the next payroll and are liable for failures. Contract and platform payers withhold 30% of gross payments by default; workers can set a lower rate against expected costs and settle quarterly.
- **New-hire matching:** the National Directory of New Hires already receives every new hire within 20 days; N2 sends the new employer the code at once.
- **Benefits netted at source:** Treasury pays the floor net of 75% of federal benefits it pays and of UI reported by states.
- **Automatic enrolment** from tax returns and SNAP, SSI, UI and Medicaid records; a portal for non-filers.
- **Records that answer software.** Every federal agency holding a record the guarantee relies on (the IRS, the Social Security Administration, CMS and the National Directory of New Hires) answers verification requests through a secure, machine-readable interface from Phase 0, and so does the public rent register (N3). State unemployment insurance wage records follow by launch, as a condition of federal administrative grants. Paper, phone and in-person routes stay open; no household is ever required to use software.
- **The law names the outcome, not a product.** A compliant interface uses an open, published protocol; authenticates every request, for example with OAuth (the standard way a system grants software limited, revocable access to a person's records without handing over a password); limits each grant of access to one program and one purpose; and logs every access. The National Institute of Standards and Technology (NIST), with the Office of Management and Budget (OMB), publishes the list of compliant protocols and versions and reviews it every two years. At enactment the list includes the Model Context Protocol (MCP), an open protocol through which AI software connects to data sources and tools, for software agents; the HL7 FHIR standard for health records; and the existing federal data hub.
- **No-threshold payment reporting** for anyone on the floor in the last two years.
- **Payday wage reporting** by employers, built over several years, as in the UK.
- **Private record holders, in steps.** Payroll providers and large employers answer pay checks for switched-on workers by year 4, and other employers above a size set in the statute by year 8. They answer through payday wage reporting as it is built. Smaller employers report through a free federal portal and build nothing. Landlords build nothing: the rent register answers for every allowance home. Utilities above a size set in the statute answer one question: is there an account in this name at this address, and since when. Banks answer only whether an account is in the claimant's name, because the floor has no asset test. Health providers and insurers stay under the existing CMS interoperability rule and information-blocking law, which N2 does not duplicate. Child-care providers report places and attendance through N7's provider payments.
- **Answers, not files.** An interface answers the question asked (is this person on this payroll; what was gross pay in this quarter; is this lease registered) and returns nothing else. Requests pass through; no new central database of household records is built.
- **The household sees every check.** Each access is logged with who asked, under which program and what answer was given. A household can read its log online, can let software of its own choosing check its records for it, and can withdraw that permission at any time. A change to the account a payment goes to needs the person's own confirmation, not an agent's.
- **Software may grant, not take away.** An automated match may enrol a person, continue a payment or raise it. It may not reduce, stop or recover a payment, or create a debt, until a named official has reviewed the evidence and the household has been told why in plain language and given 30 days to answer (N9). No debt may rest on averaged or estimated income. The decision rules are published. Nationality, ethnicity and other protected traits may not be used as risk markers.
- **Shock mode:** self-declared switch-on with checks after payment when employment falls sharply.

**Why this design.** Automatic payment reaches above 95% of eligible families in Canada; the opt-in US Advance EITC reached 3%. Annual settlement would treat a worker laid off in July as a high earner and turn the floor into a loan. Monthly settlement would overpay people whose pay swings from month to month. Means-testing each month in arrears, as Universal Credit does, leaves new claimants five weeks without money.

**Hard questions**

Primary objections:

- *The US has no real-time wage data. How can a monthly payment follow pay?*
  It does not need a real-time feed. Quarterly wage records are months late, so the adjustment is made at source: the IRS issues a withholding code, and the employer withholds half of a switched-on worker's take-home pay from the next payroll. The National Directory of New Hires already receives every new hire within 20 days, and N2 sends the new employer the code at once. Each quarter is then settled, and an amount above a quarter's breakeven counts once against the next quarter.
- *Can the government build this by year 2?*
  Possibly not, and the law plans for that. This is an IT build on the scale of Universal Credit, and it depends on employers complying. If payroll withholding is not ready, the floor launches on monthly payments set from the last tax return and reconciled each quarter. Payday wage reporting is built over several years and is not needed at launch.
- *Won't automated checks repeat Robodebt?*
  Not if software may grant help but never take it away on its own; that rule, not the protocol, is the safeguard. Automated debt and benefit checks have failed badly. Australia's Robodebt averaged income to raise debts and, after a royal commission, was described as "a crude and cruel mechanism, neither fair nor legal" ([Prime Minister of Australia](https://www.pm.gov.au/media/final-report-royal-commission-robodebt-scheme)). Automation also cuts people off by mistake: in 2023 faulty automatic Medicaid renewals in 30 states removed nearly 500,000 people, who then had to be reinstated ([CMS](https://www.cms.gov/newsroom/press-releases/coverage-half-million-children-families-will-be-reinstated-thanks-hhs-swift-action)). So a match may enrol a person or raise a payment, but a cut, stop or debt needs a named official, plain reasons and 30 days to answer. That follows [*Goldberg v. Kelly*](https://www.law.cornell.edu/supremecourt/text/397/254), which requires a hearing before welfare is stopped, and [OMB M-25-21](https://www.whitehouse.gov/wp-content/uploads/2025/02/M-25-21-Accelerating-Federal-Use-of-AI-through-Innovation-Governance-and-Public-Trust.pdf), which requires timely human review and a chance to appeal for people affected by AI-enabled decisions. No debt rests on averaged income, the rules are published and the independent board audits error rates (N12). One access layer is also a target: fraudsters reached an estimated 724,000 taxpayer accounts through one IRS online tool ([TIGTA](https://www.oversight.gov/sites/default/files/oig-reports/201620082fr.pdf)). Narrow, logged, read-only answers reduce that risk; they do not remove it.

Secondary objections:

- *Won't self-declared claims in a downturn be defrauded?*
  Some will. Shock mode pays on self-declaration and checks afterwards, and Canada's CERB, built the same way, overpaid C$4.6bn of C$74.8bn, about 6% ([Auditor General of Canada](https://www.canada.ca/en/auditor-general/our-work/audit-reports/parl-oag-202212-10-e.html)). The trade is deliberate: shock mode applies only when prime-age employment falls sharply, when a late payment does more harm than a wrong one. In normal times claims rest on tax, wage and benefit records, and payment reporting has no threshold for anyone on the floor in the last two years.
- *Will records that answer software save money?*
  Yes, on the cost of checking who is eligible: somewhere between about $2.8bn and $14.3bn a year, 0.008–0.043% of GDP, and none of it is booked. Three programs the plan replaces or absorbs spend about $17.6bn a year on that work today. SNAP spent $3.4bn of its $5.2bn federal administrative share on certification, 65% ([FNS](https://fns-prod.azureedge.us/sites/default/files/resource-files/snap-sar-fy23.pdf)); Medicaid spent $8.5bn on eligibility systems ([MACPAC](https://macpac.gov/wp-content/uploads/2024/12/EXHIBIT-31.-Total-Medicaid-Administrative-Spending-by-State-and-Category-FY-2023.pdf)); and housing agencies spend two-thirds of their front-line time on admitting households and re-checking income ([HUD](https://www.huduser.gov/publications/pdf/AdminFeeStudy2015ExecSummary.pdf)). A tax case worked from matched records cost the IRS $52, against $274 for one that writes to the taxpayer for proof ([GAO](https://www.gao.gov/assets/d13151.pdf)), 81% less; at that ratio the saving is $14.3bn. Savings on paper rarely reach budgets in full: Denmark's central government realised DKK 48m of an estimated DKK 244m from mandatory digital post, about a fifth ([Rigsrevisionen](https://cdn.rigsrevisionen.dk/rigsrevisionen/Media/7/1/9-2015.pdf)), which gives $2.8bn. The UK's Universal Credit, fed by payroll data, cost 21% less to run in 2022–23 than the benefits it replaced ([NAO](https://www.nao.org.uk/wp-content/uploads/2024/02/progress-in-implementing-universal-credit-report.pdf)); that rate gives $3.8bn, near the low end. Households save time too: a 2024 CMS rule that simplifies eligibility, partly by having states check data sources instead of asking for papers, saves Medicaid and CHIP enrollees 21.9 million hours a year, which HHS values at $480.5m ([CMS](https://www.govinfo.gov/content/pkg/FR-2024-04-02/html/2024-06566.htm)). The range is why the plan's thin administration line, 0.7% of the floor's cost, is believable; booking the saving as well would count it twice (section 5.1).

### N3: Housing guarantee

**What it does.** Every household is entitled to a decent home of the right size. A renter with only the floor pays no rent; as income rises, rent is a capped share of take-home income above the floor. An owner gets the same rule applied to property tax, insurance, utilities and upkeep, and a loan to cover the mortgage after a job loss. A household that loses a job can stay in its home for 24 months, and the plan pays for any move its rules require. Anyone homeless is offered a permanent home without preconditions.

**The rules.**

- **The right for renters:** every renting household is entitled to a decent home of the right size (at most two people per bedroom). Its rent is **30% of its take-home income above its N1 guarantee, up to the floor's breakeven, and 50% of take-home income above that point**, until it pays the full rent. A household with only the floor pays no rent; while the floor is paid, rent is 15% of take-home pay. For a single adult above the breakeven, rent is $4,788 plus half of take-home pay above $31,920 with the floor at 70% ($6,840 plus half above $45,600 at the full standard).
- **The owner element:** every owner-occupier household gets the same rule applied to its running costs other than the mortgage (property tax, insurance, utilities and upkeep). These are set at the national median for owners without a mortgage, $8,519 a year ([Census](https://census.gov/library/stories/2025/09/20-years-housing.html), $664 a month in 2024, uprated), scaled by local rents and capped at the local median rent for the right size. It is paid monthly, to the household or directly to the tax collector and utilities. About 43.5 million owner households receive it at year 8.
- **The mortgage bridge:** a working-age household with a mortgage whose earnings fall below its guarantee after a job loss or a spell on UI can have its mortgage principal and interest paid for up to two years, up to the local median rent less the owner element. It is a loan from the social-housing bank paid straight to the lender, secured behind the mortgage, carrying no real interest, and repaid when the home is sold or the household's income passes its breakeven. This follows the UK's Support for Mortgage Interest loan ([GOV.UK](https://www.gov.uk/support-for-mortgage-interest/what-youll-get)). Owners 65 and over get the owner element but not the bridge; one who cannot keep up a mortgage on a fixed income is guaranteed a home through the renters' route if the home is sold.
- **Delivery for renters,** in order of preference: a social home (N4) at cost rent, with N3 paying the gap; a master-leased or acquired private home; a **rent allowance** paid to the landlord, minus the household's contribution.
- **No forced move into a social home.** The order of preference sets what the agency offers a household that needs a home or asks to move. A household that rents a decent home is never required to leave it for a social or master-leased home, and refusing an offer does not cost it the allowance. This adds nothing to the budget, which already books the allowance for most renters.
- **The allowance's limits:** it pays up to the lowest of the actual rent, a reasonable rent and a **ceiling** for the right size and neighborhood, less the household's contribution. Ceilings start at the pre-program HUD median rent. Each year they move with the local median rent on new leases of homes that receive no allowance, measured by an independent survey, but **rise no faster than national nominal GDP per worker and no slower than prices outside housing**. They are never re-measured from rents the allowance itself pays. Neither bound can be moved by the allowance, and GDP per worker, unlike GDP per person, does not fall when fewer people work.
- **Staying put after a job loss.** For 24 months after an adult in the household loses a job, by the job-loss tier's test (N1), the household keeps the home it lived in at the loss. The allowance pays the rent the household paid before the loss, entered on the public rent register when the claim starts and held there under the reasonable-rent test, including for a home larger than the right size, up to one and a half times the ceiling, less the household's normal contribution. Owners get the same 24 months and the same limit: the mortgage bridge also lends the part of principal and interest above its usual cap, up to one and a half times the local median rent less the owner element, on the same terms. A household gets this protection once in any three years. Germany pays actual housing costs for the first year of a claim, up to one and a half times the local limit ([SGB II § 22](https://www.gesetze-im-internet.de/sgb_2/__22.html)); UK Housing Benefit sets no maximum rent for the first 13 weeks of a claim by a household that could afford its home when it took it on ([Housing Benefit Regulations 2006, reg. 13ZA](https://www.legislation.gov.uk/uksi/2006/213/regulation/13ZA)). **Not in the budget; not modeled.**
- **Moving costs.** When a household moves because a rule requires it or the agency asks it to (a home that fails inspection under N5, a rent above the ceiling once the protected period ends, a sale at the end of the bridge, or an offer of a social or master-leased home that it accepts), the agency pays reasonable moving costs. The default is a fixed payment by rooms of furniture, on the schedule already used for people displaced by federal projects under the Uniform Relocation Act ([49 CFR 24.301](https://www.law.cornell.edu/cfr/text/49/24.301)): for four rooms, $1,200 in Ohio and Texas and $1,475 in California ([FHWA schedule, 2021](https://www.govinfo.gov/content/pkg/FR-2021-07-27/html/2021-15930.htm)). Germany pays moving costs when the agency causes the move (SGB II § 22). **Not in the budget; not modeled.**
- **At the end of the bridge.** An owner who still cannot pay after 24 months may sell, with moving costs paid and a home through the renters' route, or ask the agency to buy the home as one of N4's acquisitions and stay in it as a tenant under the renters' rules, as Scotland's Mortgage to Rent scheme does ([mygov.scot](https://www.mygov.scot/home-owners-support-fund/)). The bridge loan is repaid from the price. The purchase counts within N4's acquisitions. The renter help that follows a sale or a purchase is **not in the budget; not modeled**.
- **The tenant shares the saving.** A household that rents a decent home for less than its ceiling keeps half of the difference in cash, outside the floor's withdrawal. Tenants then have a reason to look for value and to resist a rent rise, which a payment that depends only on income does not give them.
- **A public rent register.** Every home let with an allowance is registered with its address, size, owner, rent and inspection result (N5). The reasonable-rent test uses it: a home's allowance rent may not rise faster than the ceiling index from its registered pre-program rent unless an inspection confirms an improvement. This works even where few comparable homes are let without an allowance. The register also answers machine queries from N1's residence and living-alone checks (N2), so landlords never need systems of their own.
- **New households.** An adult who shares a home today may claim a home of their own under the same rules as anyone else. The costing books 2% of the 68.9 million adults who share doing so by launch, 5% by year 8 (3.4 million) and 10% by year 15 (6.9 million), at about $23,000 a year each for the living-alone element and the home.
- **Where the ceiling is below what homes can be found for,** the duty still holds: the agency master-leases at the market rent or acquires, and the household's contribution does not change. Every five years an independent review compares ceilings with unassisted rents by metro and reports where master leases at market rent are carrying the duty.
- **Housing First:** everyone who is homeless is offered a permanent home with a normal lease and support, without preconditions.
- **A Scotland-style duty:** settled housing must be offered within a statutory deadline; a stay in unsuitable temporary accommodation beyond 7 days is a breach; no priority-need, intentionality or local-connection tests. The duty-holder and the remedy are set out in N9.
- **Eligibility:** every resident household, whatever its immigration status.
- **Replaces** existing rental subsidies over time (0.10% of GDP).

**Why this design.**

- A dignified budget must still be there after the housing costs are paid, for owners as well as renters. Under this rule the floor's cash is never spent on rent or property tax. The usual rule, 30% of total income, would cost 0.73% of GDP instead of 1.92% (full standard, before any work response), but a household on the floor would pay $6,840 of its $22,800 in rent.
- A displaced worker with a mortgage should not have to sell or default before the guarantee applies. The bridge keeps them in their home at the cost of a loan, not a grant.
- A household that loses a job should not lose its home while it looks for work: among low-income working renters in Milwaukee, a forced move raised the chance of losing a job by 11–22 percentage points ([Desmond & Gershenson](https://collaborate.princeton.edu/en/publications/housing-and-employment-insecurity-among-the-working-poor/)). The protected period runs 24 months, not Germany's one year or the UK's 13 weeks, so that renters, owners and the job-loss tier run on one clock. Germany's limit of one and a half times the ceiling, and a rent fixed at its registered level, keep landlords from capturing it.
- Finland cut long-term homelessness by a third with Housing First. Scotland's duty houses most homeless households because a named body owes it.
- A right without supply produces queues and temporary accommodation, as in France and Scotland. That is why N3 comes with N4.

**Hard questions**

Primary objections:

- *Won't landlords raise rents and pocket the allowance?*
  Some will try, and part of that is in the budget. Where homes are scarce, cash for rent is captured: in France each extra euro of housing benefit raised rents by 78 cents ([Fack](https://ideas.repec.org/p/hal/journl/hal-00813573.html)). Four rules limit it here:
  - *Ceilings the allowance cannot move.* They start at pre-program median rents, follow rents on homes that receive no allowance, and are never re-measured from rents the allowance itself pays.
  - *The tenant keeps half of any saving* below the ceiling, in cash, so tenants have a reason to shop and to resist a rise.
  - *A public rent register.* An allowance rent may not rise faster than the ceiling index from the home's registered pre-program rent unless an inspection confirms an improvement.
  - *Master leases and acquisitions* replace the allowance where rental vacancy is low.

  The costing assumes the allowance pays halfway between what sitting tenants pay today and the ceilings, whether the difference goes to tenants or to landlords. If every rent moves to its ceiling, the cost rises by 0.23% of GDP. With no capture and no tenant share it would be 0.22% lower. Letting the tenant keep the whole saving would cost the full-capture amount from the first day.
- *Won't capped ceilings fall behind real rents, so that people cannot find a home?*
  Not on the last fifteen years' numbers, and the duty holds if they do. From October 2011 to October 2026 rents rose 76.6% and prices outside shelter 39.1% ([FRED rent](https://fred.stlouisfed.org/series/CUUR0000SEHA); [FRED less shelter](https://fred.stlouisfed.org/series/CUUR0000SA0L2)). A ceiling tied to prices outside housing would have ended at 139.1 ÷ 176.6 = 79% of rents. The cap used here is nominal GDP per worker, which rose 81.6%: ($33,056.2bn ÷ 162.7 million) ÷ ($15,647.7bn ÷ 139.9 million) = 1.816 ([FRED GDP](https://fred.stlouisfed.org/series/GDP); [FRED employment](https://fred.stlouisfed.org/series/CE16OV)). Since 81.6% is more than 76.6%, the cap would not have bound nationally. GDP per person would be the wrong measure: the package's own work response lowers it by up to 14%, against about 4% for GDP per worker. Where a ceiling is below what homes can be found for, the agency master-leases at the market rent and the household's contribution does not change. That has a price: if market rents run 10% above the ceilings everywhere, the cost rises by 0.58% of GDP; at 27% above, by 1.17%. Where homes cannot be found at any rent, households wait for acquisitions and new building, and compensation for the wait does not build homes.
- *Doesn't losing a job force people out of their home, and who pays for the move?*
  Not for 24 months, and after that the plan pays for any move its rules require; what that costs is not modeled. Most households stay put under the ordinary rules. A renter whose rent is within the ceiling for the right size keeps the home and, on the floor alone, pays nothing. An owner keeps the owner element, and the mortgage bridge pays the mortgage for two years. Without a further rule, two groups would pay a difference out of the floor. Renters above the ceiling, or in a home larger than the right size, would pay the excess rent. And the bridge's cap is below a typical payment: for a two-bedroom household at national prices it is $1,797 × 12 − $8,519 = $13,045 a year, against median principal and interest of $17,590, so $4,545 short ([report, section 3.4](report.md#staying-put-after-a-job-loss)). So for 24 months after a job loss the allowance pays the registered rent, and the bridge the payment, up to one and a half times the ceiling. After that a household may stay and pay the difference or move with its moving costs paid, and an owner may sell or have the agency buy the home and stay as a tenant. No sitting tenant is made to move into a social home. This is an open risk (section 7).

Secondary objections:

- *Doesn't this pay adults to move out and live alone?*
  Yes, and the moves are costed, but their true size is unknown. 68.9 million adults share a home today, and each may claim a home of their own. The costing books 5% of them moving by year 8 (3.4 million) and 10% by year 15 (6.9 million), at about $23,000 a year each: 0.28% of GDP at year 8. If twice as many move, the cost rises by 0.28% of GDP; at four times as many, by 0.83%. The movers also need homes, and in tight markets they will raise rents and lengthen queues until building catches up. A cash bonus for adults who go on sharing would cost more than the moves it prevents: $2,000 × 68.9 million = $138bn, 0.42% of GDP, because it must be paid to everyone who shares, not only to those who would have moved. A sharer already keeps the whole per-adult floor with no rent to pay. No study measures this response for a guarantee of this kind. It is an accepted limitation.
- *Why does housing help reach people earning $122,000, and will it ever shrink?*
  It reaches that far because help ends by taper, not by cliff, and no, it does not shrink. Above the floor's breakeven a renter pays 50% of extra take-home income toward rent, so on the 70% tier a single renter's help ends at about $122,000 of gross pay at the median rent, and at about $236,900 in San Francisco ($147,600 and $260,000 at the full standard). An income cap would end help at a line where one more dollar of pay loses all of it. The households reached at high incomes pay far more than they receive: a single renter in San Francisco earning $200,000 receives about $8,200 of help at the 70% floor and pays 27% × $200,000 = $54,000 of levy. The allowance is permanent for most. About 41.9 million renting households receive help at year 8 and 43.5 million owner households the owner element, while social homes house at most 9 million by year 15. So at least three-quarters of helped renters stay on the allowance, and the housing line rises from 3.51% of GDP at year 8 to 3.75% at year 15 as new households form.
- *What does it cost to run the housing guarantee?*
  Not known, because the costing books no administration for it: the 0.7% administration charge applies to the cash floor only (section 5.1). At that rate the housing line, 3.51% of GDP at year 8, would cost 0.7% × 3.51% = 0.025% of GDP more, about $8bn a year. At today's housing-voucher fees, about $1,208 a family a year ([report, section 3.3](report.md#records-that-answer-software)), the 41.9 million renting households helped at year 8 would cost $1,208 × 41.9 million = $50.6bn, 0.15% of GDP. That fits inside the year-8 surplus of 0.36% of GDP but is more than twice the year-15 margin of 0.06%, about $20bn. Where in that range the cost falls depends on how much of the checking and inspection the rent register and records that answer software (N2) take over, which is not known. This is an open risk (section 7).

### N4: Social housing builder

**What it does.** A national bank lends to public and limited-profit developers to build 6 million social homes and buy 3 million more over fifteen years. The homes are let at cost rent, which repays the loans, and stay affordable for good. Factories on long framework orders, robots and the building corps (N13) supply the capacity the trades lack.

**The rules.**

- **A national social-housing bank** issues Treasury-backed bonds and lends to public developers and regulated limited-profit associations: subordinate loans of up to half of cost for 40–60 years at the Treasury rate, indexed to inflation, plus revolving five-year construction loans. Repayments are re-lent. It also makes the N3 mortgage-bridge loans.
- **Builders:** state and metro public developers (the Montgomery County and Seattle model) and limited-profit associations with capped profits, mandatory reinvestment, supervisory boards and an audit federation. Where a state declines to take part, the bank lends to federally chartered limited-profit associations directly.
- **Up to 9 million homes in 15 years:** 6 million new at about $280,000 and 3 million bought and renovated at about $250,000. The schedule is a ceiling: 150,000 a year in years 1–2, 400,000 in years 3–5 and 750,000 in years 6–15. **Each year's orders are set by measured capacity**: factory output under framework contracts and the workers available without bidding up site wages, certified each year by the independent board (N12). Building that capacity cannot support is postponed, and N3's allowance carries those households meanwhile.
- **Acquisitions are an ownership change, not new supply.** The 3 million bought homes move existing homes into permanent social ownership and set a public rent benchmark. Only the 6 million new homes can add to supply, and how much they add depends on how far they displace private building.
- **Factory procurement:** buy homes, not companies. The bank and developers hold no equity in manufacturers.
  - Five-to-seven-year regional frameworks with at least three or four independent factories each; take-or-pay minimum orders that keep each plant at about 70% use; no supplier above 15–20% of national volume; orders held or raised when private building falls.
  - An open component standard and a public library of 10–20 pre-approved building types, owned publicly so designs survive any supplier's failure.
  - The library standardizes the structure, not the appearance. It fixes the structural grid, module sizes, wet cores (the kitchen and bathroom blocks that carry the pipes) and connections. For each building type it offers several facade, roof, balcony and color packages, and site designers may add their own within the component standard.
  - No facade package is repeated on neighboring estates or on more than a set share of the homes in one metro area. No tested number exists for either limit, so each regional framework sets them and publishes them.
  - Technology-neutral performance contracts: a fixed indexed price per delivered, inspected home, bonuses for schedule, defects and falling labor hours, and a productivity target that ratchets up about 2% a year, as Singapore's public housing board achieved.
  - Public data on cost, labor hours, schedule and defects from every supplier.
  - Performance bonds or escrowed work in progress, stage payments per delivered home, and no supplier that depends on the next venture round.
  - Volumetric factories within about 250 miles of their sites; panel and bathroom-pod plants regional; relocatable factories on large public sites.
- **Robotics and automation:** robots take the precise, heavy and dangerous work: layout, overhead drilling, lifting, rebar, drywall finishing and factory framing. Contracts specify outcomes, not robots. A public pool leases site robots to contractors where volume justifies them, and each robot class scales only after an independent pilot shows it costs no more than manual work.
- **Booked robotics saving:** none to year 5, 1.5% of a new home's cost by year 10 and 2.5% ($7,000) by year 15, the conservative case. That trims lending by about $21bn over 15 years. A central case (5–8% by year 15, $47–78bn) is used only for sensitivity; an upside (12–18%, $100–160bn), which needs general-purpose robots in plumbing, electrical work and finishes, is **not counted**.
- **Land:** federal, state and transit land; a "social housing" zoning category with capped land prices; land value capture on upzoning.
- **Workforce:** apprenticeship tracks for factory and robot-operator jobs, priority hiring for displaced workers and building-corps graduates (N13), and wage floors so automation does not undercut site wages.
- Repeal the Faircloth cap on public-housing units.

![Stacked columns of social homes added each year: 150,000 in years 1–2, 400,000 in years 3–5 and 750,000 in years 6–15, reaching 0.3 million by year 2, 1.5 million by year 5, 3.75 million by year 8 and 9 million by year 15.](charts/housing-buildout.svg)

**Why this design.** Vienna, Singapore and Montgomery County show that permanent public credit, cost rents and public developers can house a large share of a population well. Social homes give a stock that cannot be sold or re-let at market rents, a public benchmark for rents and quality, and homes for households private landlords turn away. Tax-credit housing costs more per unit (up to $708,000 in California), needs private equity and loses its affordability after 30 years.

**Hard questions**

Primary objections:

- *Will nine million social homes add nine million homes?*
  No. The 3 million bought homes add none: they change who owns existing homes. Of the 6 million new homes, some will replace homes that private builders would have built. The best US estimate finds that "nearly 100%" of tax-credit housing was offset by fewer unsubsidized rentals, with a wide margin of error ([Eriksen & Rosenthal](https://ideas.repec.org/a/eee/pubeco/v94y2010i11-12p953-966.html)). If 30% are displaced, the program adds 6 million × 0.7 = 4.2 million homes; if 100%, none. The budget does not count on added supply. It prices rent capture separately, and if supply does not grow at all the full-capture case costs 0.23% of GDP more. Each social home is booked as saving only about $2,030 a year of rent help. This is an accepted limitation.
- *Who builds them? The industry is already short of workers.*
  This is the binding limit, and the schedule gives way to it. At full rate the new homes alone need 250,000–350,000 full-time workers, and with retrofits, upkeep and site work about 440,000–530,000, when the industry is already short about 350,000 a year. Robotics (15–25% fewer hours on new building by year 10) and the building corps (about 180,000 skilled-worker equivalents, less about 60,000 experienced leads) hold the program's draw on the existing workforce to about 300,000 a year from year 6 ([report, section 3.5](report.md#the-labor-bottleneck-robotics-and-the-building-corps-together)). That narrows the bottleneck and does not close it. So the 750,000 a year is a ceiling: each year's orders are set by capacity the independent board certifies, building that capacity cannot support is postponed, and N3's allowance carries those households meanwhile. A fixed target regardless of capacity would bid labor, land and materials away from private building. The US has not attempted this build rate since the war.

Secondary objections:

- *Is $2.43 trillion of lending a hidden cost, and what if the homes cost more?*
  It is lending, and the budget carries its credit cost. 6 million × $280,000 = $1.68 trillion, plus 3 million × $250,000 = $0.75 trillion, is $2.43 trillion over fifteen years, repaid by cost rents. The credit cost booked is 0.01% of GDP at year 8 and 0.02% at year 15. The $280,000 assumes that public land, by-right approval, fee waivers, standard designs and factory production cut costs 20–35% below today's subsidized $300,000–400,000. That is an estimate, not a measurement. If homes cost 15% more, the guarantee costs 0.04% of GDP more at year 8 and 0.09% more at year 15.
- *Factory housing firms keep going bankrupt. Why would this be different?*
  Because the failures came from owning factories without steady orders, and the plan does neither. Katerra lost $2 billion; Ilke and House by Urban Splash failed in the UK; Veev shut down in 2023; Factory_OS (now Harbinger) issued layoff notices in 2026 for lack of orders. The bank buys homes, not companies: take-or-pay orders keep each plant at about 70% use, each region has at least three or four independent factories, no supplier has more than 15–20% of national volume, and the designs are public so they survive any supplier's failure. Nor does the budget count on robots to cut costs. No source shows lower whole-building costs at scale, Singapore's volumetric homes still cost up to 8% more, and four of ten tested site robots cost more than manual work. The costing books only 2.5% of a new home's cost by year 15: 2.5% × $280,000 = $7,000 a home, about $21bn over fifteen years. Contracts reward falling labor hours by any method, so no vendor is locked in.
- *Won't factory-built estates all look the same, and ugly?*
  They need not, but no program has shown good, varied design at this scale. Past monotony came mainly from what programs asked builders to make, not from factories. Sweden's 1966 loan rules favored projects of at least 1,000 flats with "a high degree of uniformity". By the mid-1970s about half the flats in Malmö's Rosengård and Kroksbäck stood empty, and critics named high rents, poor services and areas "too one-sidedly designed" ([Boverket](https://www.boverket.se/sv/samhallsplanering/stadsutveckling/miljonprogrammet/)). Site-built housing fails the same way: three-quarters of over 140 English schemes built in 2014–2019 were mediocre or poor ([Carmona](https://matthew-carmona.com/2020/01/21/68-a-housing-design-audit-for-england/); [CPRE](https://www.cpre.org.uk/resources/housing-design-audit-2020/)). Factories can vary what people see: Lindbäcks in Sweden runs about 80% standard and 20% custom ([Terner Center](https://ternercenter.berkeley.edu/research-and-policy/scaling-off-site-production-in-the-united-states-lessons-learned-from-swedish-leader-lindbacks/)). So the library fixes the structure and offers several facades for each type, a facade may not repeat on neighboring estates, and every estate passes a design competition or design review that scores appearance and streets (N5). Design matters to value: in English conservation areas, design one standard deviation more distinctive raised prices about 6.6% ([Ahlfeldt & Holman](https://researchonline.lse.ac.uk/id/eprint/66241/)). The weak point is scale. 6 million homes ÷ 20 types = 300,000 homes per type, on 6 million ÷ 400 = 15,000 to 6 million ÷ 300 = 20,000 estates, while Vienna's competitions have produced about 46,000 flats since 1995 ([URBACT](https://urbact.eu/good-practices/housing-developers-competition)), under 1% of this program. No source prices facade variety in a factory, and the budget adds nothing for it. A study for the UK government put the extra cost of whole high-quality schemes at 10–22%, from anecdotal data ([Knight Frank in *Living with Beauty*](https://assets.publishing.service.gov.uk/media/5e3191a9ed915d0938933263/Living_with_beauty_BBBBC_report.pdf)).
- *Won't nine million social homes at cost rent undercut private landlords and lower everyone's rents and house prices?*
  A little, and mostly in particular places; at the planned scale the effect on private rents will probably be small, and the budget does not count on it. In Austria each 10% rise in the limited-profit share of a region's rental market lowers unregulated private rents by 30–40 cents per square meter, and the sector as a whole makes them "about 5 percent cheaper" ([WIFO](https://www.wifo.ac.at/wp-content/uploads/upload-2157/rb_2023_006_.pdf), a study commissioned by the City of Vienna). That sector holds 24% of Austria's homes and 43% of Vienna's, and the study finds the effect "rather weak" where the sector is very small. Nine million homes are about 6% of the US stock, and cost rents are never set below 70% of the local median rent, so they sit at most 30% below it ([report, section 3.5](report.md#35-the-social-housing-builder-n4)). The effect on house prices depends on the neighborhood: tax-credit housing raised nearby prices 6.5% in low-income areas and cut them 2.5% in higher-income areas ([Diamond & McQuade](https://www.nber.org/papers/w22204)). N5 puts at least half of new homes in tracts above the county median for children's outcomes, which are more likely to be the second kind, so owners there have a reason to object. Private landlords will resist. A Dutch investors' complaint to the European Commission ended with Dutch social housing limited mainly to incomes up to €33,000, about 43% of the population ([European Commission](https://ec.europa.eu/competition/state_aid/cases/197757/197757_1155868_173_2.pdf)). The main US apartment owners' group already calls social housing "incompatible with political, financial and institutional realities in the United States" ([NMHC](https://www.nmhc.org/news/newsletters/Apartment-Wire/2025/august-issue-profit-is-not-the-problem-social-housing-is-not-the-answer-to-americas-housing-crisis)).

### N5: No-slum standards

**What it does.** Binding rules that keep social homes and allowance homes from becoming slums: upkeep money that cannot run dry, mixed incomes, modest estates in good places, inspection, and automatic intervention when an estate starts to fail.

**The rules.** Binding rules for every social home:

- **Upkeep money** never depends on the poorest tenants' rent: a ring-fenced reserve of at least $4,700 per home a year inside the cost rent, plus N3's payment for every low-income tenant. The reserve may pay for renewing facades, balconies and outdoor space as well as for repairs.
- **Income mix:** at most 40% of homes in any building for households below 30% of area median income; 30% for households at 30–80%; at least 30% let at cost rent to households at 80–150%; income tested at entry only. Within each band, homes go by lottery or waiting time, not by who saves the program most.
- **Size:** no single-tenure estate above about 300–400 homes; no new concentrated low-income homes in tracts above about 20% poverty.
- **Location:** at least half of new homes in tracts above the county median for children's outcomes, near transit and jobs; Housing First homes scattered through existing buildings.
- **Permanence:** no sale, no expiry of affordability.
  - No right to buy for tenants. A social home may be sold only to another public or limited-profit owner, and its affordability terms are recorded on the title, so they bind every later owner and the bank and tenants can enforce them.
  - When a home's loan is repaid, its rent does not fall to running costs or rise to market. It keeps a capped capital charge, which goes to the reserve and to new building.
  - No public developer or limited-profit association may be given a duty to maximize returns; its surpluses stay in housing.
- **Governance:** supervisory boards, an independent audit federation, tenant councils with budget visibility, normal permanent leases.
- **Quality:** land allocated by design competitions judged on design, cost, ecology and social mix, with the rent stated in the bid.
  - Every estate above a size threshold goes to a design competition; smaller sites go to a standing design review board. Vienna uses both, with the threshold at 500 subsidized homes ([wohnfonds_wien](https://www.wohnfonds.wien.at/media/Website%20PDF-INFO%20Downloads/English%20Information/developers_competition_web_2018.pdf)). Factories bid to supply the winning design from the component standard (N4).
  - Juries and review boards include architecture, landscape and street design, and score the buildings' appearance, the street layout and the open space as criteria.
  - Each region adopts a short, illustrated design code, prepared with residents, which competitions and reviews apply.
- **Inspection and stop-loss:** annual public inspection; automatic review if vacancy passes 5% or reserves fall short, or if in a metro the applications from households at 80–150% of area median income fall short of the homes reserved for them.
- **Price side:** the rent allowance pays up to the fixed local *median* rent, so households are not confined to the cheapest homes.

Binding rules for every home let with a rent allowance (about 41 million homes, most of the helped renters at every stage):

- **Registration:** the home is entered in the public rent register (N3) before the first allowance is paid.
- **Inspection:** against a published standard for safety, heating, damp, pests, plumbing, wiring and space, before the first allowance lease, at least every three years after, and within 14 days of a tenant's complaint. At $200 an inspection and a third of homes a year this costs about $2.8bn a year, 0.008% of GDP, which is in the budget.
- **Escrow:** while a home fails, the allowance is paid into escrow, not to the landlord, and released when the repair passes. The tenant's contribution does not change and the tenant cannot be evicted for the withheld amount. After 90 days the agency may do the repair from the escrow or offer the household another home.
- **Published results** by landlord and building, so tenants can see a landlord's record before signing.
- **No concentration by new leases:** in buildings of more than 50 homes in tracts above 20% poverty, no more than 40% of new allowance leases go to households below 30% of area median income, the same cap as in social homes. Households are offered homes elsewhere at the same ceiling.
- **A reason to complain and to shop:** the tenant keeps half of any saving below the ceiling (N3), and a complaint cannot cost a household its home.

**Hard questions**

Primary objections:

- *US public housing became slums. Why would this not?*
  Because each cause of that failure has a rule against it. US public housing failed through underfunded upkeep and concentrated poverty, not design alone: Pruitt-Igoe was more than two-thirds empty by 1970, sixteen years after its first tenants arrived. Sweden's estates failed through location, tax rules that drew middle-income tenants away, and allocation. Against underfunded upkeep, a ring-fenced reserve of at least $4,700 per home a year sits inside the cost rent and never depends on the poorest tenants' rent. Against concentration, at most 40% of homes in a building go to households below 30% of area median income, no single-tenure estate exceeds about 300–400 homes, and at least half of new homes are in tracts above the county median for children's outcomes. Children who move to lower-poverty areas before 13 earn 31% more as adults. Against slow decline, vacancy above 5% or a reserve shortfall triggers review. The rules have a cost: mixing caps and location rules slow building where need is greatest, raise land costs and meet local opposition in high-opportunity tracts.
- *Won't the market pull the social homes back out over time, through sales, expiring rules or a duty to make a profit?*
  It has done so wherever the law allowed sale, expiry or a profit mandate; the rules here forbid all three, but only for as long as a later Congress keeps them.
  - *Sale.* England sold 2,052,813 council homes to tenants from 1980 to March 2026 ([MHCLG](https://www.gov.uk/government/statistics/right-to-buy-sales-and-replacements-england-2025-to-2026/right-to-buy-sales-and-replacements-england-april-2025-to-march-2026)). In London 42% of those sold were let privately at market rents by 2019, on a count the London Assembly calls conservative ([London Assembly](https://www.london.gov.uk/press-releases/assembly/tom-copley/right-to-buy-wrong-for-london)). Since 2012–13 councils have replaced 55,275 homes against about 146,000 sold, 38%; replacements lag sales, so this is a ratio of totals ([MHCLG open data](https://www.gov.uk/government/statistical-data-sets/live-tables-on-social-housing-sales)).
  - *Expiry.* In Germany 243,261 homes left their social-rent terms in 2021–25, and the social stock still fell by 96,755 after new building ([Bundestag](https://dserver.bundestag.de/btd/21/072/2107212.pdf)). Berlin bought back about 14,750 flats for €2.46bn, about €167,000 a flat ([Berlin](https://www.berlin.de/sen/finanzen/presse/pressemitteilungen/pressemitteilung.1127587.php)).
  - *A profit mandate.* Sweden's municipal companies fell from 21.3% to 16.1% of homes in 1990–2023 as blocks were sold to tenants. After private landlords' legal challenges, a 2011 law told them to act in a "business-like" way, and they now vet applicants' ability to pay ([Housing Europe](https://www.housingeurope.eu/wp-content/uploads/2026/06/sweden.pdf)).
  - *Even Austria* lets tenants who paid more than €50 per square meter upfront buy their home after five years ([WGG](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011509)).

  So N5 gives tenants no right to buy, allows sale only to another public or limited-profit owner with the terms on the title, keeps a capped capital charge in the rent once a loan is repaid (Austria caps it at €1.75 per square meter a month), bars any duty to maximize returns and tests income only at entry. None of this binds a later Congress, which can order sales by simple majority (section 7). That is not resolved by this proposal.

Secondary objections:

- *Doesn't the income mix hand social homes to people who do not need them?*
  It lets at least 30% of homes at cost rent to households at 80–150% of area median income, and that is deliberate. Placing homes where they save the program most would save $8,460 a home a year instead of $2,030, but only by filling estates with the poorest households, which is the model that failed. A tenant paying cost rent repays the home's loan and upkeep in full. Time-limited affordability, as in tax-credit housing, would let the homes drift back to market after 30 years.
- *Can anyone inspect 41 million private rentals?*
  Yes, at a known cost, if the inspectors are hired in time. Each home is inspected at least every three years: 41 million ÷ 3 ≈ 14 million inspections a year × $200 = about $2.8bn, 0.008% of GDP, which is in the budget. At roughly 1,000 inspections each a year, that is about 14,000 inspectors, who must be hired and trained in Phase 0. A home that fails has its allowance paid into escrow until the repair passes, and the tenant cannot be evicted for the withheld amount. Landlords in tight markets may leave the allowance rather than repair, which shifts those households to master leases and acquisitions. Applying the rules to social homes only would leave most helped renters in private homes with a guaranteed rent and no check on their condition, which is how private-landlord slums form.

### N6: Health care for all

**What it does.** One public health plan covers every resident under 65, with no work test. A household pays nothing while its floor or housing help is still being paid; above that point a charge phases in up to a cap. Every employer pays a flat 10% of pay in place of the premiums employers pay today. Medicare stays for people 65 and over, with a cash top-up for its costs.

**The rules.**

- Reverse the 2025 law's Medicaid cuts, including the work requirement and six-monthly re-checks.
- Restore the enhanced ACA premium credits.
- **Auto-enrol** every uninsured resident, whatever their immigration status, into Medicaid or a public plan.
- **One public plan for everyone under 65, insured at work or not.** A household pays no premium and no cost sharing while its floor or its housing help is still being paid. The cash floor is sized on the assumption that health care is provided, so no household on the floor is left paying premiums and deductibles out of it. People may buy extra private cover on top.
- **Employers pay one flat rate in place of premiums: 10% of all pay, at every employer.** Employers spend 3.44% of GDP on health cover today (premiums of $9,325 for single and $26,993 for family cover, less the worker's $1,440 and $6,850, [KFF](https://www.kff.org/health-costs/2025-employer-health-benefits-survey/), across 154 million people). A rate of 7.8% would raise that much only if nobody changed how much they worked. Because the package lowers earnings, the rate is set at 10%, which raises 3.44% of GDP at launch and 3.36 at year 8: employers as a group pay what they spend on cover today. A firm that offered no cover pays more and a firm with a costly plan pays less, but every firm faces the same rate, so there is nothing to gain by contracting work out, setting up a new company or dropping cover. The contribution is a tax on pay and the model treats it as one: it is in every marginal and participation rate, and its yield falls with earnings, from 4.40% of GDP on today's pay to 3.36 at year 8.
- **Charges phase in only after help has ended.** Above the take-home income at which both the floor and the housing help have reached zero, a household pays 8.5 cents of each extra take-home dollar toward its health cover, up to a cap: what workers pay today under an employer plan ($3,071 a year for an adult, the average worker's premium plus average out-of-pocket costs, and $2,000 for a child) or, for a household with no employer behind it, the standard's health cost ($9,131 for an adult). There is no income at which one more dollar of pay brings a new bill.
- **A federal public plan where a state declines:** in states that do not expand Medicaid or do not run N6's coverage, the federal government enrols residents directly in a public plan administered as Medicare is, fully federally funded.
- **Home and community care:** clear the waiting lists for Medicaid home and community-based services (about 607,000 people in 41 states, waiting 32 months on average, [KFF](https://www.kff.org/medicaid/issue-brief/a-look-at-waiting-lists-for-medicaid-home-and-community-based-services-from-2016-to-2025/)) in Phase 0, so disabled and older people can get care at home.
- **Medicare top-up:** $5,388 a year added to the N1 guarantee of each adult 65+ not on Medicaid, for Part B, supplemental cover and out-of-pocket costs, withdrawn with the floor.
- Public price-setting for the plans N6 funds (N12).
- **A pay premium for home-care workers:** $4 an hour, not taxed and not withdrawn (N7 sets out the rule), from Phase 0.

**Why this design.**

- Health care is the item where insurance matters most and where a public buyer saves most: private plans pay hospitals 254% of Medicare prices. Cash cannot cover risk: an average amount is too little for the sick and too much for the healthy.
- From 2027 the adult with no job and no children loses Medicaid after 30 days unless they log 80 hours of work a month. Keeping the work requirement removes 5.3 million people by 2034, many through paperwork.
- Ten states still had not expanded Medicaid in November 2026, despite a 90% federal match ([KFF](https://www.kff.org/medicaid/status-of-state-medicaid-expansion-decisions/)). A guarantee cannot have holes wherever a state says no.
- A free public plan beside paid employer plans would pull workers and firms toward it whatever the rules said. Keeping workers with employer plans out of it would leave a family on the floor paying $6,850 in premiums plus a deductible out of cash sized for food and transport. So the move is made complete, and the employers' money is collected at one rate.

**Hard questions**

Primary objections:

- *Isn't the 10% employers' contribution just a new payroll tax?*
  Yes, and the model scores it as one. Employers spend 3.44% of GDP on health cover today: premiums of $9,325 for single and $26,993 for family cover, less the worker's $1,440 and $6,850, across 154 million people ([KFF](https://www.kff.org/health-costs/2025-employer-health-benefits-survey/)). A rate of 7.8% would raise that much only if nobody changed how much they worked. Because the package lowers earnings, the rate is 10%: it would raise 4.40% of GDP on today's pay and raises 3.44 at launch and 3.36 at year 8. The contribution is counted in every marginal and participation tax rate, where it adds about 8.5 cents to the tax on each dollar of what a job costs. Three concessions follow. A firm that offered no cover pays more than today. For an employer whose workforce does not change, 10% is about a quarter more than the average employer spends on cover now (10 ÷ 7.8 = 1.28), and in time that difference would come out of pay; the model holds pay fixed. And if the contribution brings in 20% less than scored, the cost rises by 0.20 × 3.36 = 0.67% of GDP. The alternatives are worse: charging each employer what it spent in a base year would give every firm its own permanent payroll tax and punish the firms that treated workers best, and a fixed amount per worker would add thousands of dollars to the cost of every low-paid and part-time job.
- *Will hospitals and doctors accept public prices?*
  This is not known, and it is the largest cost risk in N6. The plan is costed at Medicaid-level prices, 79% of what employer plans and their members spend. If it had to pay employer-plan prices for the people who come from them, the cost would rise by 1.06% of GDP, more than the surplus in any phase after launch. Hospitals paid public prices for 154 million more people will resist or cut capacity, most where Medicaid pays least. Public price-setting (N12) is the tool; the proposal does not show that it holds.

Secondary objections:

- *Couldn't the public plan hire the people that training limits keep out of medicine?*
  At the margin and in time, yes; it does not settle whether today's hospitals and doctors accept public prices. In the 2026 Match, 51,108 people sought a first-year residency post and 40,930 got one. That leaves 51,108 − 40,930 = 10,178 without a post, while only 219 posts stayed empty ([NRMP](https://www.nrmp.org/wp-content/uploads/2026/05/Main_Match_Results_and_Data-2026.pdf)). About 8,140 of them trained abroad, and many apply year after year. Residency then takes at least three to five years more ([AAMC](https://www.aamc.org/media/33456/download)). Even if all of them trained, 10,178 ÷ 1,082,187 licensed physicians is under 1% ([FSMB census](https://www.jmronline.org/content/111/2/7)). People do trade service for support: the National Health Service Corps could fund only 5% of eligible scholarship applications in FY2024, but physicians are only 14% of its 18,335 clinicians ([CRS](https://www.congress.gov/crs_external_products/R/PDF/R44970/R44970.16.pdf)). In 2017, 74.3% of physicians took new Medicaid patients, against 96.1% for private cover ([MACPAC](https://www.macpac.gov/wp-content/uploads/2021/06/Physician-Acceptance-of-New-Medicaid-Patients-Findings-from-the-National-Electronic-Health-Records-Survey.pdf)). Using this supply would need three additions, **none of them in the budget**: residency posts tied to three years of practice in the public plan; a public-plan track in the Corps; and a licensing route, tied to public-plan service, for experienced doctors trained abroad, which more than a third of states have started ([Niskanen Center](https://www.niskanencenter.org/wp-content/uploads/2025/12/Implementing-new-licensing-pathways-that-work-for-international-doctors-and-American-patients.pdf)). For scale, 14,000 posts, the size of a bill in Congress ([S. 2439](https://www.congress.gov/119/bills/s2439/BILLS-119s2439is.htm)), at Medicare's average of $22bn ÷ 106,460 residents = about $207,000 each ([GAO](https://files.gao.gov/reports/GAO-26-107686/index.html)), would cost about $2.9bn a year, 0.009% of GDP; that is an average, not a CBO score. A Corps award averaged $443m ÷ 7,861 = about $56,400 across all professions in FY2025 ([HRSA](https://data.hrsa.gov/api/factsheet/1/00/2025)). The licensing route is not costed. None of this changes the costing.
- *I have employer cover now. What do I pay, and is there a cliff?*
  Most pay nothing, and there is no cliff. Of the people who have employer cover today, at year 8 about 77 million adults and 27 million children pay no charge, 34 million adults and 7 million children pay the charge as it phases in, and 8 million adults and 2 million children pay the capped charge. The charge is 8.5 cents of each extra take-home dollar above the point where the floor and housing help have both ended. The cap is what workers pay today under an employer plan: $3,071 a year for an adult and $2,000 for a child. Ending free cover at a line would hand a household a bill of $6,000–23,000 for one more dollar of pay. For the people who come from employer cover the plan costs 4.05% of GDP at public prices; employers contribute 3.36 and charges bring 0.21, so the net cost is 4.05 − 3.36 − 0.21 = 0.48. The premiums workers pay today out of untaxed pay become ordinary taxed pay, which brings in 0.26. People may buy extra private cover on top.
- *How firm is the rest of the cost?*
  Not very. The cost of reversing the Medicaid cuts, restoring the premium credits and covering the uninsured (0.71–1.06% of GDP) rests on research-note arithmetic, not a CBO estimate. Clearing the home-care waiting lists (about 607,000 people) needs about 300,000 more aides on top of the 4.7 million employed today, and the $4 premium may not be enough to hire them (N7).

### N7: Child care and early learning

**What it does.** Every child under 5 is entitled to a licensed care place, and children 5–12 to before- and after-school care when their parents work, study or look for work. The place is free while a household's floor or housing help is still being paid; above that point the fee phases in to a cap. A $4-an-hour pay premium goes to the workers who deliver the guarantee.

**The rules.**

- Every resident child under 5 is entitled to a licensed place, whatever the parents' status. There is no fee while a household's floor or housing help is still being paid. Above that point the family pays 7 cents of each extra take-home dollar, up to the cost of the places it uses, and never more than 7% of its income. The fee and N6's health charge start at the same point, so a family there pays 15.5 cents of each extra take-home dollar in charges and never faces the floor's withdrawal, the rent taper and the charges at once.
- **Place or care allowance from launch:** where no place exists within a set distance, the family receives a care allowance of the same value (about $12,800 a year per child), usable for licensed or registered home care, while capacity is built.
- Before- and after-school and summer care for children 5–12 whose parents work, study or look for work.
- Provider funding tied to staff wages, following New Mexico's $18–21 an hour.
- **Pay premium for work that delivers the guarantee:** $4 an hour, paid by Treasury through payroll, not taxed, outside the levy and not counted in the floor's withdrawal or the rent rule, for child-care workers, home-care aides (N6), building-corps members (N13) and workers building and maintaining social homes (N4). For a full-time worker it is about $7,200 a year in hand. Without it a single renter who takes a median child-care job ($34,980 a year) is about $7,000 a year better off than not working, $3.40 an hour; with it, about $14,200, $6.80 an hour. The premium rises by formula if vacancies in these jobs stay above a set rate.
- **Staffing plan, published each year:** child care employs about 1.0 million workers ([BLS](https://www.bls.gov/ooh/personal-care-and-service/childcare-workers.htm)) and needs about 0.8 million more for a place for every child; home care 4.7 million ([BLS](https://www.bls.gov/ooh/healthcare/home-health-aides-and-personal-care-aides.htm)) and about 0.3 million more; the building program up to 0.6 million.
- Where a state declines to run N7, the federal Department of Health and Human Services contracts places and pays the care allowance directly.

**Why this design.** Child care costs $11,500–20,700 a year nationally and up to $56,000 in San Francisco; without it, a parent who starts work faces a cliff of that size. Quebec's low-fee care raised women's employment 3.8%. New Mexico made care free for all families in 2025 at $12,804 per child. Pre-K alone leaves infants, toddlers and school-age children out, and only 37% of 4-year-olds are in state pre-K today.

**Hard questions**

Primary objections:

- *Who will take 0.8 million more child-care jobs when the floor withdraws half of their pay?*
  That is the reason for the premium, and whether $4 is enough is an assumption. Without it, a single renter who takes a median child-care job ($34,980 a year) is about $7,000 a year better off than not working: $3.40 an hour. The premium is not taxed and not withdrawn, so a full-time worker gains about $7,200 a year in hand, which takes the gain to $7,000 + $7,200 = $14,200, or $6.80 an hour. If vacancies stay high the premium rises by formula, and each extra $2 an hour costs 0.08% of GDP. Raising the wage floor alone would not do the same job: it raises the cost of a place by the full wage rise while the worker keeps about 20 cents of each dollar, where the premium costs the budget $1 for each $1 the worker gains. New Mexico alone needs 5,000 more workers. Staffing is an accepted limitation.

Secondary objections:

- *Won't providers raise their fees, as they do when parents get cash?*
  Less than under cash, because the guarantee is a place, not a payment. A cash allowance bids up fees where places are scarce. Here providers are funded directly, with funding tied to staff wages, and the care allowance (about $12,800 a year per child) is paid only where no place exists within a set distance, while capacity is built. Capture of that allowance by providers remains a risk.
- *Does fast expansion harm quality?*
  It can. Fast expansion harmed some Quebec children. The defenses are licensed places, provider funding tied to wages of $18–21 an hour on New Mexico's model, and a staffing plan published each year against need. They reduce the risk; they do not remove it.
- *Is the fee another tax on work?*
  Yes, for households above the point where help ends, and it is in the model's rates. The fee is 7 cents of each extra take-home dollar, never more than 7% of income. With N6's health charge of 8.5 cents, a family there pays 15.5 cents of each extra take-home dollar in charges. At year 8, 53.5 million workers are in households in the range where a charge is still rising, and their marginal rate averages 68% of labor cost. Both charges start only where the floor and housing help have ended, so no family faces the floor's withdrawal, the rent taper and the charges at once.

### N8: Everyday essentials

**What it does.** Four small universal or automatic supports: a broadband credit, free school meals, better local transit and cheaper energy for low-income households. Together they cost 0.09% of GDP.

**The rules.**

- **Broadband:** $30 a month toward home internet for households up to 200% of the poverty line ($8.3bn a year).
- **School meals:** free breakfast and lunch for every pupil ($10–15bn).
- **Transit:** a federal grant, capped at $10bn a year, for more frequent local buses and fare-free service.
- **Energy:** a national social tariff on California's model, 30–35% off electricity and 20% off gas for low-income households, enrolled automatically and funded by a surcharge on other customers.

**Hard questions**

Primary objections:

- *Why not add these amounts to the cash floor?*
  It would cost about the same and buy less. Cash loses the bargaining power of a single buyer (broadband) and the universality that removes stigma (school meals). Grants that people must apply for do not reach them: LIHEAP-style energy grants reach only 17% of eligible households. Transport is the largest item left in the cash budget, and better buses lower what households need.

Secondary objections:

- *What does it cost, and who pays for the energy discount?*
  The budget line is 0.09% of GDP: $8.3bn for broadband, $10–15bn for school meals and up to $10bn for transit, $28–33bn in all. The energy tariff is not in that line. It is funded by a surcharge on other customers, which is a real cost to them. The transit cap is a design choice, not an estimate of need.

### N9: Enforceable rights and automatic enrolment

**What it does.** Each guarantee is a federal legal right. A named federal agency owes it, by a deadline, and a household can sue if it is not met. People are enrolled automatically from existing records.

**The rules.** Every guarantee in N1, N3, N6 and N7 is an individual federal right with:

- **rights-creating words in the statute** ("each eligible individual has a right to ...") and an **express federal cause of action** against the duty-holder;
- a **named federal duty-holder** that controls the means: the IRS for N1; a federal housing agency acting through the social-housing bank for N3; the Centers for Medicare & Medicaid Services for N6; the Department of Health and Human Services for N7. A state or metro agency may **opt in** to deliver a guarantee, with the money to do it. Where a state declines, or misses a deadline, the federal duty-holder delivers in that state directly;
- a **deadline** and a **quality floor**;
- a **remedy paid to the household by the United States** from the dignity account, not penalties recycled into a government fund. Where an opted-in state caused the breach, the cost is recovered from its N3, N6 or N7 funds;
- a condition, stated clearly in the grant to each opted-in state, that the state **waives its immunity** for claims under these rights;
- **no gatekeeping tests**;
- **automatic enrolment** by data matching across tax, benefit and health records;
- a **right to a human decision**: no payment, home, care place or cover is reduced, stopped or recovered on an automated match alone (N2), and there is an appeal to a person, with payment continued while a timely appeal is heard;
- **published delivery data:** each month, by metro, the households owed a home, the share housed within the deadline, the number waiting and in temporary accommodation, and the rents paid under master leases against the ceilings; the same for child-care places and health enrolment;
- a federal ombudsman and judicial review.

**Enacted in two bills.** A budget bill under reconciliation carries the taxes, the cash floor, the disability and owner elements, the rent allowance and Housing First payments, the health coverage and its federal plan, child-care funding, the social-housing bank's lending and the dignity account. A second bill, needing 60 Senate votes, carries the rights, deadlines, remedies, by-right zoning and procurement rules. **If only the budget bill passes,** all the money still flows, paid by federal agencies, so every household still gets its floor, housing help, health cover and care place. What is lost is the power to sue over deadlines and quality, and the zoning rules; the guarantees then depend on administration and on Congress, as SNAP does today.

**Hard questions**

Primary objections:

- *Congress cannot order states to run a federal program. What if a state refuses?*
  Then the federal government delivers there directly. Every right is owed by a federal duty-holder that controls the means, and a state may opt in with the money to do it. This avoids two known failures. France's right fails because the State owes it but does not control the housing, and pays its penalties to itself; Scotland's works because the council that owes the duty also allocates the homes. And the Supreme Court held in 2025 that spending-power statutes create individually enforceable rights only in "atypical" cases, the "typical remedy" being to cut off the state's federal funds ([*Medina v. Planned Parenthood South Atlantic*](https://www.supremecourt.gov/opinions/24pdf/23-1275_e2pg.pdf)). So the statute uses rights-creating words, an express cause of action and a remedy paid to the household by the United States. Federal delivery in a state that declines needs federal staff and offices there.
- *The rights need 60 Senate votes. What is left if they fail?*
  The money. The Senate's Byrd rule strikes from a reconciliation bill any provision that "does not produce a change in outlays or revenues" or whose budget effect is "merely incidental" ([2 U.S.C. 644](https://www.law.cornell.edu/uscode/text/2/644)), so the rights need their own bill. If only the budget bill passes, every household still gets its floor, housing help, health cover and care place, paid by federal agencies. What is lost is the power to sue over deadlines and quality, and the zoning rules. The guarantees then depend on administration and on Congress, as SNAP does today. Finland's constitutional duty to "promote" housing shows the danger: it has eroded quietly as benefits were cut.

Secondary objections:

- *A court order does not build a home. What is the right worth where there are none?*
  Compensation and public pressure, not a home. Courts cannot create supply, so the rights must be matched by N4's building, and litigation has a cost. What the right adds is a named body that pays when it fails, and published delivery data: each month, by metro, the households owed a home, the share housed within the deadline and the number waiting.

### N10: Capital and land revenue

**What it does.** The taxes in the plan that do not fall on work: an annual tax on land values, a wealth tax on fortunes above $50 million, an inheritance tax, a tax on excess corporate profits, and smaller measures. Together they raise 4.99% of GDP at year 8, of which the land value tax is 1.80. They are used as far as they can be scored, because a tax on work undoes part of itself: 3 more points of levy net 0.03% of GDP.

**The rules.**

- **Land value tax:** an annual federal tax on the unimproved value of privately owned land. Land under a main home is taxed only on its value above an allowance of $150,000, at 3% from launch and 5% from year 4. All other land (rented housing, farms, business sites, second homes, empty plots) is taxed on its whole value, at 5% from launch and 8% from year 4, and the tax is deductible like any other business cost. Both rates are in the law from the start and do not rise after year 4 unless the shortfall rule is triggered. Buildings and improvements are not taxed, so it does not discourage building or work. It is the largest tax in the plan that does not fall on work: 1.17% of GDP at launch, 1.80 at year 8 and 1.83 at year 15, net of everything set out below.
  - *Base.* US land was worth $23 trillion in 2009, $1.8 trillion of it federal ([BEA](https://www.bea.gov/research/papers/2015/new-estimates-value-land-united-states)). Moved in line with the market value of owner-occupied real estate since ($19.5 trillion at the end of 2009, $49.8 trillion in mid-2026, [FRED](https://fred.stlouisfed.org/series/HOOREVLMHMV)), private land is worth about $54 trillion, 164% of GDP. A tenth is taken off for state, local and exempt land, leaving $48.8 trillion, and half of that is taken to lie under owner-occupied main homes (both assumptions).
  - *Price and yield.* The tax lowers the price of land, because a buyer pays less for land that carries a tax. Buyers know the whole rate path from the day the law passes, so the fall comes then, two years before the first bill. With the same 5% gap between the discount rate and growth used for the rent tax, taxed land is worth 56–57% of its untaxed price at enactment and 50–51% from year 4, and every year's tax is scored on that lower price. The $150,000 under each main home carries no tax and keeps its value. At year 8, owners of other land pay 2.56% of GDP. Because the tax is deductible, the levy, income tax, corporation tax and rent tax on that land's income fall by 40% of it (an assumption; a quarter to a half is plausible), 1.03, which leaves 1.54. Owner-occupiers who are not on housing help are billed 0.71; 0.11 of that is deferred and 0.03 of earlier deferrals is repaid. That is 2.17 in cash, and 1.80 after the output lost with the work response. Both parts are after 15% is taken off for assessment error and non-payment (an assumption). Lower land prices also cut the wealth tax by 7% and the inheritance tax and gains at death by 12% (15% of large fortunes and 25% of estates are taken to be land, both assumptions), about 0.09 in all, which is counted in those lines. There is no official score.
  - *Who pays.* Whoever owns land when the law passes. On the plots assigned in the model (section 5), the land under main homes loses $7.1 trillion of value, 29%, against $12.2 trillion without the allowance, and other land loses $12.0 trillion, 49%. About half of owner-occupiers have a plot worth less than the allowance; they pay nothing and lose nothing. An owner with the average plot ($272,000) loses about $61,000, 11% of the value of a home that is half land, and pays about $3,050 a year unless on housing help. In the top tenth of incomes the average owner's plot ($510,000) loses $186,000 and the bill is $9,300 a year. In principle the tax cannot be passed on to tenants, because it does not change how much land there is.
  - *Protections, all inside the balance in section 5.*
    1. *The allowance.* The first $150,000 of land value under every main home is free of the tax, indexed to land prices. It gives up 0.31% of GDP of yield at year 15 (an allowance of $100,000 would give up 0.23, one of $200,000 0.39) and keeps $5.1 trillion of owners' wealth from being lost.
    2. *Owners on housing help.* The tax counts as a housing cost, so the owner element covers it (about 43 million of 90 million owner households at year 8). That part is not counted as revenue.
    3. *Deferral for any owner-occupier.* The tax on a main home may be deferred, with interest, until the home is sold or passes on. The lien can never claim more than half of what the land sells for; anything above that is written off. The tables take 15% of the tax on main homes as deferred, repaid after 12 years on average, with 15% of it never recovered (assumptions), and count it as cash only when it is repaid. Liens outstanding reach 0.9% of GDP by year 15.
    4. *A transition fund of 0.80% of GDP, paid once from the reserve in years 0–5.* 0.30 is relief for owner-occupiers who bought before the law passed and are left owing more than the home is worth: the Treasury pays the loan down to the home's new value and takes half of any later gain on sale. It is sized for 1.5 million households at $60,000 each ($90bn, 0.27% of GDP), which is an assumption, because the survey does not record what households owe. 0.10 is a guarantee fund for lenders' losses on farm and small-landlord loans secured on land. 0.40 is grants to states and localities over four years while they re-set their property-tax rates on a smaller land base; after that, local budgets are balanced by local rates.
    5. *The mortgage bridge* (N3) covers owners who lose their jobs.
  - *Who is not protected.* Owner-occupiers with plots worth more than the allowance still lose half of the value above it; the relief pays down loans but does not restore lost equity. Owners of rented housing, farms and business land bear the whole fall on their land, softened only by the deduction and the lenders' guarantee.
- **Wealth tax:** 3% on net worth above $50 million and 4% above $1 billion, rising to 4% and 5% from year 8, with third-party reporting and an exit tax (0.75% of GDP at year 8, after the fall in land prices and the output lost with the work response).
- **Inheritance tax:** heirs pay income tax and the levy on lifetime inheritances above a large exemption, from Phase 0. Estimates for such a tax range from $337bn to $1.4 trillion over ten years ([Hamilton Project](https://www.hamiltonproject.org/publication/policy-proposal/leveling-the-playing-field-between-inherited-income-and-income-from-work-through-an-inheritance-tax/)); the budget books half of the top of that range, 0.19% of GDP, to allow for overlap with taxing gains at death and for avoidance, and 0.14 at year 8 after the fall in land prices and output.
- **The child tax credit is folded into the children's amounts** (N1): $118bn in 2022 ([CRS](https://www.everycrsreport.com/reports/R41873.html)), 0.36% of GDP. A family on the floor gets more from the full children's amounts than it loses; a family above the floor's range loses $2,200 a child.
- **Rent tax on excess profits, from launch:** corporate profits above a normal return taxed at 60%, and at 75% from year 8, the normal return at 25%, in place of today's 21%. A quarter of the corporate tax base is the normal return and three-quarters is above it ([Treasury OTA](https://home.treasury.gov/system/files/131/wp-111.pdf)), so at 60% it raises 0.82% of GDP on today's profits after 30% is taken off for profit shifting. Net of the levy, income tax and investment income tax that shareholders would otherwise have paid on those profits, it adds 0.55, and 0.47 once the output lost with the work response is counted; the 75% rate takes it to 0.63 at year 8. On AI's rise in excess profits it adds 1.2–2.4 more in the AI scenarios.
- **Capital gains taxed at death** (0.11).
- **Net investment income tax extended to pass-through business profits** that escape it today (0.10).
- **Land-gain tax:** 2% a year on land value above its base-year level, deferrable by owner-occupiers until sale (0.2% of GDP once land values rise 15%).
- Also: foreign income taxed at the full corporate rate (0.08); a 0.01% financial transactions tax (0.07).
- **Scored together.** The wealth tax loses 8% of its base to avoidance for each point of rate, applied at each family's own top rate, and above 3% its base grows more slowly ([Saez & Zucman](https://eml.berkeley.edu/~saez/saez-zucman-wealthtax-warren-feb21.pdf)). The rent tax lowers share values by about 7%, so the wealth tax and gains at death are scored on that lower base. The income-based lines shrink with the levy's base in the behavioral model. Every capital line, the carbon tax and today's corporate income tax (1.45% of GDP, [FRED](https://fred.stlouisfed.org/series/FCTAX)) are scaled down by the share of output lost with the work response: 16.8% at year 8 in the booked case. So are the land value tax and the inheritance tax.

**Why this design.**

- **Capital taxes follow AI.** In an AI economy, income shifts from wages to capital. Taxes that grow with capital income keep the account's revenue rising as the floor's cost rises. They do not lower take-home pay, so the floor refunds none of them. Payroll taxes fall on wages only and shrink as AI lowers labor's share.
- **Land first.** Land cannot move, shrink or be hidden. Taxing buildings as well (a property tax) would raise more but would tax construction, which the housing guarantee needs more of.
- **A rent tax, not a higher corporate rate.** Raising the flat corporate rate taxes normal returns and new investment along with excess profits; the rent tax puts most of the increase on profits above a normal return.
- **A deductible land value tax.** A tax that is not deductible on rented, farm and business land would tax the same rent twice. The land would lose more of its value, and the yield would be about the same as the deductible tax at the higher rate.
- **No slow phase-in.** Buyers price in the whole rate path on the day the law passes, so a slower rise brings the fall in value at once and the revenue late. The allowance, deferral and the transition fund protect owners; the path does not.
- **Social Security's tax is left alone.** Raising the Social Security tax on earnings above $250,000 would take money that belongs by law to Social Security's trust funds, whose retirement fund runs out in 2032, and a reconciliation bill may not change Social Security.

**Hard questions**

Primary objections:

- *Wouldn't a wealth tax cause capital flight and avoidance?*
  Yes, and the score assumes it. The wealth tax loses 8% of its base to avoidance for each point of rate, applied at each family's own top rate ([Saez & Zucman](https://eml.berkeley.edu/~saez/saez-zucman-wealthtax-warren-feb21.pdf)): 3 × 8% = 24% of the base gone at 3%, 32% at 4% and 40% at 5%. That is why higher rates add little: the step from 3% and 4% to 4% and 5% adds only 0.07% of GDP. The tax is booked at 0.75% of GDP at year 8, which is 0.75 ÷ 12.43 = 6% of the plan's revenue, with third-party reporting and an exit tax. Most OECD countries that had a wealth tax have repealed it and yields vary twofold with avoidance, so the plan does not rely on it. The same caution runs through the other lines: the rent tax's yield is cut by 30% for profit shifting, and the largest capital tax is on land, which cannot leave. Avoidance beyond 8% a point, valuation of illiquid assets and capital flight remain risks. The capital and land lines also shrink with output, by 1.0% of GDP in the booked case and more if the work response is larger.
- *Doesn't the land value tax wipe out homeowners' wealth?*
  For many owners it takes a large part, and the protections limit the harm without undoing it. The price of taxed land falls by about half on the day the law passes. The land under main homes loses $7.1 trillion (29%) and other land $12.0 trillion (49%). For an owner with the average plot: ($272,000 − $150,000) × 50% = $61,000 lost, and 5% × $61,000 = $3,050 a year in tax unless on housing help. Five protections are inside the balance:
  - *The allowance.* About half of owners (49%) have a plot worth less than $150,000; they pay nothing and lose nothing. It keeps $12.2 trillion − $7.1 trillion = $5.1 trillion of owners' wealth and gives up 0.31% of GDP of yield at year 15.
  - *The refund.* For owners on housing help the tax counts as a housing cost and the owner element covers it: about 43 million of 90 million owner households at year 8.
  - *Deferral.* Any owner-occupier may defer the tax until the home is sold; the lien can never claim more than half of what the land sells for.
  - *The transition fund.* 0.30 + 0.10 + 0.40 = 0.80% of GDP, paid once. The first part pays loans down for owners left owing more than the home is worth, sized for 1.5 million households × $60,000 = $90bn. That number is an assumption, because the survey does not record what households owe, and the fund could prove too small.
  - *The mortgage bridge* (N3) for owners who lose their jobs.

  Who is not protected: owner-occupiers with plots above the allowance lose half of the value above it for good, and owners of rented housing, farms and business land bear the whole fall. In principle landlords cannot pass the tax on to tenants, because it does not change how much land there is. After four years of grants, states and localities must raise their own property-tax rates to keep their revenue. This is an accepted limitation.
- *Is a federal tax on land or wealth constitutional?*
  That is not settled, and this proposal does not resolve it. The Constitution requires any "direct" federal tax to be apportioned among the states by population (Article I, section 9, clause 4). In 2024 the Supreme Court restated that "direct taxes are those taxes imposed on persons or property", that they "must be apportioned among the States according to each State's population", and that its ruling did not address "taxes on holdings, wealth, or net worth" ([*Moore v. United States*](https://www.supremecourt.gov/opinions/23pdf/22-800_jg6o.pdf), pages 5–6 and 8). A land value tax at one national rate is a tax on property that is not apportioned, and a wealth tax raises the same question. If the courts struck both down, the plan would lose about 1.80 + 0.75 = 2.55% of GDP of its year-8 revenue, and the year-8 balance of +0.36 would become about −2.2. Either tax may need a constitutional amendment or a design that survives review. No fallback is costed here; it is an open question (section 7).

Secondary objections:

- *The land value tax has no official score. Why believe 1.8% of GDP?*
  Because each step of the arithmetic is published, with its assumptions marked. Land was worth $23 trillion in 2009; less $1.8 trillion of federal land, and moved with home values ($49.8 trillion ÷ $19.5 trillion), private land is worth about $54 trillion. A tenth is taken off for state, local and exempt land, leaving $48.8 trillion, and half is taken to lie under main homes. At a 5% gap between the discount rate and growth, a 5% tax leaves land at 5 ÷ (5 + 5) = 50% of its untaxed price, and the tax is scored on that lower price. At year 8:
  - other land: 2.56% of GDP billed − 1.03 that comes back through other taxes because the tax is deductible (40%) = 1.54;
  - main homes: 0.71 billed − 0.11 deferred + 0.03 of earlier deferrals repaid = 0.63;
  - 1.54 + 0.63 = 2.17 in cash, and 2.17 × (1 − 0.168) = 1.80 after the output lost with the work response.

  Both parts are after 15% is taken off for assessment error and non-payment. The assumptions are the weak point: a 2009 land estimate moved forward, half of land under main homes, the spread of plot values, 40% coming back through other taxes, 15% lost in collection and 15% deferred. A discount gap of 4% in place of 5% lowers the yield by about a ninth. A deduction share of a half in place of 40% lowers it by 0.12% of GDP, twice the year-15 surplus. Higher rates do not rescue it, because the tax lowers the value it is charged on: one more point on both rates adds 0.12% of GDP and takes the fall in the price of taxed land to about 55%. Separate land assessments must also be built in every county in Phase 0.

**Limits of the scoring.** Four simplifications remain in the tables. The Census survey has no home values or loan balances, so the land value tax's split between households, the share of plots under the allowance and the number of owners left in negative equity rest on the stated assumptions. The fall in share values caused by the rent tax is computed at its 60% rate, not the 75% rate that applies from year 8; at 75% the wealth tax would raise about 0.03% of GDP less. The rent tax on AI's rise in excess profits is scored at 60%, which understates it from year 8. The land-gain tax is scored on the 2009 land value of $23 trillion, not the $54 trillion used for the land value tax, and takes no account of the land value tax lowering land prices; it is booked only in the AI scenarios, at 0.2% of GDP.

### N11: The dignity levy and the dignity account

**What it does.** A flat tax on all income, wages and capital alike, funds what the land and capital taxes do not. All of the package's revenue flows into one account that pays the guarantees as mandatory spending. A reserve, a set of dated steps and a shortfall rule decide what happens when revenue runs ahead of cost or behind it.

**The rules.**

- **Dignity levy:** a flat tax on adjusted gross income (wages, self-employment income, interest, dividends, capital gains, pensions and the taxable part of Social Security), with no allowance. The main rate is 24% at launch and 27% from year 4. On income above the start of the 32% federal bracket ($201,775 single, $403,550 married, indexed) the rate is 14% and then 15%. It is withheld at source like income tax. Floor payments are outside it.
- **Base-broadeners:** itemized deductions repealed (everyone takes the standard deduction); a carbon tax of $25 a ton rising 5% a year. A broad base leaves fewer ways to make income disappear.
- **Scoring rule in statute:** the independent board scores the package, and any change to it, with one behavioral model. Each household responds to its own effective marginal and participation tax rates, counting the existing taxes, the levy, the floor's withdrawal, the employers' health contribution, the housing contribution and the health and child-care charges together, per dollar of labor cost. The central elasticities are 0.15 for hours and 0.10 for the decision to work among people on the floor or housing help, and 0.25 for taxable income among everyone else; the low and high cases are published alongside. The changed earnings run through the floor, housing help, the levy and the existing income, payroll and state taxes, and the output lost with the work lowers the land, capital, carbon and corporate tax lines. A published test checks the model's rate for sample workers against the hand calculation.
- **The dignity account:** all package revenue, including employers' health contributions (N6), flows into one account in statute; payments are mandatory spending without yearly appropriation.
- **Dated steps, in statute.** The full standard is paid from launch to every child, every adult 65 or older or disabled and every adult within 24 months of a job loss; from year 4 to parents of a child under 6; from year 8 to all parents. These dates do not wait for certification: at the central estimate each is paid for.
- **The three remaining steps, in order:** the work allowance; the full amount from age 60; the full amount for every adult (N1). From launch the board measures the actual work response each year from N2's wage data and publishes the balance each step would leave. A step takes effect in the first year the board certifies that the account pays for it over the next five years with the reserve at its target. While any adult is paid less than the standard, all receipts from the AI-linked taxes (the rent tax on the rise in excess profits and the land-gain tax) and any reserve above the target go to these steps and to nothing else. If all three are not in force by year 12, the board publishes the remaining gap and the options, and Congress must vote on them under fast-track rules.
- **The limit, stated in the statute's findings:** at the central estimate, with no gain from AI, the taxes in this proposal do not pay for the three remaining steps. They cost 2.01% of GDP a year (about $665bn). Until they are funded, 27.9 million adults are paid less than the standard.
- **Reserve:** target 6% of GDP, filled in Phase 0 (about 1.9% by launch, after the first payments from the transition fund for land owners, N10) and by the surpluses of each phase. At the central estimate it reaches its target in year 7, is 6.5% at year 8 and 8.8% at year 15. The 2.8% above target at year 15 would pay for the work allowance for about four and a half years; it does not fund a permanent step.
- **Shortfall rule:** housing, health care, child care and every cash amount in force are never cut, including the 70% amount for adults still waiting for a step. A shortfall is met in this order: the reserve; when the reserve falls below 2% of GDP, both rates of the land value tax rise half a point a year (0.06% of GDP each) and the remaining steps wait; then the account borrows and repays from later surpluses. The levy rises only while the board certifies that a higher rate raises money net of its effect on work, the floor and the existing taxes; at the central estimate 3 more points net 0.03% of GDP. The rent tax's 75% rate and the higher wealth-tax rates, which could have been held back for bad years, are in the plan from year 8, because a floor below the standard is the first call on capital.

**Why this design.** The US raises 8.7 points of GDP less tax than the OECD average. The levy's base is all income, so it taxes capital income as well as wages. Its yield is computed on each household's income in the Census survey, scaled to the official score of a 1-point surtax ([CRFB on CBO](https://www.crfb.org/blogs/cbos-revenue-savings-options)), and then run through the behavioral model. Borrowing for a permanent guarantee would make it depend on interest rates and the debt limit.

**Hard questions**

Primary objections:

- *Isn't a 27% levy on top of existing taxes past the point where higher rates lose money?*
  It is at that point, which is why it stops there. At year 8 the levy would raise 14.35% of GDP if nobody changed their behavior. The response cuts it to 11.38, and the income that disappears also costs 3.95 of existing taxes: 11.38 − 3.95 = 7.44 net (rounded). Three more points would raise 0.58% of GDP but add 0.55 to the floor and housing help: 0.58 − 0.55 = 0.03. In the high case the same 3 points lose 0.62. At the top the rate is held to 15%, so the combined top rate on wages is 37% federal + 3.8% Medicare + about 4% state + 15% = 59.8% (69.1% in California). That is below the revenue-maximizing top rate of 1 ÷ (1 + 1.5 × 0.25) = 72.7%, and just below the 62.5% that the high-case elasticity of 0.40 gives; California's 69.1% is above that ([report, section 5.4](report.md#54-funding-by-phase)). The levy cannot go higher, so the rest of the money comes from land and capital.
- *What if people cut work more than you assume?*
  Then the plan does not balance, and this proposal does not resolve that. In the high case (elasticities of 0.30, 0.25 and 0.40) earnings fall 42%, and the package runs 7.2% of GDP short at launch and 8.7% at year 15. The shortfall rule raises a few tenths; the rest is borrowing until Congress adds taxes. In the low case, closer to what the US experiments measured, the surplus is 5.18 at launch. The board measures the actual response each year from N2's wage data, so the country learns which case it is in from the first year (section 6).

Secondary objections:

- *A flat levy from the first dollar hits low earners hardest. Why is there no allowance?*
  Because the floor already protects the first dollars, and an allowance would mostly help people who need none. The floor is withdrawn from take-home pay, so it refunds half of the levy that a household on the floor pays on its pay. An allowance of $20,000 would exempt that much of every taxpayer's income, top earners included, and lower no one's tax on an extra dollar above it. Dropping it adds 3.68% of GDP to the levy and 2.39 to the floor and housing help: 3.68 − 2.39 = 1.29% of GDP gained (full standard, before any work response). The result is still progressive: the bottom tenth gains $34,500 a year on average and the top tenth pays $107,700 (section 5.4).
- *What happens in a recession, when revenue falls and claims rise?*
  The guarantees are paid, the reserve is drawn, and then the account borrows. The shortfall rule fixes the order. No cash amount in force is cut, including the 70% amount, and housing, health care and child care are paid either way. The reserve pays first. When it falls below 2% of GDP, both rates of the land value tax rise half a point a year (0.06% of GDP each) and the remaining steps wait. Then the account borrows and repays from later surpluses. The levy rises only if the board certifies that a higher rate still raises money. The early years are the weak point: the reserve holds 2.4% of GDP at launch and reaches its 6% target only in year 7. An ordinary recession is not modeled; the nearest tested cases are the AI scenarios in section 6.

### N12: Supply, competition and guardrails

**What it does.** The rules that keep the guarantee's money buying real homes and care, not higher prices: faster approval for building, public price-setting, a price index that can pause a step of the floor, and one statute that enacts revenue with spending.

**The rules.**

- **Supply:** by-right approval for social housing and in high-opportunity tracts; pre-approved national building types; fee waivers; AI completeness pre-screening of permits; a public-land pipeline; repeal of the Faircloth cap. Child-care capacity grants, a workforce pipeline and the pay premium for care and building work (N7).
- **Competition and prices:** public price-setting for the health plans N6 funds; wholesale bargaining for broadband; allowance ceilings that start at pre-program median rents by neighborhood and follow unassisted rents, but rise no faster than national income per worker and no slower than prices outside housing, with a public rent register and a reasonable-rent test on every allowance.
- **Guardrails:**
  - a **necessities price index** (rent, food, energy, care) published monthly. It excludes the price effect of the package's own tax changes, such as the carbon tax, as central banks often set aside one-off tax effects. If it runs above its band for a year, the next N1 step-up pauses for one year and N12 targets supply where prices rise. A step can pause only once for prices, and a paused step is added to the next;
  - the formula, step-ups, indexation and taxes written into one statute, with revenue enacted alongside spending, as the Senate's Byrd rule requires for a permanent program; the rights in a second bill (N9);
  - an independent board certifies the account's trend revenue and reserve, each step of the floor (N11) and N4's build capacity each year, and publishes staffing against plan for child care, home care and building;
  - the same board samples automated decisions each year, publishes error rates by program and by rule, and can suspend any automated rule whose rate of wrongful reductions exceeds a level set in the statute (N2);
  - published data on every pillar: take-up, waiting times, the share of households housed within the deadline by metro, rents against ceilings, construction cost and quality.

**Hard questions**

Primary objections:

- *Won't trillions of dollars of new spending cause inflation?*
  It is paid for by taxes, not borrowing, and most of it does not arrive as cash. At launch, revenue is 11.00% of GDP against a cost of 10.40. Pandemic support added about 2.5 points to US inflation in one estimate, mainly by meeting supply that did not adjust fast enough ([Federal Reserve](https://www.federalreserve.gov/econres/notes/feds-notes/fiscal-policy-and-excess-inflation-during-covid-19-a-cross-country-view-20220715.html)). So rent, health care and child care are supplied in kind, the full cash amount arrives in dated steps (launch, year 4, year 8), and there is no VAT to raise the price level at a stroke. If the necessities price index (rent, food, energy, care) runs above its band for a year, the next step of the floor pauses for one year. One caution is not answered by design: in the booked case output is 16.8% lower while the guarantee does not shrink, so the package is 14.8% of the smaller economy. The cost model does not forecast prices; the index is a brake, not a forecast.
- *What stops a later Congress from repealing it?*
  Nothing in law: a later Congress can repeal the statute by simple majority, as it cut SNAP in 2025. The design makes that harder. The formula, steps, indexation and taxes are in one statute, payments are mandatory spending outside annual appropriation (Alaska's universal payment was cut by veto in 2016), and health care, school meals and child care are universal. But the top half of households pays on net (section 5.4). Political durability is an accepted limitation.

Secondary objections:

- *Can a price pause delay the floor without limit?*
  No. A step can pause only once for prices, for one year, and a paused step is added to the next. The index excludes the price effect of the package's own tax changes, such as the carbon tax, so a tax cannot pause the step it helps fund. Indexing the floor to local rents or child-care fees would chase prices upward, so it is indexed to prices outside housing, health care and child care.
- *Cities block new housing. Why would by-right approval survive?*
  It may not. By-right approval for social housing and in high-opportunity tracts sits in the second bill, which needs 60 Senate votes (N9), and it will meet local resistance. Without it, building falls back on public land, fee waivers and pre-approved building types, and N4's orders follow whatever capacity results.

### N13: Public building corps

**What it does.** Paid, voluntary jobs for jobless adults, building and maintaining the social homes. Any adult on the floor who has been jobless for three months or more has a right to a place within 60 days, at $20–24 an hour, with a path into a registered apprenticeship.

**The rules.**

- **Voluntary, never workfare.** The cash floor never depends on taking a place, and there is no sanction for declining, leaving or being dismissed.
- **A right to a place within 60 days** for any adult on the floor who has been jobless 3 months or more, or displaced by automation. Places go by queue. Recruitment is from the jobless, not from people already working in construction.
- **Work, in order of priority:** factory stations in the modular plants on N4's framework orders; retrofit and accessibility crews for the acquired homes; finishing (paint, drywall, flooring, cabinets); permanent maintenance teams for the social stock; site preparation as helpers to certified operators. Contractors keep the complex and high-risk work. Robots take layout, overhead drilling, lifting and rebar.
- **Pay and path:** a paid 2–4-week entry course (OSHA-10, fall protection, tool safety, math and reading support); corps work at $20–24 an hour (about $40,000–48,000 a year), full-time by default; a 120–180-hour pre-apprenticeship aiming to place 50–60% in registered apprenticeships at 60–90% of the journey rate (about $28–45 an hour); or a permanent maintenance or factory post. A move to a private construction job counts as success. About $3,000 a year of support covers case management, transport and child-care links.
- **Safety:** one experienced lead per 4–5 members; no work at height for the first 6 months; factory placements first; injury rates published, with a stop-work review if they exceed the industry rate.
- **Labor law:** on federally funded sites members work only as registered apprentices within approved ratios, as Davis-Bacon requires; project labor agreements on large site-built projects carry corps-entry quotas; factories bargain separately, and workers there may organize.
- **Size:** 25,000–50,000 members in years 0–2, 100,000–150,000 in years 3–5 and 250,000–300,000 from year 6. Intake rises when construction unemployment rises.
- **Link to N1:** corps pay is ordinary earnings. At launch a full-time $40,000 place leaves a single member $11,900 a year better off ($8,300 for a renter) before the premium. From year 8, with the 27% levy, a member keeps a reduced floor payment and gains $11,300–13,300 at $40,000–48,000 ($7,900–9,300 for a renter on the floor), at any floor level. The pay premium (N7) adds about $7,200 a year that is not taxed or withdrawn, taking the gain to $18,500–20,500 ($15,100–16,500 for a renter). Each full-time member saves the floor and housing help $14,700–17,200 a year and pays $10,800–13,000 of levy.
- **Link to N4:** N4 projects pay the corps the contractor-equivalent value of its work out of the $280,000 per home, so the corps adds no lending and the homes cost the same.
- **Funding:** multi-year authorization from the dignity account, not annual grants. Evaluation by random rollout across metros, using earnings records for 5 years or more.

**Why this design.**

- **The homes need workers the trades do not have.** The corps supplies about 163,000–195,000 skilled-worker equivalents at full size, roughly a third of the program's hours, from people who are not working ([report, section 3.10](report.md#310-public-building-corps-n13)).
- **Voluntary paid work helps; compulsion does not.** Austria's Marienthal job guarantee ended long-term unemployment in the town and raised wellbeing at a net cost of €41–237 a participant a month. Mandatory programs did not raise earnings or incomes and reduced job search, and workfare would put unwilling, untrained workers on safety-critical sites.
- **It is a ladder into a shrinking, aging workforce.** Laid-off workers who entered apprenticeship in North Carolina had 17 points higher employment and $7,201 more earnings nine years later. Training vouchers alone add no work experience and no homes, and pre-apprenticeship programs without a job attached place fewer than half their graduates.

**Hard questions**

Primary objections:

- *Isn't this make-work? Relief programs build badly and expensively.*
  The design assumes low productivity and pays only for what is built. The WPA's labor-maximizing methods raised unit costs and lowered quality; the New Deal's lasting housing, and Red Vienna's, was built by contractors. So the corps works beside contractors and robots: factory stations, retrofits, finishing and upkeep, while contractors keep the complex and high-risk work. Members are assumed to be 65% as productive as skilled workers, and N4 projects pay the corps only the contractor-equivalent value of its work, so the homes cost the same. Per member a year: about $77,000 gross, $55,000–62,000 after the floor saved and taxes recovered, and $15,000–40,000 after the value of the work. At full size that is 250,000–300,000 × $77,000 = $19–23bn gross and $4–12bn net (0.01–0.04% of GDP); the budget books $8bn (0.024% of GDP) from year 6, $3.6bn at year 4 and $1bn in years 0–2. The 65% rests on European apprenticeship data, and injuries are a real risk: new workers make up about 45% of injured construction workers. Hence one experienced lead per 4–5 members and no work at height for the first 6 months.

Secondary objections:

- *Won't it undercut construction wages and unions?*
  The rules are written to prevent it; unions may still object. Recruitment is from the jobless, not from people already working in construction. On federally funded sites members work only as registered apprentices within approved ratios, as Davis-Bacon requires, and project labor agreements carry corps-entry quotas. Intake rises when construction unemployment rises and slows when the trades are short, and a move to a private construction job counts as success. Crowd-out in tight trades remains a risk, and so do factory places that vanish if N4's order book falters.
- *With the floor withdrawn, is a place worth taking?*
  Yes, mainly because of the premium. From year 8 a full-time $40,000 place leaves an owner on the floor $11,300 a year better off and a renter $7,900: 72% and 80% of the pay is lost to tax and reduced help. The pay premium adds about $7,200 that is not taxed or withdrawn, taking the gain to $11,300 + $7,200 = $18,500 ($15,100 for a renter). Each full-time member saves the floor and housing help $14,700–17,200 a year and pays $10,800–13,000 of levy.
- *Is this the answer to AI unemployment?*
  No. The program can usefully employ 250,000–300,000 people, about 2% of the 12.3 million jobless adults who want work. A guarantee for millions would need other public work, such as care and local services. The corps is worth its homes, its income and its effect on the people in it, not only its placements.

---

## 5. Cost and funding by phase

### 5.1 The budget, phase by phase

% of today's GDP, central case, net of the programs replaced, the work response, errors and administration ([report, section 5](report.md#5-costs-and-funding)). Revenue is net of the capital, carbon and corporate tax lost when output falls with the work. Rows may not add exactly because of rounding.

| | Phase 0 | Launch (yr 2) | Year 4 | Year 6 | **Year 8** | Year 15 | Full standard for everyone (yr 15, not funded) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Children; adults 65+ or disabled; adults within 24 months of a job loss | — | 100% | 100% | 100% | **100%** | 100% | 100% |
| Parents | — | 70% | 100% if a child is under 6 | 100% if a child is under 6 | **100%** | 100% | 100% |
| Other adults | — | 70% | 70% | 70% | **70%** | 70% | 100% |
| People below the standard's cash amount, million (children) | — | 48.7 (11.9) | 41.1 (6.4) | 41.1 (6.4) | **27.9 (0)** | 27.9 (0) | 0 |
| N1 cash floor (incl. disability element) | — | 4.51 | 5.11 | 5.11 | **5.65** | 5.65 | 7.09 |
| N3 housing guarantee (renters, owners, Housing First, new households) | 0.05 | 3.22 | 3.41 | 3.46 | **3.51** | 3.75 | 3.93 |
| N4 credit cost on social-housing loans | — | 0.00 | 0.00 | 0.00 | **0.01** | 0.02 | 0.02 |
| N5 inspection of allowance homes | — | 0.01 | 0.01 | 0.01 | **0.01** | 0.01 | 0.01 |
| N6 health care (incl. home and community care), net of employers' contributions and charges | 0.96 | 1.81 | 1.96 | 1.96 | **1.98** | 1.98 | 2.07 |
| N7 child care, net of fees | — | 0.60 | 0.62 | 0.62 | **0.63** | 0.63 | 0.63 |
| N8 essentials | 0.09 | 0.09 | 0.09 | 0.09 | **0.09** | 0.09 | 0.09 |
| SNAP time limit waived until launch | 0.04 | — | — | — | — | — | — |
| N13 building corps, net | 0.003 | 0.003 | 0.011 | 0.024 | **0.024** | 0.024 | 0.024 |
| Pay premium for care and building work | 0.11 | 0.15 | 0.15 | 0.16 | **0.16** | 0.16 | 0.16 |
| **Cost** | **1.25** | **10.40** | **11.37** | **11.44** | **12.07** | **12.32** | **14.02** |
| N10 land, wealth, inheritance and excess-profit taxes, base-broadeners, carbon, less corporate tax lost | 2.39 | 4.23 | 4.79 | 4.80 | **4.99** | 4.94 | 4.83 |
| of which land value tax, net of the other taxes it lowers and of tax deferred (rate on main homes / other land) | — | 1.17 (3% / 5%) | 1.80 (5% / 8%) | 1.81 (5% / 8%) | **1.80 (5% / 8%)** | 1.83 (5% / 8%) | 1.78 (5% / 8%) |
| N11 dignity levy, net of the work response and the existing taxes it erodes (main / top rate) | — | 6.77 (24/14%) | 7.48 (27/15%) | 7.48 (27/15%) | **7.44 (27/15%)** | 7.44 (27/15%) | 7.25 (27/15%) |
| **Revenue** | **2.39** | **11.00** | **12.28** | **12.28** | **12.43** | **12.38** | **12.08** |
| **Balance (to the reserve)** | **+1.14** | **+0.60** | **+0.91** | **+0.85** | **+0.36** | **+0.06** | **−1.95** |
| Reserve at the end of the year, after the transition fund for land owners, % of GDP | 1.9 | 2.4 | 3.7 | 5.3 | **6.5** | 8.8 | — |
| Output lost with the work (booked case) | — | 14.7% | 16.4% | 16.4% | 16.8% | 16.8% | 18.3% |
| Social-housing lending (repaid by cost rents) | 0.12 | 0.12 | 0.33 | 0.61 | 0.61 | 0.60 | 0.61 |
| Mortgage-bridge lending (repaid on sale or recovery) | — | 0.08 | 0.08 | 0.08 | 0.09 | 0.09 | 0.10 |

In dollars of today's economy, the funded path costs about $3.4 trillion a year at launch, $4.0 trillion at year 8 and $4.1 trillion at year 15; the full standard for everyone would cost about $4.6 trillion. The N6 line is the public plan's whole cost less what employers pay into the account: at year 8 the plan costs 4.05% of GDP for the people who come to it from employer cover, employers contribute 3.36 and households above the point where help ends pay 0.21 in charges. The N1 line includes 0.06 for a wider count of the job-loss tier than the survey gives (N1). The reserve row is after a one-off transition fund for land owners, lenders and local governments of 0.80% of GDP, paid in years 0–5 (N10).

Records that answer software (N2) could cut the cost of checking who is eligible, and no saving from them is booked. Three programs the plan replaces or absorbs spend about $17.6bn a year on that work today: SNAP certification ($7.3bn), Medicaid eligibility systems ($8.5bn) and housing agencies' admissions and income re-checks ($1.8bn). A check worked from matched records cost the IRS about a fifth as much as one that asks the person for proof, so the saving is at most about $14.3bn a year (0.043% of GDP). Denmark's auditor found that only about a fifth of a forecast digital saving reached budgets; on that record the saving is about $2.8bn (0.008%). This is a range of potential savings, not a costing, and it is not in the budget, because the plan's own administration line already assumes checks this cheap: 0.7% of the floor's cost, 0.04% of GDP at year 8 inside the N1 line, about $78 a year for each adult paid against SNAP's $499 a household ([report, section 3.3](report.md#records-that-answer-software)). Booking the saving as well would count it twice. Errors and fraud stay at 10% of cash and housing payments. The cost of building the interfaces is not modeled.

N3's protections for households that lose a job are not costed either: the protected period, in which the allowance and the mortgage bridge pay up to one and a half times the ceiling for 24 months, moving costs when a rule requires a move, and renter help for owners who sell or switch to renting at the end of the bridge. They are not modeled and not in the budget. The federal fixed payment for a self-move of four rooms of furniture is $1,200–$1,475 in the states cited in N3; no source found counts how many people who lose a job rent above the ceiling or owe more than the bridge's usual cap.

The housing guarantee has no administration line at all: the model applies the 0.7% charge to the cash floor only. Its likely cost, about 0.025–0.15% of GDP, is set out in N3 and section 7, and is not in the budget.

**The result.** The plan people will live under is the year-15 column. At the central case it costs 12.32% of GDP, raises 12.38 and balances with 0.06 to spare. Every earlier phase runs a surplus (+0.60 at launch, +0.91 at year 4, +0.85 at year 6, +0.36 at year 8), and the reserve reaches its target of 6% of GDP in year 7. The balance is struck with land owners protected, and with the land value tax scored on the lower land prices it causes (N10). Housing, health care and child care are met for everyone from launch. **The cash standard is not yet met for everyone**: 27.9 million adults are paid 70% of the adult amount, and the last column shows what ending that would cost.

![Stacked columns of net cost by phase, % of GDP, central case. Phase 0: 1.3%. Launch: 10.4%. Year 4: 11.4%. Year 6: 11.4%. Year 8: 12.1%. Year 15: 12.3%, of which cash floor 5.65, housing 3.78, health 1.98, child care 0.63, and essentials, the building corps and the pay premium 0.28. The full standard for every adult at year 15, not funded: 14.0%, of which cash floor 7.09 and housing 3.95.](charts/cost-by-phase.svg)

### 5.2 How the work response is scored

**How work responses are scored.** One behavioral model scores the cost and the revenue together. Each household in the Census survey responds to its own effective tax rates: its marginal rate counts the existing taxes, the levy, the floor's withdrawal, the housing contribution and the health and child-care charges together, and its participation tax rate counts all it loses by working at all. Both are measured per dollar of labor cost, so the employer's payroll tax and its 10% health contribution are counted in the tax and in the dollar. People on the floor or housing help change their hours with an elasticity of 0.15 and their decision to work with 0.10; everyone else reports less taxable income with an elasticity of 0.25. The changed earnings then run through the floor, housing help, the levy and the existing income, payroll and state taxes ([report, section 3.2](report.md#32-the-cash-floor-n1)). In the central case at year 8 (year 15 is the same to the first decimal):

- Earnings fall 23.8% (10.3% of GDP), and 20.1 million fewer people work (172.6 million to 152.5 million).
- For people on the floor or housing help, the marginal rate rises from 30% to 82% of labor cost (about 79% of pay) and the participation tax rate from 23% to 82%. Their earnings fall 29%. A renter on the floor in the 12% bracket keeps 17.3 cents of an extra dollar of pay, which is 14.7 cents of an extra dollar of what the job costs the employer.
- The levy would raise 14.35% of GDP before any response. The response cuts it to 11.38, and cuts existing taxes by 3.95, leaving 7.44. The employers' contribution would raise 4.40 on today's pay and raises 3.36.
- The response adds 1.67 to the cost of the floor and housing help.
- **Output falls with the work.** The booked case takes output down by 16.8%: all of the earnings lost by people on the floor or housing help, half of the reported income lost by everyone else (the rest is avoidance, not lost work), and the capital and profits that go with that work. The land value tax, the wealth tax, the rent tax, the inheritance tax, gains at death, the foreign-income rule, the transactions tax and the carbon tax shrink in step, and so does today's corporate income tax. Together that costs 1.01% of GDP at year 8. The booked case is applied from launch, which is cautious for the first years: before capital adjusts, output is about 5.9% lower and the year-15 balance would be +0.71. If all of the reported income lost above the floor's range is real work, output is 23.8% lower and the year-15 balance is −0.35. Because health care, child care and rents do not shrink with the economy, the package is 14.8% of the smaller economy, against 12.3% of today's.

The central elasticities are set from the US income-maintenance experiments and raised because those experiments were short. The high case uses long-run estimates (0.30 for hours, 0.25 for working at all, 0.40 for taxable income). The low case (0.08, 0.05, 0.12) is closer to the experiments' short-run results. Section 6 shows the balance in each case.

**Hard questions**

Primary objections:

- *Does it really balance, or only on paper?*
  At the central estimate it balances, with almost nothing to spare. At year 15: revenue 12.38 − cost 12.32 = +0.06% of GDP, about $20bn a year (0.06% × $331bn). Several single risks priced in the report are larger than that margin:
  - twice the booked household formation: +0.28 to cost;
  - the employers' contribution 20% lower: +0.67;
  - the public plan paying employer-plan prices: +1.06;
  - the long lost-output case: −0.41 on the year-15 balance;
  - half of the land value tax on other land coming back through other taxes, in place of 40%: −0.12.

  Any one of them turns the year-15 balance negative. What stands behind the margin is the reserve, 8.8% of GDP by year 15, and then the shortfall rule (N11). The thin margin is an accepted limitation.
- *Did you assume people keep working as before?*
  No. The work response is the largest single item in the budget, and it is counted on both sides. At year 8 earnings fall 23.8% and 20.1 million fewer people work. That adds 1.67% of GDP to the cost of the floor and housing help. It cuts the levy from 14.35% of GDP to 7.44 net of the existing taxes it erodes, and the employers' contribution from 4.40 to 3.36. Output falls 16.8% in the booked case, which takes another 1.01% of GDP off the land, capital, carbon and corporate tax lines. The budget table is after all of this. The booked case is cautious for the early years: before capital adjusts, output is about 5.9% lower and the year-15 balance would be +0.71. It is not the worst case: if all of the reported income lost above the floor's range is real work, output is 23.8% lower and the year-15 balance is −0.35.

Secondary objections:

- *Why not fund it another way: a VAT, a higher levy, more from the rich, or borrowing?*
  Each was tested, and each raises little or loses money.
  - *A VAT.* The floor and housing help must rise with prices to protect the standard. Exempting rent, health care, child care and education leaves a base of about 57% of the typical worker's spending. A 21% VAT on it would raise 2.87% of GDP, but protecting the floor and housing help, with its effect on the levy, would cost 3.27: a net loss of 0.41 after rounding ([report, section 5.4](report.md#54-funding-by-phase)). A guarantee indexed to prices cannot fund itself from a tax on prices.
  - *A higher levy.* Three more points net 0.58 − 0.55 = 0.03% of GDP (N11).
  - *Higher wealth-tax rates.* The step from 3% and 4% to 4% and 5% adds 0.07, because avoidance rises with the rate (N10).
  - *A higher land value tax.* One more point on both rates adds 0.12, because the tax lowers the value it is charged on (N10).
  - *A share levy* (listed companies issuing 2% of their shares a year to a public fund). At the same 5% gap between the discount rate and growth, a 2% yearly dilution lowers share values by 2 ÷ (5 + 2) = about 29%. The cost falls on every shareholder, including pension and retirement savers, the wealth tax's base shrinks with it, and companies gain a reason to leave the stock market.
  - *Payroll taxes* fall on wages only and shrink as AI lowers labor's share.
  - *Borrowing* for a permanent guarantee would make it depend on interest rates and the debt limit.
- *Why can't the full standard be paid to everyone?*
  Because it costs 2.01% of GDP a year (about $665bn) that no tax named here raises. With the full standard for every adult, the year-15 cost is 14.02 against revenue of 12.08, a deficit of 1.95 after rounding. Revenue is lower as well as cost higher, because more people stop working. The three steps, in order: a work allowance, under which pay first tops the floor up to the standard before anything is withdrawn (0.61% of GDP; 10.7 million people reach the standard and 1.7 million more work); the full amount from age 60 (0.24 on its own); and the full amount for every adult. The reserve above its target at year 15, 8.8 − 6 = 2.8% of GDP, would pay for the first step for 2.8 ÷ 0.61 = about four and a half years, not for good. The steps are funded if people cut work less than the central estimate (in the low case with 3.52% of GDP to spare at year 15), or if AI raises output and the AI-linked taxes with it (section 6).

### 5.3 The tax rates

Every rate, when it starts, and what it raises at year 8 (% of GDP, central case, after avoidance, the work response and the output lost with it):

| Tax | Rate | Starts | Year-8 yield |
|---|---|---|---:|
| Dignity levy on all income (N11) | 24%, then 27% from year 4; 14%, then 15%, on income above $201,775 single and $403,550 married | Launch | 7.44 |
| Employers' health contribution (N6) | 10% of all pay, in place of premiums | Launch | 3.36, netted off the N6 cost line |
| Land value tax (N10) | 3% on the land under main homes above $150,000 and 5% on other land; 5% and 8% from year 4 | Launch | 1.80 |
| Wealth tax | 3% above $50 million and 4% above $1 billion; 4% and 5% from year 8 | Phase 0 | 0.75 |
| Itemized deductions repealed | Everyone takes the standard deduction | Phase 0 | 0.73 |
| Rent tax on excess profits | 60% above a normal return, 75% from year 8; 25% on the normal return, in place of today's 21% | Launch | 0.63 |
| Child tax credit folded into the children's amounts | $2,200 a child ends | Launch | 0.36 |
| Workers' former premium payments | Become ordinary taxed pay | Launch | 0.26 |
| Carbon tax | $25 a ton, rising 5% a year | Launch | 0.22 |
| Inheritance tax | Income tax and the levy on lifetime inheritances above a large exemption | Phase 0 | 0.14 |
| Capital gains taxed at death | Gains taxed when assets pass at death | Phase 0 | 0.11 |
| Net investment income tax extended | Applied to pass-through business profits that escape it today | Phase 0 | 0.10 |
| Foreign income | Full corporate rate | Phase 0 | 0.08 |
| Financial transactions tax | 0.01% | Phase 0 | 0.07 |
| Land-gain tax | 2% a year on land value above its base-year level | Launch | Booked only in the AI scenarios (0.2) |
| Less today's corporate income tax lost as output falls | | | −0.24 |

The lines other than the levy and the employers' contribution add up to the N10 line of 4.99 (they sum to 5.01 because each is rounded). Taxes that do not fall on work (land, wealth, inheritance, gains at death, excess profits, foreign income, transactions) are 3.5% of GDP of the 12.4 at year 15.

**How the capital taxes are scored together.** The wealth tax loses 8% of its base to avoidance for each point of rate. The wealth tax and gains at death are scored on equity values already lowered by the rent tax. The land value tax is scored on land prices already lowered by the tax itself from the day the law passes, and the wealth tax, the inheritance tax and gains at death are scored on those lower land prices too. Every capital and land line is scaled down by the 16.8% of output lost. The income-based lines shrink with the levy's base.

**Hard questions**

Primary objections:

- *What rate does a worker actually face on an extra dollar?*
  A high one, and highest for people on the floor. Counting existing taxes and the package's own:
  - *On the floor:* a working owner loses 67–75% of an extra dollar of pay and a working renter 77–83% (about 80% and 86% in the 22% federal bracket). That range reaches $59,000 of pay for a single adult on the 70% tier, $91,800 for a single adult at the full standard, $135,200 for a parent with one child and $198,900 for a couple with two children.
  - *Above it:* renters still getting help lose about 75–80%. A middle earner with no help faces about 61–63% on wages, and 67–68% while the health and child-care charges are being phased in.
  - *At the top:* 37% federal + 3.8% Medicare + about 4% state + 15% levy = 59.8% (69.1% in California), before the employers' contribution.

  Measured per dollar of labor cost, which counts the employer's payroll tax and health contribution, the average marginal rate in the floor's range rises from 30% to 82% and the participation tax rate from 23% to 82%. These rates are the reason earnings fall 23.8%. They are an accepted limitation, not a rounding problem.
- *Are these taxes legal?*
  The income-based taxes rest on settled powers. The land value tax and the wealth tax do not: both may be "direct" taxes that the Constitution requires to be apportioned among the states by population, and the Supreme Court left the question of taxes on holdings and wealth open in 2024 (N10). Together they are 2.55% of GDP of year-8 revenue. Procedure is a second limit: the taxes can pass in a reconciliation bill, but that bill may not change Social Security, so the Social Security tax is left alone (N10).

Secondary objections:

- *Has the US ever taxed this much, and would it last?*
  Not outside wartime. The OECD average tax take is 34% of GDP and the US raises 8.7 points less, about 25%. New taxes of 12.4% of GDP at year 15 take it to about 38%, and to about 41% counting the employers' health contribution of 3.4% of GDP, which replaces premiums employers pay today. The full standard for everyone would need about 40% before that contribution. Section 5.4 shows who pays. Political durability is an accepted limitation.
- *Why not push the capital taxes higher and the levy lower?*
  Because each capital tax shrinks its own base. A land value tax of rate t leaves land worth 5 ÷ (5 + t) of its untaxed price, so one more point on both rates adds only 0.12% of GDP. The wealth tax loses 8% of its base for each point, so its last step adds 0.07. The rent tax already takes 75% of excess profits from year 8. Every named source that does not fall on work is in the plan at the rate where more adds little.

### 5.4 Who gains and who pays

**Who gains and who pays at year 8** (cash floor, housing help, owner element and levy, before any work response; health care, child care and other taxes not counted; the land value tax follows in the next table; [report, section 6.5](report.md#65-political-durability)): every household in the bottom tenth of income gains, on average $34,500 a year, and 98% of the second tenth, on average $21,100. In the fourth tenth 46% gain and the average is +$3,900; in the middle tenth (incomes of $70,900–90,300) 31% gain and the average is −$4,400. The top half pays on net, from $13,500 a year in the sixth tenth to $107,700 in the top tenth. A childless homeowner couple on the median income ($87,460) pays $23,614 of levy and receives $970 of owner element and no floor at 70%: a net cost of $22,644, 25.9% of its income. A couple with two children on the same income receives $24,195 of floor and $1,198 of owner element, pays the same levy and no longer gets $4,400 of child tax credit: a net cost of $2,621. Both couples get the owner element, so the land value tax on their plots is refunded; a plot worth what the average helped owner's is ($163,300) loses about $6,700 of value.

**The land value tax in the same picture.** The Census survey has no home values, so plots are assigned by assumption ([report, section 6.5](report.md#65-political-durability)): half of taxed land lies under main homes; owners on housing help have plots worth 60% of the average; other owners' plots rise with the square root of income; and plots are spread widely around those averages. At the 5% rate, before any work response:

| Income tenth | Owner households, million | Average plot | One-off fall in the plot's value, average owner | The same without the allowance | Land tax a year, average owner | Land tax a year, average of all households | Cash, housing help and levy less the land tax, average of all households |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 5.8 | $163,300 | $33,400 | $81,600 | $0 | $0 | +$34,500 |
| 2 | 7.2 | $163,300 | $33,400 | $81,600 | $0 | $0 | +$21,100 |
| 3 | 7.6 | $163,400 | $33,400 | $81,700 | $0 | $0 | +$12,800 |
| 4 | 8.1 | $167,900 | $35,000 | $83,900 | $300 | $200 | +$3,700 |
| 5 | 8.5 | $189,800 | $43,000 | $94,900 | $1,300 | $800 | −$5,200 |
| 6 | 9.1 | $228,600 | $58,200 | $114,300 | $2,500 | $1,700 | −$15,200 |
| 7 | 9.8 | $266,600 | $73,900 | $133,300 | $3,500 | $2,500 | −$25,700 |
| 8 | 10.6 | $309,100 | $92,300 | $154,500 | $4,600 | $3,500 | −$40,600 |
| 9 | 11.2 | $364,400 | $117,200 | $182,200 | $5,900 | $4,800 | −$60,000 |
| 10 | 11.8 | $510,000 | $186,300 | $255,000 | $9,300 | $8,000 | −$115,800 |
| All | 89.7 | $272,200 | $79,000 | $136,100 | $3,300 | $2,200 | |

The fall in value is a one-off loss of wealth, not a yearly payment, so it is not added into the last column. In the bottom three tenths almost every owner is on housing help and has the tax refunded; their average fall of $33,400 comes from the third of them whose plots are worth more than the allowance. About half of all owners (49%) have a plot worth less than the allowance and lose nothing. The 48.6 million owners with a mortgage lose $90,400 on average and pay $4,000 a year; the 54.4 million owners who are not on housing help pay $5,400 a year on average, and 63% of them pay anything. The survey does not record what households owe, so the number left owing more than the home is worth is an assumption (1.5 million households, N10), not a count.

**Hard questions**

Primary objections:

- *Doesn't the middle of the income scale pay for this?*
  From the middle tenth upward, yes. In the middle tenth (incomes of $70,900–90,300) 31% of households gain and the average is −$4,400 a year; the top half pays on net, from $13,500 a year in the sixth tenth to $107,700 in the top tenth. Two households on the median income ($87,460) show the range:
  - *A childless homeowner couple:* 27% × $87,460 = $23,614 of levy, less $970 of owner element = $22,644, which is 25.9% of its income.
  - *A couple with two children:* $23,614 of levy − $24,195 of floor − $1,198 of owner element + $4,400 of child tax credit lost = $2,621.

  These figures leave out health care and child care, which every household receives, and the land value tax, which the table above adds. They are published because a plan that hides who pays does not last. The bottom gains, the middle roughly breaks even or pays, and the top half pays. That is an accepted limitation.

Secondary objections:

- *How do you know who owns which land?*
  The model does not know; it assumes. The Census survey has no home values or loan balances, so plots are assigned by rule: half of taxed land under main homes, plots worth 60% of the average for owners on housing help, plots rising with the square root of income for other owners. The share of plots under the allowance (49%) and the number of owners left owing more than the home is worth (1.5 million) follow from those assumptions, not from a count.

---

## 6. Long-run sustainability

**The case in brief.** At the central estimate the plan balances in every phase and at year 15, with the work response and the lost output already counted. The reserve grows from 1.9% of GDP before launch to 2.4% at launch, 3.7% at year 4, 5.3% at year 6, 6.5% at year 8 and 8.8% at year 15, after paying the transition fund for land owners. Cost and revenue are tied to the same earnings: when people lose pay the floor and housing help rise automatically, and when AI raises capital income the rent tax and land-gain tax rise with it. The case depends on the central estimate being about right. This section shows what happens when it is not.

### 6.1 If the work response is different

| Balance, % of GDP | Launch | Year 4 | Year 6 | Year 8 | Year 15 | Full standard for everyone (yr 15) |
|---|---:|---:|---:|---:|---:|---:|
| Low response (hours 0.08, work 0.05, taxable income 0.12) | +5.18 | +6.06 | +6.00 | +5.59 | +5.30 | +3.52 |
| **Central (0.15, 0.10, 0.25)** | **+0.60** | **+0.91** | **+0.85** | **+0.36** | **+0.06** | **−1.95** |
| High response (0.30, 0.25, 0.40) | −7.16 | −7.71 | −7.77 | −8.45 | −8.74 | −11.27 |
| Earnings fall, central | 21.8% | 23.6% | 23.6% | 23.8% | 23.8% | 24.5% |

The remaining steps follow the case that is measured. In the low case all three are funded as soon as the board can certify the response, with 3.5% of GDP to spare at year 15. In the central case they are not funded. **In the high case even the launch package runs a deficit of about 7.2% of GDP**, and 8.7 at year 15: the shortfall rule holds every amount in force, the land value tax rises, and the rest is borrowed until Congress adds taxes. That case is not resolved by this proposal.

### 6.2 If AI takes the jobs

**In AI scenarios** (year-8 plan, central case, % of each scenario's GDP), with the behavioral model re-run on each scenario's incomes, the rent tax on AI's rise in excess profits (1.2–2.4) and the land-gain tax (0.2) collecting, and payroll taxes falling by 1.4:

| Scenario | Cost | Balance |
|---|---:|---:|
| Labor income −25%, spread evenly | 14.19 | −3.19 to −2.02 |
| −25%, a random quarter of workers lose all | 14.63 | −3.51 to −2.33 |
| −25%, falling on lower earners | 15.31 | −3.99 to −2.81 |
| Extreme scenario: GDP +32.4%, earnings flat in total | 10.27 | +1.92 to +3.10 |

These gaps are not closed by the measures in this proposal. The levy cannot close them: in the first scenario 3 more points lose 0.03 net. The scenarios also leave out the job-loss tier for the workers displaced: if 40 million were inside their 24 months at once, it would add about 40 million × $6,840 × 1.1 = $300bn, 0.9% of GDP, in those years. The reserve of about 6.5% of GDP at year 8 covers the gap for about a year and a half in the worst case and three in the mildest. After that the remaining steps wait, the land value tax rises under the shortfall rule (0.06% of GDP for each half point on both rates) and Congress must add taxes on capital or let the account borrow; no cash amount in force is cut, and housing, health care and child care are paid either way. Where AI raises output as well as displacing work, the last row, the AI-linked taxes more than pay for the three remaining steps ([report, section 6.2](report.md#62-cost-and-balance-in-four-ai-scenarios)).

### 6.3 If growth depends on scarce resources

**The scenario.** At the far end of an AI economy, machines do almost all the work, and output is limited by inputs that cannot be multiplied quickly: land, electricity and the grid, chips, critical minerals, water and radio spectrum. Growth is then "constrained not by what we are good at but rather by what is essential and yet hard to improve" ([Aghion, Jones & Jones](https://www.nber.org/papers/w23928)), and scarce inputs "may exacerbate the decline in wages" ([Korinek & Suh](https://www.nber.org/papers/w32255)). Income goes to their owners as rent: income from owning something scarce, above what it costs to supply. The cost model has no such scenario, so this section reasons from those in section 6.2. The nearest is the extreme one, with GDP 32.4% higher and earnings flat in total.

**What happens to the budget.** The lines that tax pay shrink and the lines that tax rents grow (year-8 plan, % of GDP):

| Line | Year-8 yield | Charged on | In this scenario |
|---|---:|---|---|
| Dignity levy | 7.44 | All income; 75.9% of it is earnings | Falls with pay: 5.70 of the larger GDP in the extreme scenario |
| Employers' health contribution | 3.36 | Pay | Falls with pay: 2.57 in the extreme scenario, toward zero if pay vanishes |
| Existing payroll taxes | 5.7 (not package revenue) | Pay | 1.4 lost for each quarter of earnings lost |
| Land value tax; land-gain tax | 1.80; 0.2 | Land values | Rise with land rents; the land-gain tax up to 0.6 |
| Rent tax on excess profits | 0.63, plus 1.2–2.4 on AI's rise | Profits above a normal return | Rises with rents |

The levy alone is 7.44 ÷ 12.43 = 60% of year-8 revenue. Costs rise too: with no earnings at all, the adult amount alone would cost 267 million × $17,200 = $4.6 trillion, 13.9% of today's GDP. That is affordable only if output grows much faster.

**What matters less, and what matters more.** Today the work response is the largest item: output is 16.8% lower at year 8, which takes 1.01% of GDP off the capital lines (section 5.2). When machines do the work, hours not worked cost little output. What matters more is that owners add scarce capacity and do not hoard it. Yet the rent tax charges 25% on the normal return to new capital. A tax on rent does not discourage investment, but a tax on the return from adding a power plant, a chip plant or a mine does ([IMF](https://www.imf.org/external/np/pp/eng/2012/081512.pdf)).

**What the plan would need to add.** None of these is in the budget or modeled.

1. *No tax on adding capacity.* Investment in new generation, grids, storage, chip plants, mines, water supply and data centers would be deducted in full when made, so the normal return on it is untaxed; the 75% rate above it stays. Norway deducts petroleum investment at once and taxes the profits at 78% ([Norwegian Petroleum](https://www.norskpetroleum.no/en/economy/petroleum-tax/)). Even for every company, this would cost at most 0.25 × 1.45 = 0.36% of GDP, plus about 0.015 for the package's own rise from 21% to 25%.
2. *Auctions.* Federal minerals, spectrum and similar rights would be auctioned, with a yearly rent charge paid into the dignity account. Spectrum auctions are expected to raise $88bn over FY2025–2034 ([CRS](https://www.everycrsreport.com/files/2025-06-04_R48559_15f8deb85b562c19078516fc52d2982ebb75fdac.html)), $8.8bn ÷ $331bn = 0.027% of GDP a year, but that money already goes to the general budget.
3. *A permanent fund.* Receipts from resources that run out would be saved and only the real return spent, as Norway does ([NBIM](https://www.nbim.no/en/the-fund/about-the-fund/)).
4. *Supply rules (N12):* deadlines for grid connections and federal permits, unused queue places lost, and large new users paying for the grid they need.
5. *Measure the output lost with work* in place of booking 16.8%; up to 1.01% of GDP could come back.
6. *Rent tax before borrowing.* Once rule 1 is in force, the rate on excess profits could rise in 5-point steps before the account borrows, each worth about 0.21 ÷ 3 = 0.07 today and up to 0.65 ÷ 3 = 0.22 in the AI scenarios, before profit shifting.

**What is not known.** How large the rents would be, who would hold them and how much would go abroad. Rule 1 makes revenue arrive later. The constitutional question over the land value tax (N10) matters more as the plan relies on it.

**Hard questions**

Primary objections:

- *What if the work response is not what you assumed?*
  Then the answer changes completely, in either direction. At year 15 the balance is +5.30% of GDP in the low case, +0.06 in the central case and −8.74 in the high case. The central elasticities (0.15, 0.10, 0.25) come from the US income-maintenance experiments, raised because those experiments were short and small; no one has tested a floor of this size for years. Two rules manage the uncertainty. The remaining steps follow the measured response, not the forecast: the board measures it each year from N2's wage data and certifies a step only when the account pays for it. And no amount in force is ever cut. In the high case that means borrowing until Congress adds taxes. That case is not resolved by this proposal.
- *What if AI takes the jobs?*
  Costs rise automatically and the taxes on AI's gains rise with them, but not by enough unless output rises too. If labor income falls 25% and output does not rise, the year-8 plan runs 2.0–4.0% of GDP short each year. The job-loss tier adds more if many are displaced at once: 40 million × $6,840 × 1.1 = $300bn, 0.9% of GDP. The reserve covers the gap for 6.5 ÷ 3.99 = about a year and a half in the worst case and 6.5 ÷ 2.02 = about three years in the mildest. After that the remaining steps wait, the land value tax rises under the shortfall rule, and Congress must add taxes on capital or let the account borrow. The levy cannot close the gap: in the first scenario 3 more points lose 0.03 net. Where AI raises output as well as displacing work (GDP +32.4%), the plan runs a surplus of 1.92–3.10% of GDP and the AI-linked taxes more than pay for the three remaining steps.
- *What if growth comes to depend on scarce resources such as energy, chips, land and minerals, and no longer on work?*
  Then the money must come from rents rather than pay, and the rent tax must stop taxing the return on new capacity; neither change is in the plan or scored. The levy (7.44% of GDP at year 8, 7.44 ÷ 12.43 = 60% of revenue) is charged on income that is 75.9% earnings, and it shrinks with pay, as does the employers' 10% contribution (3.36). In the extreme AI scenario the two fall to 5.70 and 2.57 of the larger GDP. The lines that already tax scarce inputs grow with their rents: the land value tax (1.80), the rent tax (0.63, plus 1.2–2.4 on AI's rise) and the land-gain tax (0.2). Together that is 1.80 + 0.63 + 0.2 + 1.2 to 2.4 = 3.83–5.03. The larger risk is to growth, not revenue. The rent tax charges 25% on the normal return to new capital, which discourages building the power plants, chip plants and mines that growth would then depend on. Section 6.3 sets out what the plan would need to add: deduct investment in new capacity at once, auction public resources, save receipts from resources that run out, enforce grid and permit deadlines, measure the output lost with work rather than assume it, and raise the rent tax before borrowing. The cost model has no such scenario. This is not resolved and not modeled.

Secondary objections:

- *What happens in an ordinary recession?*
  The floor and housing help rise by themselves as earnings fall, and shock mode (N2) speeds up payment when employment drops sharply. The reserve pays, then the shortfall rule applies (N11). The cost model does not simulate a business cycle, so there is no recession figure to quote; the AI scenarios above are the nearest test. The exposed years are the first ones, when the reserve is 2.4% of GDP at launch and 3.7% at year 4.
- *Doesn't the plan shrink the economy it depends on?*
  Yes, by about a sixth in the booked case, and the tables count it. Output is 16.8% lower than it would have been, because people work less and the capital that goes with that work shrinks too. All tables are shares of today's GDP. Costs stay in dollars, because health care, child care and rents do not shrink with the economy, so as a share of the smaller economy the year-15 package is 12.32 ÷ (1 − 0.168) = 14.8%. In the long-run case, where all of the reported income lost is real work, it is 16.2% ([report, section 5](report.md#5-costs-and-funding)).

---

## 7. Risks and open questions

The risks are listed in the same form, most serious first. The proposal concedes each one without solving it, and labels it in one of two ways. "Accepted limitation" means that a stress test (section 8) raised the point. "Open risk" means that neither stress test raised it.

**Hard questions**

Primary objections:

- *Is the full standard ever paid to everyone?*
  Not on the money named here. From year 8, 27.9 million adults under 65 without children are paid 70% of the adult amount; 13.0 million of them have no earnings. Their housing, health care, child care and food are covered in full. The three steps that end this cost 2.01% of GDP a year and have no named tax at the central estimate. If all three are not in force by year 12, the board publishes the gap and the options and Congress must vote under fast-track rules. *Accepted limitation.*
- *What if people cut work more than the central estimate?*
  The model already expects 20.1 million fewer people in work, because people in the floor's range keep about 15 cents of each extra dollar of what their job costs the employer. If the response is as strong as the high case, earnings fall 42% and the package is 7–9% of GDP short in every phase. The shortfall rule raises a few tenths; the rest is borrowing until Congress adds taxes. *Accepted limitation; not resolved.*
- *Can a federal land value tax of 5% and 8% be assessed, collected and upheld?*
  It has no official score. It halves the price of taxed land on the day the law passes and lands on whoever owns land that day. Its protections (the allowance, the refund, deferral and a transition fund of 0.8% of GDP) rest on an assumed number of owners in negative equity. Separate land assessments must be built in every county. And it may be a direct tax that the Constitution requires to be apportioned (N10); the same question hangs over the wealth tax. *Accepted limitation on the scoring and the losses. Open risk on the assessments and the constitutional question.*
- *Is a surplus of 0.06% of GDP a real margin?*
  No. Any one of five costed risks turns the year-15 balance negative (section 5.1). The reserve of 8.8% of GDP is the margin, and it is spent within the first year after launch in the high case. *Accepted limitation.*
- *Would voters pass it and keep it?*
  New taxes of about 12.4% of GDP take the US tax take to about 38% of GDP (about 41% counting the employers' health contribution), the top half of households pays on net, and a later Congress can repeal the statute by simple majority. *Accepted limitation.*
- *What if growth comes to depend on scarce resources rather than work?*
  Then the plan rests on the wrong base. The levy, about 60% of year-8 revenue (7.44 of 12.43), and the employers' contribution (3.36) shrink with pay, while the rent tax still taxes the normal return on the new power plants, chip plants and mines that growth would need. The changes this would need are set out in section 6.3; none is in the budget, and the cost model has no such scenario. *Open risk; not modeled.*
- *Will the social homes stay social?*
  Only as long as a later Congress keeps the no-sale rule. Where a later government allowed sale, expiry or a duty to make a profit, the stock shrank: England sold over 2 million council homes, Germany lost 243,261 social homes to expiring terms in five years, and Sweden's municipal share fell from 21.3% to 16.1% of homes. N5 bars a right to buy, records the affordability terms on the title and bars any duty to maximize returns, but a later law can still order sales (N5). *Open risk.*

Secondary objections:

- *Will hospitals and doctors accept public prices, and will the 10% contribution hold?*
  Unknown. Employer-plan prices would add 1.06% of GDP, and a contribution that yields 20% less would add 0.67. In time the contribution is likely to come out of pay (N6). Training more doctors would not settle the first question soon: the 10,178 applicants left without a residency post in 2026 are under 1% of licensed physicians (N6). *Accepted limitation.*
- *Will social homes add homes?*
  Between none and 4.2 million of the 9 million, depending on how far they displace private building. The costing does not rely on added supply (N4). *Accepted limitation.*
- *How many adults who share a home will form their own households?*
  5% by year 8 is booked; twice that costs 0.28% of GDP more. Partners with no child and no joint lease remain two units. Whether the homes can be found without pushing rents past the ceilings is not known (N3). *Accepted limitation.*
- *Can the care and building jobs be staffed?*
  Child care needs about 0.8 million more workers, home care 0.3 million and the building program up to 0.6 million. A $4-an-hour premium is booked; whether it is enough is an assumption (N7). Robotics and the building corps still leave a draw of about 300,000 workers a year on the existing trades (N4). *Accepted limitation.*
- *What happens to a displaced worker after the job-loss tier's 24 months?*
  They fall to the 70% amount unless a remaining step has taken effect by then (N1). If AI cuts earnings by a quarter and output does not rise, the plan runs 2.0–4.0% of GDP short and the steps do not happen without new taxes on capital (section 6). *Accepted limitation.*
- *What does it cost to keep people who lose a job in their homes?*
  Not known. For 24 months after a job loss the allowance pays the registered rent and the mortgage bridge the payment, each up to one and a half times the ceiling, and the agency pays moving costs when its rules require a move (N3). None of this is modeled, and no source found counts how many people who lose a job rent above the ceiling or owe more than the bridge's usual cap. *Open risk; cost not modeled.*
- *What does it cost to run the housing guarantee?*
  Not known. The costing charges administration only on the cash floor. At the floor's 0.7% rate the housing guarantee would add about 0.025% of GDP ($8bn) at year 8; at today's voucher fees of about $1,208 a family, 0.15% ($50.6bn), more than the year-15 margin of 0.06% (N3). *Open risk; cost not modeled.*
- *Will the 60-vote rights bill pass?*
  It may not. The money still flows through the budget bill; the power to sue and the zoning rules are lost (N9). *Accepted limitation.*
- *Will automated record checks wrongly cut people off, or be breached?*
  They will make mistakes, and the law limits what a mistake can do. Software may enrol a person or raise a payment; only a named official can reduce, stop or recover one, after notice and reasons (N2, N9). A single authenticated route to income, tenancy and residence records is a target for fraud and theft. The cost of building it is not modeled, and the administration it could save, about $2.8bn–$14.3bn a year, is not booked (N2, section 5.1). *Open risk; cost not modeled.*
- *What thresholds should trigger shock mode, the shortfall rule and the shift from allowances to master leases?*
  They are not set in this proposal. The reserve line for the shortfall rule is 2% of GDP; the employment line for shock mode and the vacancy line for master leases are left to the statute. *Open risk.*

---

## 8. Sources

**This project's documents.**

- [report.md](report.md): the research report, with the dignified-life budgets by household type, the evidence for each policy and the full costing.
- [model/](model/README.md): the behavioral cost model on Census CPS ASEC microdata, with its published outputs ([results.json](model/results.json), [output.txt](model/output.txt), [tables.txt](model/tables.txt)).
- [charts/](charts/): the charts in this proposal and the script that builds them.

**Stress tests.** Two independent stress tests challenged this proposal. Each ran for at most three rounds. In each round a critic raised the strongest counterarguments it could find and judged the previous answers; a defender answered each with a fix, a rebuttal or an honest concession. The objections in this proposal draw on both logs. The constitutional question in N10 was not raised in either test.

| Stress test | Agents | Counterarguments | Resolved | Accepted limitations | Log |
|---|---|---|---|---|---|
| First | Claude Opus 5.5 | 14 | 11 | 3 | [debate/debate-log.md](debate/debate-log.md) |
| Second | Claude Fable 5.2 | 14 (13 issues) | 8 | 5 | [debate-fable/debate-log.md](debate-fable/debate-log.md) |

**External sources cited in this proposal.**

- [United For ALICE](https://unitedforalice.org/national-overview)
- [Census](https://www.census.gov/library/publications/2026/demo/p60-291.html)
- [NLIHC](https://nlihc.org/news/nlihc-releases-gap-2026-shortage-affordable-homes)
- [Fack](https://ideas.repec.org/p/hal/journl/hal-00813573.html)
- [National Disability Institute](https://www.nationaldisabilityinstitute.org/wp-content/uploads/2020/10/extra-costs-living-with-disability-brief.pdf)
- [OMB, federal paperwork burden in FY2023 (Information Collection Budget, Appendix C)](https://bidenwhitehouse.archives.gov/wp-content/uploads/2024/10/FINAL_REV_2023-ICB-Appendix-C-FY-2023-Paperwork-Burden-Accounting.pdf)
- [KFF, Medicaid enrollment and unwinding tracker](https://www.kff.org/medicaid/medicaid-enrollment-and-unwinding-tracker/)
- [Prime Minister of Australia (2023), final report of the Royal Commission into the Robodebt Scheme](https://www.pm.gov.au/media/final-report-royal-commission-robodebt-scheme)
- [CMS (2023), coverage for half a million children and families to be reinstated](https://www.cms.gov/newsroom/press-releases/coverage-half-million-children-families-will-be-reinstated-thanks-hhs-swift-action)
- [Goldberg v. Kelly (1970)](https://www.law.cornell.edu/supremecourt/text/397/254)
- [OMB M-25-21 (2025), federal use of AI: innovation, governance and public trust](https://www.whitehouse.gov/wp-content/uploads/2025/02/M-25-21-Accelerating-Federal-Use-of-AI-through-Innovation-Governance-and-Public-Trust.pdf)
- [TIGTA (2016), unauthorized access through the IRS Get Transcript application](https://www.oversight.gov/sites/default/files/oig-reports/201620082fr.pdf)
- [Auditor General of Canada](https://www.canada.ca/en/auditor-general/our-work/audit-reports/parl-oag-202212-10-e.html)
- [FNS, SNAP State Activity Report, FY2023](https://fns-prod.azureedge.us/sites/default/files/resource-files/snap-sar-fy23.pdf)
- [MACPAC, Medicaid administrative spending by state and category, FY2023 (Exhibit 31)](https://macpac.gov/wp-content/uploads/2024/12/EXHIBIT-31.-Total-Medicaid-Administrative-Spending-by-State-and-Category-FY-2023.pdf)
- [HUD (2015), Housing Choice Voucher Program Administrative Fee Study, executive summary](https://www.huduser.gov/publications/pdf/AdminFeeStudy2015ExecSummary.pdf)
- [GAO-13-151 (2012), IRS enforcement: cost and revenue per case](https://www.gao.gov/assets/d13151.pdf)
- [Rigsrevisionen, report 9/2015 on the savings from mandatory Digital Post](https://cdn.rigsrevisionen.dk/rigsrevisionen/Media/7/1/9-2015.pdf)
- [NAO (2024), progress in implementing Universal Credit](https://www.nao.org.uk/wp-content/uploads/2024/02/progress-in-implementing-universal-credit-report.pdf)
- [Federal Register (2024), CMS Medicaid and CHIP eligibility and enrollment rule](https://www.govinfo.gov/content/pkg/FR-2024-04-02/html/2024-06566.htm)
- [Census](https://census.gov/library/stories/2025/09/20-years-housing.html)
- [GOV.UK](https://www.gov.uk/support-for-mortgage-interest/what-youll-get)
- [SGB II § 22, housing and heating costs in Germany's basic income support](https://www.gesetze-im-internet.de/sgb_2/__22.html)
- [Housing Benefit Regulations 2006, reg. 13ZA, 13-week protection](https://www.legislation.gov.uk/uksi/2006/213/regulation/13ZA)
- [49 CFR 24.301, moving costs under the Uniform Relocation Act](https://www.law.cornell.edu/cfr/text/49/24.301)
- [FHWA fixed residential moving cost schedule (Federal Register, 2021)](https://www.govinfo.gov/content/pkg/FR-2021-07-27/html/2021-15930.htm)
- [mygov.scot, Home Owners' Support Fund (Mortgage to Rent)](https://www.mygov.scot/home-owners-support-fund/)
- [Desmond & Gershenson (2016), housing and employment insecurity among the working poor](https://collaborate.princeton.edu/en/publications/housing-and-employment-insecurity-among-the-working-poor/)
- [FRED rent](https://fred.stlouisfed.org/series/CUUR0000SEHA)
- [FRED less shelter](https://fred.stlouisfed.org/series/CUUR0000SA0L2)
- [FRED GDP](https://fred.stlouisfed.org/series/GDP)
- [FRED employment](https://fred.stlouisfed.org/series/CE16OV)
- [Eriksen & Rosenthal](https://ideas.repec.org/a/eee/pubeco/v94y2010i11-12p953-966.html)
- [Boverket, the Million Programme](https://www.boverket.se/sv/samhallsplanering/stadsutveckling/miljonprogrammet/)
- [Carmona, A Housing Design Audit for England (summary)](https://matthew-carmona.com/2020/01/21/68-a-housing-design-audit-for-england/)
- [CPRE, Housing design audit for England (2020)](https://www.cpre.org.uk/resources/housing-design-audit-2020/)
- [Terner Center, lessons from Swedish builder Lindbäcks](https://ternercenter.berkeley.edu/research-and-policy/scaling-off-site-production-in-the-united-states-lessons-learned-from-swedish-leader-lindbacks/)
- [Ahlfeldt & Holman (2018), Distinctively different: distinctive design and house prices](https://researchonline.lse.ac.uk/id/eprint/66241/)
- [URBACT, Vienna's housing developers' competition](https://urbact.eu/good-practices/housing-developers-competition)
- [Knight Frank in Living with Beauty (UK government, 2020)](https://assets.publishing.service.gov.uk/media/5e3191a9ed915d0938933263/Living_with_beauty_BBBBC_report.pdf)
- [WIFO (2023), the price-dampening effect of non-profit housing in Austria](https://www.wifo.ac.at/wp-content/uploads/upload-2157/rb_2023_006_.pdf)
- [Diamond & McQuade, who wants affordable housing in their backyard?](https://www.nber.org/papers/w22204)
- [European Commission, state-aid decision on Dutch housing associations](https://ec.europa.eu/competition/state_aid/cases/197757/197757_1155868_173_2.pdf)
- [NMHC (2025), social housing is not the answer](https://www.nmhc.org/news/newsletters/Apartment-Wire/2025/august-issue-profit-is-not-the-problem-social-housing-is-not-the-answer-to-americas-housing-crisis)
- [wohnfonds_wien (2018), the developers' competition](https://www.wohnfonds.wien.at/media/Website%20PDF-INFO%20Downloads/English%20Information/developers_competition_web_2018.pdf)
- [MHCLG, Right to Buy sales and replacements, England, 2025–26](https://www.gov.uk/government/statistics/right-to-buy-sales-and-replacements-england-2025-to-2026/right-to-buy-sales-and-replacements-england-april-2025-to-march-2026)
- [London Assembly (2019), Right to Buy homes let privately](https://www.london.gov.uk/press-releases/assembly/tom-copley/right-to-buy-wrong-for-london)
- [MHCLG, live tables on social housing sales](https://www.gov.uk/government/statistical-data-sets/live-tables-on-social-housing-sales)
- [Bundestag Drucksache 21/7212 (2026), social rented homes leaving their terms](https://dserver.bundestag.de/btd/21/072/2107212.pdf)
- [Berlin Senate (2021), purchase of about 14,750 flats](https://www.berlin.de/sen/finanzen/presse/pressemitteilungen/pressemitteilung.1127587.php)
- [Housing Europe (2026), social housing in Sweden](https://www.housingeurope.eu/wp-content/uploads/2026/06/sweden.pdf)
- [Austrian Limited-Profit Housing Act (WGG)](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011509)
- [KFF](https://www.kff.org/health-costs/2025-employer-health-benefits-survey/)
- [KFF](https://www.kff.org/medicaid/issue-brief/a-look-at-waiting-lists-for-medicaid-home-and-community-based-services-from-2016-to-2025/)
- [KFF](https://www.kff.org/medicaid/status-of-state-medicaid-expansion-decisions/)
- [NRMP, 2026 Main Residency Match results and data](https://www.nrmp.org/wp-content/uploads/2026/05/Main_Match_Results_and_Data-2026.pdf)
- [AAMC, the length of residency training](https://www.aamc.org/media/33456/download)
- [FSMB census of licensed physicians (Journal of Medical Regulation)](https://www.jmronline.org/content/111/2/7)
- [CRS R44970 (2025), the National Health Service Corps](https://www.congress.gov/crs_external_products/R/PDF/R44970/R44970.16.pdf)
- [MACPAC, physician acceptance of new Medicaid patients](https://www.macpac.gov/wp-content/uploads/2021/06/Physician-Acceptance-of-New-Medicaid-Patients-Findings-from-the-National-Electronic-Health-Records-Survey.pdf)
- [Niskanen Center (2025), licensing pathways for international doctors](https://www.niskanencenter.org/wp-content/uploads/2025/12/Implementing-new-licensing-pathways-that-work-for-international-doctors-and-American-patients.pdf)
- [S. 2439, Resident Physician Shortage Reduction Act](https://www.congress.gov/119/bills/s2439/BILLS-119s2439is.htm)
- [GAO-26-107686, Medicare graduate medical education payments](https://files.gao.gov/reports/GAO-26-107686/index.html)
- [HRSA, National Health Service Corps FY2025 fact sheet](https://data.hrsa.gov/api/factsheet/1/00/2025)
- [BLS](https://www.bls.gov/ooh/personal-care-and-service/childcare-workers.htm)
- [BLS](https://www.bls.gov/ooh/healthcare/home-health-aides-and-personal-care-aides.htm)
- [Medina v. Planned Parenthood South Atlantic](https://www.supremecourt.gov/opinions/24pdf/23-1275_e2pg.pdf)
- [2 U.S.C. 644](https://www.law.cornell.edu/uscode/text/2/644)
- [BEA](https://www.bea.gov/research/papers/2015/new-estimates-value-land-united-states)
- [FRED](https://fred.stlouisfed.org/series/HOOREVLMHMV)
- [Hamilton Project](https://www.hamiltonproject.org/publication/policy-proposal/leveling-the-playing-field-between-inherited-income-and-income-from-work-through-an-inheritance-tax/)
- [CRS](https://www.everycrsreport.com/reports/R41873.html)
- [Treasury OTA](https://home.treasury.gov/system/files/131/wp-111.pdf)
- [Saez & Zucman](https://eml.berkeley.edu/~saez/saez-zucman-wealthtax-warren-feb21.pdf)
- [FRED](https://fred.stlouisfed.org/series/FCTAX)
- [Moore v. United States](https://www.supremecourt.gov/opinions/23pdf/22-800_jg6o.pdf)
- [CRFB on CBO](https://www.crfb.org/blogs/cbos-revenue-savings-options)
- [Federal Reserve](https://www.federalreserve.gov/econres/notes/feds-notes/fiscal-policy-and-excess-inflation-during-covid-19-a-cross-country-view-20220715.html)
- [Aghion, Jones & Jones, Artificial Intelligence and Economic Growth](https://www.nber.org/papers/w23928)
- [Korinek & Suh, Scenarios for the Transition to AGI](https://www.nber.org/papers/w32255)
- [IMF (2012), Fiscal Regimes for Extractive Industries](https://www.imf.org/external/np/pp/eng/2012/081512.pdf)
- [Norwegian Petroleum, the petroleum tax](https://www.norskpetroleum.no/en/economy/petroleum-tax/)
- [CRS R48559 (2025), spectrum provisions in H.R. 1](https://www.everycrsreport.com/files/2025-06-04_R48559_15f8deb85b562c19078516fc52d2982ebb75fdac.html)
- [Norges Bank Investment Management, about the fund](https://www.nbim.no/en/the-fund/about-the-fund/)
