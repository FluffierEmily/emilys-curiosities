// The balance, the revenue lines the docs work out by hand, and the AI scenarios (report §5, §6; proposal N10, N11,
// N12, §5, §6, §7). The cost model's results come in as inputs; only the arithmetic on them is done here.
import { calc, round } from './lib.ts';
import { cboPctOfGdp, LAUNCH, LOST_OUTPUT, ONE_PCT_GDP_BN, pctOfGdp, RESERVE_TARGET, YEAR15, YEAR4, YEAR8 } from './shared.ts';

// ---------- The balance ----------

export const balance = calc({
  title: 'The surplus in each phase, % of GDP',
  where: 'proposal N1 and §5.1–5.2; tables.txt',
  inputs: {
    launchRevenue: LAUNCH.revenue,
    launchCost: LAUNCH.cost,
    year4Revenue: YEAR4.revenue,
    year4Cost: YEAR4.cost,
    year8Revenue: YEAR8.revenue,
    year8Cost: YEAR8.cost,
    year15Revenue: YEAR15.revenue,
    year15Cost: YEAR15.cost,
    ONE_PCT_GDP_BN,
  },
  run: (i) => ({
    launch: i.launchRevenue - i.launchCost,
    year4: i.year4Revenue - i.year4Cost,
    year8: i.year8Revenue - i.year8Cost,
    year15: i.year15Revenue - i.year15Cost,
    year15Bn: (i.year15Revenue - i.year15Cost) * i.ONE_PCT_GDP_BN,
  }),
});

export const shrink = calc({
  title: 'The year-15 package as a share of the smaller economy',
  where: 'proposal §6.3',
  inputs: { cost15: YEAR15.cost, LOST_OUTPUT },
  run: (i) => ({ share: i.cost15 / (1 - i.LOST_OUTPUT) }),
});

/** Year-8 revenue lines, % of GDP (tables.txt, funding at year 8): wealth tax, land value tax, the levy before and after the work response, and existing taxes lost. */
export const WEALTH_TAX_Y8 = 0.75;
export const LAND_TAX_Y8 = 1.8;
export const LEVY_STATIC = 14.35;
export const LEVY_AFTER = 11.38;
export const TAXES_LOST = 3.95;
/** The levy's net yield at year 8 as the model prints it, % of GDP (tables.txt, `full central`). */
export const LEVY_NET = 7.44;

export const wealthShare = calc({
  title: 'The wealth tax’s share of the plan’s revenue',
  where: 'proposal N10',
  inputs: { WEALTH_TAX_Y8, revenue8: YEAR8.revenue },
  run: (i) => ({ share: i.WEALTH_TAX_Y8 / i.revenue8 }),
});

export const constitutional = calc({
  title: 'If the land value and wealth taxes were struck down',
  where: 'proposal N10',
  inputs: { LAND_TAX_Y8, WEALTH_TAX_Y8, revenue8: YEAR8.revenue, cost8: YEAR8.cost },
  run: (i) => {
    const lost = i.LAND_TAX_Y8 + i.WEALTH_TAX_Y8;
    return { lost, balance: i.revenue8 - i.cost8 - lost };
  },
});

export const levy = calc({
  title: 'What the levy raises at year 8',
  where: 'proposal N11 and §7; report §5.4',
  inputs: { LEVY_STATIC, LEVY_AFTER, TAXES_LOST, LEVY_NET, revenue8: YEAR8.revenue },
  run: (i) => ({
    net: i.LEVY_AFTER - i.TAXES_LOST,
    /** How much the levy's base keeps after the work response. */
    baseKept: i.LEVY_AFTER / i.LEVY_STATIC,
    shareOfRevenue: i.LEVY_NET / i.revenue8,
  }),
});

/** Three more points of levy at year 8, central case, % of GDP: extra revenue and extra cost (tables.txt, `levy +3 points`). */
export const LEVY_3_REVENUE = 0.58;
export const LEVY_3_COST = 0.55;
/** Dropping the levy's allowance, % of GDP: levy gained and floor and housing help added (proposal N11). */
export const NO_ALLOWANCE_LEVY = 3.68;
export const NO_ALLOWANCE_COST = 2.39;

export const levyLevers = calc({
  title: 'Three more points of levy, and dropping the levy’s allowance',
  where: 'proposal N11 and §5.2',
  inputs: { LEVY_3_REVENUE, LEVY_3_COST, NO_ALLOWANCE_LEVY, NO_ALLOWANCE_COST },
  run: (i) => ({ threePoints: i.LEVY_3_REVENUE - i.LEVY_3_COST, noAllowance: i.NO_ALLOWANCE_LEVY - i.NO_ALLOWANCE_COST }),
});

