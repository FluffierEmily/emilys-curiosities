// The land value tax (N10): what land is worth, how the tax lowers its price, what it raises, and what an owner
// loses (report §5.1 “Land value tax”, §5.4; proposal N10).
import { calc, round } from './lib.ts';
import { GDP_BN, LOST_OUTPUT } from './shared.ts';

/** US land in 2009 and the federal part of it, $ trillion (BEA, Larson 2015; report §5.1). */
export const LAND_2009 = 23;
export const FEDERAL_LAND = 1.8;
/** Market value of owner-occupied real estate, $bn: 2009 Q4 and 2026 Q2 (FRED; report §5.1). */
export const HOMES_2009 = 19_453;
export const HOMES_2026 = 49_792;
/** Share taken off for state, local and exempt land, and the share under main homes (assumptions; report §5.1). */
export const EXEMPT_SHARE = 0.1;
export const MAIN_HOME_SHARE = 0.5;

export const landBase = calc({
  title: 'What private land is worth today',
  where: 'report §5.1, “Base”; proposal N10 (“about $54 trillion”)',
  inputs: { LAND_2009, FEDERAL_LAND, HOMES_2009, HOMES_2026, EXEMPT_SHARE, MAIN_HOME_SHARE },
  run: (i) => {
    const factor = i.HOMES_2026 / i.HOMES_2009;
    const privateTn = (i.LAND_2009 - i.FEDERAL_LAND) * factor;
    const gdpTn = GDP_BN / 1000;
    const taxableTn = privateTn * (1 - i.EXEMPT_SHARE);
    return {
      factor,
      privateTn,
      privatePctGdp: (privateTn / gdpTn) * 100,
      taxableTn,
      taxablePctGdp: (taxableTn / gdpTn) * 100,
      eachTn: taxableTn * i.MAIN_HOME_SHARE,
      eachPctGdp: ((taxableTn * i.MAIN_HOME_SHARE) / gdpTn) * 100,
    };
  },
});

/** Gap between the discount rate and growth (report §5.1, “Price”). */
export const GAP = 0.05;
/** Rates from year 4: main homes above the allowance, and other land (report §5.1; proposal N10). */
export const RATE_HOMES = 0.05;
export const RATE_OTHER = 0.08;
/** Share of the tax on other land that comes back to the owner through deductions (assumption; report §5.1). */
export const DEDUCTION_BACK = 0.4;
/** Compliance: share collected after assessment error and non-payment (report §5.1). */
export const COLLECTED = 0.85;

/** Land taxed at a steady rate t is worth gap ÷ (gap + t) of its untaxed price. */
export const priceFactor = (t: number, gap = GAP) => gap / (gap + t);

export const landPrice = calc({
  title: 'What the tax does to the price of land',
  where: 'report §5.1, “Price” and “Other land”; proposal N10',
  inputs: { GAP, RATE_HOMES, RATE_OTHER, DEDUCTION_BACK },
  run: (i) => ({
    homes: priceFactor(i.RATE_HOMES, i.GAP),
    other: priceFactor(i.RATE_OTHER * (1 - i.DEDUCTION_BACK), i.GAP),
  }),
});

/** Each half of taxable land, % of GDP, as the report rounds it. */
export const LAND_EACH = 73.9;
/** Owner households helped at year 8, and all owner households, millions (cost model; report §5.1). */
export const OWNERS_HELPED = 43.5;
export const OWNERS = 89.7;
/** Helped owners' plots against the average, and the share of unhelped owners' home land above the allowance (cost model; report §5.1). */
export const HELPED_PLOT = 0.6;
export const ABOVE_ALLOWANCE = 0.633;

export const landYield = calc({
  title: 'What the land value tax bills at year 8, % of GDP',
  where: 'report §5.1, “Other land” and “Main homes”',
  inputs: {
    LAND_EACH,
    RATE_OTHER,
    RATE_HOMES,
    COLLECTED,
    OWNERS_HELPED,
    OWNERS,
    HELPED_PLOT,
    ABOVE_ALLOWANCE,
    // The report multiplies by the price factors as it rounds them, 51% and 50%.
    other: round(landPrice.results.other, 2),
    homes: round(landPrice.results.homes, 2),
  },
  run: (i) => ({
    other: i.LAND_EACH * i.RATE_OTHER * i.other * i.COLLECTED,
    mainHomes: i.LAND_EACH * (1 - (i.HELPED_PLOT * i.OWNERS_HELPED) / i.OWNERS) * i.ABOVE_ALLOWANCE * i.COLLECTED * i.RATE_HOMES * i.homes,
  }),
});

