// Content for the landing page.
// Everything here comes from research/policy-proposal.md, research/charts and research/debate.
// Rich text markup: [[termId]] or [[termId|shown text]] = glossary tooltip; {{sourceId}} = citation.
import debateData from '../../research/debate/debate.json';

export type Rich = string;

export type Source = { label: string; url: string };

export const sources = {
  acemogluRestrepo: { label: 'Acemoglu & Restrepo (2019), Automation and New Tasks', url: 'https://dspace.mit.edu/handle/1721.1/128829' },
  korinekSuh: { label: 'Korinek & Suh (2024), Scenarios for the Transition to AGI', url: 'https://www.nber.org/papers/w32255' },
  karabarbounis: { label: 'Karabarbounis & Neiman (2014), The Global Decline of the Labor Share', url: 'https://www.nber.org/papers/w19136' },
  anthropic: { label: 'Anthropic Institute (2026), Scenarios for our Economic Future', url: 'https://www.anthropic.com/institute/econ-scenarios' },
  yale: { label: 'Yale Budget Lab, AI and the labor market', url: 'https://budgetlab.yale.edu/research/evaluating-impact-ai-labor-market-current-state-affairs' },
  canaries: { label: 'Brynjolfsson, Chandar & Chen, Canaries in the Coal Mine?', url: 'https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine/' },
  deLoecker: { label: 'De Loecker, Eeckhout & Unger (2020), The Rise of Market Power', url: 'https://www.nber.org/papers/w23687' },
  dopper: { label: 'Döpper et al. (2025), Rising Markups and Consumer Preferences', url: 'https://www.nber.org/papers/w32739' },
  fda: { label: 'FDA, Conrad & Lutter (2019), Generic Competition and Drug Prices', url: 'https://www.fda.gov/media/133509/download' },
  aghion: { label: 'Aghion, Jones & Jones (2017), Artificial Intelligence and Economic Growth', url: 'https://www.nber.org/papers/w23928' },
  baumol: { label: 'Baumol (2012), The Cost Disease', url: 'https://yalebooks.yale.edu/book/9780300198157/' },
  knoll: { label: 'Knoll, Schularick & Steger (2017), No Price Like Home', url: 'https://econpapers.repec.org/RePEc:aea:aecrev:v:107:y:2017:i:2:p:331-53' },
  doepke: { label: 'Doepke & Schneider (2006), Inflation and the Redistribution of Nominal Wealth', url: 'https://faculty.wcas.northwestern.edu/mdo738/research/Doepke_Schneider_JPE_06.pdf' },
  pallotti: { label: 'Pallotti et al. (2023), Who Bears the Costs of Inflation?', url: 'https://www.nber.org/papers/w31896' },
  nyfed: { label: 'New York Fed (2026), Household Debt and Credit Report', url: 'https://www.newyorkfed.org/newsevents/news/research/2026/20261110' },
  feds: { label: 'FEDS Notes (2022), Fiscal policy and excess inflation during Covid-19', url: 'https://www.federalreserve.gov/econres/notes/feds-notes/fiscal-policy-and-excess-inflation-during-covid-19-a-cross-country-view-20220715.html' },
  bls: { label: 'BLS, The Economics Daily (2015), Long-term price trends', url: 'https://www.bls.gov/opub/ted/2015/long-term-price-trends-for-computers-tvs-and-related-items.htm' },
  fred: { label: 'FRED, Federal Reserve Bank of St. Louis (money and GDP series, 2026)', url: 'https://fred.stlouisfed.org/series/BOGMBASE' },
  gali: { label: 'Galí (2020), The effects of a money-financed fiscal stimulus', url: 'https://crei.cat/wp-content/uploads/2020/10/gali_jme2020-1.pdf' },
  buiter: { label: 'Buiter (2014), The Simple Analytics of Helicopter Money', url: 'https://cepr.org/publications/dp9998' },
  fischer: { label: 'Fischer, Sahay & Végh (2002), Modern Hyper- and High Inflations', url: 'https://www.nber.org/papers/w8930' },
  treasury: { label: 'US Treasury, Combined Statement of Receipts FY2009', url: 'https://fiscal.treasury.gov/files/reports-statements/combined-statement/cs2009/receipt.pdf' },
  frankel: { label: 'Frankel (2011), A Solution to Fiscal Procyclicality: Chile', url: 'https://www.nber.org/papers/w16945' },
  eurostat: { label: 'Eurostat, HICP at constant tax rates', url: 'https://ec.europa.eu/eurostat/statistics-explained/index.php/HICP_at_constant_tax_rates' },
  bordo: { label: 'Bordo, Landon Lane & Redish (2004), Good versus Bad Deflation', url: 'https://www.nber.org/papers/w10329' },
  jonesMarinescu: { label: 'Jones & Marinescu (2022), Alaska Permanent Fund Dividend', url: 'https://www.aeaweb.org/doi/10.1257/pol.20190299' },
  hendren: { label: 'Hendren & Sprung-Keyser (2020), A Unified Welfare Analysis', url: 'https://par.nsf.gov/servlets/purl/10237586' },
  norges: { label: 'Norges Bank (2025), Annual Report', url: 'https://www.norges-bank.no/en/news-events/publications/Annual-Report/2025-annual-report/web-report-2025-annual-report/' },
  altman: { label: 'Altman (2021), Moore’s Law for Everything', url: 'https://moores.samaltman.com/' },
  jakobsenKleven: { label: 'Jakobsen, Kleven et al. (2026), Taxing Top Wealth: Migration Responses', url: 'https://researchonline.lse.ac.uk/id/eprint/130959' },
  flint: { label: 'Flint v. Stone Tracy Co. (1911)', url: 'https://supreme.justia.com/cases/federal/us/220/107/' },
  moore: { label: 'Moore v. United States (2024)', url: 'https://www.supremecourt.gov/opinions/23pdf/22-800_jg6o.pdf' },
  ukcc: { label: 'UK Competition Commission, CC3 guidelines', url: 'https://assets.publishing.service.gov.uk/media/5a7c1b7340f0b645ba3c6bcc/cc3_revised.pdf' },
  amr: { label: 'Acemoglu, Manera & Restrepo (2020), Does the US Tax Code Favor Automation?', url: 'https://www.nber.org/papers/w27052' },
  torslov: { label: 'Tørsløv, Wier & Zucman (2018), The Missing Profits of Nations', url: 'https://www.nber.org/papers/w24701' },
  imfEpt: { label: 'IMF WP/22/187 (2022), Excess Profit Taxes', url: 'https://www.imf.org/en/Publications/WP/Issues/2022/09/16/Excess-Profit-Taxes-Historical-Perspective-and-Contemporary-Relevance-523550' },
  norway: { label: 'Norsk Petroleum, The petroleum tax', url: 'https://norskpetroleum.no/en/economy/petroleum-tax' },
  cbo: { label: 'CBO (2012), Distribution of corporate income tax', url: 'https://www.cbo.gov/publication/43373' },
  oecd620: { label: 'Johansson et al. (2008), Taxation and Economic Growth, OECD WP 620', url: 'https://www.oecd.org/economics/taxation-and-economic-growth_241216205486' },
  littlechild: { label: 'Littlechild (2024), Incentive regulation and RPI−X', url: 'https://www.jbs.cam.ac.uk/wp-content/uploads/2024/10/2024-eprg-littlechild-incentive-regulation.pdf' },
  kremerAmc: { label: 'Kremer, Levin & Snyder (2020), Advance Market Commitments', url: 'https://www.aeaweb.org/doi/10.1257/pandp.20201017' },
  kremer98: { label: 'Kremer (1998), Patent Buyouts', url: 'http://www.cptech.org/ip/health/prizefund/files/kremer-buyouts.pdf' },
  shleifer: { label: 'Shleifer (1985), A Theory of Yardstick Competition', url: 'https://ideas.repec.org/a/rje/randje/v16y1985iautumnp319-327.html' },
  banzhaf: { label: 'Banzhaf & Lavery (2010), Split-rate taxation in Pennsylvania', url: 'https://www.lincolninst.edu/app/uploads/2024/04/banzhaf-wp08sb1.pdf' },
  segu: { label: 'Segú (2020), Taxing vacancy in France', url: 'https://ideas.repec.org/a/eee/pubeco/v185y2020ics0047272719301409.html' },
  pittsburgh: { label: 'Governing, Pittsburgh land tax repeal', url: 'https://www.governing.com/archive/gov-land-tax.html' },
  iea: { label: 'IEA (2026), Key Questions on Energy and AI', url: 'https://iea.org/reports/key-questions-on-energy-and-ai/executive-summary' },
  grt: { label: 'Guerreiro, Rebelo & Teles (2022), Should Robots Be Taxed?', url: 'https://www.nber.org/papers/w23806' },
  korinekLockwood: { label: 'Korinek & Lockwood (2026), Public Finance in the Age of AI', url: 'https://www.nber.org/papers/w34873' },
  itif: { label: 'ITIF (2026), South Korea’s quasi robot tax', url: 'https://itif.org/publications/2026/02/09/industries-impacted-by-quasi-robot-tax-south-korea-reduced-industrial-robot-installations/' },
  irsPayroll: { label: 'IRS Topic 751, Social Security and Medicare withholding', url: 'https://www.irs.gov/taxtopics/tc751' },
  kasy: { label: 'Kasy & Lehner (2023), The Marienthal job guarantee', url: 'https://docs.iza.org/dp16088.pdf' },
  canada: { label: 'Government of Canada (2025), Removing the consumer carbon price', url: 'https://www.canada.ca/en/department-finance/news/2025/03/removing-the-consumer-carbon-price-effective-april-1-2025.html' },
  oecdVat: { label: 'OECD International VAT/GST Guidelines', url: 'https://www.oecd.org/taxation/international-vat-gst-guidelines_9789264271401-en' },
  usFedReg: { label: 'Federal Register (2025), OECD global tax deal', url: 'https://www.federalregister.gov/documents/full_text/html/2025/01/30/2025-02043.html' },
  proposal: { label: 'This project’s policy proposal, section 2.4 (illustrative)', url: 'https://github.com/FluffierEmily/emilys-curiosities/blob/main/projects/ai-macroeconomics/research/policy-proposal.md' },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof sources;

export const glossary: Record<string, { term: string; definition: string; source?: SourceId }> = {
  laborShare: { term: 'labor share', definition: 'The part of national income paid to workers as wages and benefits. The rest goes to owners of capital.', source: 'karabarbounis' },
  markup: { term: 'markup', definition: 'How far a price sits above the cost of making one more unit.', source: 'deLoecker' },
  marginalCost: { term: 'marginal cost', definition: 'The cost of producing one more unit.' },
  rent: { term: 'economic rent', definition: 'Income above what is needed to keep a resource in use: for example monopoly profit, or the value of a well-located plot of land.' },
  normalReturn: { term: 'normal return', definition: 'The return investors need to fund a project at all, roughly what a safe-ish investment pays.' },
  excessProfit: { term: 'excess profit', definition: 'Profit above the normal return on the capital a firm uses. Another name for economic rent.' },
  deflation: { term: 'deflation', definition: 'A fall in the overall price level.' },
  debtDeflation: { term: 'debt-deflation', definition: 'When falling prices and wages make fixed debts heavier, forcing sales that push prices down further (Irving Fisher, 1933).' },
  inflationBand: { term: 'inflation band', definition: 'A target range for inflation, here 1–3% a year, measured at constant tax rates.', source: 'eurostat' },
  coreInflation: { term: 'core inflation', definition: 'Inflation excluding volatile food and energy prices.' },
  seigniorage: { term: 'seigniorage', definition: 'The spending power a state gets from creating money.' },
  monetaryBase: { term: 'monetary base', definition: 'All money the central bank has created: cash in circulation plus the reserves banks keep at the central bank.', source: 'fred' },
  sovereignMoney: {
    term: 'sovereign money',
    definition: 'A reform where only the central bank creates money: banks must back every deposit in full and can no longer create money by lending. The chart’s upper bound also assumes people would hold as much of this interest-free money as they now hold in cash and deposits.',
  },
  nominalIncome: { term: 'nominal income', definition: 'Income in today’s money, before adjusting for price changes.' },
  realGrowth: { term: 'real growth', definition: 'Growth in output after removing the effect of price changes.' },
  gdp: { term: 'GDP', definition: 'Gross domestic product: the value of everything an economy produces in a year.' },
  topUp: { term: 'money top-up', definition: 'A small addition to the dividend paid in newly created money, set by the independent board only to keep income on its path.' },
  abundanceAccount: { term: 'abundance account', definition: 'The ring-fenced public account that collects rent-tax, wealth-fund and land-gain revenue and pays the citizen dividend.' },
  trendPanel: { term: 'trend panel', definition: 'An independent expert panel that estimates the account’s normal yearly inflow, so the dividend does not swing with profits.', source: 'frankel' },
  landValueTax: { term: 'land value tax', definition: 'A tax on the value of land alone, not the buildings on it.', source: 'oecd620' },
  landGainTax: { term: 'land-gain tax', definition: 'A yearly tax on the rise in land value above a base year. Today’s land wealth is not taxed; future gains are.' },
  harberger: { term: 'Harberger licence', definition: 'Owners declare a value, pay tax on it, and must sell at that price to anyone who offers it. Used here only for spectrum, orbital slots and grid connections.' },
  feeDividend: { term: 'fee-and-dividend', definition: 'A charge on a scarce resource, such as carbon, refunded equally to every person.' },
  priceCap: { term: 'price cap (inflation − X)', definition: 'A monopoly may raise prices by inflation minus a set efficiency factor X, so it keeps savings until the next review, then passes them on.', source: 'littlechild' },
  yardstick: { term: 'yardstick competition', definition: 'Setting a monopoly’s allowed price from comparable firms’ costs instead of its own.', source: 'shleifer' },
  amc: { term: 'advance market commitment', definition: 'Funders promise to buy a new product at a capped price, so firms can invest in making it.', source: 'kremerAmc' },
  patentBuyout: { term: 'patent buyout', definition: 'The state buys a patent at an auction-revealed price plus a markup and puts it in the public domain.', source: 'kremer98' },
  antitrust: { term: 'antitrust', definition: 'Law that stops firms gaining or abusing market power, for example through mergers.' },
  profitShifting: { term: 'profit shifting', definition: 'Booking profit in low-tax countries to cut tax bills.', source: 'torslov' },
  consolidated: { term: 'worldwide consolidated profit', definition: 'A company group’s profit added up across every country it operates in.' },
  allowance: { term: 'allowance for corporate capital', definition: 'A deduction for a normal return on all the capital a firm uses, whether borrowed or owned. Here only half the normal return is allowed.' },
  wealthFund: { term: 'citizen wealth fund', definition: 'A public investment fund owned by all citizens that pays them a share of its returns.', source: 'norges' },
  nonVoting: { term: 'non-voting shares', definition: 'Shares that receive dividends but carry no vote on how the company is run.' },
  shareLevy: { term: 'share levy', definition: 'Each year, large companies issue the citizen fund new non-voting shares equal to 1% of their shares.' },
  mvpf: { term: 'MVPF', definition: 'Marginal value of public funds: benefits to recipients per dollar of net government cost.', source: 'hendren' },
  vat: { term: 'VAT', definition: 'Value-added tax: a tax on consumption collected at each stage of production.' },
  payrollTax: { term: 'payroll tax', definition: 'A tax on wages, here the 7.65% US employer share.', source: 'irsPayroll' },
  robotTax: { term: 'robot tax', definition: 'A tax on automation equipment that replaces workers.', source: 'grt' },
  baumol: { term: 'Baumol’s cost disease', definition: 'Prices rise in sectors where productivity grows slowly, like care, compared with sectors where it grows fast, like manufacturing.', source: 'baumol' },
  cpi: { term: 'CPI', definition: 'Consumer price index: the average price of a typical basket of goods and services.' },
  necessitiesIndex: { term: 'necessities price index', definition: 'A price index for housing, energy, food and care, published next to CPI.' },
  jobGuarantee: { term: 'job guarantee', definition: 'A public offer of a paid job to anyone who wants one.', source: 'kasy' },
  demurrage: { term: 'demurrage', definition: 'Money that loses value if it is held instead of spent.' },
  excise: { term: 'excise', definition: 'A tax on a specific activity. US courts upheld the 1909 corporation tax as an excise on doing business in corporate form.', source: 'flint' },
  marginalTax: { term: 'marginal tax on new capital', definition: 'The share of the return on one more unit of investment taken in tax.' },
  extremeScenario: {
    term: 'extreme AI scenario',
    definition: 'The fastest of the Anthropic Institute’s three AI scenarios to 2030: US GDP ends 32.4% above a no-AI path and workers’ share of income falls from about 60% to 45%.',
    source: 'anthropic',
  },
  basicIncome: { term: 'basic income', definition: 'A regular cash payment to every adult with no conditions attached. This package’s version is the citizen dividend.' },
  currency: { term: 'cash in circulation', definition: 'Notes and coins held by the public. It pays no interest, which is why issuing more of it gives the state spending power.', source: 'fred' },
};

export type Segment =
  | { kind: 'text'; text: string }
  | { kind: 'term'; id: string; text: string }
  | { kind: 'cite'; id: SourceId };

/** Splits rich text into plain text, glossary terms and citations. */
export function parseRich(rich: Rich): Segment[] {
  const out: Segment[] = [];
  const re = /\[\[([a-zA-Z]+)(?:\|([^\]]+))?\]\]|\{\{([a-zA-Z0-9]+)\}\}/g;
  let last = 0;
  for (const m of rich.matchAll(re)) {
    if (m.index > last) out.push({ kind: 'text', text: rich.slice(last, m.index) });
    if (m[1]) out.push({ kind: 'term', id: m[1], text: m[2] ?? glossary[m[1]]?.term ?? m[1] });
    else out.push({ kind: 'cite', id: m[3] as SourceId });
    last = m.index + m[0].length;
  }
  if (last < rich.length) out.push({ kind: 'text', text: rich.slice(last) });
  return out;
}

