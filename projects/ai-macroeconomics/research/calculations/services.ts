// Health care (N6), child care and the pay premium (N7) and the building corps (N13): the hand arithmetic in report
// §3.6, §3.7 and §3.10 and proposal N6, N7 and N13.
import { calc, round } from './lib.ts';
import { SEVENTY_SINGLE } from './floor.ts';
import { MEDICAID_ADULT, pctOfGdp, RENT_SHARE, WITHDRAWAL } from './shared.ts';

// ---------- Health care (N6) ----------

/** Uninsured residents, millions (Census; report §3.6). */
export const UNINSURED = 26.7;

export const uninsured = calc({
  title: 'Covering every uninsured resident, at most',
  where: 'report §3.6, “Cover every uninsured resident”',
  inputs: { UNINSURED, MEDICAID_ADULT },
  run: (i) => {
    const bn = (i.UNINSURED * 1e6 * i.MEDICAID_ADULT) / 1e9;
    return { bn, pctGdp: pctOfGdp(bn) };
  },
});

/** People on waiting lists for home and community-based services; average waiver cost per person, FY2018, $; CPI-U now and in FY2018 (KFF, FRED; report §3.6). */
export const HCBS_WAITING = 607_000;
export const HCBS_COST_2018 = 29_600;
export const CPI_NOW = 337.511;
export const CPI_2018 = 251.107;

export const homeCare = calc({
  title: 'Clearing the home-care waiting lists',
  where: 'report §3.6, “Home and community care”',
  inputs: { HCBS_WAITING, HCBS_COST_2018, CPI_NOW, CPI_2018 },
  run: (i) => {
    const bn = (i.HCBS_WAITING * i.HCBS_COST_2018 * (i.CPI_NOW / i.CPI_2018)) / 1e9;
    return { bn, pctGdp: pctOfGdp(bn) };
  },
});

/** The employers' health contribution: what employers spend on cover today, what 10% raises on today's pay and at year 8, % of GDP (tables.txt). */
export const EMPLOYERS_SPEND = 3.44;
export const TEN_PCT_TODAY = 4.4;
export const TEN_PCT_Y8 = 3.36;
export const EMPLOYER_RATE = 10;
/** Shortfall tested in the sensitivity: contributions 20% below the estimate (report §5.3; proposal N6). */
export const EMPLOYER_SHORTFALL = 0.2;

export const employerRate = calc({
  title: 'Why the employers’ contribution is 10% of pay',
  where: 'report §3.6; proposal N6',
  inputs: { EMPLOYERS_SPEND, TEN_PCT_TODAY, TEN_PCT_Y8, EMPLOYER_RATE, EMPLOYER_SHORTFALL },
  run: (i) => {
    const matchShare = i.EMPLOYERS_SPEND / i.TEN_PCT_TODAY;
    // The proposal divides by the rate as rounded to one decimal.
    const matchRate = matchShare * i.EMPLOYER_RATE;
    return {
      matchShare,
      matchRate,
      overToday: i.EMPLOYER_RATE / round(matchRate, 1),
      /** What the matching rate would bring in after the work response, against what employers spend now. */
      shortOfToday: i.EMPLOYERS_SPEND - matchShare * i.TEN_PCT_Y8,
      lower: i.EMPLOYER_SHORTFALL * i.TEN_PCT_Y8,
    };
  },
});

/** The public plan for people from employer cover at year 8, % of GDP: its cost, employers' contributions and the charges (tables.txt, N6 line). */
export const PUBLIC_PLAN_COST = 4.05;
export const PUBLIC_PLAN_CHARGES = 0.21;

export const publicPlanNet = calc({
  title: 'The net cost of the public plan for people from employer cover',
  where: 'report §3.6, “Cost”; proposal N6',
  inputs: { PUBLIC_PLAN_COST, TEN_PCT_Y8, PUBLIC_PLAN_CHARGES },
  run: (i) => ({ net: i.PUBLIC_PLAN_COST - i.TEN_PCT_Y8 - i.PUBLIC_PLAN_CHARGES }),
});

/** Employer single cover, $ a year: the plan's cost, the worker's share, and average out-of-pocket cost (KFF EHBS 2025; report §3.6). */
export const EMPLOYER_PLAN_SINGLE = 9_325;
export const WORKER_PREMIUM_SINGLE = 1_440;
export const OUT_OF_POCKET = 1_631;

