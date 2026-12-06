// The housing guarantee (N3): the owner element and the mortgage bridge, the ceilings' cap, new households, and what
// running the guarantee could cost (report §3.4; proposal N3).
import { calc, round } from './lib.ts';
import { voucherFee } from './records.ts';
import { bnOfGdp, ONE_PCT_GDP_BN, pctOfGdp, RENT_2BR_MONTH, YEAR15, YEAR8 } from './shared.ts';

/** Median monthly owner costs in 2024, $: without a mortgage and with one (Census ACS; report §3.4). */
export const OWNER_COSTS_NO_MORTGAGE = 664;
export const OWNER_COSTS_MORTGAGE = 2_035;
/** CPI-U uprating, one year (FRED; report §1.2): the 2024 figures are uprated twice to 2026. */
export const CPI_YEAR = 1.034;

export const ownerElement = calc({
  title: 'The owner element and a typical mortgage payment',
  where: 'report §3.4, “Homeowners: the owner element and the mortgage bridge”',
  inputs: { OWNER_COSTS_NO_MORTGAGE, OWNER_COSTS_MORTGAGE, CPI_YEAR },
  run: (i) => ({
    element: i.OWNER_COSTS_NO_MORTGAGE * 12 * i.CPI_YEAR ** 2,
    principalInterest: (i.OWNER_COSTS_MORTGAGE - i.OWNER_COSTS_NO_MORTGAGE) * 12 * i.CPI_YEAR ** 2,
  }),
});

/** The owner element at national prices and median principal and interest, $ a year, as the docs round them. */
export const OWNER_ELEMENT = round(ownerElement.results.element);
export const PRINCIPAL_INTEREST = round(ownerElement.results.principalInterest);

export const bridgeCap = calc({
  title: 'The mortgage bridge’s usual cap against a typical mortgage payment',
  where: 'report §3.4, “Staying put after a job loss”; proposal N3',
  inputs: { RENT_2BR_MONTH, OWNER_ELEMENT, PRINCIPAL_INTEREST },
  run: (i) => {
    const rentYear = i.RENT_2BR_MONTH * 12;
    const cap = rentYear - i.OWNER_ELEMENT;
    return { rentYear, cap, short: i.PRINCIPAL_INTEREST - cap };
  },
});

/** CPI for rent and CPI less shelter, October 2011 and October 2026 (FRED; report §3.4). */
export const CPI_RENT_2011 = 255.651;
export const CPI_RENT_2026 = 451.486;
export const CPI_LESS_SHELTER_2011 = 218.558;
export const CPI_LESS_SHELTER_2026 = 303.929;

export const ceilingIndex = calc({
  title: 'Ceilings tied to prices outside housing, October 2011 to October 2026',
  where: 'report §3.4, “Why not prices outside housing alone”; proposal N3',
  inputs: { CPI_RENT_2011, CPI_RENT_2026, CPI_LESS_SHELTER_2011, CPI_LESS_SHELTER_2026 },
  run: (i) => {
    const rent = i.CPI_RENT_2026 / i.CPI_RENT_2011;
    const prices = i.CPI_LESS_SHELTER_2026 / i.CPI_LESS_SHELTER_2011;
    // The docs divide the two growth factors as rounded to three decimals.
    return { rent, prices, ofRents: round(prices, 3) / round(rent, 3) };
  },
});

/** Nominal GDP, $bn, and employment, millions, Q3 2011 and Q3 2026 (FRED; report §3.4, proposal N3). */
export const GDP_2011 = 15_647.7;
export const GDP_2026 = 33_056.2;
export const EMPLOYMENT_2011 = 139.883;
export const EMPLOYMENT_2026 = 162.692;

export const gdpPerWorker = calc({
  title: 'How much the ceilings’ cap rose, 2011 to 2026',
  where: 'report §3.4; proposal N3 (employment rounded to 0.1 million)',
  inputs: { GDP_2011, GDP_2026, EMPLOYMENT_2011, EMPLOYMENT_2026 },
  run: (i) => ({
    ratio: i.GDP_2026 / i.EMPLOYMENT_2026 / (i.GDP_2011 / i.EMPLOYMENT_2011),
    // The proposal writes employment to one decimal.
    ratioRounded: i.GDP_2026 / round(i.EMPLOYMENT_2026, 1) / (i.GDP_2011 / round(i.EMPLOYMENT_2011, 1)),
  }),
});

