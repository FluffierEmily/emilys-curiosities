// Sources and glossary for the Dignity Guarantee page.
// Every entry comes from research/policy-proposal.md and research/report.md
// (their glossary table, their inline links and the report's "Key sources").
// A link to a file in this repository names a section by its heading. The plugin in vite.config.ts reads the
// file at build time, so the link's line range (?plain=1#L10-L20) is always that section's, and the link opens
// the commit the page was built from. A test checks each range against the file again.
import { num, rates } from '../../research/calculations/index.ts';
import type { Source } from '../landing/page';
import type { SectionRanges } from '../research-sections';
import firstLog from '../../research/debate/debate-log.md?sections';
import secondLog from '../../research/debate-fable/debate-log.md?sections';
import proposalSections from '../../research/policy-proposal.md?sections';
import reportSections from '../../research/report.md?sections';

export const REPO = `https://github.com/FluffierEmily/emilys-curiosities/blob/${__SOURCE_REF__}/projects/ai-macroeconomics/research`;

/** A link to the section of `file` under `heading`. Throws if the file has no single heading with that text. */
const section = (file: string, sections: SectionRanges) => (heading: string) => {
  const range = sections[heading];
  if (!range) throw new Error(`research/${file} has no single heading "${heading}"`);
  return `${REPO}/${file}?plain=1#L${range[0]}-L${range[1]}`;
};
const P = section('policy-proposal.md', proposalSections);
const R = section('report.md', reportSections);
const LOG1 = section('debate/debate-log.md', firstLog);
const LOG2 = section('debate-fable/debate-log.md', secondLog);

const FIRST = 'First stress test (Claude Opus 5.5)';
const SECOND = 'Second stress test (Claude Fable 5.2)';

