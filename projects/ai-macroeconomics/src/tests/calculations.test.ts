// @vitest-environment node
// The calculations module (research/calculations) against the text of the report and the proposal: each check writes
// the arithmetic as the docs write it, with the inputs and the results the module holds, and the doc must contain
// it. Change an input in the module and the text that still shows the old figure fails here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { all, bn, budget as B, building as Bu, floor as F, funding as Fu, housing as H, land as L, mn, num, pct, rates as Ra, records as Re, round, services as S, shared, tn, usd } from '../../research/calculations/index.ts';

const RESEARCH = resolve(__dirname, '../../research');
/** A doc as plain text: bold marks dropped and each Markdown link reduced to its text in brackets. */
const read = (file: string) =>
  readFileSync(resolve(RESEARCH, file), 'utf8')
    .replace(/\*\*/g, '')
    .replace(/\]\([^)\s]*\)/g, ']');
const report = read('report.md');
const proposal = read('policy-proposal.md');

/** Writes a % of GDP figure: 0.36 → "0.36". */
const p2 = (x: number, dp = 2) => num(x, dp);

type Check = [where: string, doc: string, text: string];
const R = (text: string): Check => ['report', report, text];
const P = (text: string): Check => ['proposal', proposal, text];

const b = B.single.inputs;
const std = F.standard.results;
const sev = F.seventy.results;