/** OECD average tax take, % of GDP, and the US gap to it, points; the plan's new taxes and the employers' contribution, % of GDP (proposal §5.3). */
export const OECD_AVERAGE = 34;
export const US_GAP = 8.7;
export const NEW_TAXES = 12.4;
export const EMPLOYER_CONTRIBUTION = 3.4;

export const taxTake = calc({
  title: 'Tax as a share of GDP with the plan',
  where: 'proposal §5.3',
  inputs: { OECD_AVERAGE, US_GAP, NEW_TAXES, EMPLOYER_CONTRIBUTION },
  run: (i) => {
    const today = i.OECD_AVERAGE - i.US_GAP;
    const withPlan = today + i.NEW_TAXES;
    return { today, withPlan, withEmployers: withPlan + i.EMPLOYER_CONTRIBUTION };
  },
});

/** The transition fund's three parts, % of GDP: negative-equity relief, lenders, local governments (proposal N10). */
export const FUND_EQUITY = 0.3;
export const FUND_LENDERS = 0.1;
export const FUND_LOCAL = 0.4;
/** Owners left owing more than the home is worth, millions, and the loan paid down for each, $ (proposal N10; report §5.1). */
export const NEGATIVE_EQUITY_OWNERS = 1.5;
export const NEGATIVE_EQUITY_EACH = 60_000;

export const transitionFund = calc({
  title: 'The transition fund',
  where: 'proposal N10; report §5.1 table',
  inputs: { FUND_EQUITY, FUND_LENDERS, FUND_LOCAL, NEGATIVE_EQUITY_OWNERS, NEGATIVE_EQUITY_EACH },
  run: (i) => {
    const equityBn = (i.NEGATIVE_EQUITY_OWNERS * 1e6 * i.NEGATIVE_EQUITY_EACH) / 1e9;
    return { total: i.FUND_EQUITY + i.FUND_LENDERS + i.FUND_LOCAL, equityBn, equityPctGdp: pctOfGdp(equityBn) };
  },
});

/** The reserve at the end of year 15, % of GDP (tables.txt, reserve path); the work allowance's cost, % of GDP (tables.txt, `steady_allow`). */
export const RESERVE_Y15 = 8.8;
export const WORK_ALLOWANCE_COST = 0.61;

export const reserveYears = calc({
  title: 'How long the reserve above its target would pay for the work allowance',
  where: 'proposal §5.2',
  inputs: { RESERVE_Y15, RESERVE_TARGET, WORK_ALLOWANCE_COST },
  run: (i) => {
    const above = i.RESERVE_Y15 - i.RESERVE_TARGET;
    return { above, years: above / i.WORK_ALLOWANCE_COST };
  },
});

// ---------- Revenue lines scored by hand (report §5.4) ----------

/** CBO and other ten-year scores, $bn (CRFB, AAF, Batchelder; report §5.4). */
export const INHERITANCE_TOP_BN = 1_400;
export const INHERITANCE_BOOKED = 0.5;
export const GAINS_AT_DEATH_BN = 570;
export const CORP_POINT_BN = 140;
/** Share-value factor for gains at death (from the rent tax's effect on share values, below). */
export const SHARE_VALUES = 0.926;

export const estateTaxes = calc({
  title: 'The inheritance tax and gains at death',
  where: 'report §5.1 table and §5.4',
  inputs: { INHERITANCE_TOP_BN, INHERITANCE_BOOKED, GAINS_AT_DEATH_BN, SHARE_VALUES },
  run: (i) => ({
    inheritance: i.INHERITANCE_BOOKED * cboPctOfGdp(i.INHERITANCE_TOP_BN),
    gainsAtDeath: cboPctOfGdp(i.GAINS_AT_DEATH_BN) * i.SHARE_VALUES,
  }),
});