/** The model's year-8 lines, % of GDP: other land net of deductions; main homes billed, deferred and repaid (tables.txt, land value tax at year 8). */
export const OTHER_NET = 1.54;
export const HOMES_BILLED = 0.71;
export const HOMES_DEFERRED = 0.11;
export const HOMES_REPAID = 0.03;

export const landCash = calc({
  title: 'The land value tax in cash at year 8, % of GDP',
  where: 'proposal N10, “The land value tax has no official score”',
  inputs: { OTHER_NET, HOMES_BILLED, HOMES_DEFERRED, HOMES_REPAID, LOST_OUTPUT },
  run: (i) => {
    const homes = i.HOMES_BILLED - i.HOMES_DEFERRED + i.HOMES_REPAID;
    const cash = i.OTHER_NET + homes;
    return { homes, cash, afterOutput: cash * (1 - i.LOST_OUTPUT) };
  },
});

/** Shares of wealth above $50m, and of large inheritances and gains at death, taken to be land; the fall in land prices from year 4 (report §5.1). */
export const WEALTH_LAND = 0.15;
export const ESTATE_LAND = 0.25;
export const LAND_FALL = 0.49;
/** Year-8 wealth tax, and inheritance tax with gains at death, % of GDP (report §5.4 funding table). */
export const WEALTH_TAX = 0.75;
export const ESTATE_TAXES = 0.25;

export const landOverlap = calc({
  title: 'How lower land prices shrink the other capital taxes',
  where: 'report §5.1, “Overlap with the other capital taxes”',
  inputs: { WEALTH_LAND, ESTATE_LAND, LAND_FALL, WEALTH_TAX, ESTATE_TAXES },
  run: (i) => {
    const wealth = 1 - i.WEALTH_LAND * i.LAND_FALL;
    const estates = 1 - i.ESTATE_LAND * i.LAND_FALL;
    // The report divides by the factors as rounded to three decimals.
    const wealthLost = i.WEALTH_TAX / round(wealth, 3) - i.WEALTH_TAX;
    const estatesLost = i.ESTATE_TAXES / round(estates, 3) - i.ESTATE_TAXES;
    return { wealth, estates, wealthLost, estatesLost, total: wealthLost + estatesLost };
  },
});

/** One more point on both rates: main-home rate as written (5% → 6%), and the main-home line net of deferral (report §5.4). */
export const HOMES_NET = HOMES_BILLED - HOMES_DEFERRED;

export const higherRates = calc({
  title: 'What one more point on both rates would raise',
  where: 'report §5.4, “Higher rates raise little”; proposal §5.3',
  inputs: { RATE_HOMES, RATE_OTHER, DEDUCTION_BACK, HOMES_NET, OTHER_NET, LOST_OUTPUT },
  run: (i) => {
    const collected = (t: number) => t * priceFactor(t);
    const homesBefore = collected(i.RATE_HOMES);
    const homesAfter = collected(i.RATE_HOMES + 0.01);
    const otherRise = collected((i.RATE_OTHER + 0.01) * (1 - i.DEDUCTION_BACK)) / collected(i.RATE_OTHER * (1 - i.DEDUCTION_BACK)) - 1;
    const homesRise = homesAfter / homesBefore - 1;
    // The report multiplies by the rises as rounded to whole percentages, 9% and 6%.
    const extra = i.HOMES_NET * round(homesRise, 2) + i.OTHER_NET * round(otherRise, 2);
    return { homesBefore, homesAfter, homesRise, otherRise, extra, afterOutput: extra * (1 - i.LOST_OUTPUT) };
  },
});

/** The average plot of an owner household, the plot in the top income tenth, and the allowance, $ (cost model; proposal N10, report §5.4). */
export const AVERAGE_PLOT = 272_000;
export const TOP_TENTH_PLOT = 510_000;
export const PLOT_ALLOWANCE = 150_000;

export const plotLoss = calc({
  title: 'What the land value tax takes from an owner',
  where: 'proposal N10; report §5.4 (top income tenth)',
  inputs: { AVERAGE_PLOT, TOP_TENTH_PLOT, PLOT_ALLOWANCE, RATE_HOMES, fall: 1 - landPrice.results.homes },
  run: (i) => {
    const loss = (plot: number) => (plot - i.PLOT_ALLOWANCE) * i.fall;
    return {
      averageLoss: loss(i.AVERAGE_PLOT),
      averageTax: i.RATE_HOMES * loss(i.AVERAGE_PLOT),
      topLoss: loss(i.TOP_TENTH_PLOT),
      topTax: i.RATE_HOMES * loss(i.TOP_TENTH_PLOT),
    };
  },
});