const checks: Record<string, Check[]> = {
  // ---------- budget.ts ----------
  budgets: [
    R(`| After-tax total | ${[B.single, B.parentChild, B.couple, B.couplePlus2, B.single65].map((h) => num(h.inputs.printed)).join(' | ')} |`),
    R(`| Per month | ${[B.single, B.parentChild, B.couple, B.couplePlus2, B.single65].map((h) => num(h.results.perMonth)).join(' | ')} |`),
    R(`| Housing + health + child care, share | ${[B.single, B.parentChild, B.couple, B.couplePlus2, B.single65].map((h) => pct(h.results.servicesShare)).join(' | ')} |`),
    R(
      `${usd(b.printed, -2)} a year after tax for a single adult, ${usd(B.parentChild.inputs.printed, -2)} for a parent with a 4-year-old, ${usd(B.couple.inputs.printed, -2)} for a couple and ${usd(B.couplePlus2.inputs.printed, -2)} for a couple with two children`,
    ),
  ],
  cashNeed: [R(`(${[b.food, b.transport, b.phone, b.clothing, b.social].map((x) => num(x)).join(' + ')}) × ${1 + B.RESERVE} = ${usd(b.printedNeed)}`)],
  shares: [R(`make up ${num(B.shares.results.low * 100)}–${pct(B.shares.results.high)} of each budget`)],
  povertyMultiple: [R(`| Multiple of the 2026 poverty guideline | ${num(B.povertyMultiple.results.multiple, 1)}× |`)],
  spread: [R(`In New York, San Francisco and Boston it is ${num((B.spread.results.bostonSingle - 1) * 100)}–${pct(B.spread.results.sfCouplePlus2 - 1)} higher`)],
  snap918: [
    R(`${usd(B.snap918.results.year)} (${B.SNAP_MONTHS} months × ${usd(B.SNAP_MONTH)})`),
    R(`${usd(B.snap918.results.year)} a year against a dignified budget of ${usd(b.printed)}, under 2%`),
  ],
  transportShare: [R(`(${pct(B.transportShare.results.share)} of the single adult's cash need before the reserve)`)],
  coupleNeed: [R(`the cash need for a couple (${usd(B.couple.inputs.printedNeed)}) is ${num(B.coupleNeed.results.ratio, 2)} times a single adult's`)],

  // ---------- floor.ts ----------
  standard: [
    R(`Single: ${num(shared.ADULT)} + ${num(shared.ALONE)} = ${usd(std.single)} (need ${usd(b.printedNeed)})`),
    R(`Parent + 1: ${num(shared.ADULT)} + ${num(shared.ALONE)} + ${num(shared.CHILD_FIRST)} = ${usd(std.parentChild)} (need ${usd(B.parentChild.inputs.printedNeed)})`),
    R(`Couple: 2 × ${num(shared.ADULT)} = ${usd(std.couple)} (need ${usd(B.couple.inputs.printedNeed)})`),
    R(`Couple + 2: ${num(std.couple)} + ${num(shared.CHILD_FIRST)} + ${num(shared.CHILD_MORE)} = ${usd(std.couplePlus2)} (need ${usd(B.couplePlus2.inputs.printedNeed)})`),
    R(`two single adults apart get ${usd(std.twoSingles)} and two homes at the full standard, against ${usd(std.couple)}`),
  ],
  seventy: [
    R(`${usd(sev.single)} for a single adult living alone and ${usd(sev.couple)} for a couple`),
    R(`For a single adult it is ${usd(sev.single)}, which is ${usd(sev.gap)} a year below the standard`),
    R(`gets ${usd(shared.ALONE)} more (${usd(sev.alone)} on the 70% tier)`),
    R(`the adult amount (${usd(sev.adult)} on the 70% tier)`),
    P(`gets ${usd(sev.single)}, which is ${usd(std.single)} − ${usd(sev.gap)}`),
  ],
  launchAmounts: [
    R(`${usd(F.launchAmounts.results.parentChild)} at launch (0.7 × ${usd(std.single)} + ${usd(shared.CHILD_FIRST)})`),
    R(`${usd(F.launchAmounts.results.couplePlus2)} at launch (0.7 × ${usd(std.couple)} + ${usd(shared.CHILD_FIRST)} + ${usd(shared.CHILD_MORE)})`),
  ],
  seniorAmount: [
    R(
      `Single 65+: ${usd(std.single)} + ${usd(shared.SENIOR_HEALTH)} = ${usd(F.seniorAmount.results.guarantee)}, against a need of ${usd(B.single65.inputs.printedNeed)} + ${usd(shared.SENIOR_HEALTH)} = ${usd(F.seniorAmount.results.need)}`,
    ),
  ],
  disabilityElement: [
    R(`${F.DISABILITY_EXTRA} × ${usd(b.printedNeed)} = ${usd(F.disabilityElement.results.element)}`),
    P(`${pct(F.DISABILITY_EXTRA)} of a single adult's ${usd(b.printedNeed)} is ${usd(F.disabilityElement.results.element)}`),
  ],
  disabilityGain: [P(`gains ${usd(shared.DISABILITY)} + ${usd(sev.gap)} = about ${usd(F.disabilityGain.results.gain, -2)} a year`)],
  foodCover: [P(`covers food ${num(F.foodCover.results.times, 1)} times over (${usd(sev.single)} ÷ ${usd(b.food)})`)],
  homeless: [
    R(
      `${num(F.HOMELESS)} × ${usd(std.single)} = ${bn(F.homeless.results.fullBn)}, ${p2(F.homeless.results.fullPctGdp, 3)}% of GDP at the full amount and ${p2(F.homeless.results.seventyPctGdp, 3)}% at the 70% amount`,
    ),
  ],
  claimants: [
    R(
      `(${usd(sev.single)} on the 70% tier + ${usd(shared.RENT_1BR_YEAR)} rent) × ${num(1 + shared.ERRORS, 2)} for errors + ${usd(shared.MEDICAID_ADULT)} of health cover = ${usd(F.claimants.results.perAdult)}, so ${p2(F.claimants.results.lowPctGdp)}–${p2(F.claimants.results.highPctGdp)}% of GDP`,
    ),
    R(`(${usd(sev.single)} + ${usd(shared.RENT_1BR_YEAR)}) × ${num(1 + shared.ERRORS, 2)} + ${usd(shared.MEDICAID_ADULT)} = ${usd(F.claimants.results.perAdult)} each, ${p2(F.claimants.results.lowPctGdp)}% of GDP a million`),
    P(`1 million × ${usd(F.claimants.results.perAdult)} = ${bn(F.claimants.results.lowBn)}, ${p2(F.claimants.results.lowPctGdp)}% of GDP; 3 million, ${p2(F.claimants.results.highPctGdp)}%`),
  ],
  jobLossTier: [R(`${F.JOB_LOSS_MODELED} × ${F.JOB_LOSS_MULTIPLE} = ${p2(F.jobLossTier.results.booked)} and adds the extra ${p2(F.jobLossTier.results.extra)}`)],
  paperSplit: [R(`${num(F.paperSplit.results.couples, 2)} million × ${usd(sev.adult)} = ${bn(F.paperSplit.results.bn)}, ${p2(F.paperSplit.results.pctGdp)}% of GDP`)],
  moreJobless: [
    R(`10m × ${usd(std.single)} = ${bn(F.moreJobless.results.fullBn, 0)}, about ${p2(F.moreJobless.results.fullPctGdp)}% of GDP`),
    R(`10m × ${usd(sev.single)} = ${bn(F.moreJobless.results.seventyBn, 0)}, about ${p2(F.moreJobless.results.seventyPctGdp)}%`),
  ],
  massDisplacement: [
    R(`40m × ${usd(sev.gap)} × 1.1 for errors = ${bn(F.massDisplacement.results.bn, -1)}, ${p2(F.massDisplacement.results.pctGdp, 1)}% of GDP`),
    P(`40 million × ${usd(sev.gap)} × 1.1 = ${bn(F.massDisplacement.results.bn, -1)}, ${p2(F.massDisplacement.results.pctGdp, 1)}% of GDP`),
  ],
  noEarnings: [P(`${F.ADULTS} million × ${usd(shared.ADULT)} = ${tn(F.noEarnings.results.tn, 1)}, ${p2(F.noEarnings.results.pctGdp, 1)}% of today's GDP`)],
  workResponse: [P(`${F.WORKERS_BEFORE} million workers − ${F.WORKERS_AFTER} million = ${mn(F.workResponse.results.fewer)} fewer people work`)],
  slowerWithdrawal: [
    P(
      `${p2(F.SLOW_WITHDRAWAL_COST)}% of GDP × $${shared.ONE_PCT_GDP_BN}bn = ${bn(F.slowerWithdrawal.results.bn, 0)} a year keeps ${mn(F.SLOW_WITHDRAWAL_KEPT)} people in work: ${usd(F.slowerWithdrawal.results.perWorker, -3)} for each`,
    ),
  ],
  workAllowance: [P(`keeps ${mn(F.workAllowance.results.moreInWork)} more people in work and lifts ${mn(F.workAllowance.results.reachStandard)} people to the standard`)],
  missingCash: [P(`${p2(F.FULL_STANDARD_COST)}% of GDP a year (about ${bn(F.missingCash.results.fullStandardBn, 0)})`)],

  // ---------- rates.ts ----------
  laborCost: [R(`which is pay × ${Ra.LABOR_COST}`), P(`(pay × ${Ra.LABOR_COST})`)],
  withdrawalRates: [
    R(
      (() => {
        const w = Ra.withdrawalRates.results;
        const line = (t: number, k: number, r: number) => `${num(t, 4)} + ${num(1 - t, 4)} × ${k} = ${pct(r)}`;
        return `${line(w.taxLow, 0.5, w.ownerLow)} to ${line(w.tax12, 0.5, w.owner12)}; renters ${line(w.taxLow, 0.65, w.renterLow)} to ${line(w.tax12, 0.65, w.renter12)}`;
      })(),
    ),
    R(`tax is ${pct(Ra.withdrawalRates.results.tax22, 2)} and the rates are ${pct(Ra.withdrawalRates.results.owner22)} and ${pct(Ra.withdrawalRates.results.renter22)}`),
    R(`they lose about ${num(Ra.withdrawalRates.results.aboveBreakeven22 * 100)}–${pct(Ra.withdrawalRates.results.aboveBreakeven24)}`),
    R(`loses about ${num(Ra.withdrawalRates.results.tax22 * 100)}–${pct(Ra.withdrawalRates.results.tax24)} on wages`),
  ],
  chargeRates: [
    R(
      `tax + ${num(Ra.chargeRates.results.charges, 3)} × (1 − tax), which is ${pct(Ra.chargeRates.results.at12)} in the 12% bracket and ${num(Ra.chargeRates.results.at22 * 100)}–${pct(Ra.chargeRates.results.at24)} in the 22% and 24% brackets`,
    ),
  ],
  laborCostRates: [
    R(
      (() => {
        const w = Ra.withdrawalRates.results;
        const l = Ra.laborCostRates.results;
        return `${pct(w.tax12, 2)} of pay and ${pct(l.tax12, 1)} of labor cost; an owner on the floor loses ${pct(w.owner12, 1)} and ${pct(l.owner12, 1)}; a renter on the floor ${pct(w.renter12, 1)} and ${pct(l.renter12, 1)}; a worker in the range of the health and child-care charges ${pct(Ra.chargeRates.results.at12, 1)} and ${pct(l.charges12, 1)}`;
      })(),
    ),
  ],
  todayRate: [R(`(${Ra.TODAY_12.toFixed(4)} + ${Ra.PAYROLL}) ÷ ${1 + Ra.PAYROLL} = ${pct(Ra.todayRate.results.perLaborCost, 1)}`)],
  rateCheck: [
    R(
      `${num(Ra.rateCheck.results.centsPerPay, 2)} cents kept per dollar of pay, (1 − ${num(Ra.withdrawalRates.results.tax12, 4)}) × ${shared.WITHDRAWAL} × ${1 - shared.RENT_SHARE}, and ${num(Ra.rateCheck.results.centsPerLaborCost, 2)} cents per dollar of labor cost, ${num(Ra.rateCheck.results.centsPerPay, 2)} ÷ ${Ra.LABOR_COST}`,
    ),
  ],
  grossRule: [R(`tax + ${shared.WITHDRAWAL} for owners and ${Ra.withdrawalRates.results.renterTake} + ${1 - shared.RENT_SHARE} × tax for renters, which passes 100% in the 12% bracket`)],
  revenueMaxTopRate: [
    R(`${pct(Ra.revenueMaxTopRate.results.central, 1)} at e = ${Ra.ETI_CENTRAL} and ${pct(Ra.revenueMaxTopRate.results.high, 1)} at ${num(Ra.ETI_HIGH, 2)}`),
    P(`1 ÷ (1 + ${Ra.PARETO_A} × ${Ra.ETI_CENTRAL}) = ${pct(Ra.revenueMaxTopRate.results.central, 1)}`),
  ],
  topWageRate: [R(`${Ra.TOP_FEDERAL}% + ${Ra.MEDICARE_TOP}% Medicare + about ${Ra.STATE_TOP}% state + ${Ra.LEVY_TOP}% = ${num(Ra.topWageRate.results.rate, 1)}%`)],
  cpsScaling: [R(`${num(Ra.SURTAX_SCORE_BN)} ÷ ${num(shared.CBO_GDP_10Y_BN)} × 100 = ${num(Ra.cpsScaling.results.cbo, 3)}% of GDP a year, against ${Ra.SURTAX_CPS}% in the CPS, a factor of ${num(Ra.cpsScaling.results.factor, 2)}`)],

  // ---------- records.ts ----------
  adminSavings: [
    R(`${bn(Re.SNAP_ADMIN)} in FY2023, ${usd(Re.SNAP_PER_HOUSEHOLD_MONTH, 2)} per household a month`),
    R(`${bn(Re.SNAP_CERTIFICATION)} of the ${bn(Re.SNAP_FEDERAL)} federal share was certification`),
    R(`${pct(Re.adminSavings.results.certShare)}, or about ${bn(Re.adminSavings.results.snap)} of the total`),
    R(`Medicaid spent ${bn(Re.MEDICAID_ELIGIBILITY)} of its`),
    R(`spend ${pct(Re.adminSavings.results.voucherShare)} of front-line time on admissions and income re-checks ([HUD]): about ${bn(Re.adminSavings.results.vouchers)}`),
    R(`about ${bn(Re.adminSavings.results.base)} a year checking who is eligible`),
    R(`About ${bn(Re.adminSavings.results.low)} to ${bn(Re.adminSavings.results.high)} a year, ${p2(Re.adminSavings.results.lowPctGdp, 3)}% to ${p2(Re.adminSavings.results.highPctGdp, 3)}% of GDP`),
    R(`${pct(Re.adminSavings.results.highRate)} less; applied to every check in the base, the saving is ${bn(Re.adminSavings.results.high)}`),
    R(`on that record, ${bn(Re.adminSavings.results.low)}`),
    R(`${pct(Re.adminSavings.results.ucRate)} less ([NAO]), which would give ${bn(Re.adminSavings.results.uc)} here`),
    P(`between about ${bn(Re.adminSavings.results.low)} and ${bn(Re.adminSavings.results.high)} a year, ${p2(Re.adminSavings.results.lowPctGdp, 3)}–${p2(Re.adminSavings.results.highPctGdp, 3)}% of GDP`),
    P(`spend about ${bn(Re.adminSavings.results.base)} a year on that work today`),
    P(`on certification, ${pct(Re.adminSavings.results.certShare)}`),
    P(`${pct(Re.adminSavings.results.highRate)} less; at that ratio the saving is ${bn(Re.adminSavings.results.high)}`),
    P(`which gives ${bn(Re.adminSavings.results.low)}`),
    P(`that rate gives ${bn(Re.adminSavings.results.uc)}`),
  ],
  voucherFee: [R(`about ${usd(Re.voucherFee.results.perFamily)} a family`)],
  adminPerAdult: [
    R(
      `${Re.ADMIN_Y8}% of GDP at year 8, about ${bn(Re.adminPerAdult.results.bn)}, or ${usd(Re.adminPerAdult.results.perAdult)} a year for each of the ${mn(Re.ADULTS_ON_FLOOR_Y8)} adults paid; SNAP spends ${usd(Re.adminPerAdult.results.snapPerHousehold)} a household and housing agencies about ${usd(Re.voucherFee.results.perFamily)} a family`,
    ),
  ],

  // ---------- housing.ts ----------
  ownerElement: [
    R(`${usd(H.OWNER_COSTS_NO_MORTGAGE)} × 12 × ${H.CPI_YEAR}² = ${usd(H.ownerElement.results.element)} a year`),
    R(`(${usd(H.OWNER_COSTS_MORTGAGE)} − ${usd(H.OWNER_COSTS_NO_MORTGAGE)}) × 12 × ${H.CPI_YEAR}² = ${usd(H.ownerElement.results.principalInterest)} a year`),
  ],
  bridgeCap: [
    R(`${usd(shared.RENT_2BR_MONTH)} × 12 − ${usd(H.OWNER_ELEMENT)} = ${usd(H.bridgeCap.results.cap)} a year, against median principal and interest of ${usd(H.PRINCIPAL_INTEREST)}, ${usd(H.bridgeCap.results.short)} short`),
    P(`${usd(shared.RENT_2BR_MONTH)} × 12 − ${usd(H.OWNER_ELEMENT)} = ${usd(H.bridgeCap.results.cap)} a year, against median principal and interest of ${usd(H.PRINCIPAL_INTEREST)}, so ${usd(H.bridgeCap.results.short)} short`),
  ],
  ceilingIndex: [
    R(`from ${H.CPI_RENT_2011} to ${H.CPI_RENT_2026} (+${pct(H.ceilingIndex.results.rent - 1, 1)}) and prices outside shelter from ${H.CPI_LESS_SHELTER_2011} to ${H.CPI_LESS_SHELTER_2026} (+${pct(H.ceilingIndex.results.prices - 1, 1)})`),
    R(`${num(H.ceilingIndex.results.prices, 3)} ÷ ${num(H.ceilingIndex.results.rent, 3)} = ${pct(H.ceilingIndex.results.ofRents)} of rents`),
    P(`${num(H.ceilingIndex.results.prices * 100, 1)} ÷ ${num(H.ceilingIndex.results.rent * 100, 1)} = ${pct(H.ceilingIndex.results.ofRents)} of rents`),
  ],
  gdpPerWorker: [
    R(`$${num(H.GDP_2011, 1)}bn ÷ ${H.EMPLOYMENT_2011}m to $${num(H.GDP_2026, 1)}bn ÷ ${H.EMPLOYMENT_2026}m (+${pct(H.gdpPerWorker.results.ratio - 1, 1)}`),
    P(`($${num(H.GDP_2026, 1)}bn ÷ ${mn(H.EMPLOYMENT_2026)}) ÷ ($${num(H.GDP_2011, 1)}bn ÷ ${mn(H.EMPLOYMENT_2011)}) = ${num(H.gdpPerWorker.results.ratioRounded, 3)}`),
  ],
  formation: [
    R(`by launch (${mn(H.formation.results.launch)})`),
    R(`${pct(H.MOVE_Y8)} by year 8 (${mn(H.formation.results.year8)}) and ${pct(H.MOVE_Y15)} by year 15 (${mn(H.formation.results.year15)})`),
    P(`${pct(H.MOVE_Y8)} of them moving by year 8 (${mn(H.formation.results.year8)}) and ${pct(H.MOVE_Y15)} by year 15 (${mn(H.formation.results.year15)})`),
  ],
  sharingBonus: [
    R(`At ${usd(H.SHARING_BONUS)} a year each it costs ${bn(H.sharingBonus.results.bn, 0)}, ${p2(H.sharingBonus.results.pctGdp)}% of GDP`),
    P(`${usd(H.SHARING_BONUS)} × ${mn(H.SHARING_ADULTS)} = ${bn(H.sharingBonus.results.bn, 0)}, ${p2(H.sharingBonus.results.pctGdp)}% of GDP`),
  ],
  sfRenterLevy: [P(`${pct(H.LEVY_MAIN)} × ${usd(H.SF_PAY)} = ${usd(H.sfRenterLevy.results.levy)} of levy`)],
  housingAdmin: [
    P(`${pct(H.ADMIN_RATE, 1)} × ${H.HOUSING_Y8}% = ${p2(H.housingAdmin.results.lowPctGdp, 3)}% of GDP more, about ${bn(H.housingAdmin.results.lowBn, 0)} a year`),
    P(`about ${usd(H.VOUCHER_PER_FAMILY)} a family a year`),
    P(`${usd(H.VOUCHER_PER_FAMILY)} × ${mn(H.RENTERS_HELPED_Y8)} = ${bn(H.housingAdmin.results.highBn)}, ${p2(H.housingAdmin.results.highPctGdp)}% of GDP`),
    P(`year-8 surplus of ${p2(H.housingAdmin.results.surplus8)}% of GDP but is more than twice the year-15 margin of ${p2(H.housingAdmin.results.margin15)}%, about ${bn(H.housingAdmin.results.margin15Bn, 0)}`),
  ],

  // ---------- building.ts ----------
  homesAdded: [
    R(`If 30–100% of the ${Bu.NEW_HOMES} million new social homes displace private ones, they add between ${mn(Bu.homesAdded.results.added)} and none`),
    P(`${Bu.NEW_HOMES} million × ${num(1 - Bu.DISPLACED_SHARE, 1)} = ${mn(Bu.homesAdded.results.added)} homes`),
  ],
  lending: [
    R(`${Bu.NEW_HOMES}m × ${usd(Bu.NEW_HOME_COST)} + ${Bu.BOUGHT_HOMES}m × ${usd(Bu.BOUGHT_HOME_COST)} = ${tn(Bu.lending.results.totalTn)}`),
    P(
      `${Bu.NEW_HOMES} million × ${usd(Bu.NEW_HOME_COST)} = ${tn(Bu.lending.results.newTn)}, plus ${Bu.BOUGHT_HOMES} million × ${usd(Bu.BOUGHT_HOME_COST)} = ${tn(Bu.lending.results.boughtTn)}, is ${tn(Bu.lending.results.totalTn)}`,
    ),
  ],
  peakLending: [R(`peaking at ${bn(Bu.peakLending.results.bn)} a year (${p2(Bu.peakLending.results.pctGdp)}% of GDP)`)],
  designTypes: [
    P(
      `${Bu.NEW_HOMES} million homes ÷ ${Bu.BUILDING_TYPES} types = ${num(Bu.designTypes.results.perType)} homes per type, on ${Bu.NEW_HOMES} million ÷ ${Bu.ESTATE_LARGE} = ${num(Bu.designTypes.results.estatesLow)} to ${Bu.NEW_HOMES} million ÷ ${Bu.ESTATE_SMALL} = ${num(Bu.designTypes.results.estatesHigh)} estates`,
    ),
  ],
  buildout: [R(`reaching ${mn(Bu.buildout.results.y8, 2)} by year 8 and ${mn(Bu.buildout.results.y15, 0)} by year 15`)],
  robotics: [
    R(`${pct(Bu.ROBOTICS_SAVING, 1)} (${usd(Bu.robotics.results.perHome)} a home)`),
    R(`about ${usd(Bu.robotics.results.chargePerMonth)} a month (${usd(Bu.CAPITAL_CHARGE)} × ${num(Bu.robotics.results.perHome)} / ${num(Bu.CHARGE_HOME)})`),
    P(`${pct(Bu.ROBOTICS_SAVING, 1)} × ${usd(Bu.NEW_HOME_COST)} = ${usd(Bu.robotics.results.perHome)} a home`),
  ],
  buildLabor: [
    R(`| New homes, factory-built | ${num(Bu.FACTORY_HOMES)} × ${num(Bu.FACTORY_HOURS_LOW)}–${num(Bu.FACTORY_HOURS_HIGH)} hours / ${num(Bu.WORK_YEAR_HOURS)} | ${Bu.buildLabor.results.factoryLow}–${Bu.buildLabor.results.factoryHigh} |`),
    R(`| Retrofits of acquired homes | ${num(Bu.RETROFITS)} × ${Bu.RETROFIT_HOURS_LOW}–${Bu.RETROFIT_HOURS_HIGH} hours | ${Bu.buildLabor.results.retrofitLow}–${Bu.buildLabor.results.retrofitHigh} |`),
  ],
  upkeepReserve: [R(`at least ${usd(Bu.upkeepReserve.results.reserve)} a year (HUD's ${usd(Bu.HUD_ACCRUAL_2010)} accrual in 2010 dollars, about ${Bu.PRICES_2010_2026}× to 2026)`)],
  inspections: [
    P(
      `${Bu.ALLOWANCE_HOMES} million ÷ ${Bu.INSPECTION_YEARS} ≈ ${mn(Bu.inspections.results.perYear, 0)} inspections a year × ${usd(Bu.INSPECTION_COST)} = about ${bn(Bu.inspections.results.bn)}, ${p2(Bu.inspections.results.pctGdp, 3)}% of GDP`,
    ),
    P(`At roughly ${num(Bu.INSPECTIONS_PER_INSPECTOR)} inspections each a year, that is about ${num(Bu.inspections.results.inspectors)} inspectors`),
  ],

  // ---------- services.ts ----------
  uninsured: [R(`covering all ${mn(S.UNINSURED)} costs at most ${bn(S.uninsured.results.bn, 0)} (${p2(S.uninsured.results.pctGdp)}% of GDP)`)],
  homeCare: [R(`${num(S.HCBS_WAITING)} × ${usd(S.HCBS_COST_2018)} × ${S.CPI_NOW} / ${S.CPI_2018} = ${bn(S.homeCare.results.bn)}, ${p2(S.homeCare.results.pctGdp, 3)}% of GDP`)],
  employerRate: [
    R(`${S.EMPLOYERS_SPEND} ÷ ${num(S.TEN_PCT_TODAY, 2)} = ${pct(S.employerRate.results.matchShare)} as much, about ${num(S.employerRate.results.shortOfToday, 1)}% of GDP less than employers spend now`),
    P(`${S.EMPLOYER_RATE} ÷ ${num(S.employerRate.results.matchRate, 1)} = ${num(S.employerRate.results.overToday, 2)}`),
    P(`${num(S.EMPLOYER_SHORTFALL, 2)} × ${S.TEN_PCT_Y8} = ${p2(S.employerRate.results.lower)}% of GDP`),
  ],
  publicPlanNet: [P(`${S.PUBLIC_PLAN_COST} − ${S.TEN_PCT_Y8} − ${S.PUBLIC_PLAN_CHARGES} = ${p2(S.publicPlanNet.results.net)}`), R(`a net cost of ${p2(S.publicPlanNet.results.net)}% of GDP`)],
  publicPrices: [
    R(`${usd(shared.MEDICAID_ADULT)} per expansion adult against ${usd(S.EMPLOYER_PLAN_SINGLE)} + ${usd(S.OUT_OF_POCKET)} for a single adult in an employer plan, a ratio of ${num(S.publicPrices.results.ratio, 2)}`),
    R(`${usd(S.WORKER_PREMIUM_SINGLE)} + ${usd(S.OUT_OF_POCKET)} of average out-of-pocket cost = ${usd(S.publicPrices.results.chargeCap)}`),
  ],
  doctors: [P(`${num(S.RESIDENCY_APPLICANTS)} − ${num(S.RESIDENCY_MATCHED)} = ${num(S.doctors.results.unmatched)}`), P(`${num(S.doctors.results.unmatched)} ÷ ${num(S.LICENSED_PHYSICIANS)} licensed physicians is under 1%`)],
  residencyCost: [
    P(`${bn(S.GME_BN, 0)} ÷ ${num(S.GME_RESIDENTS)} residents = about ${usd(S.residencyCost.results.perResident, -3)} each`),
    P(`would cost about ${bn(S.residencyCost.results.bn)} a year, ${p2(S.residencyCost.results.pctGdp, 3)}% of GDP`),
    P(`$${S.CORPS_AWARDS_M}m ÷ ${num(S.CORPS_AWARDEES)} = about ${usd(S.residencyCost.results.corpsAward, -2)}`),
  ],
  childCare: [
    R(`${mn(S.UNDER_5)} children under 5 × ${pct(S.UNDER_5_ENROLMENT)} enrolment × ${usd(S.PLACE_COST)} = ${bn(S.childCare.results.underFive, 0)}`),
    R(`× ${pct(S.SCHOOL_AGE_TAKE_UP)} take-up × ${usd(S.SCHOOL_AGE_COST)} (EPI's school-age care cost) = ${bn(S.childCare.results.schoolAge)}, minus ${bn(S.PRE_K_BN)} of current pre-K spending`),
    R(`${bn(S.childCare.results.total)}, ${p2(S.childCare.results.pctGdp)}% of GDP`),
  ],
  premium: [
    R(`At ${num(S.PREMIUM_HOURS)} paid hours it is ${usd(S.premium.results.year)} a year`),
    R(
      `${bn(S.premium.results.phase0Bn, 0)} in Phase 0 (home care and the first corps members; ${p2(S.premium.results.phase0PctGdp)}% of GDP), ${bn(S.premium.results.launchBn, 0)} at launch (${p2(S.premium.results.launchPctGdp)}%) and ${bn(S.premium.results.year6Bn, 0)} from year 6 (${p2(S.premium.results.year6PctGdp)}%)`,
    ),
  ],
  careJob: [
    R(`takes home ${usd(S.CARE_TAKE_HOME)}, loses ${usd(Math.floor(S.careJob.results.floorLost))} of floor and pays ${usd(S.careJob.results.rent)} of rent, so is ${usd(S.careJob.results.gain)} a year better off than not working: ${usd(S.careJob.results.gainPerHour, 2)} an hour`),
    R(
      `takes the same worker's gain to ${usd(S.careJob.results.withPremium)}, ${usd(S.careJob.results.withPremiumPerHour, 2)} an hour, and the participation tax rate from ${pct(S.careJob.results.participationTax)} to ${pct(S.careJob.results.participationTaxWithPremium)}`,
    ),
  ],
  careGain: [P(`${usd(S.CARE_GAIN_STATED)} + ${usd(S.premium.results.year)} = ${usd(S.careGain.results.gain)}, or ${usd(round(S.careGain.results.perHour, 1), 2)} an hour`)],
  corpsGain: [P(`${usd(S.CORPS_OWNER_GAIN)} + ${usd(S.premium.results.year)} = ${usd(S.corpsGain.results.owner)} (${usd(S.corpsGain.results.renter)} for a renter)`)],
  corpsCost: [
    R(
      `| Gross: wage ${usd(S.CORPS_WAGE)}, payroll costs and workers' compensation ${usd(S.CORPS_PAYROLL)}, training ${usd(S.CORPS_TRAINING)}, supervision ${usd(S.CORPS_SUPERVISION)}, support ${usd(S.CORPS_SUPPORT)} | about ${num(S.corpsCost.results.gross)} |`,
    ),
    R(`about ${num(S.corpsCost.results.netFloorLow)}–${num(S.corpsCost.results.netFloorHigh)} |`),
    R(`the gross cost is about $${num(S.corpsCost.results.grossLowBn)}–${num(S.corpsCost.results.grossHighBn)}bn a year`),
    R(`net of floor savings $${num(S.corpsCost.results.netFloorLowBn)}–${num(S.corpsCost.results.netFloorHighBn)}bn; net of the value of the work $${num(S.corpsCost.results.netLowBn)}–${num(S.corpsCost.results.netHighBn)}bn (${p2(S.corpsCost.results.netLowPctGdp)}–${p2(S.corpsCost.results.netHighPctGdp)}% of GDP)`),
    P(
      `${num(S.CORPS_MEMBERS_LOW)}–${num(S.CORPS_MEMBERS_HIGH)} × ${usd(S.corpsCost.results.gross)} = $${num(S.corpsCost.results.grossLowBn)}–${num(S.corpsCost.results.grossHighBn)}bn gross and $${num(S.corpsCost.results.netLowBn)}–${num(S.corpsCost.results.netHighBn)}bn net`,
    ),
  ],
  corpsBooked: [
    R(`about ${bn(S.corpsBooked.results.phase0Bn, 0)} (${p2(S.corpsBooked.results.phase0PctGdp, 3)}% of GDP)`),
    R(`about ${bn(S.corpsBooked.results.year4Bn)} (${p2(S.corpsBooked.results.year4PctGdp, 3)}%)`),
    R(`about ${bn(S.corpsBooked.results.year6Bn, 0)} (${p2(S.corpsBooked.results.year6PctGdp, 3)}%)`),
    P(`the budget books ${bn(S.corpsBooked.results.year6Bn, 0)} (${p2(S.corpsBooked.results.year6PctGdp, 3)}% of GDP) from year 6, ${bn(S.corpsBooked.results.year4Bn)} at year 4 and ${bn(S.corpsBooked.results.phase0Bn, 0)} in years 0–2`),
  ],
  corpsShare: [
    R(`employs about ${pct(S.corpsShare.results.low)} of them (${num(S.corpsShare.results.rangeLow * 100, 1)}–${pct(S.corpsShare.results.rangeHigh, 1)} across`),
    P(`${num(S.CORPS_MEMBERS_LOW)}–${num(S.CORPS_MEMBERS_HIGH)} people, about ${pct(S.corpsShare.results.low)} of the ${mn(S.JOBLESS_WANT_WORK)} jobless adults`),
  ],

  // ---------- land.ts ----------
  landBase: [
    R(`a factor of ${num(L.landBase.results.factor, 2)}`),
    R(`that is ${tn(L.landBase.results.privateTn, 1)}, ${pct(L.landBase.results.privatePctGdp / 100)} of GDP`),
    R(`${num(L.landBase.results.taxablePctGdp, 1)}% of GDP, ${tn(L.landBase.results.taxableTn, 1)}`),
    R(`${num(L.landBase.results.eachPctGdp, 1)}% of GDP, ${tn(L.landBase.results.eachTn, 1)}, each`),
    P(`(${tn(L.HOMES_2026 / 1000, 1)} ÷ ${tn(L.HOMES_2009 / 1000, 1)}), private land is worth about ${tn(L.landBase.results.privateTn, 0)}`),
    P(`leaving ${tn(L.landBase.results.taxableTn, 1)}`),
  ],
  landPrice: [
    R(`at 8%, 5% ÷ (5% + 8% × ${1 - L.DEDUCTION_BACK}) = ${pct(L.landPrice.results.other)}`),
    P(`a 5% tax leaves land at 5 ÷ (5 + 5) = ${pct(L.landPrice.results.homes)} of its untaxed price`),
  ],
  landYield: [
    R(`${L.LAND_EACH} × 8% × ${pct(L.landYield.inputs.other)} × ${L.COLLECTED} = ${p2(L.landYield.results.other)}% of GDP`),
    R(
      `${L.LAND_EACH} × (1 − ${L.HELPED_PLOT} × ${L.OWNERS_HELPED} ÷ ${L.OWNERS}) × ${pct(L.ABOVE_ALLOWANCE, 1)} × ${L.COLLECTED} × 5% × ${pct(L.landYield.inputs.homes)} = ${p2(L.landYield.results.mainHomes, 3)}% of GDP`,
    ),
  ],
  landCash: [
    P(`${p2(L.HOMES_BILLED)} billed − ${p2(L.HOMES_DEFERRED)} deferred + ${p2(L.HOMES_REPAID)} of earlier deferrals repaid = ${p2(L.landCash.results.homes)}`),
    P(`${p2(L.OTHER_NET)} + ${p2(L.landCash.results.homes)} = ${p2(L.landCash.results.cash)} in cash, and ${p2(L.landCash.results.cash)} × (1 − ${shared.LOST_OUTPUT}) = 1.80`),
  ],
  landOverlap: [
    R(`1 − ${L.WEALTH_LAND} × ${pct(L.LAND_FALL)} = ${num(L.landOverlap.results.wealth, 3)} and the inheritance tax and gains at death by 1 − ${L.ESTATE_LAND} × ${pct(L.LAND_FALL)} = ${num(L.landOverlap.results.estates, 3)}`),
    R(
      `about ${p2(L.landOverlap.results.total)}% of GDP off those three lines (${L.WEALTH_TAX} ÷ ${num(L.landOverlap.results.wealth, 3)} − ${L.WEALTH_TAX} = ${p2(L.landOverlap.results.wealthLost)}, and ${L.ESTATE_TAXES} ÷ ${num(L.landOverlap.results.estates, 3)} − ${L.ESTATE_TAXES} = ${p2(L.landOverlap.results.estatesLost)})`,
    ),
  ],
  higherRates: [
    R(
      `from 5% × 5 ÷ 10 = ${pct(L.higherRates.results.homesBefore, 2)} to 6% × 5 ÷ 11 = ${pct(L.higherRates.results.homesAfter, 2)}, a rise of ${pct(L.higherRates.results.homesRise)}, and the share collected on other land by ${pct(L.higherRates.results.otherRise)}`,
    ),
    R(
      `(${p2(L.HOMES_BILLED)} − ${p2(L.HOMES_DEFERRED)}) × ${pct(L.higherRates.results.homesRise)} + ${L.OTHER_NET} × ${pct(L.higherRates.results.otherRise)} = ${p2(L.higherRates.results.extra)}% of GDP before the output loss and about ${p2(L.higherRates.results.afterOutput)} after it`,
    ),
  ],
  plotLoss: [
    P(`(${usd(L.AVERAGE_PLOT)} − ${usd(L.PLOT_ALLOWANCE)}) × ${pct(L.plotLoss.inputs.fall)} = ${usd(L.plotLoss.results.averageLoss)} lost, and ${pct(L.RATE_HOMES)} × ${usd(L.plotLoss.results.averageLoss)} = ${usd(L.plotLoss.results.averageTax)} a year`),
    R(`(${num(L.TOP_TENTH_PLOT)} − ${num(L.PLOT_ALLOWANCE)}) ÷ 2 = ${usd(L.plotLoss.results.topLoss)} and pays ${pct(L.RATE_HOMES)} × ${num(L.plotLoss.results.topLoss)} = ${usd(L.plotLoss.results.topTax)} a year`),
  ],

  // ---------- funding.ts ----------
  balance: [
    P(`revenue ${shared.YEAR8.revenue} − cost ${shared.YEAR8.cost} = +${p2(Fu.balance.results.year8)}% of GDP`),
    P(`revenue ${shared.YEAR15.revenue} − cost ${shared.YEAR15.cost} = +${p2(Fu.balance.results.year15)}% of GDP, about ${bn(Fu.balance.results.year15Bn, 0)} a year (${p2(Fu.balance.results.year15)}% × $${shared.ONE_PCT_GDP_BN}bn)`),
  ],
  shrink: [P(`${shared.YEAR15.cost} ÷ (1 − ${shared.LOST_OUTPUT}) = ${num(Fu.shrink.results.share, 1)}%`)],
  wealthShare: [P(`${Fu.WEALTH_TAX_Y8} ÷ ${shared.YEAR8.revenue} = ${pct(Fu.wealthShare.results.share)} of the plan's revenue`)],
  constitutional: [
    P(`about ${p2(Fu.LAND_TAX_Y8)} + ${Fu.WEALTH_TAX_Y8} = ${p2(Fu.constitutional.results.lost)}% of GDP of its year-8 revenue, and the year-8 balance of +${p2(Fu.balance.results.year8)} would become about ${num(Fu.constitutional.results.balance, 1)}`),
  ],
  levy: [
    P(`${Fu.LEVY_AFTER} − ${Fu.TAXES_LOST} = ${Fu.LEVY_NET} net (rounded)`),
    R(`by ${pct(1 - Fu.levy.results.baseKept)} at year 8 (${Fu.LEVY_AFTER} ÷ ${Fu.LEVY_STATIC})`),
    P(`The levy alone is ${Fu.LEVY_NET} ÷ ${shared.YEAR8.revenue} = ${pct(Fu.levy.results.shareOfRevenue)} of year-8 revenue`),
    P(`${Fu.LEVY_NET} ÷ ${shared.YEAR8.revenue} = ${pct(Fu.levy.results.shareOfRevenue)} of revenue`),
  ],
  levyLevers: [
    P(`${Fu.LEVY_3_REVENUE} − ${Fu.LEVY_3_COST} = ${p2(Fu.levyLevers.results.threePoints)}.`),
    P(`net ${Fu.LEVY_3_REVENUE} − ${Fu.LEVY_3_COST} = ${p2(Fu.levyLevers.results.threePoints)}% of GDP`),
    P(`${Fu.NO_ALLOWANCE_LEVY} − ${Fu.NO_ALLOWANCE_COST} = ${p2(Fu.levyLevers.results.noAllowance)}% of GDP gained`),
  ],
  taxTake: [
    P(
      `The OECD average tax take is ${Fu.OECD_AVERAGE}% of GDP and the US raises ${Fu.US_GAP} points less, about ${pct(Fu.taxTake.results.today / 100)}. New taxes of ${Fu.NEW_TAXES}% of GDP at year 15 take it to about ${pct(Fu.taxTake.results.withPlan / 100)}, and to about ${pct(Fu.taxTake.results.withEmployers / 100)} counting the employers' health contribution of ${Fu.EMPLOYER_CONTRIBUTION}% of GDP`,
    ),
  ],
  transitionFund: [
    P(`${p2(Fu.FUND_EQUITY)} + ${p2(Fu.FUND_LENDERS)} + ${p2(Fu.FUND_LOCAL)} = ${p2(Fu.transitionFund.results.total)}% of GDP`),
    P(`${mn(Fu.NEGATIVE_EQUITY_OWNERS)} households × ${usd(Fu.NEGATIVE_EQUITY_EACH)} = ${bn(Fu.transitionFund.results.equityBn, 0)}`),
    R(`${mn(Fu.NEGATIVE_EQUITY_OWNERS)} households × ${usd(Fu.NEGATIVE_EQUITY_EACH)} = ${bn(Fu.transitionFund.results.equityBn, 0)}, ${p2(Fu.transitionFund.results.equityPctGdp)}% of GDP`),
  ],
  reserveYears: [P(`${Fu.RESERVE_Y15} − ${shared.RESERVE_TARGET} = ${num(Fu.reserveYears.results.above, 1)}% of GDP, would pay for the first step for ${num(Fu.reserveYears.results.above, 1)} ÷ ${Fu.WORK_ALLOWANCE_COST} = about four and a half years`)],
  estateTaxes: [
    R(`${Fu.INHERITANCE_BOOKED} × ${num(Fu.INHERITANCE_TOP_BN)} ÷ ${num(shared.CBO_GDP_10Y_BN)} × 100 = ${p2(Fu.estateTaxes.results.inheritance)}`),
    R(`${Fu.GAINS_AT_DEATH_BN} ÷ ${num(shared.CBO_GDP_10Y_BN)} × 100 × ${Fu.SHARE_VALUES} = ${p2(Fu.estateTaxes.results.gainsAtDeath)}`),
  ],
  rentTax: [
    R(
      `${Fu.CORP_POINT_BN} / ${num(shared.CBO_GDP_10Y_BN)} × 100 × (${Fu.NORMAL_SHARE} × ${Fu.NORMAL_POINTS} × ${Fu.NORMAL_RESPONSE} + ${1 - Fu.NORMAL_SHARE} × ${Fu.EXCESS_POINTS}) × ${Fu.PROFIT_REACH} = ${p2(Fu.rentTax.results.gross)}, × ${num(Fu.rentTax.results.netFactor, 3)} = ${p2(Fu.rentTax.results.net)}; from year 8 another ${Fu.EXCESS_STEP} points on excess profits add ${p2(Fu.rentTax.results.step75)}`,
    ),
    R(`${p2(Fu.rentTax.results.gross)} × (1 − ${Fu.HELD_AT_HOME} × ${num(Fu.SHAREHOLDER_TAX, 2)}) = ${p2(Fu.rentTax.results.net)}`),
    R(`(${p2(Fu.rentTax.results.net)} + ${p2(Fu.rentTax.results.step75)}) × (1 − ${pct(shared.LOST_OUTPUT, 1)}) = ${p2(Fu.rentTax.results.year8)}`),
    R(`${p2(Fu.rentTax.results.gross)} ÷ ${Fu.GAP_POINTS} ÷ ${Fu.EQUITY_GDP} = ${pct(Fu.rentTax.results.shareValueFall, 1)}`),
    R(`(${num(Fu.rentTax.results.point, 4)} × ${1 - Fu.NORMAL_SHARE} × ${Fu.EXCESS_STEP} points × ${Fu.PROFIT_REACH} × ${num(Fu.rentTax.results.netFactor, 3)} = ${p2(Fu.rentTax.results.step75)}% of GDP`),
  ],
  dilution: [R(`${Fu.DILUTION} ÷ (${Fu.GAP_POINTS} + ${Fu.DILUTION}), about ${pct(Fu.dilution.results.fall)}`), P(`${Fu.DILUTION} ÷ (${Fu.GAP_POINTS} + ${Fu.DILUTION}) = about ${pct(Fu.dilution.results.fall)}`)],
  wealthAvoidance: [
    R(`"2%*(.5+.5+2.5+28.5)/4=${Fu.wealthAvoidance.results.average}%": about ${Fu.wealthAvoidance.results.perPoint}% of the base for each point of tax`),
    P(`3 × ${Fu.wealthAvoidance.results.perPoint}% = ${Fu.wealthAvoidance.results.at3}% of the base gone at 3%, ${Fu.wealthAvoidance.results.at4}% at 4% and ${Fu.wealthAvoidance.results.at5}% at 5%`),
  ],
  vat: [
    R(`${num(Fu.VAT_SCORE_BN)} / ${num(shared.CBO_GDP_10Y_BN)} × 100 / ${Fu.VAT_SCORE_RATE} × ${Fu.VAT_BASE} × ${num(Fu.VAT_COMPLIANCE, 2)} = ${num(Fu.vat.results.perPoint, 3)} a point, ${p2(Fu.vat.results.raised)}% of GDP at ${Fu.VAT_RATE}%`),
    R(`${num(Fu.vat.results.taxedShare, 1)}% (100 less shelter ${Fu.CPI_SHELTER}, medical care ${Fu.CPI_MEDICAL}, tuition and child care ${num(Fu.CPI_TUITION_CARE, 1)} and financial services ${Fu.CPI_FINANCIAL}`),
    R(`${Fu.VAT_RATE}% × ${num(Fu.vat.results.taxedShare / 100, 3)} = ${pct(Fu.vat.results.guaranteeRise, 1)}`),
  ],
  snapWaiver: [R(`2 × ${bn(Fu.SNAP_LIMIT_SAVING_BN)} / 10 years = ${bn(Fu.snapWaiver.results.bn)} a year, ${p2(Fu.snapWaiver.results.pctGdp, 3)}% of GDP`)],
  coupleLevy: [
    P(
      `${pct(Fu.LEVY_RATE)} × ${usd(Fu.COUPLE_INCOME)} = ${usd(Fu.coupleLevy.results.levy)} of levy, less ${usd(Fu.COUPLE_OWNER_ELEMENT)} of owner element = ${usd(Fu.coupleLevy.results.net)}, which is ${pct(Fu.coupleLevy.results.share, 1)} of its income`,
    ),
  ],
  aiRentTax: [
    R(`(${num(Fu.aiRentTax.results.rise, 1)} points of GDP, since national income is ${pct(Fu.NATIONAL_INCOME)} of GDP)`),
    R(`= ${num(Fu.aiRentTax.results.low, 1)}–${num(Fu.aiRentTax.results.high, 1)}% of GDP`),
    R(`${num(Fu.aiRentTax.results.rise, 1)} × ${Fu.EXCESS_HIGH} × ${Fu.EXCESS_STEP} points × ${Fu.PROFIT_REACH} × ${num(Fu.rentTax.results.netFactor, 3)} = ${p2(Fu.aiRentTax.results.step75)} more`),
  ],
  landGains: [R(`${pct(Fu.LAND_GAIN_RATE)} × $${Fu.LAND_TN}T × ${pct(Fu.LAND_GAIN_LOW)} = ${bn(Fu.landGains.results.lowBn, 0)}, ${p2(Fu.landGains.results.lowPctGdp, 1)}% of GDP, rising to ${p2(Fu.landGains.results.highPctGdp, 1)}%`)],
  payrollLoss: [
    R(`${Fu.PAYROLL_TAXES} × ${Fu.LABOR_FALL} = ${num(Fu.payrollLoss.results.payroll, 1)}`),
    R(`up to ${num(Fu.payrollLoss.results.incomeTaxUpTo, 1)} points larger (${pct(Fu.LABOR_FALL)} × two-thirds × ${Fu.INCOME_TAX}% of GDP in income tax)`),
  ],
  aiTaxes: [P(`${p2(Fu.AI_LAND)} + ${Fu.AI_RENT} + ${Fu.AI_LAND_GAIN} + ${Fu.AI_RENT_RISE_LOW} to ${Fu.AI_RENT_RISE_HIGH} = ${p2(Fu.aiTaxes.results.low)}–${p2(Fu.aiTaxes.results.high)}`)],
  aiGap: [P(`${Fu.RESERVE_Y8} ÷ ${-Fu.AI_WORST} = about a year and a half in the worst case and ${Fu.RESERVE_Y8} ÷ ${-Fu.AI_MILDEST} = about three years`)],
  capitalLevers: [
    P(`${Fu.EXPENSING_SHARE} × ${Fu.CORP_TAX} = ${p2(Fu.capitalLevers.results.expensing)}% of GDP`),
    P(`${bn(Fu.capitalLevers.results.spectrumBn)} ÷ $${shared.ONE_PCT_GDP_BN}bn = ${p2(Fu.capitalLevers.results.spectrumPctGdp, 3)}% of GDP a year`),
    P(`${Fu.RENT_STEP_TODAY} ÷ 3 = ${p2(Fu.capitalLevers.results.stepToday)} today and up to ${Fu.RENT_STEP_AI} ÷ 3 = ${p2(Fu.capitalLevers.results.stepAi)}`),
  ],
};

