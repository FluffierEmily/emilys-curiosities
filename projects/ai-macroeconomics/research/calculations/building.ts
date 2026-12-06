// The social-housing builder (N4) and the no-slum rules (N5): how many homes, what they cost to lend for, how fast
// they are built, the labor they take and the inspections (report §3.5, §4.2; proposal N4, N5).
import { calc, round } from './lib.ts';
import { pctOfGdp } from './shared.ts';

/** New social homes and bought homes over fifteen years, millions (report §3.5; proposal N4). */
export const NEW_HOMES = 6;
export const BOUGHT_HOMES = 3;
/** Cost of a new home and of a bought home, $ (report §3.5). */
export const NEW_HOME_COST = 280_000;
export const BOUGHT_HOME_COST = 250_000;
/** Share of new social homes that replace private building, at the low end of the 30–100% range (Eriksen & Rosenthal; report §3.5). */
export const DISPLACED_SHARE = 0.3;

export const homesAdded = calc({
  title: 'Homes the program adds if private building is displaced',
  where: 'report §3.5, “Net supply is uncertain”; proposal N4',
  inputs: { NEW_HOMES, DISPLACED_SHARE },
  run: (i) => ({ added: i.NEW_HOMES * (1 - i.DISPLACED_SHARE) }),
});

export const lending = calc({
  title: 'The social-housing loans',
  where: 'report §3.5, “Capital”; proposal N4',
  inputs: { NEW_HOMES, NEW_HOME_COST, BOUGHT_HOMES, BOUGHT_HOME_COST },
  run: (i) => {
    const newTn = (i.NEW_HOMES * 1e6 * i.NEW_HOME_COST) / 1e12;
    const boughtTn = (i.BOUGHT_HOMES * 1e6 * i.BOUGHT_HOME_COST) / 1e12;
    return { newTn, boughtTn, totalTn: newTn + boughtTn };
  },
});

/** Homes a year at the peak, years 6–15: new and bought (report §3.5, “Build schedule”). */
export const PEAK_NEW = 500_000;
export const PEAK_BOUGHT = 250_000;

export const peakLending = calc({
  title: 'Lending a year at the peak',
  where: 'report §3.5, “Capital”',
  inputs: { PEAK_NEW, NEW_HOME_COST, PEAK_BOUGHT, BOUGHT_HOME_COST },
  run: (i) => {
    const bn = (i.PEAK_NEW * i.NEW_HOME_COST + i.PEAK_BOUGHT * i.BOUGHT_HOME_COST) / 1e9;
    return { bn, pctGdp: pctOfGdp(bn) };
  },
});

/** Standard building types, and estates of 300–400 homes (proposal N4). */
export const BUILDING_TYPES = 20;
export const ESTATE_LARGE = 400;
export const ESTATE_SMALL = 300;
/** Flats Vienna's design competitions have produced since 1995 (proposal N4). */
export const VIENNA_FLATS = 46_000;

export const designTypes = calc({
  title: 'Homes for each building type, and the estates they make',
  where: 'proposal N4, “The weak point is scale”',
  inputs: { NEW_HOMES, BUILDING_TYPES, ESTATE_LARGE, ESTATE_SMALL, VIENNA_FLATS },
  run: (i) => {
    const homes = i.NEW_HOMES * 1e6;
    return {
      perType: homes / i.BUILDING_TYPES,
      estatesLow: homes / i.ESTATE_LARGE,
      estatesHigh: homes / i.ESTATE_SMALL,
      viennaShare: i.VIENNA_FLATS / homes,
    };
  },
});

/** Ceiling on homes a year, by period (report §3.5, “Build schedule”). */
export const PACE_Y1_2 = 150_000;
export const PACE_Y3_5 = 400_000;
export const PACE_Y6_15 = 750_000;

export const buildout = calc({
  title: 'Social homes added, running total, millions',
  where: 'report §3.5, “Build schedule” (3.75 million by year 8, 9 million by year 15)',
  inputs: { PACE_Y1_2, PACE_Y3_5, PACE_Y6_15 },
  run: (i) => {
    const y2 = (2 * i.PACE_Y1_2) / 1e6;
    const y5 = y2 + (3 * i.PACE_Y3_5) / 1e6;
    const y8 = y5 + (3 * i.PACE_Y6_15) / 1e6;
    const y11 = y8 + (3 * i.PACE_Y6_15) / 1e6;
    const y15 = y11 + (4 * i.PACE_Y6_15) / 1e6;
    return { y2, y5, y8, y11, y15 };
  },
});

