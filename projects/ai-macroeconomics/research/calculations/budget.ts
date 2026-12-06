// What a dignified life costs (report §1.2–1.4, §2.1): the budget for each household, the share that housing,
// health care and child care take, the cash that is left to pay once those three are provided, and today's gap.
import { calc } from './lib.ts';

/** Reserve on top of every other item (report §1.2, “Emergency reserve (5%)”). */
export const RESERVE = 0.05;

/**
 * One household's budget, $ a year after tax at national median prices (report §1.2 table). `printed` is the
 * table's total: it can differ by $1 from the sum because each item is rounded on its own.
 */
type Budget = {
  housing: number;
  food: number;
  health: number;
  transport: number;
  childCare: number;
  phone: number;
  clothing: number;
  social: number;
  reserve: number;
  printed: number;
  /** The cash need the report prints in §1.4: everyday items plus the reserve on them. */
  printedNeed: number;
};

const budget = (title: string, inputs: Budget) =>
  calc({
    title,
    where: 'report §1.2 table; cash need in §1.4',
    inputs,
    run: (b) => {
      const everyday = b.food + b.transport + b.phone + b.clothing + b.social;
      return {
        sum: b.housing + b.food + b.health + b.transport + b.childCare + b.phone + b.clothing + b.social + b.reserve,
        perMonth: b.printed / 12,
        /** Housing, health care and child care as a share of the printed total. */
        servicesShare: (b.housing + b.health + b.childCare) / b.printed,
        everyday,
        /** Everyday items with the 5% reserve on them. */
        cashNeed: everyday * (1 + RESERVE),
        /** What the services provided in kind are worth: the budget less the cash need the report prints. */
        inKind: b.printed - b.printedNeed,
      };
    },
  });

export const single = budget('A dignified budget for a single adult', {
  housing: 17_568,
  food: 4_288,
  health: 9_131,
  transport: 8_611,
  childCare: 0,
  phone: 1_763,
  clothing: 3_526,
  social: 3_549,
  reserve: 2_422,
  printed: 50_857,
  printedNeed: 22_823,
});

export const parentChild = budget('A dignified budget for a parent with a child of 4', {
  housing: 21_564,
  food: 6_300,
  health: 13_385,
  transport: 9_965,
  childCare: 11_469,
  phone: 1_763,
  clothing: 5_747,
  social: 5_991,
  reserve: 3_809,
  printed: 79_993,
  printedNeed: 31_254,
});

export const couple = budget('A dignified budget for a couple', {
  housing: 17_568,
  food: 7_861,
  health: 18_153,
  transport: 9_965,
  childCare: 0,
  phone: 2_354,
  clothing: 6_603,
  social: 5_991,
  reserve: 3_425,
  printed: 71_919,
  printedNeed: 34_412,
});

export const couplePlus2 = budget('A dignified budget for a couple with two children', {
  housing: 21_564,
  food: 12_445,
  health: 27_160,
  transport: 14_443,
  childCare: 20_678,
  phone: 2_354,
  clothing: 8_112,
  social: 8_998,
  reserve: 5_788,
  printed: 121_541,
  printedNeed: 48_669,
});

export const single65 = budget('A dignified budget for a single adult aged 65+', {
  housing: 17_568,
  food: 4_099,
  health: 5_388,
  transport: 7_339,
  childCare: 0,
  phone: 1_763,
  clothing: 3_526,
  social: 3_549,
  reserve: 2_162,
  printed: 45_394,
  printedNeed: 21_290,
});

/** The four working-age households the report's ranges cover (the 65+ column is shown apart). */
export const households = { single, parentChild, couple, couplePlus2 };

export const shares = calc({
  title: 'Housing, health care and child care as a share of each budget',
  where: 'report summary and §1.2 (last row)',
  inputs: {
    single: single.results.servicesShare,
    parentChild: parentChild.results.servicesShare,
    couple: couple.results.servicesShare,
    couplePlus2: couplePlus2.results.servicesShare,
  },
  run: (i) => ({ low: Math.min(...Object.values(i)), high: Math.max(...Object.values(i)) }),
});

/** The 2026 HHS poverty guideline for one person, $ a year (ASPE; report §3.2). */
export const POVERTY_GUIDELINE_1 = 15_960;

export const povertyMultiple = calc({
  title: 'The dignified budget against the poverty guideline, single adult',
  where: 'report §1.2 (multiple row) and summary',
  inputs: { budget: single.inputs.printed, POVERTY_GUIDELINE_1 },
  run: (i) => ({ multiple: i.budget / i.POVERTY_GUIDELINE_1 }),
});

/** Dignified budgets in the costliest cities, $ a year (report §1.3). */
export const BOSTON_SINGLE = 62_119;
export const SF_COUPLE_PLUS_2 = 187_500;
export const BOSTON_COUPLE = 81_700;

export const spread = calc({
  title: 'How much more a dignified life costs in New York, San Francisco and Boston',
  where: 'report summary and §1.3',
  inputs: { BOSTON_SINGLE, SF_COUPLE_PLUS_2, BOSTON_COUPLE, single: single.inputs.printed, couplePlus2: couplePlus2.inputs.printed, couple: couple.inputs.printed },
  run: (i) => ({
    bostonSingle: i.BOSTON_SINGLE / i.single,
    sfCouplePlus2: i.SF_COUPLE_PLUS_2 / i.couplePlus2,
    bostonCouple: i.BOSTON_COUPLE / i.couple,
  }),
});

/** SNAP for a jobless adult: months in any 36, and $ a month (report §2.1). */
export const SNAP_MONTHS = 3;
export const SNAP_MONTH = 306;

export const snap918 = calc({
  title: 'What a jobless adult gets after unemployment insurance',
  where: 'report §2.1',
  inputs: { SNAP_MONTHS, SNAP_MONTH, budget: single.inputs.printed },
  run: (i) => {
    const year = i.SNAP_MONTHS * i.SNAP_MONTH;
    return { year, shareOfBudget: year / i.budget };
  },
});

export const transportShare = calc({
  title: 'Transport’s share of a single adult’s cash need before the reserve',
  where: 'report §1.4, point 3',
  inputs: { transport: single.inputs.transport, everyday: single.results.everyday },
  run: (i) => ({ share: i.transport / i.everyday }),
});

export const coupleNeed = calc({
  title: 'A couple’s cash need against a single adult’s',
  where: 'report §3.2, after the guarantee table',
  inputs: { couple: couple.inputs.printedNeed, single: single.inputs.printedNeed },
  run: (i) => ({ ratio: i.couple / i.single }),
});