/** Page sections, in scroll order. Each one is a checkpoint tab. */
export const sections = [
  { id: 'overview', label: 'The problem' },
  { id: 'diagram', label: 'The package' },
  { id: 'walkthrough', label: 'Step by step' },
] as const;

// ---------- Overview: problems, headline numbers, trend charts ----------

export const headline: Rich =
  'AI can grow the economy while shrinking the share of income that goes to work. The fix proposed here: a public [[abundanceAccount|account]] collects taxes on [[excessProfit|excess profits]] and rising land values, plus payouts from a citizen-owned stake in big companies, and pays every citizen the same dividend. In the [[extremeScenario|extreme AI scenario]] that comes to roughly $2,900–4,500 per adult a year around 2030 (illustrative) {{proposal}}.';

/** Problem tiles. `stat.label` may use [[term]] markup but not citations; the stat's own source is cited after it. */
export const problems: { id: string; title: string; body: Rich; stat: { value: string; label: Rich; source: SourceId } }[] = [
  {
    id: 'wages',
    title: 'Output can grow while wages shrink',
    body: 'Automation replaces tasks people did {{acemogluRestrepo}}. If machines can do every task, wages fall toward the cost of the machine {{korinekSuh}}. The global [[laborShare]] has been falling since the 1980s {{karabarbounis}}.',
    stat: { value: '60% → 45%', label: 'US [[laborShare|labor share]] by 2030 in the [[extremeScenario|extreme AI scenario]]', source: 'anthropic' },
  },
  {
    id: 'markups',
    title: 'Cheaper production doesn’t mean cheaper goods',
    body: 'US [[markup|markups]] rose from about 21% to 61% above [[marginalCost]] between 1980 and 2016 {{deLoecker}}. In consumer goods, costs fell while prices stayed put {{dopper}}.',
    stat: { value: '21% → 61%', label: 'Average US [[markup]] over cost, 1980 → 2016', source: 'deLoecker' },
  },
  {
    id: 'scarcity',
    title: 'The gains drift to what AI can’t make more of',
    body: 'As goods get cheaper, spending shifts to land, energy and care ({{aghion}}; [[baumol]] {{baumol}}). About 80% of the rise in house prices since WWII comes from land {{knoll}}.',
    stat: { value: '≈80%', label: 'Share of house-price growth since WWII due to land', source: 'knoll' },
  },
  {
    id: 'tools',
    title: 'Why not just print money or hand out cash?',
    body: 'Printing money pays for under 1% of [[gdp|GDP]] a year without pushing prices up {{fred}}, and higher prices hit savers, retirees and poorer households, not owners of land and shares ({{doepke}}; {{pallotti}}). Handing out cash while key goods are in short supply also raises prices: US pandemic stimulus added about 2.5 points to inflation {{feds}}.',
    stat: { value: '≈9.6% of GDP', label: 'What a $12,000-a-year [[basicIncome|basic income]] for every US adult would cost', source: 'fred' },
  },
];