export const publicPrices = calc({
  title: 'Public-plan prices against an employer plan, and the charge cap',
  where: 'report §3.6, “Cost” and “Charges phase in after help has ended”',
  inputs: { MEDICAID_ADULT, EMPLOYER_PLAN_SINGLE, WORKER_PREMIUM_SINGLE, OUT_OF_POCKET },
  run: (i) => ({ ratio: i.MEDICAID_ADULT / (i.EMPLOYER_PLAN_SINGLE + i.OUT_OF_POCKET), chargeCap: i.WORKER_PREMIUM_SINGLE + i.OUT_OF_POCKET }),
});

/** The 2026 residency match: applicants for a first-year post and those who got one; licensed physicians (NRMP, FSMB; proposal N6). */
export const RESIDENCY_APPLICANTS = 51_108;
export const RESIDENCY_MATCHED = 40_930;
export const LICENSED_PHYSICIANS = 1_082_187;

export const doctors = calc({
  title: 'Residency applicants left without a post',
  where: 'proposal N6',
  inputs: { RESIDENCY_APPLICANTS, RESIDENCY_MATCHED, LICENSED_PHYSICIANS },
  run: (i) => {
    const unmatched = i.RESIDENCY_APPLICANTS - i.RESIDENCY_MATCHED;
    return { unmatched, shareOfPhysicians: unmatched / i.LICENSED_PHYSICIANS, physiciansMillions: i.LICENSED_PHYSICIANS / 1e6 };
  },
});

/** Medicare's graduate medical education, $bn, and residents it funds; posts in the bill; Corps awards, $m, and their number (GAO, HRSA; proposal N6). */
export const GME_BN = 22;
export const GME_RESIDENTS = 106_460;
export const NEW_POSTS = 14_000;
export const CORPS_AWARDS_M = 443;
export const CORPS_AWARDEES = 7_861;

export const residencyCost = calc({
  title: 'What 14,000 more residency posts would cost',
  where: 'proposal N6',
  inputs: { GME_BN, GME_RESIDENTS, NEW_POSTS, CORPS_AWARDS_M, CORPS_AWARDEES },
  run: (i) => {
    const perResident = (i.GME_BN * 1e9) / i.GME_RESIDENTS;
    // The proposal rounds the average to the $1,000 before multiplying.
    const bn = (i.NEW_POSTS * round(perResident, -3)) / 1e9;
    return { perResident, bn, pctGdp: pctOfGdp(bn), corpsAward: (i.CORPS_AWARDS_M * 1e6) / i.CORPS_AWARDEES };
  },
});

// ---------- Child care and the pay premium (N7) ----------

/** Children under 5 and aged 5–12 whose resident adults all work, millions; enrolment and take-up; cost per place, $; current pre-K spending, $bn (report §3.7). */
export const UNDER_5 = 18.7;
export const UNDER_5_ENROLMENT = 0.6;
export const PLACE_COST = 12_804;
export const SCHOOL_AGE = 21.4;
export const SCHOOL_AGE_TAKE_UP = 0.5;
export const SCHOOL_AGE_COST = 9_209;
export const PRE_K_BN = 17.7;

export const childCare = calc({
  title: 'What child care and early learning cost',
  where: 'report §3.7, “Cost”',
  inputs: { UNDER_5, UNDER_5_ENROLMENT, PLACE_COST, SCHOOL_AGE, SCHOOL_AGE_TAKE_UP, SCHOOL_AGE_COST, PRE_K_BN },
  run: (i) => {
    const underFive = (i.UNDER_5 * 1e6 * i.UNDER_5_ENROLMENT * i.PLACE_COST) / 1e9;
    const schoolAge = (i.SCHOOL_AGE * 1e6 * i.SCHOOL_AGE_TAKE_UP * i.SCHOOL_AGE_COST) / 1e9;
    const total = underFive + schoolAge - i.PRE_K_BN;
    return { underFive, schoolAge, total, pctGdp: pctOfGdp(total) };
  },
});

/** The pay premium, $ an hour, and paid hours in a full-time year (report §3.7; tables.py `PREMIUM_HOURS`). */
export const PREMIUM = 4;
export const PREMIUM_HOURS = 1_800;
/** Workers who get the premium, millions: Phase 0, launch and from year 6 (report §5.1 table). */
export const PREMIUM_WORKERS_P0 = 5.0;
export const PREMIUM_WORKERS_LAUNCH = 6.9;
export const PREMIUM_WORKERS_Y6 = 7.4;