/** Adults who share a home today, millions (cost model, `formation`; report §3.4). */
export const SHARING_ADULTS = 68.9;
/** Shares of them booked as forming their own household by launch, year 8 and year 15 (assumption; report §3.4). */
export const MOVE_LAUNCH = 0.02;
export const MOVE_Y8 = 0.05;
export const MOVE_Y15 = 0.1;

export const formation = calc({
  title: 'Adults who move out to live alone',
  where: 'report §3.4, “New households”; proposal N3',
  inputs: { SHARING_ADULTS, MOVE_LAUNCH, MOVE_Y8, MOVE_Y15 },
  run: (i) => ({
    launch: i.SHARING_ADULTS * i.MOVE_LAUNCH,
    year8: i.SHARING_ADULTS * i.MOVE_Y8,
    year15: i.SHARING_ADULTS * i.MOVE_Y15,
  }),
});

/** A payment a year to each adult who keeps sharing, $ (report §3.4; proposal N3). */
export const SHARING_BONUS = 2_000;

export const sharingBonus = calc({
  title: 'Paying adults to keep sharing',
  where: 'report §3.4, “Why not pay adults to keep sharing”; proposal N3',
  inputs: { SHARING_BONUS, SHARING_ADULTS },
  run: (i) => {
    const bn = (i.SHARING_BONUS * i.SHARING_ADULTS * 1e6) / 1e9;
    return { bn, pctGdp: pctOfGdp(bn) };
  },
});

/** A single renter in San Francisco: gross pay, $ a year (proposal N3). */
export const SF_PAY = 200_000;
/** The levy's main rate (proposal N11). */
export const LEVY_MAIN = 0.27;

export const sfRenterLevy = calc({
  title: 'The levy a single renter in San Francisco pays on $200,000',
  where: 'proposal N3, “Why does housing help reach people earning $122,000”',
  inputs: { SF_PAY, LEVY_MAIN },
  run: (i) => ({ levy: i.LEVY_MAIN * i.SF_PAY }),
});

/** The floor's administration charge, a share of its cost (report §5.1). */
export const ADMIN_RATE = 0.007;
/** The housing guarantee at year 8, % of GDP (tables.txt, `base: N1 5.65 N3 3.51`). */
export const HOUSING_Y8 = 3.51;
/** Renting households helped at year 8, millions (cost model; proposal N3). */
export const RENTERS_HELPED_Y8 = 41.9;
/** Housing-voucher fees per family, $ a year, as the docs round them. */
export const VOUCHER_PER_FAMILY = round(voucherFee.results.perFamily);

export const housingAdmin = calc({
  title: 'Running the housing guarantee, which the budget books no administration for',
  where: 'proposal N3, “What does it cost to run the housing guarantee?”',
  inputs: {
    ADMIN_RATE,
    HOUSING_Y8,
    RENTERS_HELPED_Y8,
    VOUCHER_PER_FAMILY,
    ONE_PCT_GDP_BN,
    revenue15: YEAR15.revenue,
    cost15: YEAR15.cost,
    revenue8: YEAR8.revenue,
    cost8: YEAR8.cost,
  },
  run: (i) => {
    const lowPctGdp = i.ADMIN_RATE * i.HOUSING_Y8;
    const highBn = (i.VOUCHER_PER_FAMILY * i.RENTERS_HELPED_Y8 * 1e6) / 1e9;
    const margin15 = i.revenue15 - i.cost15;
    return {
      lowPctGdp,
      lowBn: lowPctGdp * i.ONE_PCT_GDP_BN,
      highBn,
      highPctGdp: highBn / i.ONE_PCT_GDP_BN,
      surplus8: i.revenue8 - i.cost8,
      margin15,
      margin15Bn: bnOfGdp(margin15),
    };
  },
});