export const observedTrends: Rich[] = [
  'No economy-wide AI job losses show up yet {{yale}}.',
  'Employment of 22-to-25-year-olds in the most AI-exposed jobs is about 19% below their peers’ {{canaries}}.',
  'With six or more generic makers, drug prices fall more than 95% below the brand price {{fda}}.',
  'In 1997–2015, PC and TV prices fell more than 90% while overall prices rose 48% {{bls}}.',
];

export type BarDatum = { label: string; value: number; display?: string; highlight?: boolean };

/** Each chart's `takeaway` is a one-line plain conclusion shown under it. */
export const charts = {
  laborShare: {
    title: 'US labor share in 2030, by AI scenario',
    unit: '%',
    source: 'anthropic' as SourceId,
    takeaway:
      'The faster AI spreads, the smaller workers’ slice: in the [[extremeScenario|extreme scenario]] the economy ends 32.4% above a no-AI path but the [[laborShare|labor share]] drops from about 60% to 45% {{anthropic}}.' as Rich,
    data: [
      { label: 'No AI', value: 60, display: '≈60%' },
      { label: 'Modest (GDP +1.6%)', value: 59.4 },
      { label: 'Substantial (GDP +8.3%)', value: 56.1 },
      { label: 'Extreme (GDP +32.4%)', value: 45.2, highlight: true },
    ] satisfies BarDatum[],
  },
  inflationIncidence: {
    title: 'Who paid for the 2021–23 euro-area inflation',
    unit: '% of three years’ income',
    source: 'pallotti' as SourceId,
    takeaway: 'Inflation is a costly way to share gains: it took 3–9% of three years’ income across these countries, and up to 14% from retirees {{pallotti}}.' as Rich,
    data: [
      { label: 'France', value: 3 },
      { label: 'Spain', value: 3 },
      { label: 'Germany', value: 7 },
      { label: 'Italy', value: 9 },
      { label: 'Retirees (worst case)', value: 14, display: 'up to 14%', highlight: true },
    ] satisfies BarDatum[],
  },
  relativePrices: {
    title: 'US price change, Dec 1997 – Aug 2015',
    unit: '%',
    source: 'bls' as SourceId,
    takeaway: 'PCs and TVs got more than 90% cheaper while prices overall rose 48%: what machines make can keep getting cheaper even while average prices creep up {{bls}}.' as Rich,
    data: [
      { label: 'PCs', value: -96 },
      { label: 'TVs', value: -94 },
      { label: 'Software', value: -63 },
      { label: 'Audio', value: -60 },
      { label: 'Cameras', value: -59 },
      { label: 'All items (CPI)', value: 47.7, highlight: true },
      { label: 'Cable TV', value: 80 },
    ] satisfies BarDatum[],
  },
  genericCompetition: {
    title: 'Generic drug price below brand, by number of makers',
    unit: '%',
    source: 'fda' as SourceId,
    takeaway: 'More competitors means lower prices: with six or more makers, generic drugs cost over 95% less than the brand {{fda}}.' as Rich,
    data: [
      { label: '1 maker', value: 39 },
      { label: '2 makers', value: 54 },
      { label: '4 makers', value: 79 },
      { label: '6+ makers', value: 95, display: '>95%', highlight: true },
    ] satisfies BarDatum[],
  },
  moneyCapacity: {
    title: 'How much printing money can pay for while inflation stays at 2%, % of GDP a year',
    source: 'fred' as SourceId,
    takeaway:
      'Even flat out, printing money covers a $12,000 [[basicIncome|basic income]] only [[sovereignMoney|if banks couldn’t create money]] and the economy grew over 11.5% a year; with today’s [[currency|cash]] it pays under 1% of [[gdp|GDP]] at normal growth {{fred}}.' as Rich,
    xLabel: 'Real growth of the economy per year',
    referenceLine: { value: 9.6, label: '$12,000 a year per adult ≈ 9.6% of GDP' },
    growth: [0, 3, 5, 10, 15],
    series: [
      { name: 'Cash in circulation (7.6% of GDP)', base: 0.076 },
      { name: 'All central-bank money (16.5%)', base: 0.165 },
      { name: 'If banks couldn’t create money (upper bound, 71%)', base: 0.712 },
    ],
    /** capacity = base × (growth + 2% target inflation) */
    capacity: (base: number, growth: number) => base * (growth + 2),
  },
};