/** The rent tax: share of the C-corporation base that is the normal return; rates above today's 21% on the normal return (25%) and on excess profits (60%), points (report §5.4). */
export const NORMAL_SHARE = 0.25;
export const NORMAL_POINTS = 4;
export const EXCESS_POINTS = 39;
/** Base response factor on the normal return, and the share of profits the rate reaches (report §5.4). */
export const NORMAL_RESPONSE = 0.81;
export const PROFIT_REACH = 0.7;
/** US corporate equity held at home, and the upper bound on the shareholder taxes it displaces (Fed Z.1; report §5.4). */
export const HELD_AT_HOME = 0.82;
export const SHAREHOLDER_TAX = 0.4;
/** Points added on excess profits from year 8 (60% → 75%) (report §5.4). */
export const EXCESS_STEP = 15;
/** Corporate equity as a multiple of GDP (Fed Z.1; report §5.4). */
export const EQUITY_GDP = 2.2;
/** Gap between the discount rate and growth, points (report §5.1). */
export const GAP_POINTS = 5;

export const rentTax = calc({
  title: 'The rent tax on today’s corporate profits',
  where: 'report §5.4, “Rent tax”; §5.3 of the proposal (the 0.21 lever)',
  inputs: { CORP_POINT_BN, NORMAL_SHARE, NORMAL_POINTS, NORMAL_RESPONSE, EXCESS_POINTS, PROFIT_REACH, HELD_AT_HOME, SHAREHOLDER_TAX, EXCESS_STEP, LOST_OUTPUT, EQUITY_GDP, GAP_POINTS },
  run: (i) => {
    const point = cboPctOfGdp(i.CORP_POINT_BN);
    const excess = 1 - i.NORMAL_SHARE;
    const gross = point * (i.NORMAL_SHARE * i.NORMAL_POINTS * i.NORMAL_RESPONSE + excess * i.EXCESS_POINTS) * i.PROFIT_REACH;
    const netFactor = 1 - i.HELD_AT_HOME * i.SHAREHOLDER_TAX;
    const net = gross * netFactor;
    const step75 = point * excess * i.EXCESS_STEP * i.PROFIT_REACH * netFactor;
    // The report rounds the two parts to 0.55 and 0.21 before adding them.
    const year8 = (round(net, 2) + round(step75, 2)) * (1 - i.LOST_OUTPUT);
    const shareValueFall = gross / i.GAP_POINTS / i.EQUITY_GDP;
    return { point, gross, netFactor, net, step75, year8, shareValueFall, shareValues: 1 - shareValueFall };
  },
});

/** A 2% yearly dilution of share values (report §5.4; proposal §6.3). */
export const DILUTION = 2;

export const dilution = calc({
  title: 'What a 2% yearly dilution does to share values',
  where: 'report §5.4; proposal §6.3',
  inputs: { DILUTION, GAP_POINTS },
  run: (i) => ({ fall: i.DILUTION / (i.GAP_POINTS + i.DILUTION) }),
});

/** Saez & Zucman's avoidance studies, % of the base lost at a 2% rate, and the rate they apply to (report §5.4). */
export const AVOIDANCE_STUDIES = [0.5, 0.5, 2.5, 28.5] as const;
export const AVOIDANCE_RATE = 2;

export const wealthAvoidance = calc({
  title: 'How much of the wealth tax’s base avoidance takes',
  where: 'report §5.4; proposal N10',
  inputs: { s1: AVOIDANCE_STUDIES[0], s2: AVOIDANCE_STUDIES[1], s3: AVOIDANCE_STUDIES[2], s4: AVOIDANCE_STUDIES[3], AVOIDANCE_RATE },
  run: (i) => {
    const average = (i.AVOIDANCE_RATE * (i.s1 + i.s2 + i.s3 + i.s4)) / 4;
    const perPoint = average / i.AVOIDANCE_RATE;
    return { average, perPoint, at3: 3 * perPoint, at4: 4 * perPoint, at5: 5 * perPoint };
  },
});

/** A VAT: the ten-year score of a 5% broad-based VAT, $bn; the base kept after exemptions and after compliance; the rate tested (Yale Budget Lab, CRS, EC; report §5.4). */
export const VAT_SCORE_BN = 3_500;
export const VAT_SCORE_RATE = 5;
export const VAT_BASE = 0.78;
export const VAT_COMPLIANCE = 0.9;
export const VAT_RATE = 21;
/** CPI-W weights left out of the VAT base: shelter, medical care, tuition and child care, financial services (BLS; report §5.4). */
export const CPI_SHELTER = 33.6;
export const CPI_MEDICAL = 7.6;
export const CPI_TUITION_CARE = 2.0;
export const CPI_FINANCIAL = 0.1;
/** The VAT test as the debate log prints it, % of GDP: raised, and the cost of keeping the floor and housing help whole (debate log C1-1). */
export const VAT_RAISED_LOG = 2.87;
export const VAT_PROTECT = 2.23;
/** The net the debate log prints, from unrounded figures (debate log C1-1). */
export const VAT_NET_LOG = 0.63;