describe('the docs write each calculation with the module’s inputs and results', () => {
  test.each(Object.entries(checks))('%s', (_id, list) => {
    for (const [where, doc, text] of list) expect(doc.includes(text), `the ${where} does not contain: ${text}`).toBe(true);
  });

  test('every calculation in the module is checked against the docs', () => {
    const unchecked = all.filter(({ id }) => !(id in checks) && !UNCHECKED.has(id)).map(({ topic, id }) => `${topic}.${id}`);
    expect(unchecked).toEqual([]);
  });
});

/** Calculations checked by the rules below, or used only as inputs to others. */
const UNCHECKED = new Set(['single', 'parentChild', 'couple', 'couplePlus2', 'single65', 'needCheck', 'rents']);

describe('where the docs print a figure from unrounded items', () => {
  test('each budget total is within $1 of the sum of its items, which are rounded on their own', () => {
    for (const h of [B.single, B.parentChild, B.couple, B.couplePlus2, B.single65]) expect(Math.abs(h.results.sum - h.inputs.printed), h.title).toBeLessThanOrEqual(1);
  });

  test('each cash need is within $1 of the everyday items plus 5%', () => {
    for (const h of [B.single, B.parentChild, B.couple, B.couplePlus2, B.single65]) expect(Math.abs(h.results.cashNeed - h.inputs.printedNeed), h.title).toBeLessThan(1);
  });

  test('the full standard is within $100 of each cash need, and the rent for a year is the monthly rent × 12', () => {
    for (const d of Object.values(F.needCheck.results)) expect(Math.abs(d)).toBeLessThan(100);
    expect(shared.RENT_1BR_YEAR).toBe(17_568);
  });

  test('the model prints the levy’s net yield and the land tax after lost output from unrounded lines', () => {
    expect(Math.abs(Fu.levy.results.net - Fu.LEVY_NET)).toBeLessThanOrEqual(0.011);
    expect(Math.abs(L.landCash.results.afterOutput - 1.8)).toBeLessThanOrEqual(0.006);
    // The share-value fall uses the unrounded 0.818, not the 0.82 the report writes: 0.82 ÷ 5 ÷ 2.2 would be 7.45%.
    expect(round(Fu.rentTax.results.shareValueFall * 100, 1)).toBe(7.4);
    expect(round(Fu.rentTax.results.shareValues, 3)).toBe(Fu.SHARE_VALUES);
  });

  test('the care worker’s lost floor rounds from an unrounded take-home pay', () => {
    expect(Math.abs(S.careJob.results.floorLost - 10_043)).toBeLessThanOrEqual(0.5);
  });

  test('statements the docs make about a result hold', () => {
    expect(B.snap918.results.shareOfBudget).toBeLessThan(0.02);
    expect(S.doctors.results.shareOfPhysicians).toBeLessThan(0.01);
    expect(Bu.designTypes.results.viennaShare).toBeLessThan(0.01);
    expect(Ra.grossRule.results.renter12).toBeGreaterThan(1);
    expect(round(F.missingCash.results.times)).toBe(7);
    expect(round(Fu.reserveYears.results.years * 2) / 2).toBe(4.5);
    expect(round(Fu.aiGap.results.worstYears * 2) / 2).toBe(1.5);
    expect(round(Fu.aiGap.results.mildestYears)).toBe(3);
    expect(H.housingAdmin.results.highPctGdp).toBeLessThan(H.housingAdmin.results.surplus8);
    expect(H.housingAdmin.results.highPctGdp).toBeGreaterThan(2 * H.housingAdmin.results.margin15);
  });
});