// ---------- The package: policies and diagram ----------

export type PolicyId = 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7' | 'P8' | 'P9';
export type NodeId = PolicyId | 'ACCOUNT' | 'HOUSEHOLDS' | 'FIRMS';
export type Group = 'income' | 'funding' | 'prices' | 'scarcity' | 'fairness' | 'transition' | 'guardrails' | 'actor';

export type Policy = {
  id: PolicyId;
  name: string;
  tagline: string;
  group: Group;
  design: Rich[];
  why: Rich[];
  alternatives: Rich[];
  risks: Rich[];
};

export const policies: Policy[] = [
  {
    id: 'P1',
    name: 'Citizen dividend',
    tagline: 'An equal payment to every citizen from the abundance account, plus a small money top-up.',
    group: 'income',
    design: [
      'Every citizen gets the same payment from the [[abundanceAccount]].',
      'The payout is the account’s trend inflow, estimated by an independent [[trendPanel]]; a reserve absorbs swings.',
      'An independent board adds a small [[topUp]] each quarter to keep [[nominalIncome]] per citizen growing at trend [[realGrowth]] plus 2%.',
      'The top-up pauses when [[coreInflation]], at constant tax rates, rises above the top of the 1–3% [[inflationBand]].',
    ],
    why: [
      'It gives citizens a claim on output that does not depend on wages.',
      'Its funding grows as the [[laborShare]] falls, because capital income rises by the same amount.',
      'Paying the trend keeps profit swings out of the dividend: US corporate tax receipts fell 54.6% in fiscal 2009 {{treasury}}. Chile uses independent panels the same way {{frankel}}.',
      'Money-financed transfers raise demand more than debt-financed ones ({{gali}}; {{buiter}}), so money suits the stabilizing top-up.',
    ],
    alternatives: [
      'Inflation to punish hoarders: it hits savers and the poor, not owners of land and shares {{pallotti}}.',
      'A [[deflation]] target: falling prices make fixed debts heavier as wages fall ([[debtDeflation]]). Evidence that deflation is benign comes from mild episodes when incomes held {{bordo}}.',
      'Money creation as the main source: it funds under 1% of GDP a year from currency at normal growth {{fred}}.',
    ],
    risks: [
      'Political capture of money creation, the pattern behind every hyperinflation {{fischer}}.',
      'The dividend stays well below a full income for years {{proposal}}.',
    ],
  },
  {
    id: 'P2',
    name: 'Citizen wealth fund',
    tagline: 'Makes every citizen a part-owner of capital through a 1% yearly share levy.',
    group: 'funding',
    design: [
      'A passive, independent fund like Norway’s holds diversified [[nonVoting|non-voting shares]] {{norges}}.',
      'A [[shareLevy]]: large firms issue the fund new non-voting shares equal to 1% of their shares each year, framed as an [[excise]].',
      'It pays 3% of its value a year into the abundance account, under a constitutional payout rule.',
    ],
    why: [
      'If the labor share keeps falling, income has to come from owning capital.',
      'Alaska’s dividend has paid since 1982 with no drop in employment {{jonesMarinescu}}, with an [[mvpf|MVPF]] of 0.92 {{hendren}}.',
      'Paying in shares avoids valuing private firms or forcing them to raise cash {{altman}}.',
    ],
    alternatives: [
      'A broad wealth tax: a 1-point rise in the top rate cuts wealthy taxpayers by about 2% through migration {{jakobsenKleven}}.',
      'Voting stakes: they invite political meddling in companies.',
    ],
    risks: [
      'It builds slowly: about 10% of equity after 10 years {{proposal}}.',
      'Courts have not settled taxes on unrealized holdings {{moore}}.',
    ],
  },
  {
    id: 'P3',
    name: 'Rent tax on corporate profits',
    tagline: 'Taxes profit above half a normal return; the main source of the account.',
    group: 'funding',
    design: [
      'Taxes profit above an [[allowance]] of half the [[normalReturn]], at an illustrative 50%.',
      'Full allowance for power, grid and new housing, to speed up supply.',
      'Domestic groups are taxed on [[consolidated]], with credit for foreign tax.',
      'Markets with persistent [[excessProfit]] trigger a competition study.',
    ],
    why: [
      'It gives much of the [[rent]] to citizens and measures it; competition authorities already compare profits with the cost of capital {{ukcc}}.',
      'It taxes the normal return too, so revenue continues if competition turns rent into normal returns.',
      'It removes today’s tax bias toward automation {{amr}}.',
      'Rent taxes work: Norway taxes petroleum rent at 78% {{norway}}; a 10% excess-profit tax would raise global corporate tax revenue by 16% {{imfEpt}}.',
    ],
    alternatives: [
      'A bonus for every price cut: firms could cut quality or claim credit for price falls they did not cause.',
      'Temporary windfall taxes: firms expect them to recur, which deters investment.',
    ],
    risks: [
      'The [[marginalTax]] rises to about 33%, which lowers investment and, over time, wages {{cbo}}.',
      'Foreign-founded firms stay outside worldwide coverage; [[profitShifting]] is assumed to cut the base 30% {{torslov}}.',
    ],
  },
  {
    id: 'P4',
    name: 'Competition and public options',
    tagline: 'Makes AI’s cost savings show up as lower prices.',
    group: 'prices',
    design: [
      '[[antitrust|Antitrust]] for chips, cloud and frontier models: merger control, interoperability, data portability.',
      '[[priceCap|Price caps]] for natural monopolies such as the grid.',
      'Public compute and open models.',
      '[[amc|Advance market commitments]] and [[patentBuyout|patent buyouts]] for breakthrough goods.',
    ],
    why: [
      'Competition is the best-proven way to pass lower costs on: six or more generic makers cut drug prices more than 95% {{fda}}.',
      'Price caps pass a monopoly’s savings to customers at each review {{littlechild}}.',
      'The pneumococcal advance market commitment immunized more than 150 million children at a capped price {{kremerAmc}}.',
    ],
    alternatives: ['Relying on the rent tax alone: a tax on rent does not change a monopolist’s best price.'],
    risks: ['Weak enforcement and capture; benchmark caps with [[yardstick]] {{shleifer}}.'],
  },
  {
    id: 'P5',
    name: 'Scarcity capture',
    tagline: 'Stops gains leaking into land and other scarce assets.',
    group: 'scarcity',
    design: [
      'Move property taxes onto land value, phased in ([[landValueTax]]).',
      'A [[landGainTax]] on future land-value rises; owner-occupiers may defer it.',
      'Resource rent taxes on energy, minerals and water.',
      '[[harberger|Harberger licences]] for spectrum, orbital slots and grid connections.',
      '[[feeDividend]] charges on carbon and congested resources.',
    ],
    why: [
      'Land cannot be created or moved, so taxing it does not reduce its supply; recurrent property taxes are the least harmful to growth {{oecd620}}.',
      'Pennsylvania towns that taxed land more than buildings got more housing {{banzhaf}}.',
    ],
    alternatives: [
      '[[demurrage|Demurrage]] money: it pushes savers into land and other assets.',
      'Vacancy taxes alone: they barely move prices {{segu}}.',
    ],
    risks: ['Land valuation and backlash: Pittsburgh repealed its land tax after an 81% jump {{pittsburgh}}.'],
  },
  {
    id: 'P6',
    name: 'Bottleneck supply build-out',
    tagline: 'Shrinks scarcity by building more of what’s scarce.',
    group: 'scarcity',
    design: ['Zoning reform for housing.', 'Fast permitting for power and transmission.', 'Flexible grid connections for data centers.', 'Water efficiency and mineral recycling.'],
    why: [
      'Taxing scarcity captures rent; expanding supply shrinks it.',
      'Data-center electricity use is set to double from 485 TWh in 2025 to 950 TWh in 2030 {{iea}}.',
    ],
    alternatives: ['Taxing scarcity without building: rents stay high and the dividend bids up power and housing.'],
    risks: ['Local opposition and long lead times. Start now.'],
  },
  {
    id: 'P7',
    name: 'Tax neutrality and stage-aware taxes',
    tagline: 'Keeps the tax base working as automation advances.',
    group: 'fairness',
    design: [
      'No tax bias toward automation: new capital is taxed at least as much as labor.',
      'Employer [[payrollTax|payroll taxes]] move onto consumption ([[vat|VAT]]) over time.',
      'A temporary [[robotTax]]: 5.1%, 2.2%, 0.6% over three decades, then zero {{grt}}.',
      'If autonomous AI capital dominates, a yearly take of about 4% of it {{korinekLockwood}}.',
    ],
    why: [
      'US labor is taxed more than capital, pushing firms to over-automate; optimal taxes could raise employment about 4% {{amr}}.',
      'A permanent robot tax slows useful adoption: Korea installed about 28% fewer robots than Japan after cutting its credit {{itif}}.',
    ],
    alternatives: ['A permanent robot tax: hard to define and slows adoption.'],
    risks: ['The payroll-to-consumption swap shifts tax onto people living on the dividend or savings.'],
  },
  {
    id: 'P8',
    name: 'Transition support',
    tagline: 'Bridges the years before the dividend and fund scale up.',
    group: 'transition',
    design: ['A voluntary [[jobGuarantee]] in care, education and civic work.', 'Retraining and wage insurance for displaced mid-career workers.'],
    why: ['Work gives status, structure and purpose. Austria’s Marienthal job guarantee improved wellbeing {{kasy}}.'],
    alternatives: ['Cash only: it does not replace the structure and purpose of work.'],
    risks: ['Make-work. Keep it voluntary and focused on work that stays hard to automate.'],
  },
  {
    id: 'P9',
    name: 'Guardrails',
    tagline: 'Keeps the system credible and hard to raid.',
    group: 'guardrails',
    design: [
      'An independent board with a top-up-only mandate and a published rule.',
      'A [[necessitiesIndex]] next to [[cpi|CPI]]: if dividends bid up a necessity, respond with supply, not a bigger dividend.',
      'Constitutional protection for the account and the fund’s payout rule.',
      'Foreign digital services pay the same VAT as domestic ones {{oecdVat}}.',
    ],
    why: [
      'Every hyperinflation followed loss of control over money creation {{fischer}}.',
      'Canada’s carbon rebate was repealed despite being progressive {{canada}}; Alaska’s protected fund survived {{jonesMarinescu}}.',
    ],
    alternatives: ['Leaving rules to ordinary law: unprotected dividends get repealed.'],
    risks: ['International pushback: the US has declared the OECD global tax deal void {{usFedReg}}.'],
  },
];

