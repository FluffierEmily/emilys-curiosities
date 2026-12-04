// Plain-language summaries of each stress-test exchange in research/debate/debate.json.
// Each one restates the objection and the answer in a sentence or two, with no new facts.
// The full original text stays available behind a disclosure in the modal.
import type { Rich } from './content';

export type PlainExchange = {
  /** A short plain title shown in the collapsed row. Plain text: it sits inside a <summary>, so no markup. */
  title: string;
  objection: Rich;
  answer: Rich;
};

export const plainDebate: Record<string, PlainExchange> = {
  'C1-1': {
    title: 'A tax on excess profit can’t lower prices by itself',
    objection:
      'Taking a share of a company’s [[excessProfit|excess profit]] doesn’t change the price that earns it the most. So the rent tax can collect money, but it can’t turn AI’s savings into lower prices, as the first draft claimed.',
    answer:
      'Agreed. The rent tax is now described as a way to collect [[rent]] for citizens and to flag markets with persistently high profits for a competition study. Lowering prices is the job of Competition and public options.',
  },
  'C1-2': {
    title: 'The first dividend rule would shrink when workers need it most',
    objection:
      'The first draft tied the dividend to total income per citizen. In the [[extremeScenario|extreme AI scenario]] total income rises while wages stay flat, so that rule would pay little or nothing exactly when jobs are disappearing.',
    answer:
      'Agreed. The dividend is now paid mainly from the [[abundanceAccount]], which collects taxes on capital and scarce assets, so it grows by itself as workers’ share falls. The independent board keeps only a small [[topUp|money top-up]], and the proposal admits the account does not replace the whole loss.',
  },
  'C1-3': {
    title: 'Nothing paid for a dividend this big',
    objection:
      'None of the funding sources raised enough. The wealth fund would pay under 1% of [[gdp|GDP]] after 10 years, and moving property taxes onto land changes who pays, not how much is raised.',
    answer:
      'Agreed. The proposal added a funding table, phase by phase, that counts only new money. The rent tax carries most of the weight, a new [[landGainTax]] reaches future land-value rises, and the proposal now says a full $12,000 dividend comes only late.',
  },
  'C1-4': {
    title: 'Taxes that get spent again don’t cool prices',
    objection:
      'The draft said taxing land and scarce resources would pull money out of circulation and keep prices down. But tax money that is spent again stays in the economy, and how it is spent is up to lawmakers, not the independent board.',
    answer:
      'Agreed, and that claim was dropped. Keeping prices steady is now the board’s job alone: it sizes its small [[topUp|money top-up]] to keep [[coreInflation]] inside a 1–3% band.',
  },
  'C1-5': {
    title: 'Falling prices would squeeze people with debts',
    objection:
      'The draft let prices fall several percent a year. [[deflation|Falling prices]] make fixed debts like mortgages heavier just as displaced workers’ pay falls ([[debtDeflation]]), and they reward people for sitting on cash.',
    answer:
      'Agreed. The falling-price target was replaced with a 1–3% [[inflationBand]]. Average prices now rise slowly, while AI-made goods still get cheaper compared with everything else, as PCs and TVs did in 1997–2015 {{bls}}.',
  },
  'C1-6': {
    title: 'The rent tax would make machines cheaper than workers',
    objection:
      'If the rent tax lets firms deduct the full [[normalReturn]] on new investment, robots and software pay no tax on the margin while wages are still taxed. That tilts firms toward automating, the very bias that Tax neutrality is meant to remove.',
    answer:
      'Agreed. Firms may now deduct only half the normal return at first, so new machines bear real tax. The cost is stated openly: ordinary investment keeps paying some tax. This came back in a later round as “In the long run, machines would pay no tax again”.',
  },
  'C1-7': {
    title: 'The share handover is a wealth tax in disguise',
    objection:
      'Making big companies give the fund new shares worth 1% of the company every year works like a 1% yearly wealth tax. Firms could dodge it by staying small or private, borrowing instead of issuing shares, or moving abroad, and courts have not settled whether such a tax is allowed {{moore}}.',
    answer:
      'Agreed that it works like a 1% yearly tax on company value. It now covers all large firms, private ones and local branches of foreign groups included, stays fixed at 1%, and protects the fund’s shares from being squeezed by controlling owners. Borrowing instead of issuing shares, gaming the size limit and the open court question remain stated risks.',
  },
  'C1-8': {
    title: 'Taxing foreign AI firms invites US retaliation',
    objection:
      'The draft assumed any country could tax foreign AI firms on what they sell there. The US has rejected the global tax deal {{usFedReg}} and hits back at sales-based taxes, and no country can order a foreign company to hand it shares.',
    answer:
      'Agreed. The [[shareLevy]] now applies only to domestic firms and local branches of foreign groups, and the rent tax follows normal tax rules except among treaty partners. Foreign digital sales are taxed through [[vat|VAT]], which follows OECD guidelines {{oecdVat}}. How much foreign AI profit a country can reach is left as an open question.',
  },
  'C2-1': {
    title: 'The first funding table didn’t add up',
    objection:
      'The new funding table broke its own rules. It counted the [[topUp|money top-up]] as steady income although it is meant to average near zero, its avoidance range went above the no-avoidance estimate, and the land row had no working behind it.',
    answer:
      'Agreed on all points, and the table was rebuilt. The top-up is out, the rent tax takes an explicit 30% cut for [[profitShifting|profit shifting]], and the land row is built up from official land values. The totals fell, and the proposal now says a full $12,000 dividend is not reached around 2030 or 20 years in.',
  },
  'C2-2': {
    title: 'Firms would book their profits in tax havens',
    objection:
      'A 50% tax on profit made in the country makes it very tempting to book AI profit in low-tax countries instead, and AI profit sits in things that are easy to move, such as model weights and patents.',
    answer:
      'Agreed. Companies headquartered in the country are now taxed on their [[consolidated]], with credit for tax paid abroad, so booking profit in a haven saves them nothing. Foreign firms’ local branches can still shift profit, so the revenue estimate is cut by about 30%.',
  },
  'C2-3': {
    title: 'If competition works, the main funding source shrinks',
    objection:
      'If Competition and public options succeeds, it competes away the [[excessProfit|excess profit]] that the rent tax depends on, so the dividend would need the pricing policy to fail. It is also disputed how much of capital’s rising share is really [[rent]].',
    answer:
      'Agreed. Firms now deduct only half the [[normalReturn]] for good, so the rent tax also collects from ordinary returns. Even with no excess profit left, it still raises the low end of the funding table’s range.',
  },
  'C2-4': {
    title: 'In the long run, machines would pay no tax again',
    objection:
      'The earlier fix let the deduction grow to the full normal return over time. In the end, new machines would again pay almost no tax on the margin while wages are still taxed, bringing back the bias toward automation.',
    answer:
      'Agreed. The half deduction is now permanent, so new machines always bear real tax, while power, grid and new housing get the full deduction to keep their build-out cheap. The proposal concedes that wages stay taxed well above the level research finds best {{amr}}, and that cutting them further needs money it does not name.',
  },
  'C2-5': {
    title: 'The dividend would fall in recessions',
    objection:
      '[[excessProfit|Excess profits]] swing hard with the economy, so a dividend paid straight from them would be cut deepest in recessions. US corporate tax receipts fell 54.6% in fiscal 2009 {{treasury}}.',
    answer:
      'Agreed. The account now puts its income into a reserve and smooths the payout over several years, so one bad year brings a small dip instead of a deep cut. A long slump can still drain the reserve, and that is stated as a risk.',
  },
  'C3-1': {
    title: 'The estimate ignored firms investing less',
    objection:
      'The funding table assumed businesses keep investing as much as before, even though the rent tax raises the tax on new equipment from near zero. Less investment means less to tax, and part of the tax ends up falling on wages {{cbo}}.',
    answer:
      'Agreed. The rent tax’s estimate is now cut for lower investment and for the power, grid and housing exemption. The risks now say plainly that part of the tax falls on wages and that corporate taxes are the most harmful to growth {{oecd620}}.',
  },
  'C3-2': {
    title: 'New AI firms could set up abroad from day one',
    objection:
      'Taxing home-based companies on their worldwide profit makes being based here expensive. A future AI start-up could simply set up a foreign parent company from the start, as US firms did in an earlier wave of moves abroad.',
    answer:
      'Partly fixed. A company now counts as domestic if it is registered here, run from here, or was mostly owned by residents while private, so a home-grown start-up can’t escape just by registering abroad. A firm founded, funded and run abroad stays outside, and the proposal says this coverage may shrink over time.',
  },
  'C3-3': {
    title: 'The fund estimate ignored what the rent tax does to share prices',
    objection:
      'The wealth fund’s estimate assumed company values climb as profits rise. But share prices follow after-tax profit, and the rent tax takes a bigger slice. The rent-tax row also treated national income as if it were [[gdp|GDP]], slightly overstating it.',
    answer:
      'Agreed on both. Company values are now held flat relative to GDP, and the rent-tax base is converted properly. The totals fell a little but still replace about a fifth to two-fifths of lost labor income {{proposal}}.',
  },
  'C3-4': {
    title: 'A five-year average pays out too late',
    objection:
      'Paying the average of the last five years’ income means the dividend lags years behind a fast AI surge, just when it is needed most, and it piles up a large unspent balance that is tempting to raid.',
    answer:
      'Agreed. The account now pays each year’s expected normal income, estimated by an independent [[trendPanel]] as Chile does {{frankel}}. The reserve is capped at one year’s payout, extra is paid out at once, and the reserve gets the same constitutional protection. New risk: the panel could misjudge the trend during an AI surge.',
  },
  'C3-5': {
    title: 'A new sales tax could switch off the money top-up',
    objection:
      'Swapping employer [[payrollTax|payroll taxes]] for a new consumption tax ([[vat|VAT]]) raises prices once. That could push inflation out of its band and switch off the board’s top-up for the wrong reason, and the new tax also falls on people living on the dividend.',
    answer:
      'Agreed on both. Inflation is now measured at constant tax rates, as Europe’s statistics office already does {{eurostat}}, so a tax change doesn’t trigger the pause. The proposal now states that people living on the dividend or on savings pay part of the cost of the swap.',
  },
  'C4-1': {
    title: 'A math slip understated the tax on new machines',
    objection:
      'The proposal’s math was off: with the half deduction, the [[marginalTax]] is about 33%, not 25% {{proposal}}. That is well above the tax on wages, so the package should defend the gap instead of claiming the two are equal.',
    answer:
      'Agreed. The figure is corrected and the revenue estimate trimmed slightly. Tax neutrality’s goal is now that new capital is taxed at least as much as labor, and the gap is defended because the research optimum also taxes capital more than labor {{amr}}.',
  },
  'C4-2': {
    title: 'The proposal became too hard to read',
    objection:
      'After several rounds of fixes, the proposal was buried in calculations and rebuttals. A reader looking for what the package does and what it costs had to dig for it.',
    answer:
      'Agreed. The proposal was rewritten as a shorter read, with the step-by-step working moved to the debate log. Every design decision was kept.',
  },
};
