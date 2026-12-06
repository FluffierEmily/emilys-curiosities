// Tax on an extra dollar of pay (report §3.2, “How the withdrawal rates are computed”), the cost of a job to the
// employer, and the top-rate and scaling arithmetic in report §5.1 and §5.4.
import { calc } from './lib.ts';
import { cboPctOfGdp, RENT_SHARE, WITHDRAWAL } from './shared.ts';

/** Employer and employee payroll tax, each, a share of pay (report §3.2). */
export const PAYROLL = 0.0765;
/** The dignity levy's main rate (report §3.2; proposal N11). */
export const LEVY = 0.27;
/** State income tax, about, a share of pay (report §3.2). */
export const STATE = 0.04;
/** Federal income-tax brackets the report works through (report §3.2). */
export const BRACKET_12 = 0.12;
export const BRACKET_22 = 0.22;
export const BRACKET_24 = 0.24;
/** The employers' health contribution, a share of all pay (report §3.6; proposal N6). */
export const EMPLOYER_HEALTH = 0.1;
/** The health charge and the child-care fee, per extra take-home dollar once help has ended (report §3.6, §3.7). */
export const HEALTH_CHARGE = 0.085;
export const CARE_FEE = 0.07;

export const laborCost = calc({
  title: 'What a dollar of pay costs the employer',
  where: 'report §3.2, §3.6 and §5.1 (“pay × 1.1765”); proposal glossary',
  inputs: { PAYROLL, EMPLOYER_HEALTH },
  run: (i) => ({ factor: 1 + i.PAYROLL + i.EMPLOYER_HEALTH, today: 1 + i.PAYROLL }),
});

export const LABOR_COST = laborCost.results.factor;

/** Tax on an extra dollar of pay: payroll and the levy, plus federal and state income tax above the standard deduction. */
const tax = (bracket: number) => PAYROLL + LEVY + (bracket ? bracket + STATE : 0);
/** What a renter on the floor loses: the withdrawal, then 30% of what is left of it as rent. */
const renterTake = (t: number) => t + RENT_SHARE * (1 - t);

export const withdrawalRates = calc({
  title: 'What a worker on the floor loses of an extra dollar of pay',
  where: 'report §3.2, “How the withdrawal rates are computed”',
  inputs: { PAYROLL, LEVY, BRACKET_12, BRACKET_22, BRACKET_24, STATE, WITHDRAWAL, RENT_SHARE },
  run: (i) => {
    const low = tax(0);
    const t12 = tax(i.BRACKET_12);
    const t22 = tax(i.BRACKET_22);
    const t24 = tax(i.BRACKET_24);
    const owner = (t: number) => t + i.WITHDRAWAL * (1 - t);
    const renter = (t: number) => t + (1 - t) * renterTake(i.WITHDRAWAL);
    return {
      taxLow: low,
      tax12: t12,
      tax22: t22,
      tax24: t24,
      ownerLow: owner(low),
      owner12: owner(t12),
      owner22: owner(t22),
      renterLow: renter(low),
      renter12: renter(t12),
      renter22: renter(t22),
      /** The rent share that a renter on the floor loses per dollar: 0.5 + 0.3 × 0.5. */
      renterTake: renterTake(i.WITHDRAWAL),
      /** Above the floor's breakeven, renters still on housing help pay 50 cents of each take-home dollar. */
      aboveBreakeven22: t22 + 0.5 * (1 - t22),
      aboveBreakeven24: t24 + 0.5 * (1 - t24),
    };
  },
});

export const chargeRates = calc({
  title: 'The rate once the health charge and child-care fee phase in',
  where: 'report §3.2, “How the withdrawal rates are computed”',
  inputs: { HEALTH_CHARGE, CARE_FEE },
  run: (i) => {
    const c = i.HEALTH_CHARGE + i.CARE_FEE;
    const at = (t: number) => t + c * (1 - t);
    return { charges: c, at12: at(tax(BRACKET_12)), at22: at(tax(BRACKET_22)), at24: at(tax(BRACKET_24)) };
  },
});

/** A rate r of pay as a rate of labor cost: the employer's charges are part of the dollar decided about. */
const perLaborCost = (r: number) => (r + PAYROLL + EMPLOYER_HEALTH) / LABOR_COST;

