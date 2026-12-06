// The cash floor (N1): its amounts for each household, the 70% tier, the elements on top, and the hand arithmetic
// the docs write about who claims it and what more claimants would cost.
import { couple, couplePlus2, parentChild, single, single65 } from './budget.ts';
import { calc, round } from './lib.ts';
import {
  ADULT,
  ALONE,
  bnOfGdp,
  CHILD_FIRST,
  CHILD_MORE,
  DISABILITY,
  ERRORS,
  MEDICAID_ADULT,
  pctOfGdp,
  RENT_1BR_YEAR,
  SENIOR_HEALTH,
  TIER_70,
} from './shared.ts';

export const standard = calc({
  title: 'The full standard for each household',
  where: 'report §3.2, “The guarantee by household type”; proposal §2.3',
  inputs: { ADULT, ALONE, CHILD_FIRST, CHILD_MORE },
  run: (i) => {
    const single = i.ADULT + i.ALONE;
    const couple = 2 * i.ADULT;
    return {
      single,
      singleMonth: single / 12,
      parentChild: single + i.CHILD_FIRST,
      couple,
      couplePlus2: couple + i.CHILD_FIRST + i.CHILD_MORE,
      /** Two single adults living apart. */
      twoSingles: 2 * single,
    };
  },
});

/** The full standard for a single adult living alone, $ a year. */
export const STANDARD_SINGLE = standard.results.single;
/** The full standard for a couple, $ a year. */
export const STANDARD_COUPLE = standard.results.couple;

export const needCheck = calc({
  title: 'Each household’s full standard against its cash need',
  where: 'report §3.2, “Checks” column',
  inputs: {
    single: single.inputs.printedNeed,
    parentChild: parentChild.inputs.printedNeed,
    couple: couple.inputs.printedNeed,
    couplePlus2: couplePlus2.inputs.printedNeed,
  },
  run: (i) => ({
    single: standard.results.single - i.single,
    parentChild: standard.results.parentChild - i.parentChild,
    couple: standard.results.couple - i.couple,
    couplePlus2: standard.results.couplePlus2 - i.couplePlus2,
  }),
});

export const seventy = calc({
  title: 'The 70% amount for other adults',
  where: 'report §3.2; proposal §2.3 and N1',
  inputs: { TIER_70, STANDARD_SINGLE, STANDARD_COUPLE, ADULT, ALONE },
  run: (i) => {
    const single = i.TIER_70 * i.STANDARD_SINGLE;
    return {
      single,
      /** How far the 70% amount is below the full standard. */
      gap: i.STANDARD_SINGLE - single,
      couple: i.TIER_70 * i.STANDARD_COUPLE,
      /** The adult amount alone at 70%, for an adult who does not live alone. */
      adult: i.TIER_70 * i.ADULT,
      /** The living-alone element at 70%. */
      alone: i.TIER_70 * i.ALONE,
    };
  },
});

/** The 70% amount for a single adult living alone, $ a year. */
export const SEVENTY_SINGLE = seventy.results.single;
/** The gap from the 70% amount to the full standard, $ a year. */
export const SEVENTY_GAP = seventy.results.gap;

export const launchAmounts = calc({
  title: 'What families with children are guaranteed at launch',
  where: 'report §3.2, after “Who is paid the standard in full, and when”',
  inputs: { TIER_70, STANDARD_SINGLE, STANDARD_COUPLE, CHILD_FIRST, CHILD_MORE },
  run: (i) => ({
    parentChild: i.TIER_70 * i.STANDARD_SINGLE + i.CHILD_FIRST,
    couplePlus2: i.TIER_70 * i.STANDARD_COUPLE + i.CHILD_FIRST + i.CHILD_MORE,
  }),
});

export const seniorAmount = calc({
  title: 'A single adult aged 65+ not on Medicaid',
  where: 'report §3.2, guarantee table',
  inputs: { STANDARD_SINGLE, SENIOR_HEALTH, need: single65.inputs.printedNeed },
  run: (i) => ({ guarantee: i.STANDARD_SINGLE + i.SENIOR_HEALTH, need: i.need + i.SENIOR_HEALTH }),
});

/** Extra income a household with a disabled adult needs for the same standard of living (National Disability Institute; report §3.2). */
export const DISABILITY_EXTRA = 0.28;