export const premium = calc({
  title: 'The pay premium for a worker and in all',
  where: 'report §3.7, “Staff, and a pay premium” and its “Cost”',
  inputs: { PREMIUM, PREMIUM_HOURS, PREMIUM_WORKERS_P0, PREMIUM_WORKERS_LAUNCH, PREMIUM_WORKERS_Y6 },
  run: (i) => {
    const year = i.PREMIUM * i.PREMIUM_HOURS;
    const at = (workers: number) => (workers * 1e6 * year) / 1e9;
    return {
      year,
      phase0Bn: at(i.PREMIUM_WORKERS_P0),
      phase0PctGdp: pctOfGdp(at(i.PREMIUM_WORKERS_P0)),
      launchBn: at(i.PREMIUM_WORKERS_LAUNCH),
      launchPctGdp: pctOfGdp(at(i.PREMIUM_WORKERS_LAUNCH)),
      year6Bn: at(i.PREMIUM_WORKERS_Y6),
      year6PctGdp: pctOfGdp(at(i.PREMIUM_WORKERS_Y6)),
    };
  },
});

/** The median child-care job: pay and take-home pay under the year-8 rules, $ a year; hours in a work-year for the hourly figures (BLS; report §3.7). */
export const CARE_PAY = 34_980;
export const CARE_TAKE_HOME = 20_087;
export const HOURS_YEAR = 2_080;

export const careJob = calc({
  title: 'What a median child-care job is worth to a single renter on the floor',
  where: 'report §3.7, “Staff, and a pay premium”',
  inputs: { CARE_PAY, CARE_TAKE_HOME, WITHDRAWAL, RENT_SHARE, HOURS_YEAR, premium: premium.results.year, SEVENTY_SINGLE },
  run: (i) => {
    const floorLost = i.WITHDRAWAL * i.CARE_TAKE_HOME;
    // Rent is 30% of take-home income above the guarantee: pay plus the floor left, less the 70% amount.
    const rent = i.RENT_SHARE * (i.CARE_TAKE_HOME + (i.SEVENTY_SINGLE - floorLost) - i.SEVENTY_SINGLE);
    const gain = i.CARE_TAKE_HOME - floorLost - rent;
    const withPremium = gain + i.premium;
    return {
      floorLost,
      rent,
      gain,
      gainPerHour: gain / i.HOURS_YEAR,
      withPremium,
      withPremiumPerHour: withPremium / i.HOURS_YEAR,
      participationTax: 1 - gain / i.CARE_PAY,
      participationTaxWithPremium: 1 - withPremium / i.CARE_PAY,
    };
  },
});

/** The gain over not working as the proposal rounds it, $ a year (proposal N7). */
export const CARE_GAIN_STATED = 7_000;

export const careGain = calc({
  title: 'The child-care worker’s gain with the premium, as the proposal rounds it',
  where: 'proposal N7',
  inputs: { CARE_GAIN_STATED, premium: premium.results.year, HOURS_YEAR },
  run: (i) => ({ gain: i.CARE_GAIN_STATED + i.premium, perHour: (i.CARE_GAIN_STATED + i.premium) / i.HOURS_YEAR }),
});

// ---------- The building corps (N13) ----------

/** A full-time corps member, $ a year: wage, payroll costs and workers' compensation, training, supervision, support (report §3.10, “Size and cost”). */
export const CORPS_WAGE = 40_000;
export const CORPS_PAYROLL = 8_000;
export const CORPS_TRAINING = 6_000;
export const CORPS_SUPERVISION = 20_000;
export const CORPS_SUPPORT = 3_000;
/** Floor saved and taxes recovered per member, $ a year, low and high (report §3.10). */
export const CORPS_FLOOR_SAVED_LOW = 12_000;
export const CORPS_FLOOR_SAVED_HIGH = 16_000;
export const CORPS_TAXES_LOW = 3_000;
export const CORPS_TAXES_HIGH = 6_000;
/** Net of the value of the work, $ a member a year, low and high (report §3.10). */
export const CORPS_NET_LOW = 15_000;
export const CORPS_NET_HIGH = 40_000;
/** Members at full size, low and high (report §3.10). */
export const CORPS_MEMBERS_LOW = 250_000;
export const CORPS_MEMBERS_HIGH = 300_000;