/** The booked robotics saving at year 15, a share of a new home's cost (report §3.5; proposal N4). */
export const ROBOTICS_SAVING = 0.025;
/** Capital charge of a $300,000 home at 2% real over 50 years, $ a month (report §3.5, “Cost rent”). */
export const CAPITAL_CHARGE = 796;
export const CHARGE_HOME = 300_000;

export const robotics = calc({
  title: 'The booked robotics saving per home',
  where: 'report §3.5, robotics table; proposal N4',
  inputs: { ROBOTICS_SAVING, NEW_HOME_COST, CAPITAL_CHARGE, CHARGE_HOME },
  run: (i) => {
    const perHome = i.ROBOTICS_SAVING * i.NEW_HOME_COST;
    return { perHome, chargePerMonth: (i.CAPITAL_CHARGE * perHome) / i.CHARGE_HOME };
  },
});

/** Labor for factory-built homes and retrofits: homes a year, hours per home (low, high) and hours in a work-year (report §3.5, labor table). */
export const FACTORY_HOMES = 500_000;
export const FACTORY_HOURS_LOW = 1_000;
export const FACTORY_HOURS_HIGH = 1_400;
export const RETROFITS = 250_000;
export const RETROFIT_HOURS_LOW = 400;
export const RETROFIT_HOURS_HIGH = 800;
export const WORK_YEAR_HOURS = 2_000;

export const buildLabor = calc({
  title: 'Full-time workers for factory-built homes and retrofits, thousands',
  where: 'report §3.5, “The labor bottleneck” table',
  inputs: { FACTORY_HOMES, FACTORY_HOURS_LOW, FACTORY_HOURS_HIGH, RETROFITS, RETROFIT_HOURS_LOW, RETROFIT_HOURS_HIGH, WORK_YEAR_HOURS },
  run: (i) => ({
    factoryLow: (i.FACTORY_HOMES * i.FACTORY_HOURS_LOW) / i.WORK_YEAR_HOURS / 1e3,
    factoryHigh: (i.FACTORY_HOMES * i.FACTORY_HOURS_HIGH) / i.WORK_YEAR_HOURS / 1e3,
    retrofitLow: (i.RETROFITS * i.RETROFIT_HOURS_LOW) / i.WORK_YEAR_HOURS / 1e3,
    retrofitHigh: (i.RETROFITS * i.RETROFIT_HOURS_HIGH) / i.WORK_YEAR_HOURS / 1e3,
  }),
});

/** HUD's upkeep accrual in 2010 dollars, $ a home a year, and the price rise to 2026, about (report §4.2). */
export const HUD_ACCRUAL_2010 = 3_155;
export const PRICES_2010_2026 = 1.5;

export const upkeepReserve = calc({
  title: 'The ring-fenced upkeep reserve per home',
  where: 'report §4.2, rules table (“at least $4,700 a year”)',
  inputs: { HUD_ACCRUAL_2010, PRICES_2010_2026 },
  // The report rounds down to the $100.
  run: (i) => ({ exact: i.HUD_ACCRUAL_2010 * i.PRICES_2010_2026, reserve: round(i.HUD_ACCRUAL_2010 * i.PRICES_2010_2026, -2) }),
});

/** Private rentals let with an allowance, millions; years between inspections; $ an inspection; inspections one inspector does a year (proposal N5). */
export const ALLOWANCE_HOMES = 41;
export const INSPECTION_YEARS = 3;
export const INSPECTION_COST = 200;
export const INSPECTIONS_PER_INSPECTOR = 1_000;

export const inspections = calc({
  title: 'Inspecting every allowance home',
  where: 'proposal N5',
  inputs: { ALLOWANCE_HOMES, INSPECTION_YEARS, INSPECTION_COST, INSPECTIONS_PER_INSPECTOR },
  run: (i) => {
    const exact = i.ALLOWANCE_HOMES / i.INSPECTION_YEARS;
    // The proposal rounds the inspections to the million (“≈ 14 million”) before costing them.
    const perYear = round(exact);
    const bn = (perYear * 1e6 * i.INSPECTION_COST) / 1e9;
    return { exact, perYear, bn, exactBn: (exact * 1e6 * i.INSPECTION_COST) / 1e9, pctGdp: pctOfGdp(bn), inspectors: (perYear * 1e6) / i.INSPECTIONS_PER_INSPECTOR };
  },
});