/** Non-policy nodes in the diagram. */
export const actors: { id: Exclude<NodeId, PolicyId>; name: string; tagline: string; why: Rich[] }[] = [
  {
    id: 'ACCOUNT',
    name: 'Abundance account',
    tagline: 'Collects capital and scarcity income and pays the dividend.',
    why: [
      'Its sources grow as the labor share falls, with no new vote needed.',
      'In the extreme scenario it replaces about a fifth to two-fifths of lost labor income (illustrative) {{proposal}}.',
    ],
  },
  { id: 'HOUSEHOLDS', name: 'Households', tagline: 'Every citizen receives the same dividend and spends it.', why: ['Firms compete for that spending, so the lowest-cost producer wins.'] },
  { id: 'FIRMS', name: 'Firms and AI producers', tagline: 'AI lowers their costs; competition turns that into lower prices.', why: ['Goods get cheaper relative to incomes, so purchasing power rises {{bls}}.'] },
];

/** Money and influence flows between diagram nodes. */
export const flows: { from: NodeId; to: NodeId; label: string; kind: 'money' | 'rule' | 'goods' }[] = [
  { from: 'P3', to: 'ACCOUNT', label: 'rent-tax revenue', kind: 'money' },
  { from: 'P2', to: 'ACCOUNT', label: '3% payout', kind: 'money' },
  { from: 'P5', to: 'ACCOUNT', label: 'land-gain and resource revenue', kind: 'money' },
  { from: 'P7', to: 'ACCOUNT', label: 'AI capital take (later)', kind: 'money' },
  { from: 'ACCOUNT', to: 'P1', label: 'trend payout', kind: 'money' },
  { from: 'P9', to: 'P1', label: 'small money top-up', kind: 'rule' },
  { from: 'P1', to: 'HOUSEHOLDS', label: 'equal dividend', kind: 'money' },
  { from: 'P8', to: 'HOUSEHOLDS', label: 'jobs and retraining', kind: 'rule' },
  { from: 'HOUSEHOLDS', to: 'FIRMS', label: 'spending', kind: 'money' },
  { from: 'FIRMS', to: 'HOUSEHOLDS', label: 'cheaper goods', kind: 'goods' },
  { from: 'P4', to: 'FIRMS', label: 'competition lowers prices', kind: 'rule' },
  { from: 'P3', to: 'P4', label: 'excess-profit reports', kind: 'rule' },
  { from: 'FIRMS', to: 'P2', label: '1% share levy', kind: 'money' },
  { from: 'P6', to: 'P5', label: 'more supply, less scarcity', kind: 'rule' },
];

