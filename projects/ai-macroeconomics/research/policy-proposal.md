# The abundance dividend: a policy package for an AI economy

Policy proposal, December 2026.

This document gives the final proposal only. The evidence review, the cross-check with Gemini's report, and the earlier drafts are in [abundance-dividend-report.md](abundance-dividend-report.md). The stress test of this proposal is in [debate/debate-log.md](debate/debate-log.md).

---

## 1. Problem assessment

### 1.1 AI separates production from wages

AI and robots can raise output while lowering the share of income that goes to work.

- **Theory.** Automation replaces tasks people did. Wages hold up only if new tasks for people appear as fast as old ones are automated ([Acemoglu & Restrepo, 2019](https://dspace.mit.edu/handle/1721.1/128829)). If machines can eventually do every task, wages fall toward the cost of the machine that replaces the worker ([Korinek & Suh, 2024](https://www.nber.org/papers/w32255)).
- **The trend is already there.** The global labor share of income has fallen since the early 1980s, about half of it because capital goods got cheaper ([Karabarbounis & Neiman, 2014](https://www.nber.org/papers/w19136)).
- **Scenarios to 2030.** In the Anthropic Institute's scenarios, US GDP ends 1.6%, 8.3% or 32.4% above a no-AI path. In the extreme scenario, labor's share of national income falls from about 60% to 45% ([Anthropic, 2026](https://www.anthropic.com/institute/econ-scenarios)).

![Bar chart: US labor share in 2030 is about 60% with no AI, 59.4% in the modest scenario, 56.1% in the substantial scenario and 45.2% in the extreme scenario.](charts/ai-scenarios-labor-share.svg)

- **So far, the effect is small but visible.** No economy-wide displacement shows up yet ([Yale Budget Lab](https://budgetlab.yale.edu/research/evaluating-impact-ai-labor-market-current-state-affairs)). Employment of 22-to-25-year-olds in the most AI-exposed jobs is about 19% below their peers' ([Brynjolfsson, Chandar & Chen](https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine/)).

**Problem 1:** if income still comes mainly from wages, people lose their claim on output even as output grows.

### 1.2 Cheaper production does not automatically mean cheaper goods

- US markups rose from about 21% to 61% above marginal cost between 1980 and 2016 ([De Loecker, Eeckhout & Unger](https://www.nber.org/papers/w23687)).
- Pure profits rose by about 13.5 points of US corporate value added since the early 1980s ([Barkai, 2020](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463)), though part of this may be mismeasured capital costs ([Karabarbounis & Neiman, 2019](https://www.nber.org/papers/w24404)).
- In consumer goods, recent markup growth came from costs falling while prices stayed put ([Döpper et al., 2025](https://www.nber.org/papers/w32739)).
- Where markets are competitive, savings do reach buyers. With six or more generic makers, drug prices fall more than 95% below the brand price ([FDA](https://www.fda.gov/media/133509/download)).

**Problem 2:** AI is concentrated in chips, frontier models and cloud, so its cost savings may become profit instead of lower prices.

### 1.3 Gains leak to what AI cannot make more of

- As goods get cheaper, spending and wealth shift toward what stays scarce: land, energy and grid capacity, minerals, and human care ([Aghion, Jones & Jones](https://www.nber.org/papers/w23928); [Baumol](https://yalebooks.yale.edu/book/9780300198157/)).
- About 80% of the rise in house prices since World War II comes from land, not buildings ([Knoll, Schularick & Steger, 2017](https://econpapers.repec.org/RePEc:aea:aecrev:v:107:y:2017:i:2:p:331-53)).

**Problem 3:** unless scarcity is priced and taxed, extra income for citizens ends up as higher rents for owners of scarce assets.

### 1.4 The obvious tools do not work on their own

- **Inflation does not tax hoarders.** It falls on cash savers, bondholders, retirees and low-income households, while owners of land and shares are largely protected ([Doepke & Schneider](https://faculty.wcas.northwestern.edu/mdo738/research/Doepke_Schneider_JPE_06.pdf); [Pallotti et al.](https://www.nber.org/papers/w31896)).

![Bar chart: euro area welfare losses from the 2021–23 inflation, as a share of three years' income: France 3%, Spain 3%, Germany 7%, Italy 9%, retirees up to 14%.](charts/inflation-incidence.svg)

- **Deflation hurts debtors.** If prices fall while a displaced worker's wage falls, fixed debts grow in real terms. US households owe $19.1 trillion, including $13.4 trillion in mortgages ([New York Fed, 2026](https://www.newyorkfed.org/newsevents/news/research/2026/20261110)).
- **Printing money cannot fund a full income.** A $12,000-a-year dividend for every US adult costs about 9.6% of GDP. Money that pays no interest can fund under 1% of GDP a year at normal growth ([section 3.1](#31-p1-citizen-dividend)).
- **Transfers into a supply bottleneck cause inflation.** US pandemic stimulus added about 2.5 points to inflation ([FEDS Notes, 2022](https://www.federalreserve.gov/econres/notes/feds-notes/fiscal-policy-and-excess-inflation-during-covid-19-a-cross-country-view-20220715.html)).

**Problem 4:** a single tool asked to fund citizens, punish hoarders and manage prices at once fails at all three.

### 1.5 What the package must do

1. Give every citizen a growing claim on output that does not depend on wages.
2. Turn AI's cost savings into lower prices, not wider margins.
3. Stop the gains leaking into land and other scarce assets.
4. Do this without regressive inflation or deflation, and with one instrument for each goal.
5. Cost little if displacement stays mild, and scale up automatically if it accelerates.

---

## 2. The policy package

### 2.1 Overview

| # | Policy | What it does | Role in the system |
|---|---|---|---|
| P1 | **Citizen dividend** | An equal payment to every citizen, funded by an abundance account of rent, scarcity and fund revenue, plus a small money-financed top-up set by an independent board | Distribution, demand, timing |
| P2 | **Citizen wealth fund** | Builds citizen ownership through a fixed 1% yearly levy of non-voting shares; pays into the account | Long-run funding through ownership |
| P3 | **Rent tax on corporate profits** | Taxes profit above an allowance of half the normal return; domestic groups taxed on worldwide profit | Main funding source; reports excess profits to P4 |
| P4 | **Competition and public options** | Antitrust for AI bottlenecks, price caps, public compute, advance market commitments, patent buyouts | Makes cost savings reach prices |
| P5 | **Scarcity capture** | Land value tax, land-gain tax, resource rent taxes, self-assessed licences, fee-and-dividend charges | Stops gains leaking into rents; funds the account |
| P6 | **Bottleneck supply build-out** | Zoning reform, fast permitting for power and grid, flexible data-center connections, mineral recycling | Shrinks scarcity |
| P7 | **Tax neutrality and stage-aware taxes** | No tax bias toward automation; employer payroll taxes move onto consumption; temporary robot tax; capital take if AI capital dominates | Keeps the tax base working through every stage |
| P8 | **Transition support** | Voluntary job guarantee in care and civic work; retraining; wage insurance | Bridges the years before P1 and P2 scale |
| P9 | **Guardrails** | Limits on the board, a 1–3% inflation band, a necessities price index, constitutional protection, international rules | Keeps the system credible |

### 2.2 How the pieces fit

```text
                 ┌─────────────────────────────────────────────┐
                 │  P9 Independent Dividend Board              │
                 │  target: income path, inflation band 1–3%   │
                 └──────────────┬──────────────────────────────┘
                                │ sets the money top-up each quarter
                                ▼
 money top-up ──────────► P1 CITIZEN DIVIDEND ──► households spend ──► firms compete
                                ▲  (equal payment)                           │
 ABUNDANCE ACCOUNT ─────────────┘                                            │ P4 competition:
   ├─ P3 rent tax ──── excess-profit reports ──► P4                          │ cost savings
   ├─ P2 fund payout (fixed 1% share levy)                                   ▼ become lower prices
   └─ P5 scarcity capture (resources, licences, land gains) ◄── P6 supply build-out
            P7 tax neutrality and stage-aware taxes · P8 transition support
```

1. AI lowers production costs. P4 makes those savings show up as lower prices. P3 takes a large share of the remaining rent and flags markets with persistent excess returns for P4.
2. The abundance account pays every citizen an equal share. Its sources are capital and scarcity income, so it grows as labor's share falls, with no new vote. A reserve absorbs year-to-year swings.
3. The board adds a money-financed top-up only to keep nominal income on its path. It alone controls inflation.
4. P5 and P6 stop the extra spending from raising rents on land and other bottlenecks.
5. Goods get cheaper relative to incomes, so purchasing power rises.

![Bar chart: from December 1997 to August 2015, PCs fell 96%, TVs 94%, software 63%, audio equipment 60% and photographic equipment 59%, while all-items CPI rose 47.7% and cable and satellite TV rose 80%.](charts/relative-prices.svg)

The overall price level rises slowly, near 2% a year, while AI-made goods fall in price relative to everything else. In 1997–2015, PCs and TVs fell more than 90% while overall prices rose 48% ([BLS](https://www.bls.gov/opub/ted/2015/long-term-price-trends-for-computers-tvs-and-related-items.htm)).

### 2.3 Rollout and triggers

| Phase | Trigger | Actions |
|---|---|---|
| **0: Build** (now) | None | Pass the dividend law with a small floor from the general budget. Set up the board, the account, its reserve and trend panel. Start the 1% share levy. Begin moving property taxes onto land and fix the land-gain base year. Introduce the rent tax (illustrative rate 50%). Start the supply build-out. |
| **1: Scale** | Labor share or prime-age employment falls below a set threshold | The account grows on its own as capital income rises. The legislature may raise the rent-tax rate above 50%. Employer payroll taxes start moving onto consumption. The temporary robot tax and transition support run. |
| **2: Ownership** | The wealth fund reaches a set share of national capital | The fund's payout becomes a main source of the account. The share levy may stop. |
| **3: Autonomous capital** | AI systems reinvest most of their own output; labor share far below today's | A yearly take of about 4% of AI capital flows into the account. |

### 2.4 Funding by phase

Illustrative, as a share of GDP, for the extreme scenario. Each 1% of GDP pays about $1,250 per US adult at today's GDP.

| Source | Phase 0 (now) | Phase 1 (about 2030) | Phase 2 (about 20 years in) |
|---|---|---|---|
| P2 fund payout | 0% | 0.3% | 1.2% |
| P3 rent tax above today's yield | 0% | 1.8–3.1% | 1.8–3.1% |
| P5 land-gain tax | 0% | 0.2% | 0.6% |
| **Total** | **floor only** | **about 2.3–3.6%** | **about 3.6–4.9%** |
| **Per adult, at today's GDP** | **small** | **about $2,900–4,500** | **about $4,500–6,100** |

Key inputs:

| Input | Value | Source |
|---|---|---|
| Rise in capital's share | 15 points of national income, or 12.6 points of GDP (national income is 84% of GDP) | [Anthropic](https://www.anthropic.com/institute/econ-scenarios); [FRED](https://fred.stlouisfed.org/series/A032RC1A027NBEA), [FRED](https://fred.stlouisfed.org/series/GDPA) |
| Share of that rise that is rent | None (low case) to half (high case) | [Barkai](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463); [Karabarbounis & Neiman](https://www.nber.org/papers/w24404) |
| P3 revenue rate | 50% of rent; 25% of normal-return income at today's 5% return (the marginal rate on new capital is about 33%), cut 19% for lower investment and the P6 carve-out | Section 3.3; [Chirinko, Fazzari & Meyer](https://econpapers.repec.org/RePEc:eee:pubeco:v:74:y:1999:i:1:p:53-80) |
| Profit shifting | Base cut 30% (reported profit falls ~1% per point of rate gap; rate rises 29 points) | [Beer, de Mooij & Liu](https://econpapers.repec.org/RePEc:bla:jecsur:v:34:y:2020:i:3:p:660-688) |
| Wealth fund | 1% levy on $72 trillion of equity; equity stays at 2.2× GDP; 3% payout | [Fed Z.1](https://www.federalreserve.gov/releases/z1/20260319/html/l224.htm); [Norges Bank](https://www.norges-bank.no/en/news-events/publications/Annual-Report/2025-annual-report/web-report-2025-annual-report/) |
| Land-gain tax | 2% a year on gains above the base year, counted before owner-occupier deferral; land values up 15% by Phase 1, 40% by Phase 2 | [BEA](https://www.bea.gov/research/papers/2015/new-estimates-value-land-united-states) ($23 trillion) |
| Not counted | Board top-up, resource rents, licence fees, revenue-neutral tax swaps, worldwide coverage of domestic groups | — |

How each row is computed:
- **P3:** 12.6 points × (rent share × 50% + the rest × 25% × 0.81) × 0.7. The 0.81 is 0.90 for lower investment times 0.9 for the P6 carve-out. The 0.7 removes 30% for profit shifting.
- **P2:** 3% payout × the fund's share of equity (1 − 0.99^years) × equity of 2.2× GDP.
- **Land-gain tax:** 2% × $23 trillion of land × a gain of 15% or 40%, as a share of GDP, before owner-occupiers defer.

What this shows:
- The account replaces about a fifth to two-fifths of the labor income lost in the extreme scenario. A full $12,000 dividend needs higher rates, Phase 3's capital take or a larger fund.
- It holds up if P4 competes rents away, because P3 also taxes the normal return. That is the low end of the P3 row.
- In the modest scenario, capital's share rises by under 1 point, so the dividend stays near its floor and costs little.

---

## 3. Reasoning for each policy

Each subsection gives the design, the reasons and evidence, the alternatives rejected, and the main risks.

### 3.1 P1: Citizen dividend

**Design.**

| Element | Rule |
|---|---|
| Payment | Equal for every citizen |
| Abundance account sources | P3 revenue above today's corporate-tax yield; P2's payout; P5's land-gain revenue and the rest of its resource and licence revenue (a fixed share goes to P2); P7's capital take in Phase 3 |
| Payout | The year's trend inflow, estimated by an independent expert panel |
| Reserve | Takes inflows above trend and covers shortfalls; capped at one year's payout; may borrow up to one more year's payout from the Treasury |
| Money-financed top-up | Set quarterly by an independent board, like a central bank's rate committee; never repaid, earns no interest |
| Board target | Nominal income per citizen grows at trend real growth plus 2% |
| Inflation band | Core inflation, at constant tax rates, of 1–3%; the top-up pauses above it |
| Board limits | May fund only the top-up, never other spending or state companies |
| Optional | A 1–3% negative rate on large idle cash balances in slumps, above a generous household exemption |

**Why.**
- It answers Problem 1: citizens get a claim on output that does not depend on wages.
- The funding grows with the problem. When labor's share falls, capital income rises by the same amount, and P3 taxes both its rent and its normal return.
- Paying the trend, with a reserve, keeps profit swings out of the dividend. US corporate tax receipts fell 54.6% in fiscal 2009 ([Treasury](https://fiscal.treasury.gov/files/reports-statements/combined-statement/cs2009/receipt.pdf)). Chile's budget rule uses independent panels to estimate trends in the same way ([Frankel, 2011](https://www.nber.org/papers/w16945)).
- Money-financed transfers raise demand more than debt-financed ones ([Galí, 2020](https://crei.cat/wp-content/uploads/2020/10/gali_jme2020-1.pdf); [Buiter, 2014](https://cepr.org/publications/dp9998)), so money is the right tool for the stabilizing top-up.
- Measuring the band at constant tax rates, as Eurostat's HICP-CT does ([Eurostat](https://ec.europa.eu/eurostat/statistics-explained/index.php/HICP_at_constant_tax_rates)), stops a one-time VAT change from switching off the top-up.

**Why not the alternatives.**
- *Inflation to punish hoarders:* it hits savers and the poor, not owners of land and shares (section 1.4).
- *A deflation target:* falling prices raise the real burden of fixed debts as displaced workers' wages fall. Evidence that deflation is benign ([Bordo, Landon Lane & Redish](https://www.nber.org/papers/w10329); [Atkeson & Kehoe](https://minneapolisfed.org/research/staff-reports/deflation-and-depression-is-there-an-empirical-link)) comes mostly from mild episodes in which incomes held.
- *Sizing the dividend to aggregate income:* in the extreme scenario total income rises while labor income stays flat, so the dividend would shrink when it is most needed.
- *Money creation as the main funding source:* its capacity is small, and currency seigniorage already reaches the Treasury ([Federal Reserve, 2026](https://www.federalreserve.gov/publications/files/balance_sheet_developments_report_202611.pdf)).

| Money base | % of GDP | Capacity at 3% growth | At 10% | At 15% |
|---|---|---|---|---|
| Currency (pays no interest) | 7.6% | 0.4% of GDP | 0.9% | 1.3% |
| Monetary base (reserves earn 3.90%) | 16.5% | 0.8% | 2.0% | 2.8% |
| Sovereign money (upper bound, needs a 100%-reserve reform) | 71% | 3.6% | 8.5% | 12.1% |

![Line chart: money-creation capacity at 2% inflation rises with real growth. Currency reaches 1.3% of GDP and the monetary base 2.8% at 15% growth. Sovereign money reaches 12.1% and passes the 9.6% cost of a $12,000 adult dividend at about 11.5% growth.](charts/seigniorage-capacity.svg)

Capacity is roughly money base × (real growth + 2% target inflation), using FRED data and Q3 2026 GDP of $33.06 trillion.

**Main risks.**
- Political capture of money creation, the pattern behind every hyperinflation ([Fischer, Sahay & Végh](https://www.nber.org/papers/w8930)). P9's legal limits address it.
- The dividend stays well below a full income for years ([section 2.4](#24-funding-by-phase)).
- The panel may misjudge the trend during a fast AI surge, and a long slump can exhaust the reserve and Treasury loan.

### 3.2 P2: Citizen wealth fund

**Design.**
- A public fund, run passively by an independent manager like Norway's, holding diversified non-voting shares at home and abroad.
- **Share levy:** each year, every large company issues the fund new non-voting shares equal to 1% of its shares outstanding. It covers domestic companies and local subsidiaries of foreign groups, listed or private, with size measured on the consolidated group. It is framed as an excise on doing business in corporate form.
- **Other inflow:** a fixed share of P5's resource and licence revenue, used to buy foreign shares.
- **Shareholder protection:** equal economic rights with common shares, anti-dilution and tag-along rights, and a veto over related-party deals with controlling holders.
- **Payout:** 3% of the fund's value a year into the abundance account, under a payout rule protected by the constitution, as Alaska's is.

**Why.**
- If labor's share keeps falling, income has to come from owning capital. The fund makes citizens part-owners.
- Both models work. Alaska's dividend has paid out since 1982 with no drop in overall employment ([Jones & Marinescu](https://www.aeaweb.org/doi/10.1257/pol.20190299)), at a value-for-money ratio (MVPF) of 0.92 ([Hendren & Sprung-Keyser](https://par.nsf.gov/servlets/purl/10237586)). Norway's fund spends about 3% of its value a year and keeps its real value ([Norges Bank](https://www.norges-bank.no/en/news-events/publications/Annual-Report/2025-annual-report/web-report-2025-annual-report/)).
- Paying in shares avoids valuing private firms and forcing them to raise cash ([Altman](https://moores.samaltman.com/); [Piketty, Saez & Zucman, 2023](http://piketty.pse.ens.fr/files/PikettySaezZucman2023RKT.pdf)).
- The levy works like a 1% yearly tax on equity, paid in kind. It falls on the company, so shareholders cannot escape it by emigrating or by taking the firm private.
- The US Supreme Court upheld the 1909 corporation tax as an excise on doing business in corporate form ([Flint v. Stone Tracy Co., 1911](https://supreme.justia.com/cases/federal/us/220/107/)).

**Why not the alternatives.**
- *A one-time seizure of AI firms' shares* misses future winners and invites legal battles.
- *Voting stakes* invite political meddling in companies.
- *A broad annual wealth tax* faces avoidance and migration: a 1-point rise in the top rate cuts the number of wealthy taxpayers by about 2% ([Jakobsen, Kleven et al., 2026](https://researchonline.lse.ac.uk/id/eprint/130959)).
- *A levy that rises as labor's share falls* would raise the reward for exit just when the fund matters most.

**Main risks.**
- The fund builds slowly: about 10% of equity after 10 years, with a payout under 1% of GDP.
- Firms may stay under the size threshold, redomicile, or swap equity for debt.
- The US Supreme Court has not decided whether Congress may tax holdings without realization ([Moore v. United States, 2024](https://www.supremecourt.gov/opinions/23pdf/22-800_jg6o.pdf)).

### 3.3 P3: Rent tax on corporate profits

**Design.**

| Element | Rule |
|---|---|
| Base | Profit above an allowance for capital, whether financed by debt or equity |
| Rate | 50% (illustrative) |
| Allowance | Half the normal return, permanently. Full allowance for P6 assets: power generation, transmission and grid, new housing |
| Resulting marginal tax | About 33% on new capital; 50% on rent |
| Losses | Carried forward with interest |
| Domestic groups | Taxed on worldwide consolidated profit; foreign affiliates included each year, with credit for foreign tax |
| Who is domestic | Parent incorporated here, or central management and control here ([HMRC test](https://www.gov.uk/hmrc-internal-manuals/international-manual/intm120060)), or majority-owned by residents at any time while private. A group stays domestic until it pays an exit charge on accrued gains |
| Foreign groups | Local affiliates' profit, under existing source rules |
| Treaty partners | May instead allocate global profit by sales |
| Revenue | Revenue above today's corporate-tax yield, as a share of GDP, goes to the abundance account |
| Reporting | Persistent excess returns in a market trigger a P4 market study |

**Why.**
- A tax on rent does not change a monopolist's best price, so lower prices are P4's job. P3 gives much of the rent to citizens and measures it. Competition authorities already compare profits with the cost of capital as evidence of weak competition ([UK Competition Commission, CC3](https://assets.publishing.service.gov.uk/media/5a7c1b7340f0b645ba3c6bcc/cc3_revised.pdf)).
- It taxes both parts of capital income: rent at 50% and the normal return at a lower rate. So revenue continues if competition turns rent into normal returns.
- It removes today's tax bias toward automation. US labor is taxed above 28.5%, against about 5% on equipment and software. The optimum Acemoglu, Manera & Restrepo find taxes capital at about 22% and labor at about 9% ([Brookings summary](https://www.brookings.edu/articles/does-the-u-s-tax-code-favor-automation/)). P3 and P7 move both rates in that direction.
- Worldwide consolidation removes the gain from booking a domestic group's profit in a haven, where close to 40% of multinational profit goes ([Tørsløv, Wier & Zucman](https://www.nber.org/papers/w24701)). For the US, it also reaches frontier AI firms' rent on foreign sales. The residence test looks past incorporation because firms inverted to escape the pre-2017 US worldwide system ([CRS](https://sgp.fas.org/crs/misc/R43568.pdf)).
- Rent taxes work in practice. The IMF estimates a 10% excess-profit tax would raise global corporate tax revenue by 16% ([IMF WP/22/187](https://www.imf.org/en/Publications/WP/Issues/2022/09/16/Excess-Profit-Taxes-Historical-Perspective-and-Contemporary-Relevance-523550)). Norway taxes petroleum rent at a 78% marginal rate ([Norsk Petroleum](https://norskpetroleum.no/en/economy/petroleum-tax)).

**Why not the alternatives.**
- *Paying investors a bonus for each price cut:* firms could cut quality, shrink packages, or claim credit for price falls they did not cause.
- *Temporary windfall taxes:* firms expect them to recur, which deters investment.
- *A full allowance:* the pure rent tax of the [Mirrlees Review](https://www.ifs.org.uk/sites/default/files/output_url_files/bond_mirrlees_review_jacquemin.pdf) sets the marginal tax on robots and software to zero while labor pays far more.
- *A destination-based cash-flow tax:* it stops most profit shifting ([Auerbach, Devereux, Keen & Vella, 2017](https://eml.berkeley.edu/~auerbach/A04_Vella.pdf)), but it exempts the normal return, gives up tax on home firms' foreign sales, and its border adjustment invites trade disputes.

**Main risks.**
- Setting the normal-return benchmark. Use a published, risk-adjusted rate.
- Foreign groups' local affiliates can still shift profit, and firms founded, funded and managed abroad stay outside worldwide coverage. Section 2.4 cuts the base by 30% and counts nothing for worldwide coverage.
- It raises the marginal tax on new equipment from near zero, under permanent 100% bonus depreciation ([IRS](https://www.irs.gov/node/154111)), to about 33%. That lowers investment and, over time, wages: CBO assigns about a quarter of corporate tax to labor ([CBO](https://www.cbo.gov/publication/43373)), and the OECD ranks corporate taxes as the most harmful to growth ([OECD WP 620](https://www.oecd.org/economics/taxation-and-economic-growth_241216205486)).

### 3.4 P4: Competition and public options

**Design.**
- **Antitrust** for AI bottlenecks (chips, cloud, frontier models): merger control, interoperability and data portability, and limits on exclusive cloud deals.
- **Market studies** triggered by P3's reports of persistent excess profits.
- **Price caps** (inflation minus X) for natural monopolies such as the grid and data-center interconnects, with quality standards attached.
- **Public compute** and open models.
- **Advance market commitments and patent buyouts** for breakthrough goods.

**Why.**
- Competition is the best-proven way to turn lower costs into lower prices. It is the package's main tool for Goal 2.

![Column chart: generic drug prices fall 39% below the brand price with one maker, 54% with two, 79% with four, and more than 95% with six or more.](charts/generic-competition.svg)

- Price caps let a monopoly keep savings until the next review, then pass them to customers ([Littlechild](https://www.jbs.cam.ac.uk/wp-content/uploads/2024/10/2024-eprg-littlechild-incentive-regulation.pdf)).
- The pneumococcal advance market commitment produced three vaccines and immunized more than 150 million children at a capped price ([Kremer et al.](https://www.aeaweb.org/doi/10.1257/pandp.20201017)).
- Patent buyouts pay inventors a lump sum and put the invention in the public domain, removing the monopoly price ([Kremer, 1998](http://www.cptech.org/ip/health/prizefund/files/kremer-buyouts.pdf)).

**Main risk.** Weak enforcement and regulatory capture. Benchmark price caps against comparable firms' costs (yardstick competition, [Shleifer](https://ideas.repec.org/a/rje/randje/v16y1985iautumnp319-327.html)).

### 3.5 P5: Scarcity capture

**Design.**
- Move property taxes onto land value, phased in over years. This swap is revenue-neutral.
- A land-gain tax: a yearly tax on land value above its base-year level, indexed to inflation. Today's land wealth is not taxed; future gains are. Owner-occupiers may defer it until sale or inheritance.
- Resource rent taxes on energy, minerals and water.
- Self-assessed (Harberger) licences for spectrum, orbital slots and grid connections: owners declare a value, pay tax on it, and must sell at that price.
- Fee-and-dividend charges on carbon and congested resources, refunded per person.

**Why.**
- It answers Problem 3 and is the best-supported part of the package.
- Land cannot be created or moved, so a land tax does not reduce its supply. It pushes idle land into use. The OECD ranks recurrent property taxes as the least harmful to growth ([OECD WP 620](https://www.oecd.org/economics/taxation-and-economic-growth_241216205486)).
- Pennsylvania towns that taxed land more than buildings got more housing ([Banzhaf & Lavery](https://www.lincolninst.edu/app/uploads/2024/04/banzhaf-wp08sb1.pdf)).
- The land-gain tax, resource rents and licences fund the account, with the cost on owners of scarce assets.

**Why not the alternatives.**
- *Demurrage* (money that loses value if held) as the main anti-hoarding tool: it pushes savers into land and other assets.
- *Vacancy taxes alone:* they work at the margin but barely move prices ([Segú](https://ideas.repec.org/a/eee/pubeco/v185y2020ics0047272719301409.html)).
- *Harberger taxes on family homes:* forced sales of homes are too disruptive.
- *Taxing all land rent at once:* it would wipe out existing household land wealth.

**Main risk.** Land valuation and backlash after revaluations. Pittsburgh repealed its land tax after an 81% jump ([Governing](https://www.governing.com/archive/gov-land-tax.html)). Reassess often and phase changes in.

### 3.6 P6: Bottleneck supply build-out

**Design.**
- Zoning reform for housing.
- Fast permitting for power generation and transmission.
- Flexible grid connections for data centers.
- Water-efficiency standards and mineral recycling.
- The full P3 allowance for power, grid and new housing.

**Why.**
- Taxing scarcity captures rent. Expanding supply shrinks it.
- Data-center electricity use is projected to roughly double from 485 TWh in 2025 to 950 TWh in 2030 ([IEA](https://iea.org/reports/key-questions-on-energy-and-ai/executive-summary)).
- Without new supply, P1's income would bid up power and housing prices instead of buying more goods.

**Main risk.** Local opposition and long lead times. Start in Phase 0.

### 3.7 P7: Tax neutrality and stage-aware taxes

**Design.**
- No tax bias toward automation: the marginal tax on new capital is at least labor's.
  - P3's permanent half allowance puts about 33% on new capital.
  - Employer payroll taxes, 7.65% of wages below the Social Security wage base ([IRS](https://www.irs.gov/taxtopics/tc751)), move onto consumption over time. That takes labor's effective tax from above 28.5% toward about 21%, somewhat less since a VAT also falls partly on wages.
- A temporary robot tax of 5.1%, then 2.2%, then 0.6% over three decades, then zero ([Guerreiro, Rebelo & Teles](https://www.nber.org/papers/w23806)).
- Consumption taxes, through VAT or sales-tax systems, take a larger share of revenue as wage income shrinks.
- If autonomous AI capital comes to dominate, a yearly take of about 4% of that capital, paid into the abundance account ([Korinek & Lockwood](https://www.nber.org/papers/w34873)).

**Why.**
- US taxes on labor are higher than on capital, which pushes firms to automate beyond what is socially optimal. Optimal taxes could raise employment by about 4%; if they are out of reach, an extra automation tax helps ([Acemoglu, Manera & Restrepo](https://www.nber.org/papers/w27052)).
- Their optimum taxes capital about 13 points above labor. The package's end state, about 33% on new capital and about 21% on labor, has a similar gap in the same direction.
- A robot tax helps only while displaced workers cannot retrain. A permanent one slows useful adoption: after South Korea cut its automation tax credit, its industries installed about 28% fewer robots than Japan's ([ITIF](https://itif.org/publications/2026/02/09/industries-impacted-by-quasi-robot-tax-south-korea-reduced-industrial-robot-installations/)).
- Each stage of automation has a different working tax base. Consumption reaches everyone's spending. A capital take reaches value that bypasses human spending.

**Main risks.**
- Defining "robot" and "autonomous capital". Start with tax neutrality, which needs no definition.
- Labor stays taxed well above the 9% optimum, and the package names no source to cut it further.
- The half allowance is a permanent tax on ordinary investment; the P6 carve-out keeps it off the main bottlenecks.
- The payroll-to-consumption swap shifts tax from wage earners to everyone who spends. Households living on the dividend or savings get no payroll cut and lose roughly the new consumption-tax rate.

### 3.8 P8: Transition support

**Design.** A voluntary job guarantee in care, education and civic work, plus retraining and wage insurance for displaced mid-career workers.

**Why.** P1 and P2 take years to scale. Work also gives status, structure and purpose. Austria's Marienthal job guarantee improved wellbeing and cut long-term unemployment ([Kasy & Lehner](https://docs.iza.org/dp16088.pdf)).

**Main risk.** Make-work. Keep it voluntary, and focus on work that stays hard to automate.

### 3.9 P9: Guardrails

**Design.**
- **Board:** independent, top-up-only mandate, published rule, forecasts and trend-growth estimate, and a duty to pause the top-up when core inflation at constant tax rates rises above 3%.
- **Necessities price index** (housing, energy, food, care) published next to CPI. If dividends bid up a necessity, the response is supply and rent capture, not a larger dividend.
- **Constitutional protection** of the wealth fund's payout rule and of the abundance account's sources, payout rule and reserve.
- **International rules:**
  - The share levy applies only to domestic companies and local subsidiaries of foreign groups, since no country can order a foreign company to issue shares.
  - P3 allocates profit by sales only among treaty partners.
  - Foreign digital services pay the same VAT as domestic ones, collected where they are consumed ([OECD VAT/GST Guidelines](https://www.oecd.org/taxation/international-vat-gst-guidelines_9789264271401-en)). This keeps sellers on equal terms; it taxes buyers, not foreign firms' rent.

**Why.**
- Every hyperinflation followed loss of control over money creation.
- Canada's carbon rebate was repealed despite being progressive ([Canada.ca](https://www.canada.ca/en/department-finance/news/2025/03/removing-the-consumer-carbon-price-effective-april-1-2025.html)); Alaska's protected fund survived.
- More than 100 jurisdictions apply the OECD VAT standards to cross-border digital sales ([OECD](https://www.oecd.org/en/topics/vat-policy-and-administration.html)). US trade actions in 2019–2021 targeted digital services taxes, not VAT ([USTR](https://ustr.gov/trade-topics/enforcement/section-301-investigations/section-301-digital-services-taxes)).

---

## 4. Remaining open questions

1. How much revenue could the land-gain tax, resource rents and licences raise in an AI economy?
2. How should the board and the trend panel estimate trends during an AI surge, and how do their rules perform under the Korinek & Suh scenarios?
3. Can the dividend be paid through tax systems or a digital currency without new surveillance risks ([IMF WP/25/211](https://www.imf.org/en/Publications/WP/Issues/2025/10/24/Can-Central-Bank-Digital-Currencies-Improve-the-Delivery-of-Social-Safety-Nets-568447))?
4. Can a country that is not home to frontier AI firms capture any of their rent? The US has declared the OECD global tax deal void ([Federal Register, 2025](https://www.federalregister.gov/documents/full_text/html/2025/01/30/2025-02043.html)) and won an exemption for US-parented groups from key minimum-tax rules ([G7, 2025](https://g7.canada.ca/en/news-and-media/news/g7-statement-on-global-minimum-taxes)).
5. Will the share levy survive legal challenge while courts have not settled taxes on unrealized holdings?

The stress test in [debate/debate-log.md](debate/debate-log.md) records the counterarguments raised against this package and how each was answered.