export const laborCostRates = calc({
  title: 'The 12% bracket’s rates per dollar of labor cost',
  where: 'report §3.2, “Per dollar of labor cost”',
  inputs: { tax12: withdrawalRates.results.tax12, owner12: withdrawalRates.results.owner12, renter12: withdrawalRates.results.renter12, charges12: chargeRates.results.at12 },
  run: (i) => ({ tax12: perLaborCost(i.tax12), owner12: perLaborCost(i.owner12), renter12: perLaborCost(i.renter12), charges12: perLaborCost(i.charges12) }),
});

/** Today's tax in the 12% bracket: federal, state and payroll, a share of pay (report §3.2). */
export const TODAY_12 = BRACKET_12 + STATE + PAYROLL;

export const todayRate = calc({
  title: 'Today’s 12% bracket per dollar of labor cost',
  where: 'report §3.2, “Per dollar of labor cost”',
  inputs: { TODAY_12, PAYROLL },
  run: (i) => ({ perLaborCost: (i.TODAY_12 + i.PAYROLL) / (1 + i.PAYROLL) }),
});

export const rateCheck = calc({
  title: 'The model’s own test of its rates',
  where: 'report §3.2 (`rate_check` in model/output.txt)',
  inputs: { tax12: withdrawalRates.results.tax12, WITHDRAWAL, RENT_SHARE, LABOR_COST },
  // Cents kept per dollar of pay by a single renter on the floor in the 12% bracket.
  run: (i) => {
    const cents = (1 - i.tax12) * i.WITHDRAWAL * (1 - i.RENT_SHARE) * 100;
    return { centsPerPay: cents, centsPerLaborCost: cents / i.LABOR_COST };
  },
});

export const grossRule = calc({
  title: 'The rates if the floor were withdrawn on gross pay',
  where: 'report §3.2, “How the withdrawal rates are computed”',
  inputs: { tax12: withdrawalRates.results.tax12, WITHDRAWAL, RENT_SHARE, renterTake: withdrawalRates.results.renterTake },
  run: (i) => ({ owner12: i.tax12 + i.WITHDRAWAL, renter12: i.renterTake + (1 - i.RENT_SHARE) * i.tax12 }),
});

/** The top tail's Pareto parameter and the central and high elasticities of taxable income (Saez, Slemrod & Giertz; report §5.4; proposal N11). */
export const PARETO_A = 1.5;
export const ETI_CENTRAL = 0.25;
export const ETI_HIGH = 0.4;

export const revenueMaxTopRate = calc({
  title: 'The revenue-maximizing top rate',
  where: 'report §5.4, “Why a lower top rate”; proposal N11',
  inputs: { PARETO_A, ETI_CENTRAL, ETI_HIGH },
  run: (i) => ({ central: 1 / (1 + i.PARETO_A * i.ETI_CENTRAL), high: 1 / (1 + i.PARETO_A * i.ETI_HIGH) }),
});

/** The top rate on wages, % points: federal top bracket, Medicare surtax, state tax and the levy's top rate (report §5.4). */
export const TOP_FEDERAL = 37;
export const MEDICARE_TOP = 3.8;
export const STATE_TOP = 4;
export const LEVY_TOP = 15;

export const topWageRate = calc({
  title: 'The combined top rate on wages',
  where: 'report §5.4, “Why a lower top rate”',
  inputs: { TOP_FEDERAL, MEDICARE_TOP, STATE_TOP, LEVY_TOP },
  run: (i) => ({ rate: i.TOP_FEDERAL + i.MEDICARE_TOP + i.STATE_TOP + i.LEVY_TOP }),
});

/** CBO's ten-year score of a 1-point surtax above $20,000, $bn, and what the CPS gives, % of GDP (report §5.1). */
export const SURTAX_SCORE_BN = 1_500;
export const SURTAX_CPS = 0.413;

export const cpsScaling = calc({
  title: 'Scaling CPS incomes to CBO’s score',
  where: 'report §5.1, “Method”',
  inputs: { SURTAX_SCORE_BN, SURTAX_CPS },
  run: (i) => {
    const cbo = cboPctOfGdp(i.SURTAX_SCORE_BN);
    return { cbo, factor: cbo / i.SURTAX_CPS };
  },
});