export const disabilityElement = calc({
  title: 'The disability element',
  where: 'report §3.2, guarantee table; proposal §2.3',
  inputs: { DISABILITY_EXTRA, need: single.inputs.printedNeed },
  // The docs round it to the nearest $100.
  run: (i) => ({ exact: i.DISABILITY_EXTRA * i.need, element: round(i.DISABILITY_EXTRA * i.need, -2) }),
});

export const disabilityGain = calc({
  title: 'What qualifying as disabled is worth to an adult living alone on the 70% tier',
  where: 'proposal N1, “How do you stop false claims?”',
  inputs: { DISABILITY, SEVENTY_GAP },
  run: (i) => ({ gain: i.DISABILITY + i.SEVENTY_GAP }),
});

export const foodCover = calc({
  title: 'How many times the 70% amount covers food',
  where: 'proposal N1, “Why are 27.9 million adults paid less than your own standard?”',
  inputs: { SEVENTY_SINGLE, food: single.inputs.food },
  run: (i) => ({ times: i.SEVENTY_SINGLE / i.food }),
});

/** People counted as homeless, outside the CPS (HUD; report §3.2). */
export const HOMELESS = 745_652;

export const homeless = calc({
  title: 'The floor for people with no home',
  where: 'report §3.2, “What the costing covers”; §5.1 table',
  inputs: { HOMELESS, STANDARD_SINGLE, TIER_70 },
  run: (i) => {
    const fullBn = (i.HOMELESS * i.STANDARD_SINGLE) / 1e9;
    return { fullBn, fullPctGdp: pctOfGdp(fullBn), seventyPctGdp: pctOfGdp(fullBn * i.TIER_70) };
  },
});

/** More adult claimants than the CPS shows, millions (report §3.2, §5.3). */
export const EXTRA_CLAIMANTS_LOW = 1;
export const EXTRA_CLAIMANTS_HIGH = 3;

export const claimants = calc({
  title: 'If more adults claim than the survey shows',
  where: 'report §3.2, §5.3; proposal N1',
  inputs: { SEVENTY_SINGLE, RENT_1BR_YEAR, ERRORS, MEDICAID_ADULT, EXTRA_CLAIMANTS_LOW, EXTRA_CLAIMANTS_HIGH },
  run: (i) => {
    const perAdult = (i.SEVENTY_SINGLE + i.RENT_1BR_YEAR) * (1 + i.ERRORS) + i.MEDICAID_ADULT;
    const lowBn = (i.EXTRA_CLAIMANTS_LOW * 1e6 * perAdult) / 1e9;
    const highBn = (i.EXTRA_CLAIMANTS_HIGH * 1e6 * perAdult) / 1e9;
    return { perAdult, lowBn, lowPctGdp: pctOfGdp(lowBn), highBn, highPctGdp: pctOfGdp(highBn) };
  },
});

/** The job-loss tier's modeled cost for adults who drew UI in the survey year, % of GDP, and the multiple booked (report §3.2). */
export const JOB_LOSS_MODELED = 0.03;
export const JOB_LOSS_MULTIPLE = 3;

export const jobLossTier = calc({
  title: 'The job-loss tier as booked',
  where: 'report §3.2, “What each funded step costs”; §5.1 table',
  inputs: { JOB_LOSS_MODELED, JOB_LOSS_MULTIPLE },
  run: (i) => {
    const booked = i.JOB_LOSS_MODELED * i.JOB_LOSS_MULTIPLE;
    return { booked, extra: booked - i.JOB_LOSS_MODELED };
  },
});

/** Married working-age couples with a spouse who does not earn, millions, and the share assumed to split on paper (report §3.4). */
export const COUPLES_NO_EARNER = 4.7;
export const SPLIT_SHARE = 0.1;

export const paperSplit = calc({
  title: 'If one in ten couples with a non-earning spouse split on paper',
  where: 'report §3.4, “New households”, Couples',
  inputs: { COUPLES_NO_EARNER, SPLIT_SHARE, adult70: seventy.results.adult },
  run: (i) => {
    const couples = i.COUPLES_NO_EARNER * i.SPLIT_SHARE;
    const bn = (couples * 1e6 * i.adult70) / 1e9;
    return { couples, bn, pctGdp: pctOfGdp(bn) };
  },
});

/** More adults with no earnings, millions (report §6.1). */
export const MORE_JOBLESS = 10;