export const corpsCost = calc({
  title: 'What the building corps costs at full size',
  where: 'report §3.10, “Size and cost”; proposal N13',
  inputs: {
    CORPS_WAGE,
    CORPS_PAYROLL,
    CORPS_TRAINING,
    CORPS_SUPERVISION,
    CORPS_SUPPORT,
    CORPS_FLOOR_SAVED_LOW,
    CORPS_FLOOR_SAVED_HIGH,
    CORPS_TAXES_LOW,
    CORPS_TAXES_HIGH,
    CORPS_NET_LOW,
    CORPS_NET_HIGH,
    CORPS_MEMBERS_LOW,
    CORPS_MEMBERS_HIGH,
  },
  run: (i) => {
    const gross = i.CORPS_WAGE + i.CORPS_PAYROLL + i.CORPS_TRAINING + i.CORPS_SUPERVISION + i.CORPS_SUPPORT;
    const netFloorLow = gross - i.CORPS_FLOOR_SAVED_HIGH - i.CORPS_TAXES_HIGH;
    const netFloorHigh = gross - i.CORPS_FLOOR_SAVED_LOW - i.CORPS_TAXES_LOW;
    const bn = (members: number, each: number) => (members * each) / 1e9;
    return {
      gross,
      netFloorLow,
      netFloorHigh,
      grossLowBn: bn(i.CORPS_MEMBERS_LOW, gross),
      grossHighBn: bn(i.CORPS_MEMBERS_HIGH, gross),
      netFloorLowBn: bn(i.CORPS_MEMBERS_LOW, netFloorLow),
      netFloorHighBn: bn(i.CORPS_MEMBERS_HIGH, netFloorHigh),
      netLowBn: bn(i.CORPS_MEMBERS_LOW, i.CORPS_NET_LOW),
      netHighBn: bn(i.CORPS_MEMBERS_HIGH, i.CORPS_NET_HIGH),
      netLowPctGdp: pctOfGdp(bn(i.CORPS_MEMBERS_LOW, i.CORPS_NET_LOW)),
      netHighPctGdp: pctOfGdp(bn(i.CORPS_MEMBERS_HIGH, i.CORPS_NET_HIGH)),
    };
  },
});

/** The booked net cost per member, $ a year (model), and the midpoint membership in each period (report §3.10 and §5.1 table). */
export const CORPS_BOOKED_EACH = 29_000;
export const CORPS_MEMBERS_P0 = 37_500;
export const CORPS_MEMBERS_Y4 = 125_000;
export const CORPS_MEMBERS_Y6 = 275_000;

export const corpsBooked = calc({
  title: 'The building corps as booked',
  where: 'report §3.10 phase table and §5.1 table',
  inputs: { CORPS_BOOKED_EACH, CORPS_MEMBERS_P0, CORPS_MEMBERS_Y4, CORPS_MEMBERS_Y6 },
  run: (i) => {
    const bn = (members: number) => (members * i.CORPS_BOOKED_EACH) / 1e9;
    return {
      phase0Bn: bn(i.CORPS_MEMBERS_P0),
      phase0PctGdp: pctOfGdp(bn(i.CORPS_MEMBERS_P0)),
      year4Bn: bn(i.CORPS_MEMBERS_Y4),
      year4PctGdp: pctOfGdp(bn(i.CORPS_MEMBERS_Y4)),
      year6Bn: bn(i.CORPS_MEMBERS_Y6),
      year6PctGdp: pctOfGdp(bn(i.CORPS_MEMBERS_Y6)),
    };
  },
});

/** Better off on $40,000 of corps pay from year 8, $ a year: owner and renter (stated, proposal N13). */
export const CORPS_OWNER_GAIN = 11_300;
export const CORPS_RENTER_GAIN = 7_900;

export const corpsGain = calc({
  title: 'What a full-time corps place is worth, from year 8',
  where: 'proposal N13',
  inputs: { CORPS_OWNER_GAIN, CORPS_RENTER_GAIN, premium: premium.results.year },
  run: (i) => ({ owner: i.CORPS_OWNER_GAIN + i.premium, renter: i.CORPS_RENTER_GAIN + i.premium }),
});

/** Adults jobless who want work, November 2026, millions (BLS; report §3.10); the research notes' full range of members. */
export const JOBLESS_WANT_WORK = 12.3;
export const CORPS_RANGE_LOW = 165_000;
export const CORPS_RANGE_HIGH = 450_000;

export const corpsShare = calc({
  title: 'The corps against the jobless',
  where: 'report §3.10, “Scale”; proposal N13',
  inputs: { CORPS_MEMBERS_LOW, CORPS_MEMBERS_HIGH, CORPS_RANGE_LOW, CORPS_RANGE_HIGH, JOBLESS_WANT_WORK },
  run: (i) => {
    const of = (n: number) => n / (i.JOBLESS_WANT_WORK * 1e6);
    return { low: of(i.CORPS_MEMBERS_LOW), high: of(i.CORPS_MEMBERS_HIGH), rangeLow: of(i.CORPS_RANGE_LOW), rangeHigh: of(i.CORPS_RANGE_HIGH) };
  },
});