export const vat = calc({
  title: 'What a VAT would raise and what it does to the guarantee',
  where: 'report §5.4, “A VAT”; debate log C1-1',
  inputs: { VAT_SCORE_BN, VAT_SCORE_RATE, VAT_BASE, VAT_COMPLIANCE, VAT_RATE, CPI_SHELTER, CPI_MEDICAL, CPI_TUITION_CARE, CPI_FINANCIAL, VAT_RAISED_LOG, VAT_PROTECT },
  run: (i) => {
    const perPoint = (cboPctOfGdp(i.VAT_SCORE_BN) / i.VAT_SCORE_RATE) * i.VAT_BASE * i.VAT_COMPLIANCE;
    const taxedShare = 100 - i.CPI_SHELTER - i.CPI_MEDICAL - i.CPI_TUITION_CARE - i.CPI_FINANCIAL;
    return {
      perPoint,
      raised: perPoint * i.VAT_RATE,
      taxedShare,
      guaranteeRise: (i.VAT_RATE / 100) * (taxedShare / 100),
      net: i.VAT_RAISED_LOG - i.VAT_PROTECT,
    };
  },
});

/** SNAP's time-limit changes in the 2025 law save $bn over ten years; the costing doubles it (CRS R48552; report §5.1). */
export const SNAP_LIMIT_SAVING_BN = 68.6;

export const snapWaiver = calc({
  title: 'Waiving SNAP’s time limit in Phase 0',
  where: 'report §5.1 table',
  inputs: { SNAP_LIMIT_SAVING_BN },
  run: (i) => {
    const bn = (2 * i.SNAP_LIMIT_SAVING_BN) / 10;
    return { bn, pctGdp: pctOfGdp(bn) };
  },
});

/** A childless homeowner couple's income and owner element, $ a year (cost model; proposal §5.4). */
export const COUPLE_INCOME = 87_460;
export const COUPLE_OWNER_ELEMENT = 970;
export const LEVY_RATE = 0.27;

export const coupleLevy = calc({
  title: 'What a childless homeowner couple pays',
  where: 'proposal §5.4',
  inputs: { COUPLE_INCOME, COUPLE_OWNER_ELEMENT, LEVY_RATE },
  run: (i) => {
    const levy = i.LEVY_RATE * i.COUPLE_INCOME;
    const net = levy - i.COUPLE_OWNER_ELEMENT;
    return { levy, net, share: net / i.COUPLE_INCOME };
  },
});

// ---------- AI scenarios (report §6.2; proposal §6.2, §6.3, §7) ----------

/** Rise in capital's share of national income, points; national income as a share of GDP (Anthropic, FRED; report §5.5). */
export const CAPITAL_SHARE_RISE = 15;
export const NATIONAL_INCOME = 0.84;
/** Excess profit's share of the rise: none to half (Barkai; Karabarbounis & Neiman). */
export const EXCESS_LOW = 0;
export const EXCESS_HIGH = 0.5;
/** Rent-tax rates on excess profits and on the normal return (net of today's 21%: 60% and 25% are the rates). */
export const RENT_RATE = 0.6;
export const NORMAL_RATE = 0.25;

export const aiRentTax = calc({
  title: 'What the rent tax raises if capital’s share rises 15 points',
  where: 'report §5.5',
  inputs: { CAPITAL_SHARE_RISE, NATIONAL_INCOME, EXCESS_LOW, EXCESS_HIGH, RENT_RATE, NORMAL_RATE, NORMAL_RESPONSE, PROFIT_REACH, EXCESS_STEP },
  run: (i) => {
    const rise = i.CAPITAL_SHARE_RISE * i.NATIONAL_INCOME;
    const net = rentTax.results.netFactor;
    const at = (excess: number) => rise * (excess * i.RENT_RATE + (1 - excess) * i.NORMAL_RATE * i.NORMAL_RESPONSE) * i.PROFIT_REACH * net;
    return { rise, low: at(i.EXCESS_LOW), high: at(i.EXCESS_HIGH), step75: rise * i.EXCESS_HIGH * (i.EXCESS_STEP / 100) * i.PROFIT_REACH * net };
  },
});

/** US land, $ trillion; the AI-linked gain in land values, low and high; the land-gain tax rate (report §5.5). */
export const LAND_TN = 23;
export const LAND_GAIN_LOW = 0.15;
export const LAND_GAIN_HIGH = 0.4;
export const LAND_GAIN_RATE = 0.02;