/** One source per exchange of a stress test, e.g. `debateC11` for the section "### C1-1" of its log. */
function exchanges(sections: SectionRanges, link: (heading: string) => string, review: string) {
  const ids = Object.keys(sections).flatMap((h) => h.match(/^### ([CF]\d-\d+)$/)?.[1] ?? []);
  return Object.fromEntries(ids.map((id) => [`debate${id.replace('-', '')}`, { label: `${review}: debate log, ${id}`, url: link(`### ${id}`) }])) as Record<
    `debate${string}`,
    Source
  >;
}

export const sources = {
  // This project's own documents
  proposal: { label: 'The Dignity Guarantee: policy proposal, summary', url: P('## Summary') },
  proposalProblem: { label: 'Dignity Guarantee proposal, section 1: the problem', url: P('## 1. The problem') },
  proposalHouseholds: { label: 'Dignity Guarantee proposal, section 2.3: what each household is guaranteed', url: P('### 2.3 What each household is guaranteed') },
  proposalRollout: { label: 'Dignity Guarantee proposal, section 3: rollout and triggers', url: P('## 3. Rollout and triggers') },
  proposalCost: { label: 'Dignity Guarantee proposal, section 5: cost and funding by phase', url: P('## 5. Cost and funding by phase') },
  proposalBudget: { label: 'Dignity Guarantee proposal, section 5.1: the budget, phase by phase', url: P('### 5.1 The budget, phase by phase') },
  proposalWork: { label: 'Dignity Guarantee proposal, section 5.2: how the work response is scored', url: P('### 5.2 How the work response is scored') },
  proposalRates: { label: 'Dignity Guarantee proposal, section 5.3: the tax rates', url: P('### 5.3 The tax rates') },
  proposalWho: { label: 'Dignity Guarantee proposal, section 5.4: who gains and who pays', url: P('### 5.4 Who gains and who pays') },
  proposalSustain: { label: 'Dignity Guarantee proposal, section 6: long-run sustainability', url: P('## 6. Long-run sustainability') },
  proposalWorkCases: { label: 'Dignity Guarantee proposal, section 6.1: if the work response is different', url: P('### 6.1 If the work response is different') },
  proposalAiJobs: { label: 'Dignity Guarantee proposal, section 6.2: if AI takes the jobs', url: P('### 6.2 If AI takes the jobs') },
  proposalRisks: { label: 'Dignity Guarantee proposal, section 7: risks and open questions', url: P('## 7. Risks and open questions') },
  proposalScarce:{ label: 'Dignity Guarantee proposal, section 6.3: if growth depends on scarce resources', url: P('### 6.3 If growth depends on scarce resources') },
  proposalN1: { label: 'Dignity Guarantee proposal, N1: cash floor', url: P('### N1: Cash floor') },
  proposalN2: { label: 'Dignity Guarantee proposal, N2: payment rails and wage data', url: P('### N2: Payment rails and wage data') },
  proposalN3: { label: 'Dignity Guarantee proposal, N3: housing guarantee', url: P('### N3: Housing guarantee') },
  proposalN4: { label: 'Dignity Guarantee proposal, N4: social housing builder', url: P('### N4: Social housing builder') },
  proposalN5: { label: 'Dignity Guarantee proposal, N5: no-slum standards', url: P('### N5: No-slum standards') },
  proposalN6: { label: 'Dignity Guarantee proposal, N6: health care for all', url: P('### N6: Health care for all') },
  proposalN7: { label: 'Dignity Guarantee proposal, N7: child care and early learning', url: P('### N7: Child care and early learning') },
  proposalN8: { label: 'Dignity Guarantee proposal, N8: everyday essentials', url: P('### N8: Everyday essentials') },
  proposalN9: { label: 'Dignity Guarantee proposal, N9: enforceable rights and automatic enrolment', url: P('### N9: Enforceable rights and automatic enrolment') },
  proposalN10: { label: 'Dignity Guarantee proposal, N10: capital and land revenue', url: P('### N10: Capital and land revenue') },
  proposalN11: { label: 'Dignity Guarantee proposal, N11: the dignity levy and the dignity account', url: P('### N11: The dignity levy and the dignity account') },
  proposalN12: { label: 'Dignity Guarantee proposal, N12: supply, competition and guardrails', url: P('### N12: Supply, competition and guardrails') },
  proposalN13: { label: 'Dignity Guarantee proposal, N13: public building corps', url: P('### N13: Public building corps') },
  report: { label: 'Dignity Guarantee research report, summary', url: R('## Summary') },
  reportBudget: { label: 'Dignity Guarantee report, section 1.2: costs by household type', url: R('### 1.2 Costs by household type') },
  reportSpread: { label: 'Dignity Guarantee report, section 1.3: the high-cost spread', url: R('### 1.3 The high-cost spread') },
  reportNeeds: { label: 'Dignity Guarantee report, section 1.4: what follows for the design', url: R('### 1.4 What follows for the design') },
  reportGap: { label: 'Dignity Guarantee report, section 2: what people get today and the gap', url: R('## 2. What people get today and the gap') },
  reportJobless: {
    label: 'Dignity Guarantee report, section 2.1: an adult with no job after unemployment insurance',
    url: R('### 2.1 An adult with no job after unemployment insurance'),
  },
  reportGuarantee: { label: 'Dignity Guarantee report, section 3.2: the guarantee by household type', url: R('#### The guarantee by household type') },
  reportFloor: { label: 'Dignity Guarantee report, section 3.2: the cash floor', url: R('### 3.2 The cash floor (N1)') },
  reportRecords: { label: 'Dignity Guarantee report, section 3.3: records that answer software', url: R('#### Records that answer software') },
  reportHousing: { label: 'Dignity Guarantee report, section 3.4: housing guarantee', url: R('### 3.4 Housing guarantee (N3)') },
  reportMoving: { label: 'Dignity Guarantee report, section 3.4: staying put after a job loss', url: R('#### Staying put after a job loss') },
  reportBuilder: { label: 'Dignity Guarantee report, section 3.5: the social-housing builder', url: R('### 3.5 The social-housing builder (N4)') },
  reportCorps: { label: 'Dignity Guarantee report, section 3.10: public building corps', url: R('### 3.10 Public building corps (N13)') },
  reportSlums: { label: 'Dignity Guarantee report, section 4: avoiding slums', url: R('## 4. Avoiding slums') },
  reportCost: { label: 'Dignity Guarantee report, section 5.2: cost by phase', url: R('### 5.2 Cost by phase') },
  reportFunding: { label: 'Dignity Guarantee report, section 5.4: funding by phase', url: R('### 5.4 Funding by phase') },
  reportAi: { label: 'Dignity Guarantee report, section 6.2: cost and balance in four AI scenarios', url: R('### 6.2 Cost and balance in four AI scenarios') },
  reportDurability: { label: 'Dignity Guarantee report, section 6.5: political durability', url: R('### 6.5 Political durability') },
  reportRisks: { label: 'Dignity Guarantee report, section 7: risks and open questions', url: R('## 7. Risks and open questions') },
  reportStress: { label: 'Dignity Guarantee report, stress test', url: R('## Stress test') },
  debateLog1: { label: `${FIRST}: debate log, result`, url: LOG1('## Result') },
  debateLog2: { label: `${SECOND}: debate log, result`, url: LOG2('## Result') },
  ...exchanges(firstLog, LOG1, FIRST),
  ...exchanges(secondLog, LOG2, SECOND),
  // Living costs
  epi: { label: 'EPI Family Budget Calculator, 2026 data', url: 'https://files.epi.org/uploads/fbc_data_2026.xlsx' },
  hudRents: { label: 'HUD FY2026 50th-percentile rents by county', url: 'https://www.huduser.gov/portal/datasets/50thper/FY2026_FMR_50_county.xlsx' },
  usdaFood: { label: 'USDA food plans, October 2026', url: 'https://fns-prod.azureedge.us/sites/default/files/resource-files/CostofFoodOct2026LowModLib.pdf' },
  kffPremiums: { label: 'KFF, average marketplace premiums by metal tier', url: 'https://www.kff.org/affordable-care-act/state-indicator/average-marketplace-premiums-by-metal-tier/' },
  alice: { label: 'United For ALICE, national overview', url: 'https://unitedforalice.org/national-overview' },
  cps: { label: 'Census, CPS ASEC 2026 public-use file', url: 'https://www2.census.gov/programs-surveys/cps/datasets/2026/march/asecpub26csv.zip' },
  ndi: { label: 'National Disability Institute, the extra costs of living with a disability', url: 'https://www.nationaldisabilityinstitute.org/wp-content/uploads/2020/10/extra-costs-living-with-disability-brief.pdf' },
  // Today's gaps
  dol: { label: 'US Department of Labor, UI Data Summary (Q3 2026)', url: 'https://oui.doleta.gov/unemploy/data_summary/DataSum.asp' },
  crsSnap: { label: 'CRS R48552 (2025), SNAP changes in the 2025 budget law', url: 'https://www.everycrsreport.com/files/2025-08-15_R48552_9be5584931572bcb87dfdc4f81443a4814f07864.html' },
  censusUninsured: { label: 'Census P60-291 (2026), Health Insurance Coverage in the United States', url: 'https://www.census.gov/library/publications/2026/demo/p60-291.html' },
  crsMedicaid: { label: 'CRS R48633 (2025), Medicaid in the 2025 budget law', url: 'https://www.everycrsreport.com/files/2025-08-18_R48633_a79fb3a275a2a9832e6e280a09661d5efda64618.pdf' },
  nlihcGap: { label: 'NLIHC (2026), The Gap: a shortage of affordable homes', url: 'https://nlihc.org/news/nlihc-releases-gap-2026-shortage-affordable-homes' },
  ahar: { label: 'NLIHC on HUD’s 2025 Annual Homelessness Assessment Report', url: 'https://nlihc.org/resource/hud-2025-annual-homelessness-assessment-report-finds-first-reduction-overall-homelessness' },
  kffExpansion: { label: 'KFF, status of state Medicaid expansion decisions', url: 'https://www.kff.org/medicaid/status-of-state-medicaid-expansion-decisions/' },
  nieer: { label: 'NIEER, State of Preschool Yearbook 2025', url: 'https://nieer.org/yearbook/2025/executive-summary' },
  // Evidence on cash, housing and services
  fack: { label: 'Fack (2006), housing benefit and rents in France', url: 'https://ideas.repec.org/p/hal/journl/hal-00813573.html' },
  chettyHendrenKatz: { label: 'Chetty, Hendren & Katz (2016), Moving to Opportunity', url: 'https://www.nber.org/papers/w21156' },
  hudCapital: { label: 'HUD (2010), Capital Needs in the Public Housing Program', url: 'https://archives.hud.gov/news/2011/PH_Capital_Needs.pdf' },
  austria: { label: 'Housing Europe (2026), social housing in Austria', url: 'https://www.housingeurope.eu/wp-content/uploads/2026/06/austria.pdf' },
  hdb: { label: 'Singapore HDB, Key Statistics 2026', url: 'https://www.hdb.gov.sg/-/media/hdb-pulse/reports/annual-reports-and-financial-statements/HDB-KeyStats-2026.pdf' },
  hoc: { label: 'Montgomery County HOC, Housing Production Fund', url: 'https://www.hocmc.org/about-us/innovations/housing-production-fund/' },
  terner: { label: 'Terner Center (2022), off-site construction in Southern California', url: 'https://ternercenter.berkeley.edu/wp-content/uploads/2022/01/Southern-California-Off-Site-Construction-February-2022.pdf' },
  ternerLindbacks: { label: 'Terner Center, lessons from Swedish builder Lindbäcks', url: 'https://ternercenter.berkeley.edu/research-and-policy/scaling-off-site-production-in-the-united-states-lessons-learned-from-swedish-leader-lindbacks/' },
  adbi: { label: 'ADBI, prefabricated and modular construction in Singapore', url: 'https://www.adb.org/sites/default/files/publication/1015321/adbi-prefabricated-and-modular-construction-affordable-housing-singapore.pdf' },
  goolsbeeSyverson: { label: 'Goolsbee & Syverson (2023), The Strange and Awful Path of Productivity in US Construction', url: 'https://www.nber.org/papers/w30845' },
  veev: { label: 'HousingWire, Veev falters: lessons for homebuilding innovation', url: 'https://www.housingwire.com/articles/veev-falters-lessons-learned-for-homebuilding-innovation/' },
  abc: { label: 'Construction Dive on ABC’s construction labor-demand estimate', url: 'https://www.constructiondive.com/news/labor-demand-gap-shrinks-abc-construction-staff/810681' },
  kasy: { label: 'Kasy & Lehner, the Marienthal job guarantee', url: 'https://maxkasy.github.io/home/files/papers/Jobguarantee_marienthal.pdf' },
  wpa: { label: 'WPA (1943), Final Report on the WPA Program', url: 'https://fraser.stlouisfed.org/files/docs/publications/wpa/wpaReports/1943_wpa_ReportProgressOfWPA_Final.pdf' },
  cardKluveWeber: { label: 'Card, Kluve & Weber (2015), What Works? Active labor market programs', url: 'https://www.nber.org/system/files/working_papers/w21431/w21431.pdf' },
  rand: { label: 'RAND (2024), prices paid to hospitals by private health plans', url: 'https://www.rand.org/news/press/2024/05/13.html' },
  quebec: { label: 'Fortin, Godbout & St-Cerny (2012), Quebec’s universal low-fee child care', url: 'https://cffp.recherche.usherbrooke.ca/wp-content/uploads/2018/12/cr_2012-02_impact_of_quebecs_universal_low_fee.pdf' },
  newMexico: { label: 'New Mexico ECECD (2025), universal child care fact sheet', url: 'https://www.nmececd.org/wp-content/uploads/2025/09/Universal-Child-Care-Fact-Sheet_FinaL.pdf' },
  hcbs: { label: 'KFF, waiting lists for Medicaid home and community-based services', url: 'https://www.kff.org/medicaid/issue-brief/a-look-at-waiting-lists-for-medicaid-home-and-community-based-services-from-2016-to-2025/' },
  // Work and the floor
  burtless: { label: 'Burtless (1986), The Work Response to a Guaranteed Income', url: 'https://www.bostonfed.org/economic/conf/conf30/conf30b.pdf' },
  vivalt: { label: 'Vivalt et al. (2026), The Employment Effects of a Guaranteed Income', url: 'https://www.nber.org/papers/w32719' },
  saezSlemrodGiertz: { label: 'Saez, Slemrod & Giertz (2012), The Elasticity of Taxable Income', url: 'https://eml.berkeley.edu/~saez/saez-slemrod-giertzJEL12.pdf' },
  dolls: { label: 'Dolls, Fuest & Peichl (2009), Automatic Stabilizers and Economic Crisis', url: 'https://docs.iza.org/dp4310.pdf' },
  // What checking eligibility costs, and what records could save
  fnsSnapSar: { label: 'FNS, SNAP State Activity Report, FY2023', url: 'https://fns-prod.azureedge.us/sites/default/files/resource-files/snap-sar-fy23.pdf' },
  macpacAdmin: {
    label: 'MACPAC, Medicaid administrative spending by state and category, FY2023 (Exhibit 31)',
    url: 'https://macpac.gov/wp-content/uploads/2024/12/EXHIBIT-31.-Total-Medicaid-Administrative-Spending-by-State-and-Category-FY-2023.pdf',
  },
  hudVoucherFees: { label: 'HUD FY2025 budget justification, tenant-based rental assistance', url: 'https://archives.hud.gov/budget/fy25/2025_CJ_Program_-_TBRA_v3.pdf' },
  hudFeeStudy: {
    label: 'HUD (2015), Housing Choice Voucher Program Administrative Fee Study, executive summary',
    url: 'https://www.huduser.gov/publications/pdf/AdminFeeStudy2015ExecSummary.pdf',
  },
  gaoCaseCosts: { label: 'GAO-13-151 (2012), IRS enforcement: cost and revenue per case', url: 'https://www.gao.gov/assets/d13151.pdf' },
  rigsrevisionen: { label: 'Rigsrevisionen, report 9/2015 on the savings from mandatory Digital Post', url: 'https://cdn.rigsrevisionen.dk/rigsrevisionen/Media/7/1/9-2015.pdf' },
  naoUcProgress: {
    label: 'NAO (2024), progress in implementing Universal Credit',
    url: 'https://www.nao.org.uk/wp-content/uploads/2024/02/progress-in-implementing-universal-credit-report.pdf',
  },
  // Law
  medina: { label: 'Medina v. Planned Parenthood South Atlantic (2025)', url: 'https://www.supremecourt.gov/opinions/24pdf/23-1275_e2pg.pdf' },
  byrd: { label: '2 U.S.C. 644, the Senate’s Byrd rule', url: 'https://www.law.cornell.edu/uscode/text/2/644' },
  // Revenue and AI
  oecdRevenue: { label: 'OECD Revenue Statistics, United States', url: 'https://www.oecd.org/tax/revenue-statistics-united-states.pdf' },
  crfbCbo: { label: 'CRFB on CBO’s revenue options', url: 'https://www.crfb.org/blogs/cbos-revenue-savings-options' },
  saezZucman: { label: 'Saez & Zucman (2021), wealth tax revenue estimates', url: 'https://eml.berkeley.edu/~saez/saez-zucman-wealthtax-warren-feb21.pdf' },
  anthropic: { label: 'Anthropic Institute (2026), Scenarios for our Economic Future', url: 'https://www.anthropic.com/institute/econ-scenarios' },
  barkai: { label: 'Barkai (2020), Declining Labor and Capital Shares', url: 'https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463' },
  fedZ1: { label: 'Federal Reserve, Financial Accounts (Z.1), March 2026', url: 'https://www.federalreserve.gov/releases/z1/20260319/html/l224.htm' },
  yaleVat: { label: 'Yale Budget Lab, revenue and distribution of a value-added tax', url: 'https://budgetlab.yale.edu/research/modeling-revenue-and-distributional-implications-value-added-tax' },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof sources;

/** Glossary for tooltips. The first block restates the proposal's own "Words used in this proposal" table. */
export const glossary: Record<string, { term: string; definition: string; source?: SourceId }> = {
  // The proposal's own glossary
  guarantee: { term: 'guarantee', definition: 'The cash a household receives if it has no other income.', source: 'proposalN1' },
  withdrawal: { term: 'withdrawal rate', definition: 'How much of the floor is withdrawn for each extra dollar of income. Here 50 cents per dollar of take-home pay and 75 cents per dollar of other income after tax.', source: 'proposalN1' },
  breakeven: { term: 'breakeven', definition: 'The income at which the floor reaches zero.', source: 'proposalN1' },
  takeHome: { term: 'take-home pay', definition: 'Pay after income tax, payroll tax and the dignity levy.' },
  resident: {
    term: 'resident',
    definition: 'A person whose main home is in the US and who is a citizen, lawful permanent resident, refugee or asylee, or has 12 months of US records from at least two independent sources.',
    source: 'proposalN1',
  },
  standard: {
    term: 'the standard',
    definition:
      'The full cash floor the guarantee aims at: $22,800 for a single adult living alone. Paid in full to every child, every adult who is 65 or older or disabled, every adult for 24 months after a job loss and, by year 8, every parent. Other adults get 70% of the adult amount until the remaining steps are funded.',
    source: 'proposalHouseholds',
  },
  levy: {
    term: 'dignity levy',
    definition: 'A flat tax on all income, wages and capital alike: 24% at launch and 27% from year 4; 14% and then 15% on income above $201,775 for a single person and $403,550 for a couple.',
    source: 'proposalN11',
  },
  eti: {
    term: 'elasticity of taxable income',
    definition: 'How much reported income falls when the share of it kept after tax falls: 0.25 means a 10% fall in the kept share cuts reported income by 2.5%.',
    source: 'saezSlemrodGiertz',
  },
  revenueMax: { term: 'revenue-maximizing rate', definition: 'The combined top tax rate above which a higher rate raises less money, not more.', source: 'saezSlemrodGiertz' },
  emtr: {
    term: 'effective marginal tax rate',
    definition: 'The share of an extra dollar of pay lost to taxes, reduced help and charges together. The behavioral model measures it per dollar of labor cost.',
  },
  laborCost: { term: 'labor cost', definition: `What a job costs the employer: pay plus the employer’s payroll tax and its health contribution (pay × ${num(rates.LABOR_COST, 4)}).`, source: 'proposal' },
  employerContribution: {
    term: 'employers’ health contribution',
    definition: 'A flat 10% of all pay, paid by every employer to the dignity account in place of the health premiums employers pay today.',
    source: 'proposalN6',
  },
  lvt: {
    term: 'land value tax',
    definition: 'An annual tax on the value of land alone, not the buildings on it: 5% on the land under a main home above a $150,000 allowance, 8% on other land.',
    source: 'proposalN10',
  },
  jobLossTier: { term: 'job-loss tier', definition: 'The full adult amount, paid for 24 months to an adult who loses a job through no fault of their own.', source: 'proposalN1' },
  helpEnds: {
    term: 'point where help ends',
    definition: 'The take-home income at which a household’s cash floor and its housing help have both reached zero. Health and child-care charges start only above it.',
  },
  ptr: { term: 'participation tax rate', definition: 'The share of a person’s earnings lost to taxes and reduced help when they work rather than not.' },
  behavioralModel: {
    term: 'behavioral model',
    definition: 'The part of the cost model in which each household changes how much it works in response to its own effective tax rates; the changed earnings then set the cost of help, the taxes collected and the output lost.',
    source: 'proposalCost',
  },
  inKind: { term: 'in kind', definition: 'Provided as a service or a home, not as cash.' },
  socialHome: { term: 'social home', definition: 'A permanently affordable home owned by a public or limited-profit body and let at cost rent.', source: 'proposalN4' },
  costRent: { term: 'cost rent', definition: 'The rent that repays a home’s construction loan and pays for upkeep, with no profit.' },
  ami: { term: 'area median income', definition: 'The middle household income in an area, used to set the income mix in social homes.' },
  rentAllowance: { term: 'rent allowance', definition: 'Rent help paid to a private landlord for a household not in a social home.', source: 'proposalN3' },
  mortgageBridge: { term: 'mortgage bridge', definition: 'A loan that pays a jobless homeowner’s mortgage, repaid when the home is sold or income recovers.', source: 'proposalN3' },
  itin: { term: 'ITIN', definition: 'Individual Taxpayer Identification Number: the IRS number for people who cannot get a Social Security number.' },
  apprenticeship: { term: 'registered apprenticeship', definition: 'A paid, government-registered training job in a trade, with wages rising toward the skilled (journey) rate.' },
  davisBacon: { term: 'Davis-Bacon', definition: 'The federal law requiring local prevailing wages on federally funded construction.' },
  vat: { term: 'VAT', definition: 'Value-added tax: a tax on consumption, collected in stages along the supply chain.', source: 'yaleVat' },
  stabilizer: { term: 'automatic stabilizer', definition: 'Spending that rises by itself when incomes fall, without a new law.', source: 'dolls' },
  // More words used on this page
  dignifiedBudget: {
    term: 'dignified budget',
    definition:
      'What a modest, dignified life costs after tax at national median prices: an ordinary home at the median rent, healthy food, full health cover, child care, transport, a phone and internet, a little for social life and a 5% emergency reserve.',
    source: 'reportBudget',
  },
  povertyGuideline: { term: 'poverty guideline', definition: 'The federal poverty line: $15,960 a year for one person in 2026.', source: 'proposalHouseholds' },
  alice: {
    term: 'ALICE',
    definition: 'Asset Limited, Income Constrained, Employed: United For ALICE’s count of households that earn above the poverty line but below the cost of a bare survival budget.',
    source: 'alice',
  },
  ownerElement: {
    term: 'owner element',
    definition: 'Help for homeowners with property tax, insurance, utilities and upkeep, up to $8,519 a year at national prices and scaled to local costs, under the same rule as renters’ help.',
    source: 'proposalN3',
  },
  housingFirst: { term: 'Housing First', definition: 'A home first, with no conditions such as treatment or a job, and support offered alongside it.', source: 'proposalN3' },
  dignityAccount: {
    term: 'dignity account',
    definition: 'The one public account all of the guarantee’s money flows through: it receives the levy, the employers’ contribution and the land and capital taxes, and pays the floor and the services.',
    source: 'proposalN11',
  },
  reserve: { term: 'reserve', definition: 'Money the dignity account keeps for bad years, with a target of 6% of GDP.', source: 'proposalN11' },
  shortfallRule: {
    term: 'shortfall rule',
    definition:
      'If the reserve falls below 2% of GDP, the land value tax rises half a point a year, the remaining steps wait and the account borrows the rest. Housing, health care, child care and every cash amount in force are never cut.',
    source: 'proposalRollout',
  },
  workAllowance: {
    term: 'work allowance',
    definition: 'The first of the three unfunded steps: pay first tops the 70% floor up to the standard before anything is withdrawn.',
    source: 'proposalN1',
  },
  payPremium: {
    term: 'pay premium',
    definition: '$4 an hour on top of pay for home care, child care and building work, not taxed and not withdrawn, so these jobs pay noticeably more than not working.',
    source: 'proposalN7',
  },
  quarterlySettlement: {
    term: 'quarterly settlement',
    definition: 'The floor is paid monthly in advance and settled each quarter, with any income above a quarter’s breakeven counting once against the next quarter.',
    source: 'proposalN1',
  },
  shockMode: {
    term: 'shock mode',
    definition: 'When the prime-age employment rate falls a set amount below its 12-month average, people switch the floor on by declaring their circumstances, and checks follow payment.',
    source: 'proposalRollout',
  },
  rentTax: { term: 'rent tax', definition: 'A tax on excess profits: profit above a normal return on the capital a firm uses. 75% from year 8.', source: 'proposalN10' },
  wealthTax: { term: 'wealth tax', definition: 'An annual tax on very large fortunes: 4% above $50 million and 5% above $1 billion from year 8.', source: 'saezZucman' },
  landGainTax: { term: 'land-gain tax', definition: 'A tax on future rises in land value, so it collects as land values rise.', source: 'proposalN10' },
  transitionFund: {
    term: 'transition fund',
    definition: 'A one-off fund of 0.8% of GDP, paid in years 0–5, for land owners, lenders and local governments hit by the fall in land prices.',
    source: 'proposalN10',
  },
  necessitiesIndex: {
    term: 'necessities price index',
    definition: 'A price index for homes, care and other necessities. If it shows prices driven up by demand, a step-up can pause for a year and catch up later.',
    source: 'proposalN12',
  },
  allowanceBrake: {
    term: 'allowance brake',
    definition: 'Rent-allowance ceilings start at pre-program median rents and follow local unassisted rents, but rise no faster than national income per worker.',
    source: 'proposalRollout',
  },
  masterLease: { term: 'master lease', definition: 'A long lease of a whole private building by a public body, which then lets the homes under the guarantee’s rules.' },
  offsite: { term: 'factory-built homes', definition: 'Homes or large parts of them made in a factory and assembled on site, also called off-site or modular construction.', source: 'terner' },
  stopLoss: {
    term: 'slum stop-loss',
    definition: 'Vacancy above 5% or a reserve shortfall in any social estate triggers review and intervention; an allowance home that fails inspection has its allowance held in escrow until repaired.',
    source: 'proposalN5',
  },
  byRight: { term: 'by-right approval', definition: 'Permission to build homes that meet the written rules without a discretionary hearing.' },
  hcbs: { term: 'home and community care', definition: 'Medicaid help to live at home rather than in an institution, such as personal care and day services. Many states keep waiting lists.', source: 'hcbs' },
  snap: { term: 'SNAP', definition: 'Federal food aid. Adults 18–64 who don’t work or train 80 hours a month get it for only 3 months in any 36.', source: 'crsSnap' },
  ui: { term: 'unemployment insurance', definition: 'State payments to workers who lose a job through no fault of their own: on average $496 a week, reaching only about a quarter of unemployed people.', source: 'dol' },
  eitc: { term: 'EITC', definition: 'The Earned Income Tax Credit: a wage subsidy for low earners, paid through the tax return.' },
  tanf: { term: 'TANF', definition: 'Temporary Assistance for Needy Families: cash welfare, only for families with children.' },
  ssi: { term: 'SSI', definition: 'Supplemental Security Income: cash for people with low income who are aged, blind or disabled.' },
  medicare: { term: 'Medicare', definition: 'Federal health insurance for people 65 or older and some disabled people.', source: 'proposalHouseholds' },
  gdp: { term: 'GDP', definition: 'Gross domestic product: the value of everything the economy produces in a year. 1% of US GDP is about $331bn.', source: 'proposalWork' },
  laborShare: { term: 'labor share', definition: 'The part of national income paid to workers as wages and benefits. The rest goes to owners of capital.' },
  extremeScenario: {
    term: 'extreme AI scenario',
    definition: 'The fastest of the Anthropic Institute’s AI scenarios to 2030: US GDP ends 32.4% above a no-AI path.',
    source: 'anthropic',
  },
};