export const moreJobless = calc({
  title: 'Ten million more adults with no earnings',
  where: 'report §6.1',
  inputs: { MORE_JOBLESS, STANDARD_SINGLE, SEVENTY_SINGLE },
  run: (i) => {
    const fullBn = (i.MORE_JOBLESS * 1e6 * i.STANDARD_SINGLE) / 1e9;
    const seventyBn = (i.MORE_JOBLESS * 1e6 * i.SEVENTY_SINGLE) / 1e9;
    return { fullBn, fullPctGdp: pctOfGdp(fullBn), seventyBn, seventyPctGdp: pctOfGdp(seventyBn) };
  },
});

/** Workers inside their 24 months after a job loss at once, millions (report §6.2; proposal §6.2, §7). */
export const DISPLACED = 40;

export const massDisplacement = calc({
  title: 'The job-loss tier if 40 million are displaced at once',
  where: 'report §6.2; proposal §6.2 and §7',
  inputs: { DISPLACED, SEVENTY_GAP, ERRORS },
  run: (i) => {
    const bn = (i.DISPLACED * 1e6 * i.SEVENTY_GAP * (1 + i.ERRORS)) / 1e9;
    return { bn, pctGdp: pctOfGdp(bn) };
  },
});

/** Adults, millions (CPS, cost model; proposal §6.3). */
export const ADULTS = 267;

export const noEarnings = calc({
  title: 'The adult amount alone if nobody had earnings',
  where: 'proposal §6.3',
  inputs: { ADULTS, ADULT },
  run: (i) => {
    const tn = (i.ADULTS * 1e6 * i.ADULT) / 1e12;
    return { tn, pctGdp: pctOfGdp(tn * 1000) };
  },
});

// ---------- Hand arithmetic on the cost model's outputs ----------

/** People in work at year 8 without and with the plan, millions (tables.txt, `full central`). */
export const WORKERS_BEFORE = 172.6;
export const WORKERS_AFTER = 152.5;

export const workResponse = calc({
  title: 'How many fewer people work at year 8',
  where: 'proposal N1, hard questions',
  inputs: { WORKERS_BEFORE, WORKERS_AFTER },
  run: (i) => ({ fewer: i.WORKERS_BEFORE - i.WORKERS_AFTER }),
});

/** Withdrawing the floor at 20%: change in the year-8 balance, % of GDP, and people kept in work, millions (tables.txt, `te0.2`). */
export const SLOW_WITHDRAWAL_COST = 0.88;
export const SLOW_WITHDRAWAL_KEPT = 5.2;

export const slowerWithdrawal = calc({
  title: 'The cost of withdrawing the floor at 20%',
  where: 'proposal N1, design table',
  inputs: { SLOW_WITHDRAWAL_COST, SLOW_WITHDRAWAL_KEPT },
  run: (i) => {
    const bn = bnOfGdp(i.SLOW_WITHDRAWAL_COST);
    return { bn, perWorker: (bn * 1e9) / (i.SLOW_WITHDRAWAL_KEPT * 1e6) };
  },
});

/** People below the standard and in work at year 15, plan and with the work allowance, millions (tables.txt, `steady_allow central`). */
export const BELOW_PLAN = 27.9;
export const BELOW_ALLOWANCE = 17.2;
export const WORKERS_ALLOWANCE = 154.2;

export const workAllowance = calc({
  title: 'The work allowance, the first remaining step',
  where: 'proposal N1, design table',
  inputs: { BELOW_PLAN, BELOW_ALLOWANCE, WORKERS_AFTER, WORKERS_ALLOWANCE },
  run: (i) => ({ reachStandard: i.BELOW_PLAN - i.BELOW_ALLOWANCE, moreInWork: i.WORKERS_ALLOWANCE - i.WORKERS_AFTER }),
});

/** Cash the adults below the standard miss, and the cost of the full standard for every adult against the plan, % of GDP (tables.txt). */
export const MISSING_CASH = 0.27;
export const FULL_STANDARD_COST = 2.01;

export const missingCash = calc({
  title: 'The missing cash against the cost of paying it',
  where: 'proposal N1 (“seven times the cash they are missing”) and §5.2 (“about $665bn”)',
  inputs: { MISSING_CASH, FULL_STANDARD_COST },
  run: (i) => ({ times: i.FULL_STANDARD_COST / i.MISSING_CASH, fullStandardBn: bnOfGdp(i.FULL_STANDARD_COST) }),
});
