# Stress test: counterarguments and answers

This log records an adversarial review of [the policy proposal](../policy-proposal.md). Two Claude Opus 5.5 agents took turns:

- **Critic:** raised the strongest counterarguments it could find, then judged each answer.
- **Defender:** answered each one with a fix to the proposal, a rebuttal, or an honest concession.

The loop ran until the critic found no new counterarguments, with a limit of 5 rounds. Each round's raw data is in [`rounds/`](rounds/) and the combined data is in [`debate.json`](debate.json).

## Result

- **Rounds:** 5. The last round raised 0 new counterarguments.
- **Counterarguments:** 20 raised, covering 18 distinct issues (2 were reopened and raised again). Final status of each issue:
- **Resolved:** 14
- **Accepted limitation:** 4

| ID | Targets | Severity | Counterargument | Answer | Final status |
|---|---|---|---|---|---|
| [C1-1](#c1-1) | P3 | major | A neutral rent tax cannot change monopoly pricing | Fix: P3 captures and measures rent; P4 owns pricing | Resolved |
| [C1-2](#c1-2) | P1, P9 | major | Aggregate income target ignores falling labor share | Fix: Dividend now funded from capital's share, not aggregate income | Resolved |
| [C1-3](#c1-3) | SYSTEM, P2, P5 | major | Nothing in the package funds the dividend's scale | Fix: Added a funding table by phase that adds up | Resolved (via [C2-1](#c2-1)) |
| [C1-4](#c1-4) | P5, P1, P2 | major | Scarcity taxes do not drain money once spent | Fix: Dropped the monetary-drain claim; the board alone controls inflation | Resolved |
| [C1-5](#c1-5) | P1 | major | Fast deflation hurts debtors and rewards cash hoarding | Fix: Replaced the deflation target with a 1-3% inflation band | Resolved |
| [C1-6](#c1-6) | P3, P7 | major | The rent tax deepens the automation bias P7 fixes | Fix: Half capital allowance until payroll taxes move to consumption | Accepted limitation (via [C2-4](#c2-4)) |
| [C1-7](#c1-7) | P2 | major | The share levy is a wealth tax with its flaws | Fix: Levy fixed at 1%, covers private firms, protects minorities | Accepted limitation |
| [C1-8](#c1-8) | P3, P2, P9 | major | Sales-based taxation of foreign AI firms invites retaliation | Fix: Domestic-only levy, treaty-only sales allocation, VAT for foreign sales | Accepted limitation |
| [C2-1](#c2-1) | SYSTEM, P1, P3, P5 | major | The new funding table breaks its own assumptions | Fix: Funding table rebuilt: no top-up, real avoidance haircut, land build-up | Resolved |
| [C2-2](#c2-2) | P3, P9 | major | A 50% source-based rent tax invites mass profit shifting | Fix: Worldwide consolidation for domestic groups, plus explicit shifting haircut | Resolved |
| [C2-3](#c2-3) | P3, P4, SYSTEM | major | The main funding source shrinks if competition policy succeeds | Fix: Permanent half allowance keeps revenue if P4 competes rents away | Resolved |
| [C2-4](#c2-4) | P3, P7 | major | The end-state brings back a zero tax on capital | Fix: Half allowance made permanent; P6 assets get full allowance | Accepted limitation |
| [C2-5](#c2-5) | P1, P3, P9 | major | Paying out excess profits makes the dividend fall in recessions | Fix: Payout smoothed to a five-year average with Treasury-backed reserve | Resolved |
| [C3-1](#c3-1) | P3, SYSTEM | major | The table assumes capital does not react to the tax | Fix: Investment response and P6 carve-out now cut the P3 row | Resolved |
| [C3-2](#c3-2) | P3, P2, P9 | major | Future AI winners would simply incorporate abroad | Fix: Residence test adds management, control and founding ownership | Accepted limitation |
| [C3-3](#c3-3) | P2, SYSTEM | minor | The fund row ignores what P3 does to equity values | Fix: Equity held at 2.2x GDP; rent base converted to GDP | Resolved |
| [C3-4](#c3-4) | P1 | major | A trailing average pays out late while displacement accelerates | Fix: Pay the panel-estimated current trend inflow, not a trailing average | Resolved |
| [C3-5](#c3-5) | P7, P1, P9 | minor | Payroll-to-VAT swap trips the board's inflation band | Fix: Inflation band measured at constant tax rates; VAT incidence stated | Resolved |
| [C4-1](#c4-1) | P3, P7 | minor | The marginal tax on new capital is 33%, not 25% | Fix: Marginal tax corrected to 33%; argue the gap, not parity | Resolved |
| [C4-2](#c4-2) | SYSTEM | minor | Debate residue makes the final proposal hard to read | Fix: Proposal rewritten for a 20-minute read; derivations moved out | Resolved |

## Round 1

### C1-1

**A neutral rent tax cannot change monopoly pricing**

- **Targets:** P3 · **Severity:** major

**Counterargument.** P3 is sold on two claims that cannot both hold. It is 'neutral': it taxes only profit above the normal return, so it does not change marginal decisions such as investment. But that same neutrality means it does not change the profit-maximizing price. A monopolist that keeps 22% of its rent after tax still maximizes that 22% by setting the same price that maximizes 100% of the rent. So P3 takes a share of monopoly profit (a fine revenue goal) but does nothing to 'turn cost savings into lower prices' (Goal 2). The diagram's step 1, 'P3 and P4 make savings show up as lower prices', rests entirely on P4. The proposal needs to drop the pricing claim for P3 or add a non-neutral instrument, and then admit the trade-off with investment.

  - The Mirrlees Review, which the proposal cites, says an allowance-for-capital or cash-flow tax is neutral toward marginal decisions. A tax on pure rent leaves the firm's optimal choices unchanged, and those choices include the price. ([source](https://www.ifs.org.uk/sites/default/files/output_url_files/bond_mirrlees_review_jacquemin.pdf))

**Answer (fix): P3 captures and measures rent; P4 owns pricing.** The critic is right. A tax on pure rent does not change a monopolist's profit-maximizing price, so P3 cannot make savings show up as lower prices. P3 is now presented as a tool that captures rent for citizens. It also gains an information role: each firm's return reports its profit above the capital allowance, and persistent large excess returns across a market trigger a market study by the competition authority. Competition agencies already use profit against the cost of capital as evidence of weak competition. P4 is named as the main tool for Goal 2, and diagram step 1 now rests on P4.

  - UK market-investigation guidelines compare profits with the cost of capital; firms in a competitive market would generally earn no more than a normal rate of profit. ([source](https://assets.publishing.service.gov.uk/media/5a7c1b7340f0b645ba3c6bcc/cc3_revised.pdf))
  - US pure profits rose by about 13.5 points of corporate value added since the early 1980s, a large rent base to measure and tax. ([source](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463))

- **Change to the proposal:** Section 3.3 drops the claim that P3 lowers prices and adds excess-profit reports that trigger P4 market studies; 3.4 adds those market studies; 2.1 and 2.2 (diagram and step 1) now name P4 as the pricing tool.

**Verdict (round 2): Resolved.** P3 no longer claims to lower prices. Pricing now belongs to P4, and P3's new job of reporting excess profits is a real link to P4 that competition authorities already use. Whether P3 raises the revenue it is now counted on for is a separate issue (C2-2, C2-3).

### C1-2

**Aggregate income target ignores falling labor share**

- **Targets:** P1, P9 · **Severity:** major

**Counterargument.** The board targets aggregate nominal income per citizen. Problem 1 is distributional: output grows while wages shrink. In the proposal's own extreme scenario, GDP ends 32.4% higher and labor's share falls from 60% to 45%. Total labor income is then roughly flat (0.45 x 1.324 = 0.596 vs 0.60), while aggregate nominal income per citizen rises well above any 3-4% path. The rule as written would therefore pay no dividend, or would shrink it, in exactly the scenario the package exists for. That contradicts the Phase 1 trigger, under which a falling labor share 'raises the dividend'. If the target is instead median or wage income, holding it after a 15-point share loss needs transfers of about 15% of GDP. Section 3.1 says money creation cannot fund that without breaching the inflation ceiling, so the board must pause payments, and Goal 5 ('scale up automatically') fails either way.

  - Anthropic's extreme scenario: US GDP is 32.4% above the no-AI path by 2030, and labor's share falls from about 60% to 45%. ([source](https://www.anthropic.com/institute/econ-scenarios))

**Answer (fix): Dividend now funded from capital's share, not aggregate income.** The critic is right that an aggregate nominal-income rule would shrink the dividend in the extreme scenario, when total income grows and labor income stays flat. The dividend's main source is now an abundance account. By law it receives rent-tax revenue above today's corporate-tax yield, the fund's payout, and new scarcity revenue. These bases are capital and scarcity income, which rise one-for-one as labor's share falls, so the dividend scales up with no board decision or new vote. The board keeps only a small money-financed stabilizer. The account does not restore the full 15-point share loss: illustrative arithmetic gives a third to a half, and the proposal now says so.

  - In the extreme scenario, labor's share falls from about 60% to 45%, so capital's share rises by about 15 points of GDP. ([source](https://www.anthropic.com/institute/econ-scenarios))
  - The past fall in labor's share was matched by rising pure profits, the base a rent tax reaches. ([source](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463))

- **Change to the proposal:** Section 3.1 redesigns P1 around the abundance account plus a money-financed top-up, and rejects an aggregate-income rule; 2.1, 2.2, 2.3 and the new 2.4 reflect the account; 3.1's main risk states the partial replacement.

**Verdict (round 2): Resolved.** The board's aggregate rule now sets only a small top-up. The main source of the dividend is tied to capital and scarcity income, so it rises rather than shrinks as labor's share falls. Whether that source scales as claimed is contested in C2-1, C2-3 and C2-5, not here.

### C1-3

**Nothing in the package funds the dividend's scale**

- **Targets:** SYSTEM, P2, P5 · **Severity:** major

**Counterargument.** Section 3.1 concedes that money creation funds under about 1% of GDP and says 'P2 and P5 carry most of the cost' of an income on the order of 9.6% of GDP. Neither can. P2 levies 1% of large-company equity a year. US nonfinancial corporate equity is about $72T, so the fund gains about $0.7T a year in shares. After 10 years it holds roughly 10% of equity, about $7-8T, and a Norway-style 3% payout is about $0.2T, under 1% of GDP. After 20 years it pays about 1.5-2% of GDP. P5's land component, as designed, 'moves property taxes onto land', which is revenue-neutral: it changes who pays, not how much is raised. Fee-and-dividend charges are refunded per person. So no new money is available for the dividend. Even full taxation of land rent (US land was about $23T in 2009) would raise only a few percent of GDP, and taxing it fully would wipe out household land wealth, which the proposal never prices. The package needs a funding table that adds up, year by year, by phase.

  - Nonfinancial corporate equity at market value was about $72-73T at the end of 2025 (Fed Z.1, L.224). ([source](https://www.federalreserve.gov/releases/z1/20260319/html/l224.htm))
  - BEA estimates US land in the lower 48 states at about $23T in 2009 (range $20-25T), with a 2006 peak of $26.2T. ([source](https://www.bea.gov/research/papers/2015/new-estimates-value-land-united-states))
  - Norway's fund spends about 3% of its value a year, the payout benchmark the proposal adopts. ([source](https://www.norges-bank.no/en/news-events/publications/Annual-Report/2025-annual-report/web-report-2025-annual-report/))

**Answer (fix): Added a funding table by phase that adds up.** The critic's arithmetic on the fund is correct: a 1% levy on about $72 trillion of equity gives a payout under 1% of GDP after 10 years. P5's land swap and fee-and-dividend charges raise nothing net. A new section 2.4 builds the dividend source by source and phase by phase, counting only new revenue. The rent tax carries most of the weight: if half the 15-point rise in capital's share is rent taxed at 50%, and the rest bears about 25%, it raises about 5.6% of GDP (illustrative). P5 gains a land-gain tax that applies only to land value above a base year, so it reaches future AI-driven gains without wiping out existing household land wealth. The totals are about 0.4% of GDP now, 5-8% around 2030 in the extreme scenario, and 5.5-9.5% after 20 years. A full $12,000 dividend comes only late, and the proposal says so.

  - US nonfinancial corporate equity is about $72 trillion at market value (Fed Z.1, L.224). ([source](https://www.federalreserve.gov/releases/z1/20260319/html/l224.htm))
  - Norway's fund spends about 3% of its value a year, the payout rate used in the table. ([source](https://www.norges-bank.no/en/news-events/publications/Annual-Report/2025-annual-report/web-report-2025-annual-report/))
  - BEA estimates lower-48 US land at about $23 trillion in 2009, so land-gain revenue is modest; the table caps it at 1% of GDP. ([source](https://www.bea.gov/research/papers/2015/new-estimates-value-land-united-states))

- **Change to the proposal:** New section 2.4 adds the illustrative funding table and how each row is built; 3.5 adds the land-gain tax with deferral for owner-occupiers and says the swap is revenue-neutral; 3.1 now says the account, not P2 and P5 alone, carries the cost.

**Verdict (round 2): Reopened.** The new funding table is a real improvement, but it does not add up on its own terms. It counts a tax on the normal return that the proposal itself removes by Phase 2. Its 'allowance for avoidance' range goes above the no-avoidance estimate. And it counts a stabilizer that pauses, plus seigniorage the Fed already earns, as steady revenue. See C2-1.

- **Raised again as:** [C2-1](#c2-1)

### C1-4

**Scarcity taxes do not drain money once spent**

- **Targets:** P5, P1, P2 · **Severity:** major

**Counterargument.** The package's anti-inflation logic is that 'P5 revenue removes money from circulation', which makes room for P1. A tax drains money only if the government does not spend the revenue, that is, if it runs a surplus and retires the balances. P5's revenue is committed elsewhere. Part goes to P2, which buys assets and pays the cash back to sellers. Fee-and-dividend charges are refunded per person by design. Land tax replaces existing local property taxes, which local governments spend. The net drain is roughly zero. And whatever drain exists depends on the legislature's fiscal choices, not on the independent board. P1's inflation control then depends on a body the board does not control, which breaks the 'one instrument per goal' principle in section 1.5. P5 is also asked to do two jobs at once, anti-hoarding and monetary drain.


**Answer (fix): Dropped the monetary-drain claim; the board alone controls inflation.** The critic is right. Tax revenue that is spent again does not drain money, and its use depends on the legislature, not the board. The proposal no longer gives P5 a monetary role. Inflation control now rests with the board alone, through the size of its money-financed top-up inside a 1-3% core inflation band. The tax-funded part of the dividend is not new money, so it needs no offset. This restores one instrument per goal: P5 does anti-hoarding and funding, and the board does prices.


- **Change to the proposal:** Sections 2.1 (P5 role), 2.2 (diagram and steps 3-4) and 3.5 remove the drain claim; 3.1 and 3.9 give the board sole responsibility for the inflation band.

**Verdict (round 2): Resolved.** The claim that P5 drains money is gone. Only the board controls inflation, through the size of the top-up, and the tax-funded part of the dividend is correctly described as a transfer that needs no offset.

### C1-5

**Fast deflation hurts debtors and rewards cash hoarding**

- **Targets:** P1 · **Severity:** major

**Counterargument.** With nominal income per citizen held to 3-4% a year and real growth of 5-10% or more, prices must fall several percent a year. The cited evidence that deflation is benign (Atkeson & Kehoe; Bordo et al.) comes from mostly mild historical episodes and relies on incomes holding. That holds on average but not for displaced workers, whose nominal wages fall while their mortgage, auto and student debt stays fixed. US households owe $19.1T, including $13.4T in mortgages. This is Fisher's debt-deflation at the household level, hitting the group the package aims to protect. Nominal rates cannot go much below zero, so deflation also gives cash and T-bills a guaranteed real return equal to the deflation rate. Section 3.1 admits that money holders gain 'in proportion to what they hold', which rewards hoarding and contradicts the package's anti-hoarding aim. The optional negative rate applies only in slumps and only to large balances, so it does not close this gap.

  - US household debt was $19.1T in Q3 2026, including about $13.4T in mortgages and $1.66T in student loans. ([source](https://www.newyorkfed.org/newsevents/news/research/2026/20261110))
  - Atkeson & Kehoe find no strong deflation-depression link. Their sample is dominated by mild deflations, not sustained multi-percent annual price declines alongside rapid wage displacement. ([source](https://minneapolisfed.org/research/staff-reports/deflation-and-depression-is-there-an-empirical-link))

**Answer (fix): Replaced the deflation target with a 1-3% inflation band.** The critic is right that holding nominal income to 3-4% while output grows 5-10% means fast deflation, which raises the real burden of fixed household debts just as displaced workers' wages fall. With distribution now handled by the abundance account, the package no longer needs deflation. The board's path is nominal income per citizen growing at trend real growth plus 2%, with core inflation kept within 1-3%. Overall prices rise slowly while AI-made goods fall in relative price, as PCs and TVs did in 1997-2015 while CPI rose. Mild inflation also removes cash's guaranteed real return.

  - US household debt was $19.1 trillion in Q3 2026, including about $13.4 trillion in mortgages. ([source](https://www.newyorkfed.org/newsevents/news/research/2026/20261110))
  - From 1997 to 2015, PCs and TVs fell more than 90% in price while overall CPI rose 48%: relative price falls do not need overall deflation. ([source](https://www.bls.gov/opub/ted/2015/long-term-price-trends-for-computers-tvs-and-related-items.htm))

- **Change to the proposal:** Section 3.1 sets the new target and band and rejects a deflation target; 1.4 adds a deflation-hurts-debtors bullet; 1.5 Goal 4 adds 'or deflation'; 2.2 and 3.9 reflect the 1-3% band.

**Verdict (round 2): Resolved.** A 1-3% core inflation band and a target of trend growth plus 2% remove the deflation path. AI-made goods can still fall in price relative to other goods, as the 1997-2015 BLS data show. How the board should estimate trend growth during an AI surge is honestly left as open question 2.

### C1-6

**The rent tax deepens the automation bias P7 fixes**

- **Targets:** P3, P7 · **Severity:** major

**Counterargument.** An allowance for corporate capital or a cash-flow tax sets the marginal effective tax rate on new capital, robots and software included, to zero. That is equivalent to permanent full expensing. Acemoglu, Manera & Restrepo, whom P7 cites, blame exactly this kind of generous depreciation treatment for excessive automation. P7's goal of taxing labor and capital equally therefore moves in the opposite direction from P3. Labor would still carry payroll and income taxes of roughly 25-33%, while marginal capital pays nothing. A temporary robot tax of 5.1% falling to zero cannot close that gap. The package needs to say which wins. Either it cuts labor taxes to zero at the margin and names how that is funded, or P3 keeps some tax on the normal return and gives up part of its neutrality.

  - AMR find that the US tax code favors capital over labor, with the bias growing through accelerated depreciation, and that this promotes inefficiently high automation. Moving to optimal taxes would raise employment by about 4%. ([source](https://www.nber.org/papers/w27052))
  - The Brookings summary says the code systematically favors investments in robots and software over investments in people. ([source](https://www.brookings.edu/articles/does-the-u-s-tax-code-favor-automation/))

**Answer (fix): Half capital allowance until payroll taxes move to consumption.** The critic is right that a full allowance sets the marginal tax on robots and software to zero while labor is taxed at over 28.5%. The package now says which wins: equal marginal treatment. P3's allowance starts at half the normal return. At an illustrative 50% rate, that puts about a 25% marginal tax on the normal return of new capital, near the roughly 22% capital rate that Acemoglu, Manera and Restrepo find optimal. As employer payroll taxes move onto consumption, labor's tax falls and the allowance rises in step toward full neutrality. The trade-off is stated: some tax on ordinary investment remains during the transition.

  - US effective labor taxes are above 28.5% and capital in equipment and software about 5%; the authors' optimum is about 9% on labor and 22% on capital. ([source](https://www.brookings.edu/articles/does-the-u-s-tax-code-favor-automation/))
  - Moving to optimal taxation would raise employment by 4.02%; if that is infeasible, an additional automation tax increases efficiency. ([source](https://www.nber.org/papers/w27052))

- **Change to the proposal:** Section 3.3 adds the half allowance that rises with the payroll-tax shift and rejects a full allowance from the start; 3.7 describes equal marginal taxation from both sides; 2.1 and 2.3 (Phases 0 and 1) are updated.

**Verdict (round 2): Reopened.** The half allowance fixes the transition, but the stated end-state brings back the bias. Moving only employer payroll taxes to consumption takes about 7.65 points off a labor tax above 28.5%, while the allowance rises to full and the marginal tax on capital goes back to zero. See C2-4.

- **Raised again as:** [C2-4](#c2-4)

### C1-7

**The share levy is a wealth tax with its flaws**

- **Targets:** P2 · **Severity:** major

**Counterargument.** A compulsory 1% annual issuance of new shares dilutes existing shareholders by 1% of market value each year. Economically, it is a 1% annual wealth tax on corporate equity: about $0.7T a year, more than the entire US corporate income tax. The proposal rejects a broad wealth tax because of avoidance and migration, but this tax invites the same responses. Firms can stay under the 'large company' threshold, go or stay private, replace equity with debt (which shrinks the base), redomicile, or hold assets in unlisted subsidiaries. Non-voting shares also leave the fund exposed to tunneling by controlling holders through dual-class structures and related-party deals. Legally, an annual levy measured by market value is open to challenge as an unapportioned direct tax. Moore v. United States (2024) left the realization question open. Since the levy 'rises automatically as labor's share falls', its incentive to exit grows exactly when the package depends on it most.

  - The proposal's own cited evidence: a 1-point rise in the top wealth-tax rate cuts the number of wealthy taxpayers by about 2%. ([source](https://researchonline.lse.ac.uk/id/eprint/130959))
  - Moore v. United States (2024) upheld the mandatory repatriation tax on narrow grounds. It expressly declined to decide whether Congress may tax holdings or appreciation without realization. ([source](https://www.supremecourt.gov/opinions/23pdf/22-800_jg6o.pdf))
  - US nonfinancial corporate equity is about $72T, so a 1% levy is about $0.7T a year. ([source](https://www.federalreserve.gov/releases/z1/20260319/html/l224.htm))

**Answer (fix): Levy fixed at 1%, covers private firms, protects minorities.** The critic is right that the levy works like a 1% yearly tax on equity value, and the proposal now says so. It differs from a personal wealth tax because it falls on the company: a shareholder who moves abroad does not escape it. The design now closes the named holes. The levy covers all large companies by consolidated sales or assets, listed or private, including foreign groups' local subsidiaries. It is fixed at 1% instead of rising, so the reward for exit does not grow when the fund matters most. The fund's shares get equal economic rights, anti-dilution and tag-along rights, and a veto over related-party deals. It is framed as an excise on doing business in corporate form, the ground on which the 1909 corporation tax was upheld. Debt substitution, threshold gaming and the open Moore question remain and are stated as risks.

  - Flint v. Stone Tracy Co. (1911) upheld the 1909 corporation tax as an excise on the privilege of doing business in corporate form, not a direct tax requiring apportionment. ([source](https://supreme.justia.com/cases/federal/us/220/107/))
  - Moore v. United States (2024) declined to decide whether Congress may tax holdings or appreciation without realization. ([source](https://www.supremecourt.gov/opinions/23pdf/22-800_jg6o.pdf))

- **Change to the proposal:** Section 3.2 fixes the levy at 1%, widens its scope, adds shareholder protections and the excise framing, and lists avoidance and legal risk; 2.1 and 2.3 (Phases 0-2) are updated; section 4 adds the legal question.

**Verdict (round 2): Accepted limitation.** The levy is now honestly described as a 1% yearly tax on equity value. It is fixed rather than rising, covers private firms and local subsidiaries, and protects minority holders. Debt substitution, threshold gaming, redomiciling and the open Moore question are all stated as risks.

### C1-8

**Sales-based taxation of foreign AI firms invites retaliation**

- **Targets:** P3, P2, P9 · **Severity:** major

**Counterargument.** P9 assumes countries can apply the rent tax and the share levy to 'any firm selling into their markets'. The current record points the other way. The US has disavowed the OECD global tax deal. It threatened a retaliatory 'Section 899' tax until the G7 agreed to exempt US-parented groups from key Pillar Two rules, and it treats sales-based digital taxes as grounds for trade retaliation. The frontier AI, chip and cloud rents P3 targets are mostly earned by US firms. Any non-US adopter therefore meets US retaliation. A US adopter faces the mirror image: allocating profit by sales hands the tax base on US firms' foreign sales to other countries. Compelling a foreign-incorporated company to issue new shares to a domestic fund also has no legal mechanism, since share issuance is governed by the law of the country of incorporation. Without a credible enforcement path, P2's levy and P3's base shrink to domestic firms, which reinforces the exit incentives in C1-7.

  - The January 20, 2025 presidential memorandum declares that the OECD Global Tax Deal has no force or effect in the US. It orders Treasury and USTR to identify foreign tax rules that are extraterritorial or discriminatory against US companies and to propose responses. ([source](https://www.federalregister.gov/documents/full_text/html/2025/01/30/2025-02043.html))
  - The June 2025 G7 'side-by-side' statement exempts US-parented groups from the IIR and UTPR. It followed US Treasury's request to drop the Section 899 retaliatory tax. ([source](https://g7.canada.ca/en/news-and-media/news/g7-statement-on-global-minimum-taxes))
  - US Treasury statement announcing the G7 joint understanding and the removal of Section 899. ([source](https://home.treasury.gov/news/press-releases/sb0181))

**Answer (fix): Domestic-only levy, treaty-only sales allocation, VAT for foreign sales.** The critic is right that unilateral sales-based taxation of foreign AI firms invites US retaliation, and that no country can order a foreign company to issue shares. The share levy now applies only to domestic companies and to local subsidiaries of foreign groups. P3 uses existing source and residence rules by default, and allocates by sales only among treaty partners. Foreign digital sales are taxed at destination through VAT, which follows OECD guidelines adopted by more than 100 jurisdictions. US Section 301 actions targeted digital services taxes, not VAT. How much frontier-AI rent a non-US country can capture beyond VAT is stated as an open question.

  - The OECD International VAT/GST Guidelines tax cross-border services where they are consumed, including digital sales by non-resident suppliers. ([source](https://www.oecd.org/taxation/international-vat-gst-guidelines_9789264271401-en))
  - Over 100 jurisdictions have implemented reforms based on the OECD VAT standards and guidance. ([source](https://www.oecd.org/en/topics/vat-policy-and-administration.html))
  - USTR's 2019-2021 Section 301 investigations targeted digital services taxes in France, the UK, Austria, Italy, Spain and Turkey. ([source](https://ustr.gov/trade-topics/enforcement/section-301-investigations/section-301-digital-services-taxes))
  - The January 2025 memorandum declares the OECD Global Tax Deal has no force in the US. ([source](https://www.federalregister.gov/documents/full_text/html/2025/01/30/2025-02043.html))

- **Change to the proposal:** Section 3.9 replaces the 'any firm selling into their markets' rule with domestic-only levy, treaty-only sales allocation and destination VAT; 3.2 and 3.3 narrow their bases to match; section 4 adds the open question on capturing foreign AI rent.

**Verdict (round 2): Accepted limitation.** Taxing foreign firms by sales is dropped except among treaty partners, the levy is domestic-only, and capturing foreign AI rent is stated as open question 4. Destination VAT is a consumption tax paid by domestic buyers, not a tax on foreign rent, and section 3.9 should not imply otherwise. The new source-based P3 base also creates a contradiction, raised as C2-2.

## Round 2

### C2-1

**The new funding table breaks its own assumptions**

- **Targets:** SYSTEM, P1, P3, P5 · **Severity:** major · **Reopens:** [C1-3](#c1-3)

**Counterargument.** Four rows of section 2.4 conflict with the rest of the proposal. (1) The rent-tax row's 5.6% includes about 1.9 points from a 25% tax on the normal return, which exists only under the half allowance. Phase 1 starts moving payroll taxes onto consumption and raising the allowance in step, yet Phase 2 still counts 4-6%; at a full allowance the row is about 3.75% before avoidance. (2) The range 'allows for avoidance', but its 6% top is above the 5.6% no-avoidance estimate, and avoidance can only lower revenue. (3) The money top-up is a stabilizer that, by design, is zero when nominal income is on its path and pauses above the band, so it is not a steady 0.4-0.9% source. Currency seigniorage is also not new money: it already flows into Fed income, which today is still paying down a $233B deferred asset before remittances to Treasury resume. Diverting it is a fiscal cost. (4) P5's 'up to 1%' has no build-up. The table's own rate of 0.06% of GDP per $1T of gains means 1% needs about $16T of land gains above the base year, before owner-occupier deferral cuts the cash collected. With these fixed, the Phase 2 total is closer to 4-6% than 5.5-9.5%.

  - The Fed's consolidated deferred asset was $233B on September 30, 2026, and remittances to Treasury since March totaled about $7.4B. ([source](https://www.federalreserve.gov/publications/files/balance_sheet_developments_report_202611.pdf))

**Answer (fix): Funding table rebuilt: no top-up, real avoidance haircut, land build-up.** All four points are right, and the table is recomputed. The money top-up is removed from the funding rows: it is a stabilizer that averages near zero, and its seigniorage already reaches the Treasury. The rent-tax row now uses one allowance for every phase, because the half allowance is now permanent (C2-4). It runs from 3.75% of GDP if none of the gain is rent to 5.6% if half is, then takes an explicit 30% avoidance cut, giving 2.6-3.9%. The land-gain row is built up from BEA's land estimate: 0.14% of GDP per 10% rise above the base year, so 0.2% by Phase 1 and 0.6% by Phase 2, before deferral. Resource and licence revenue is no longer counted. Totals are now about 3.1-4.4% of GDP in Phase 1 and 4.4-6.1% in Phase 2, which replaces about a fifth to two-fifths of lost labor income. The proposal now says a full $12,000 dividend is not reached in Phases 1 and 2.

  - The Fed's consolidated deferred asset was $233B on September 30, 2026; remittances to Treasury from March 25 to September 30, 2026 totaled about $7.4B. ([source](https://www.federalreserve.gov/publications/files/balance_sheet_developments_report_202611.pdf))
  - A 1-point lower corporate tax rate raises reported before-tax income by about 1%; used for the 30% haircut on a rate 29 points above 21%. ([source](https://econpapers.repec.org/RePEc:bla:jecsur:v:34:y:2020:i:3:p:660-688))
  - BEA estimates lower-48 US land at about $23 trillion (2009), the base for the land-gain row. ([source](https://www.bea.gov/research/papers/2015/new-estimates-value-land-united-states))

- **Change to the proposal:** Section 2.4 is rebuilt: top-up and resource/licence revenue moved to 'not counted', rent-tax row derived step by step with an avoidance cut, land-gain row built up, totals and per-adult figures recomputed; 3.1 adds that seigniorage already reaches the Treasury and updates the replacement share in its main risk.

**Verdict (round 3): Resolved.** The table now adds up. The top-up and the uncertain resource and licence revenue are out. The rent-tax row is derived step by step with a real avoidance cut, the land row is built up from BEA, and the totals and per-adult figures check out arithmetically. The table is labelled illustrative. New problems with the table's assumptions are raised separately in C3-1, C3-3 and C3-4.

### C2-2

**A 50% source-based rent tax invites mass profit shifting**

- **Targets:** P3, P9 · **Severity:** major

**Counterargument.** To fix C1-8, P3's base moved to 'domestic profit under existing source and residence rules', with sales allocation only among treaty partners. Yet section 3.3's main risk still says 'the consolidated base and treaty allocation limit' profit shifting, and that consolidated base no longer exists outside treaties. Meanwhile section 2.4 assumes a 50% rate, more than double today's 21%. AI rents sit in intangibles (model weights, IP, data), the easiest profits to move to low-tax affiliates. At a 50% source-based rate, booking frontier-model profit abroad is worth far more than it is today, so the 4-6% of GDP row is the least credible number in the package. The proposal needs a base that does not depend on where profit is booked, such as a domestic destination-based cash-flow tax with border adjustment, or a revenue estimate that reflects shifting at the higher rate.

  - Close to 40% of multinational profits are shifted to tax havens each year, and US firms account for a large share of the shifted profit. ([source](https://www.nber.org/papers/w24701))

**Answer (fix): Worldwide consolidation for domestic groups, plus explicit shifting haircut.** The critic is right that a 50% source-based rate invites shifting and that the 'consolidated base' wording no longer matched the design. Groups headquartered in the country are now taxed on worldwide consolidated profit, with foreign affiliates' profit included each year and credit for foreign tax paid. Booking a domestic group's profit in a haven then saves nothing. For the US, home to most frontier AI firms, this also reaches rent earned on foreign sales, which a destination-based cash-flow tax would give up. Foreign groups' local affiliates are still taxed at source and can still shift, so section 2.4 cuts the base by about 30%. A destination-based cash-flow tax is considered and rejected, because it exempts the normal return, gives up home firms' foreign sales and needs a border adjustment that invites trade disputes. A group that moves its headquarters abroad pays tax on accrued gains as it leaves. Residual inversion risk is stated.

  - Close to 40% of multinational profits are shifted to tax havens each year. ([source](https://www.nber.org/papers/w24701))
  - A destination-based cash-flow tax would largely eliminate profit shifting through transfer pricing, debt and intangibles. ([source](https://eml.berkeley.edu/~auerbach/A04_Vella.pdf))
  - Reported profit falls about 1% per point of tax-rate gap, the basis of the 30% haircut. ([source](https://econpapers.repec.org/RePEc:bla:jecsur:v:34:y:2020:i:3:p:660-688))

- **Change to the proposal:** Section 3.3 redefines the base (worldwide for domestic groups, source for foreign groups, sales only by treaty, exit charge), adds the destination-cash-flow-tax alternative and rewrites the main risk; 2.1, 2.3 Phase 0 and 3.9 match; 3.9 now says VAT taxes domestic buyers and does not reach foreign rent, and open question 4 says the same.

**Verdict (round 3): Resolved.** Worldwide consolidation with a foreign tax credit removes the gain from booking a domestic group's profit in a haven. Foreign groups' local affiliates get an explicit 30% haircut, and the old 'consolidated base' wording is gone. The fix moves the pressure from where profit is booked to where companies incorporate, which is raised as C3-2.

### C2-3

**The main funding source shrinks if competition policy succeeds**

- **Targets:** P3, P4, SYSTEM · **Severity:** major

**Counterargument.** The account now rests mainly on taxing rent, and the table assumes half of capital's 15-point gain is pure rent. Two problems follow. First, P4's whole purpose is to compete AI rents away into lower prices. If P4 works, the rent base shrinks toward a normal return, which a full allowance exempts, so the dividend's main source depends on the package's pricing tool failing. Second, the 'half is rent' split is not supported. The proposal itself cites Karabarbounis & Neiman for the finding that about half the fall in labor's share came from cheaper capital goods, which is a return to capital, not rent. Karabarbounis & Neiman (2019) also argue that Barkai's 'pure profit' residual is better explained by mismeasured capital rental rates than by economic profit. In a Korinek-Suh world of competitive automation, displaced wages turn into normal returns on cheap compute, which a rent tax does not reach. The proposal should show the account's yield if P4 succeeds and say which instrument funds the dividend then: P7's capital take, consumption taxes, or the fund.

  - Karabarbounis & Neiman doubt that 'factorless income' is economic profit. They favor rental-rate deviations from bond-based measures as the explanation, which undermines treating the residual as a taxable rent base. ([source](https://www.nber.org/papers/w24404))
  - Karabarbounis & Neiman (2014), cited in the proposal's section 1.1, attribute about half of the global labor-share decline to cheaper investment goods. ([source](https://www.nber.org/papers/w19136))

**Answer (fix): Permanent half allowance keeps revenue if P4 competes rents away.** The critic is right that a pure rent tax would lose its base if P4 succeeds, and that the 'half is rent' split is disputed. The fix comes from the C2-4 redesign: the half allowance is now permanent, so P3 taxes the normal return on new capital at about 25% as well as rent at 50%. If P4 turns all rent into normal returns, the extra 15 points of capital income still yield 3.75% of GDP before avoidance, which is the low end of the table's rent-tax row. The table now gives the full range from zero rent to half rent, and the proposal cites Karabarbounis and Neiman's challenge to Barkai alongside Barkai. The dividend's main source no longer depends on the pricing tool failing.

  - Karabarbounis & Neiman argue that 'factorless income' reflects mismeasured capital rental rates rather than economic profit. ([source](https://www.nber.org/papers/w24404))
  - Barkai finds pure profits rose by about 13.5 points of corporate value added since the early 1980s. ([source](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463))

- **Change to the proposal:** Section 2.4 shows the rent-tax yield with zero rent and with half rent and says the account does not depend on rents surviving; 1.2, 3.1 and 3.3 add the Karabarbounis & Neiman counter-evidence and explain why revenue holds either way.

**Verdict (round 3): Resolved.** With a permanent half allowance, the account keeps a revenue floor (3.75% of GDP before avoidance) even if P4 competes all rent away. Karabarbounis & Neiman's counter-evidence is now cited next to Barkai. The floor assumes the capital-income gain is unaffected by the new tax, which is challenged in C3-1.

### C2-4

**The end-state brings back a zero tax on capital**

- **Targets:** P3, P7 · **Severity:** major · **Reopens:** [C1-6](#c1-6)

**Counterargument.** The fix raises P3's allowance to the full normal return 'as employer payroll taxes move onto consumption'. The employer payroll tax is about 7.65 points of wages, below the Social Security cap. Labor's effective tax is above 28.5%, so removing the employer share leaves labor at about 21% or more, from employee payroll and income taxes. By then the allowance is full, so capital's marginal tax is about zero, and the temporary robot tax has fallen to 0.6% and then zero. That end-state, labor at about 21% and new capital at 0%, has nearly the same gap as today's 28.5% versus 5% that P7 exists to close, and it is far from AMR's optimum of about 9% on labor and 22% on capital. Either the allowance must stay partial for good, which is a permanent tax on ordinary investment and higher costs for P6's power, grid and housing build-out, or labor taxes must fall much further, with a named funding source.

  - AMR: US effective labor taxes are above 28.5% against about 5% on equipment and software. The optimum is about 9% on labor and 22% on capital. ([source](https://www.brookings.edu/articles/does-the-u-s-tax-code-favor-automation/))
  - The employer share of FICA is 7.65% of wages (6.2% Social Security, up to the wage base, plus 1.45% Medicare). ([source](https://www.irs.gov/taxtopics/tc751))

**Answer (fix): Half allowance made permanent; P6 assets get full allowance.** The critic is right that raising the allowance to full while cutting only the employer payroll tax recreates the gap. The allowance now stays at half for good, so new capital bears about 25% at the margin, near the 22% capital rate Acemoglu, Manera and Restrepo find optimal. Moving the 7.65-point employer payroll tax onto consumption takes labor from above 28.5% toward about 21%. A VAT also falls partly on wages, so the real cut is somewhat smaller. Both factors then sit in roughly the 21-28% range. To keep this permanent tax off P6's build-out, power generation, transmission and grid, and new housing get the full allowance. The proposal also concedes that labor stays well above the 9% optimum, and that cutting it further needs a revenue source the package does not name.

  - The employer share of FICA is 7.65% of wages (6.2% Social Security up to the wage base, plus 1.45% Medicare). ([source](https://www.irs.gov/taxtopics/tc751))
  - AMR: US effective labor taxes are above 28.5% against about 5% on equipment and software; the optimum is about 9% on labor and 22% on capital. ([source](https://www.brookings.edu/articles/does-the-u-s-tax-code-favor-automation/))

- **Change to the proposal:** Section 3.3 makes the half allowance permanent and adds the full allowance for P6 assets; 3.7 states the illustrative end state and adds two main risks (labor above optimum; permanent tax on investment); 3.6 notes the P6 allowance; 2.1 (P3, P7) and 2.3 (Phases 0 and 1) no longer say the allowance rises.

**Verdict (round 3): Accepted limitation.** The allowance stays at half, and section 3.7 now says plainly that labor stays well above the roughly 9% optimum, that cutting it further needs a revenue source the package does not name, and that the half allowance is a permanent tax on ordinary investment. P6 assets are carved out. The labor arithmetic (28.5 minus 7.65 is about 21) checks out.

### C2-5

**Paying out excess profits makes the dividend fall in recessions**

- **Targets:** P1, P3, P9 · **Severity:** major

**Counterargument.** The account 'pays out the whole balance each year', and its largest source is tax on profit above an allowance. Excess profit swings much more than total profit, because a fixed allowance is subtracted first. Losses carry forward with interest, so revenue stays low for years after a slump. In fiscal 2009, US corporate tax receipts fell 54.6% in a single year. A dividend funded mainly this way would be cut sharply in exactly the recessions when displaced households most need it. The board's top-up, capped near currency seigniorage of 0.4-0.9% of GDP, cannot fill a shortfall of several points. The proposal needs a smoothing rule, such as paying out a share of a multi-year average balance (Alaska's payout rule uses a five-year average of fund value), and a stated buffer.

  - US corporate income tax receipts fell from about $304B in fiscal 2008 to $138.2B in fiscal 2009, a 54.6% decline. ([source](https://fiscal.treasury.gov/files/reports-statements/combined-statement/cs2009/receipt.pdf))

**Answer (fix): Payout smoothed to a five-year average with Treasury-backed reserve.** The critic is right that paying out each year's excess-profit revenue would cut the dividend sharply in recessions; corporate receipts fell 54.6% in fiscal 2009. The account now puts inflows into a reserve and pays out the average of the previous five years' inflows, following Alaska's five-year-average draw rule. If the reserve runs low, it may borrow from the Treasury up to one year's payout, repaid from later inflows. A one-year fall like 2009's then cuts the payout by about a tenth instead of by half. A long slump can still drain the reserve, and the proposal states this as a risk.

  - US corporate income tax receipts fell from about $304B in fiscal 2008 to $138.2B in fiscal 2009, a 54.6% decline. ([source](https://fiscal.treasury.gov/files/reports-statements/combined-statement/cs2009/receipt.pdf))
  - Alaska's Permanent Fund draw is a percentage of the fund's average market value over the first five of the preceding six fiscal years, which smooths market swings. ([source](https://apfc.org/fund-structure/))

- **Change to the proposal:** Section 3.1 adds the reserve, the five-year-average payout, the Treasury loan cap, the 2009 evidence and a slump risk; 2.1 (P1), 2.2 step 2 and 2.3 Phase 0 mention the smoothing and reserve.

**Verdict (round 3): Resolved.** A reserve, a five-year-average payout and a Treasury loan cap answer the recession problem: a one-year fall like 2009's now cuts the payout by about a tenth. Averaging past inflows creates a new lag while the account is ramping up, raised as C3-4.

## Round 3

### C3-1

**The table assumes capital does not react to the tax**

- **Targets:** P3, SYSTEM · **Severity:** major

**Counterargument.** The P3 row holds the 15-point rise in capital's share fixed while the package raises the statutory rate from 21% to 50%. It also raises the marginal tax on new non-P6 capital from about zero today (the 2025 law made 100% bonus depreciation permanent) to about 25%. The extreme scenario's capital-share gain comes from a huge build-out of AI capital, including data centers, chips and robots, and that is exactly the investment the new marginal tax lands on. In an open economy, the response is less domestic investment, so the capital-income base shrinks and part of the burden falls on wages. CBO assigns 25% of the corporate tax burden to labor. The proposal's own source for the land tax, OECD WP 620, ranks corporate income taxes as the most harmful to growth. The P6 carve-out also takes power generation and grid, a large part of the AI build-out, out of the 25% floor. The 30% haircut covers only profit shifting, not this real response. The table should either apply an investment response to the P3 row or state that the 2.6-3.9% assumes none.

  - The One Big Beautiful Bill Act made 100% first-year bonus depreciation permanent for property acquired after January 19, 2025, so the marginal tax on new equipment today is near zero. ([source](https://www.irs.gov/node/154111))
  - OECD WP 620 (Johansson et al.), which the proposal cites for land tax, ranks corporate income taxes as the most harmful to growth, followed by personal income taxes, then consumption taxes, with recurrent property taxes the least harmful. ([source](https://www.oecd.org/economics/taxation-and-economic-growth_241216205486))
  - CBO allocates 75% of the corporate income tax to capital income and 25% to labor income. ([source](https://www.cbo.gov/publication/43373))

**Answer (fix): Investment response and P6 carve-out now cut the P3 row.** The critic is right that the P3 row held capital fixed while raising its marginal tax from about zero to about 25%. Section 2.4 now cuts the normal-return part of the base by 16%. For AI capital, depreciation dominates the cost of capital. With a 5% normal return and 20% yearly depreciation, a 25% tax raises the cost of using capital by about 7%. At user-cost elasticities from 0.25 (Chirinko, Fazzari & Meyer) to 1, capital falls 2-7%. The cut also assumes P6 assets, which get the full allowance, earn a tenth of the new capital income. Rent is not cut, because a tax on rent does not change investment. Together with the national-income conversion from C3-3, the P3 row falls from 2.6-3.9% to 1.9-3.1% of GDP. Section 3.3's main risk now states that P3 raises the marginal tax on new equipment from near zero, that part of the tax on the normal return falls on wages (CBO: about a quarter), and that the OECD ranks corporate taxes as the most harmful to growth. It also notes that the half allowance halves the tax on the normal return, which is the harmful part.

  - Firm-level micro data give a preferred user-cost elasticity of capital of about -0.25. ([source](https://econpapers.repec.org/RePEc:eee:pubeco:v:74:y:1999:i:1:p:53-80))
  - 100% first-year bonus depreciation is now permanent, so today's marginal tax on new equipment is near zero. ([source](https://www.irs.gov/node/154111))
  - CBO allocates 75% of the corporate income tax to capital and 25% to labor. ([source](https://www.cbo.gov/publication/43373))
  - OECD WP 620 ranks corporate income taxes as the most harmful to growth. ([source](https://www.oecd.org/economics/taxation-and-economic-growth_241216205486))

- **Change to the proposal:** Section 2.4's rent-tax derivation adds the investment response and P6 carve-out (factor 0.84 on the normal-return part); rows, totals and per-adult figures are recomputed; section 3.3's main risk adds the bonus-depreciation baseline, wage incidence and the OECD growth ranking.

**Verdict (round 4): Resolved.** The P3 row now includes an investment response and the P6 carve-out, and section 3.3's main risk honestly states the bonus-depreciation baseline, the share of the tax that falls on wages, and the OECD growth ranking. The arithmetic checks out (12.6 x 25% x 0.84 = 2.6; with half rent, 4.5; after the 30% cut, 1.9-3.1). One input is mis-stated, the size of the marginal tax on new capital, and is raised as C4-1. It barely moves the revenue.

### C3-2

**Future AI winners would simply incorporate abroad**

- **Targets:** P3, P2, P9 · **Severity:** major

**Counterargument.** The C2-2 fix taxes 'groups headquartered in the country' on worldwide profit at 50%, with no deferral, and P2's share levy applies to companies 'incorporated in the country'. Together these make domestic residence the most expensive in the OECD. The exit charge reaches only existing groups that move. It cannot touch the next frontier lab or chip startup, which can set up a foreign parent from day one at almost no cost and keep a source-taxed local affiliate, which the table already haircuts. The US saw this with a worldwide system at 35% and deferral: an inversion wave into Bermuda, Ireland and similar homes, which Congress answered by cutting the rate. Section 3.3's claim that P3 'reaches the rent those firms earn on foreign sales' therefore holds only for today's incumbents. The package needs a residence test that new firms cannot easily choose, for example management and control or where the main shareholders live, or it should state that worldwide coverage will shrink over time and scale the P3 row to match.

  - CRS: under the pre-2017 US system (35% rate, worldwide taxation), firms inverted to low-tax, territorial jurisdictions such as Bermuda and the Cayman Islands, and Congress responded with anti-inversion rules and a lower rate. ([source](https://sgp.fas.org/crs/misc/R43568.pdf))

**Answer (fix): Residence test adds management, control and founding ownership.** The critic is right that incorporation alone is an elective residence test, as the US inversion wave under a 35% worldwide system showed. A group is now domestic for P3 if its parent is incorporated in the country, or if its central management and control is there (the UK's case-law test), or if domestic residents held more than half its shares at any time while it was private. The last test catches the scenario the critic raises: a frontier lab or chip startup founded and funded at home behind a foreign parent from day one. Once domestic, a group stays domestic until it pays the exit charge. P2 needs no change. Its levy already reaches every local subsidiary, so a foreign parent shields only foreign operations. A firm that is founded, funded and managed abroad remains outside the tests. The proposal now says worldwide coverage may shrink over time, and section 2.4 already counts nothing for worldwide consolidation beyond the source-based estimate.

  - Under the UK's case-law rule, a company not incorporated in the UK is resident where its central management and control is exercised, a question of fact. ([source](https://www.gov.uk/hmrc-internal-manuals/international-manual/intm120060))
  - Under the pre-2017 US system (35% rate, worldwide taxation), firms inverted to low-tax jurisdictions, and Congress responded with anti-inversion rules and a lower rate. ([source](https://sgp.fas.org/crs/misc/R43568.pdf))

- **Change to the proposal:** Section 3.3's base adds the three-part domestic test and 'stays domestic until the exit charge'; its Why cites the inversion history; its main risk says foreign-founded firms stay outside and worldwide coverage may shrink.

**Verdict (round 4): Accepted limitation.** The three-part residence test (incorporation, central management and control, or majority domestic ownership while private), with 'stays domestic until the exit charge', closes the cheap route of a foreign parent from day one. Section 3.3 now says plainly that firms founded, funded and managed abroad stay outside and that worldwide coverage may shrink, and section 2.4 counts nothing for worldwide coverage.

### C3-3

**The fund row ignores what P3 does to equity values**

- **Targets:** P2, SYSTEM · **Severity:** minor

**Counterargument.** The Phase 2 fund row assumes equity rises from 2.2 to 3 times GDP 'as capital's share rises'. But share prices reflect after-tax profit, and P3 takes 50% of rent and about 25% of the normal return, against 21% today. The same extra capital income cannot both be taxed by P3 and counted untaxed in share prices. With P3 in place, equity-to-GDP should stay near 2.2 or fall. The fund row then drops to about 1.2% or less, and the Phase 2 total to about 4.0-5.7%. A smaller issue: the 15 points are points of national income, which is roughly 85% of GDP, so the rent-tax row overstates the base by about 15% when it treats them as points of GDP.


**Answer (fix): Equity held at 2.2x GDP; rent base converted to GDP.** Both points are right. Share prices reflect after-tax profit, so the fund row no longer assumes equity rises to 3 times GDP. It stays at 2.2, giving a Phase 2 payout of 1.2% of GDP. The 15 points are points of national income, which was 84% of GDP in 2025 ($25.8T against $30.9T). The rent-tax derivation now starts from 12.6 points of GDP. With C3-1's investment cut, the totals become about 2.4-3.6% of GDP in Phase 1 and 3.7-4.9% in Phase 2. That still replaces about a fifth to two-fifths of lost labor income, now measured against 12.6 points of GDP.

  - US national income was about $25.84 trillion in 2025. ([source](https://fred.stlouisfed.org/series/A032RC1A027NBEA))
  - US GDP was about $30.86 trillion in 2025. ([source](https://fred.stlouisfed.org/series/GDPA))

- **Change to the proposal:** Section 2.4: fund row fixed at 1.2% in Phase 2 with the reason stated; rent-tax derivation converts national-income points to GDP points; totals, per-adult figures and the replacement share are recomputed.

**Verdict (round 4): Resolved.** Equity is held at 2.2 times GDP with the reason stated. The 15 points of national income are converted to 12.6 points of GDP using sourced 2025 figures. Totals (2.4-3.6% and 3.7-4.9%), per-adult figures and the one-fifth to two-fifths replacement share all recompute correctly.

### C3-4

**A trailing average pays out late while displacement accelerates**

- **Targets:** P1 · **Severity:** major

**Counterargument.** The C2-5 fix pays 'the average of the previous five years' inflows'. Alaska averages the value of a stock, its fund. Averaging a fast-growing flow instead builds in a lag of about 2.5 years. In the extreme scenario, inflows ramp from near zero to about 3-4% of GDP by 2030. If they ramp linearly over four years, the 2030 payout is the average of (0, 0, 0.25, 0.5, 0.75) of the final level, about 30%. By the following year it is still only half. So the Phase 1 per-adult figures ($3,900-5,500) overstate what households actually receive in the years the package matters most, which conflicts with Goal 5 ('scale up automatically if it accelerates'). Meanwhile the reserve builds an unspent balance of several percent of GDP: a target for raids, or for political pressure to spend it, which the constitutional protection covers only for sources, not for the balance. A fix: pay the current year's projected inflow, smoothed around trend, and use the reserve only to fill shortfalls below trend.

  - Alaska's draw rule applies a percentage to the fund's average market value over five of the last six years. It smooths the value of a stock, not the size of a growing revenue flow. ([source](https://apfc.org/fund-structure/))

**Answer (fix): Pay the panel-estimated current trend inflow, not a trailing average.** The critic is right that averaging a fast-growing flow builds in a lag of about 2.5 years. The account now pays each year's trend inflow, estimated by an independent expert panel, as Chile's structural budget rule uses expert panels for trend output and the long-run copper price. Inflows above trend go to a reserve, and shortfalls are drawn from it. The reserve is capped at one year's payout, and anything above the cap is paid out at once, so no large idle balance builds up. The reserve and the payout rule now have the same constitutional protection as the sources. A 2009-sized fall (about 55% of one year's inflow) is still covered by the reserve plus the Treasury loan cap. A new risk is stated: the panel may misjudge the trend during an AI surge.

  - Chile's structural budget rule relies on expert panels, insulated from politics, to estimate trend output and the 10-year copper price, and Chile avoided the over-optimistic forecasts common elsewhere. ([source](https://www.nber.org/papers/w16945))

- **Change to the proposal:** Section 3.1 replaces the five-year trailing average with a panel-estimated trend payout, a capped reserve and a Treasury loan, and adds a forecasting risk; 2.1 (P1), 2.2 step 2, 2.3 Phase 0 and 3.9 (constitutional protection of the payout rule and reserve) are updated.

**Verdict (round 4): Resolved.** Paying the panel's estimate of the current trend removes the ramp-up lag. Capping the reserve at one year's payout removes the large idle balance, and the forecasting risk is stated. A reserve of up to one year plus a Treasury loan of up to one year covers a multi-year slump like 2009-2011.

### C3-5

**Payroll-to-VAT swap trips the board's inflation band**

- **Targets:** P7, P1, P9 · **Severity:** minor

**Counterargument.** Replacing the 7.65% employer payroll tax with a consumption tax needs a new broad federal VAT of several percent, since the US has none. Introducing it raises the price level once. If it is phased in over a few years, core inflation sits above 3% during those years, and P9's 'duty to pause the top-up when core inflation leaves its 1-3% band' then switches off the stabilizer for reasons unrelated to demand. A consumption tax also falls on households living mainly on the dividend and on savings, partly clawing back the dividend's real value, and the proposal does not state that incidence. The band should exclude measured effects of tax changes, as some inflation-targeting central banks do, and the package should state the VAT's net effect on dividend-dependent households.


**Answer (fix): Inflation band measured at constant tax rates; VAT incidence stated.** The critic is right on both points. The board's 1-3% band now uses core inflation measured at constant tax rates, as Eurostat's HICP-CT does, so a phased-in VAT does not switch off the top-up for reasons unrelated to demand. Section 3.9's pause rule now applies only when inflation rises above the band, not when it leaves it in either direction. On incidence, section 3.7 now states that the payroll-to-consumption swap shifts part of the tax from wage earners to everyone who spends. A household living mainly on the dividend or on savings gets no payroll cut and loses roughly the new consumption-tax rate in real income. So the dividend partly pays for the swap. That incidence is stated as a limitation, not offset, to avoid adding a new compensation program.

  - Eurostat's HICP at constant tax rates measures inflation without the impact of changes in taxes on products such as VAT. ([source](https://ec.europa.eu/eurostat/statistics-explained/index.php/HICP_at_constant_tax_rates))

- **Change to the proposal:** Sections 3.1 and 3.9 measure the band at constant tax rates and pause the top-up only above it; section 3.7's main risk adds the VAT incidence on dividend-dependent households and the one-time price-level effect.

**Verdict (round 4): Resolved.** Measuring the band at constant tax rates (HICP-CT) and pausing only above it fixes the mechanical conflict. Section 3.7 now states the burden on dividend-dependent households.

## Round 4

### C4-1

**The marginal tax on new capital is 33%, not 25%**

- **Targets:** P3, P7 · **Severity:** minor

**Counterargument.** With a 50% rate and an allowance of half the normal return (2.5%), a marginal investment must earn a pre-tax return ρ such that ρ - 0.5(ρ - 0.025) = 0.05, which gives ρ = 7.5%. The marginal effective tax rate is therefore (7.5 - 5)/7.5, about 33%, not 25%. The 25% figure is the average tax on a return that stays at 5%. So the cost of using capital rises about 10% (from 25% to 27.5%), not 7%, and the investment factor is about 0.81 rather than 0.84. That moves the P3 row only from 1.9-3.1% to about 1.8-3.1%. The bigger effect is on section 3.7's claim that 'labor and new capital both bear roughly 21-28%, close to each other': at the margin, new capital bears about 33% against labor's roughly 21%. That gap is defensible, since Acemoglu, Manera & Restrepo's optimum also taxes capital about 13 points above labor. But the document should state the correct number and make that argument, not claim parity. The figure appears in sections 2.4, 3.3 (design and main risk) and 3.7.

  - AMR's optimal mix taxes capital at about 22% and labor at about 9%, so a capital rate above labor's is consistent with their result. ([source](https://www.brookings.edu/articles/does-the-u-s-tax-code-favor-automation/))

**Answer (fix): Marginal tax corrected to 33%; argue the gap, not parity.** The critic's algebra is right. With a 50% rate and an allowance of 2.5%, a marginal investment must earn a pre-tax return ρ where ρ - 0.5(ρ - 0.025) = 0.05, so ρ = 7.5% and the marginal effective tax is about 33%. The 25% figure is the average tax on today's 5% return, and the funding table still uses it as the revenue rate, now labelled that way. With 20% depreciation, the cost of using capital rises about 10% ((7.5+20)/(5+20)), not 7%. At user-cost elasticities of 0.25 to 1, capital falls 2.5-10%, so the investment factor is 0.90. Combined with the P6 carve-out (0.9), the normal-return factor becomes 0.81. The P3 row moves from 1.9-3.1% to 1.8-3.1% of GDP: 12.6 x 25% x 0.81 x 0.7 = 1.8, and (6.3 x 50% + 6.3 x 25% x 0.81) x 0.7 = 3.1. Totals become 2.3-3.6% of GDP in Phase 1 and 3.6-4.9% in Phase 2, or about $2,900-4,500 and $4,500-6,100 per adult. Section 3.7 drops the parity claim. P7's goal is now 'no tax bias toward automation: the marginal tax on new capital is at least labor's'. The text argues that the end state, about 33% on new capital against about 21% on labor, has the same direction and a similar gap as Acemoglu, Manera and Restrepo's optimum (about 22% and 9%).

  - AMR's optimal mix taxes capital at about 22% and labor at about 9%, a gap of about 13 points in favor of labor. ([source](https://www.brookings.edu/articles/does-the-u-s-tax-code-favor-automation/))
  - Preferred user-cost elasticity of capital of about -0.25, the low end of the investment-response range. ([source](https://econpapers.repec.org/RePEc:eee:pubeco:v:74:y:1999:i:1:p:53-80))

- **Change to the proposal:** Section 2.4: factor 0.81, P3 row 1.8-3.1%, totals and per-adult figures recomputed, and 25% labelled as the average revenue rate. Section 3.3: the design table states a marginal tax of about 33%, and the main risk says the marginal tax rises from near zero to about 33%. Section 3.7 and the P7 row in 2.1: the goal is restated as no bias toward automation, with the 33%-vs-21% gap justified by the AMR optimum.

**Verdict (round 5): Resolved.** Section 3.3 now states a marginal tax of about 33% on new capital and 50% on rent, and section 2.4 labels 25% as the average revenue rate. The P3 row recomputes correctly: 12.6 x 0.25 x 0.81 x 0.7 = 1.8, and (3.15 + 1.28) x 0.7 = 3.1. Totals (2.3-3.6% and 3.6-4.9%), per-adult figures ($2,900-4,500 and $4,500-6,100) and the one-fifth to two-fifths replacement share all check out. Section 3.7 now argues for the 33%-versus-21% gap using the AMR optimum instead of claiming parity.

### C4-2

**Debate residue makes the final proposal hard to read**

- **Targets:** SYSTEM · **Severity:** minor

**Counterargument.** The document says it 'gives the final proposal only', but sections 2.4, 3.1, 3.3 and 3.7 now carry derivations and rebuttal evidence from this debate. The rent-tax row alone runs to six nested bullets of elasticities and conversions. Section 3.3 has four long main risks plus a residence test written in statutory detail. Section 3.1 explains Chile's panels, HICP-CT and Fed remittances. A reader looking for what the package does and what it costs now has to dig for it. Keep in the proposal: the funding table, a three-line summary of how each row is built, and one sentence per main risk. Move the step-by-step derivations and the supporting rebuttal citations to the report or the debate log, and link to them.


**Answer (fix): Proposal rewritten for a 20-minute read; derivations moved out.** Agreed. The proposal is restructured so it states what the package does, what it costs and why, without the trail of argument. Section 2.4 now has the funding table, a compact key-inputs table with one source per input, a one-line formula for the P3 row, three 'what this shows' bullets, and a link to the debate log for the step-by-step derivations. P1's and P3's designs are now parameter tables, not nested bullets. Each policy's main risks are cut to one or two sentences each. Defensive asides are removed, including the explanation of Fed remittances, the 'does not depend on P4 failing' framing and the long VAT caveat. Every design decision from the debate is kept: the abundance account, trend panel, capped reserve and Treasury loan, the constant-tax inflation band, the permanent half allowance with the P6 carve-out, worldwide consolidation with the three-part residence test and exit charge, the fixed domestic share levy with shareholder protections, the land-gain tax, the VAT incidence, the 30% shifting cut and the investment response. Chart links, P1-P9 ids, sections 1-4 and the debate-log link are unchanged. The body falls from about 6,200 to about 4,800 words, excluding URLs and image alt text.


- **Change to the proposal:** Whole document edited for readability: 2.1 cells shortened; 2.2 steps shortened; 2.3 actions split into short sentences; 2.4 derivations replaced by a key-inputs table and link; 3.1 and 3.3 designs turned into parameter tables; Why and Main-risk lists condensed in 3.1, 3.2, 3.3, 3.7 and 3.9.

**Verdict (round 5): Resolved.** The rewrite reads as a final proposal: design parameter tables, a key-inputs table and short risk lists. Checked against rounds 1-4, every substantive fix survives. These include the account, the trend panel, the capped reserve and Treasury loan, the constant-tax 1-3% band, the permanent half allowance with the P6 carve-out, worldwide consolidation with the three-part residence test and exit charge, the 30% shifting cut and investment response, the fixed domestic levy with shareholder protections, equity held at 2.2x GDP, the national-income conversion, VAT incidence, and the open questions on foreign rent and Moore. Two small housekeeping items, neither a substantive loss: (1) the text says the step-by-step derivations are in debate-log.md, but that file is currently stale (round 1 only) and needs re-rendering with render-debate.mjs, and the derivations there are spread across several rounds' responses, some with superseded numbers; (2) the note that owner-occupier deferral delays part of the land-gain cash was dropped from section 2.4.