// ---------- Counterarguments from the stress test ----------

export type DebatePair = {
  id: string;
  round: number;
  severity: string;
  objection: string;
  argument: string;
  answerType: 'fix' | 'rebuttal' | 'concession';
  answerTitle: string;
  answer: string;
  status: string;
  evidence: { claim: string; url?: string }[];
};

type RawExchange = {
  round: number;
  objection: { id: string; targets: string[]; severity: string; title: string; argument: string; evidence?: { claim: string; url?: string }[] };
  response: { type: 'fix' | 'rebuttal' | 'concession'; title: string; response: string; evidence?: { claim: string; url?: string }[] } | null;
  finalStatus: string;
};

const exchanges = (debateData as { exchanges: RawExchange[] }).exchanges;

/** Counterargument/answer pairs for a diagram node. "SYSTEM" objections attach to the account. */
export function debateFor(node: NodeId): DebatePair[] {
  const key = node === 'ACCOUNT' ? 'SYSTEM' : node;
  return exchanges
    .filter((ex) => ex.objection.targets.includes(key) && ex.response)
    .map((ex) => ({
      id: ex.objection.id,
      round: ex.round,
      severity: ex.objection.severity,
      objection: ex.objection.title,
      argument: ex.objection.argument,
      answerType: ex.response!.type,
      answerTitle: ex.response!.title,
      answer: ex.response!.response,
      status: ex.finalStatus,
      evidence: [...(ex.objection.evidence ?? []), ...(ex.response!.evidence ?? [])],
    }));
}