export const landGains = calc({
  title: 'The land-gain tax in the AI scenarios',
  where: 'report §5.5',
  inputs: { LAND_TN, LAND_GAIN_LOW, LAND_GAIN_HIGH, LAND_GAIN_RATE },
  run: (i) => {
    const lowBn = i.LAND_GAIN_RATE * i.LAND_TN * 1000 * i.LAND_GAIN_LOW;
    const highBn = i.LAND_GAIN_RATE * i.LAND_TN * 1000 * i.LAND_GAIN_HIGH;
    return { lowBn, lowPctGdp: pctOfGdp(lowBn), highBn, highPctGdp: pctOfGdp(highBn) };
  },
});

/** Payroll taxes, % of GDP; the fall in labor income tested; income tax, % of GDP (report §6.2). */
export const PAYROLL_TAXES = 5.7;
export const LABOR_FALL = 0.25;
export const INCOME_TAX = 8.6;

export const payrollLoss = calc({
  title: 'Taxes lost if labor income falls by a quarter',
  where: 'report §6.2',
  inputs: { PAYROLL_TAXES, LABOR_FALL, INCOME_TAX },
  run: (i) => ({ payroll: i.PAYROLL_TAXES * i.LABOR_FALL, incomeTaxUpTo: i.LABOR_FALL * (2 / 3) * i.INCOME_TAX }),
});

/** The AI-linked taxes, % of GDP: land value tax, rent tax, land-gain tax and the rent tax's rise, low and high (proposal §6.3). */
export const AI_LAND = 1.8;
export const AI_RENT = 0.63;
export const AI_LAND_GAIN = 0.2;
export const AI_RENT_RISE_LOW = 1.2;
export const AI_RENT_RISE_HIGH = 2.4;

export const aiTaxes = calc({
  title: 'The AI-linked taxes together',
  where: 'proposal §6.3',
  inputs: { AI_LAND, AI_RENT, AI_LAND_GAIN, AI_RENT_RISE_LOW, AI_RENT_RISE_HIGH },
  run: (i) => {
    const base = i.AI_LAND + i.AI_RENT + i.AI_LAND_GAIN;
    return { low: base + i.AI_RENT_RISE_LOW, high: base + i.AI_RENT_RISE_HIGH };
  },
});

/** The year-8 balance in the AI scenarios, % of GDP: mildest best end and worst worst end (tables.txt, AI scenarios); the reserve at year 8 (reserve path). */
export const AI_MILDEST = -2.02;
export const AI_WORST = -3.99;
export const RESERVE_Y8 = 6.5;

export const aiGap = calc({
  title: 'How long the reserve covers the AI scenarios’ gap',
  where: 'proposal §6.2 and §7',
  inputs: { AI_MILDEST, AI_WORST, RESERVE_Y8 },
  run: (i) => ({ worstYears: i.RESERVE_Y8 / -i.AI_WORST, mildestYears: i.RESERVE_Y8 / -i.AI_MILDEST }),
});

/** Today's federal corporate income tax, % of GDP; the share that full expensing for every company would cost (proposal §6.3). */
export const CORP_TAX = 1.45;
export const EXPENSING_SHARE = 0.25;
/** Spectrum auctions expected over FY2025–2034, $bn (CBO; proposal §6.3). */
export const SPECTRUM_BN = 88;
/** The rent tax on excess profits, % of GDP: today's 15-point step and up to the AI scenarios' (report §5.4; proposal §6.3). */
export const RENT_STEP_TODAY = 0.21;
export const RENT_STEP_AI = 0.65;

export const capitalLevers = calc({
  title: 'Expensing, spectrum and the rent tax’s steps',
  where: 'proposal §6.3',
  inputs: { CORP_TAX, EXPENSING_SHARE, SPECTRUM_BN, RENT_STEP_TODAY, RENT_STEP_AI, ONE_PCT_GDP_BN },
  run: (i) => ({
    expensing: i.EXPENSING_SHARE * i.CORP_TAX,
    spectrumBn: i.SPECTRUM_BN / 10,
    spectrumPctGdp: i.SPECTRUM_BN / 10 / i.ONE_PCT_GDP_BN,
    // Each 5-point step is a third of a 15-point step.
    stepToday: i.RENT_STEP_TODAY / 3,
    stepAi: i.RENT_STEP_AI / 3,
  }),
});