/** Stress-test totals from research/debate/debate-log.md. `resolved` and `limitations` count issues, not objections: 2 issues were raised twice. */
export const debateSummary = { rounds: 5, raised: 20, issues: 18, resolved: 14, limitations: 4 };

// ---------- Walkthrough ----------

export type Visual = 'robot' | 'dividend' | 'account' | 'prices' | 'land' | 'band' | 'stages' | 'bridge' | 'shield' | 'funding';

export const walkthrough: { id: string; title: string; body: Rich; visual: Visual; policies: NodeId[]; chart?: keyof typeof charts }[] = [
  {
    id: 'w1',
    title: 'Machines make more with fewer workers',
    body: 'In the [[extremeScenario|extreme AI scenario]], [[gdp|GDP]] ends 32.4% above a no-AI path but the [[laborShare]] falls from 60% to 45% {{anthropic}}. Output grows; wages don’t keep up.',
    visual: 'robot',
    policies: [],
    chart: 'laborShare',
  },
  {
    id: 'w2',
    title: 'So everyone gets a dividend',
    body: 'Every citizen receives the same payment, whether or not they work. It is a share of what the economy produces, not a wage.',
    visual: 'dividend',
    policies: ['P1'],
  },
  {
    id: 'w3',
    title: 'Paid from capital’s growing share',
    body: 'The [[abundanceAccount]] collects a tax on [[excessProfit]], payouts from a citizen-owned fund, and a tax on land gains. As capital earns more, the account grows.',
    visual: 'account',
    policies: ['ACCOUNT', 'P3', 'P2', 'P5'],
  },
  {
    id: 'w4',
    title: 'Competition turns cheaper production into cheaper goods',
    body: '[[antitrust|Antitrust]], public options and [[priceCap|price caps]] make savings reach prices. With six or more competitors, drug prices fall over 95% {{fda}}.',
    visual: 'prices',
    policies: ['P4'],
    chart: 'genericCompetition',
  },
  {
    id: 'w5',
    title: 'Land and bottlenecks don’t soak up the gains',
    body: 'A [[landGainTax]] and resource rents capture scarcity, while new housing, power and grid shrink it. About 80% of house-price growth came from land {{knoll}}.',
    visual: 'land',
    policies: ['P5', 'P6'],
  },
  {
    id: 'w6',
    title: 'Prices stay steady',
    body: 'An independent board keeps [[coreInflation]] in a 1–3% band. It adds a small [[topUp]] only when income falls below its path. Inflation is never used as a weapon, because it hurts savers and retirees most {{pallotti}}.',
    visual: 'band',
    policies: ['P1', 'P9'],
    chart: 'inflationIncidence',
  },
  {
    id: 'w7',
    title: 'Taxes keep working at every stage',
    body: 'No tax bias toward automation, a short-lived [[robotTax]], consumption taxes as wages shrink, and later a ~4% yearly take from autonomous AI capital {{korinekLockwood}}.',
    visual: 'stages',
    policies: ['P7'],
  },
  {
    id: 'w8',
    title: 'A bridge for people in between',
    body: 'A voluntary [[jobGuarantee]], retraining and wage insurance carry displaced workers until the dividend scales up {{kasy}}.',
    visual: 'bridge',
    policies: ['P8'],
  },
  {
    id: 'w9',
    title: 'Locked in so it can’t be raided',
    body: 'Constitutional protection, a top-up-only board and a [[necessitiesIndex]] keep the system credible. Canada’s unprotected carbon rebate was repealed {{canada}}.',
    visual: 'shield',
    policies: ['P9'],
  },
  {
    id: 'w10',
    title: 'What it adds up to',
    body: 'Illustratively, the account pays about $2,900–4,500 per adult a year around 2030 and $4,500–6,100 a year about 20 years in. That replaces a fifth to two-fifths of lost labor income in the [[extremeScenario|extreme scenario]]: a real floor, not yet a full income {{proposal}}.',
    visual: 'funding',
    policies: ['ACCOUNT'],
  },
];

export const funding = {
  note: 'Illustrative, extreme scenario, % of GDP; 1% of GDP ≈ $1,250 per US adult a year',
  source: 'proposal' as SourceId,
  rows: [
    { source: 'Wealth fund payout (P2)', phase1: '0.3%', phase2: '1.2%' },
    { source: 'Rent tax above today’s yield (P3)', phase1: '1.8–3.1%', phase2: '1.8–3.1%' },
    { source: 'Land-gain tax (P5)', phase1: '0.2%', phase2: '0.6%' },
  ],
  total: { phase1: '2.3–3.6%', phase2: '3.6–4.9%' },
  perAdult: { phase1: '$2,900–4,500', phase2: '$4,500–6,100' },
};
