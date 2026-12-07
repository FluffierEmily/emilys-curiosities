// Records that answer software (N2): what checking eligibility costs today, the range of potential savings, and the
// plan's own administration line (report §3.3, “Records that answer software”; proposal N2).
import { calc } from './lib.ts';
import { ONE_PCT_GDP_BN } from './shared.ts';

/** SNAP, FY2023, $bn: states' administrative cost before federal cost sharing, the federal reimbursement and the part of it for certification (FNS State Activity Report). */
export const SNAP_ADMIN = 11.122;
export const SNAP_FEDERAL = 5.2;
export const SNAP_CERTIFICATION = 3.4;
/** Medicaid eligibility systems, FY2023, $bn (MACPAC Exhibit 31). */
export const MEDICAID_ELIGIBILITY = 8.501;
/** Housing-voucher administrative fees, FY2023, $bn, and the families they serve, millions (HUD budget justification). */
export const VOUCHER_FEES = 2.7776;
export const VOUCHER_FAMILIES = 2.3;
/** Housing agencies' front-line time on existing tenants (mainly annual income re-checks) and on intake (HUD Administrative Fee Study). */
export const VOUCHER_RECHECKS = 0.5;
export const VOUCHER_INTAKE = 0.16;
/** IRS cost per case, $: worked from matched records, and a correspondence exam that asks for proof (GAO-13-151). */
export const IRS_MATCHED = 52;
export const IRS_CORRESPONDENCE = 274;
/** Denmark's mandatory digital post, central government, DKK m: saving realised in 2015 and saving forecast (Rigsrevisionen 9/2015). */
export const DENMARK_REALISED = 48;
export const DENMARK_FORECAST = 244;
/** Universal Credit 2022–23, £m: estimated cost of the benefits it replaced and the saving against it (NAO 2024). */
export const UC_LEGACY = 1_637;
export const UC_SAVING = 349;

export const adminSavings = calc({
  title: 'What records that answer software could save in checking costs',
  where: 'report §3.3, “What checking costs today” and “A range of potential savings”; proposal N2',
  inputs: {
    SNAP_ADMIN,
    SNAP_FEDERAL,
    SNAP_CERTIFICATION,
    MEDICAID_ELIGIBILITY,
    VOUCHER_FEES,
    VOUCHER_RECHECKS,
    VOUCHER_INTAKE,
    IRS_MATCHED,
    IRS_CORRESPONDENCE,
    DENMARK_REALISED,
    DENMARK_FORECAST,
    UC_LEGACY,
    UC_SAVING,
    ONE_PCT_GDP_BN,
  },
  run: (i) => {
    const certShare = i.SNAP_CERTIFICATION / i.SNAP_FEDERAL;
    const snap = certShare * i.SNAP_ADMIN;
    const voucherShare = i.VOUCHER_RECHECKS + i.VOUCHER_INTAKE;
    const vouchers = voucherShare * i.VOUCHER_FEES;
    const base = snap + i.MEDICAID_ELIGIBILITY + vouchers;
    const highRate = 1 - i.IRS_MATCHED / i.IRS_CORRESPONDENCE;
    const realised = i.DENMARK_REALISED / i.DENMARK_FORECAST;
    const lowRate = highRate * realised;
    const ucRate = i.UC_SAVING / i.UC_LEGACY;
    // The docs turn the ends into % of GDP at $331bn a point.
    const high = highRate * base;
    const low = lowRate * base;
    return {
      certShare,
      snap,
      voucherShare,
      vouchers,
      base,
      highRate,
      high,
      highPctGdp: high / i.ONE_PCT_GDP_BN,
      realised,
      lowRate,
      low,
      lowPctGdp: low / i.ONE_PCT_GDP_BN,
      ucRate,
      uc: ucRate * base,
    };
  },
});

export const voucherFee = calc({
  title: 'Housing-voucher fees per family',
  where: 'report §3.3, “What checking costs today”',
  inputs: { VOUCHER_FEES, VOUCHER_FAMILIES },
  run: (i) => ({ perFamily: (i.VOUCHER_FEES * 1e9) / (i.VOUCHER_FAMILIES * 1e6) }),
});

/** Administration of the floor at year 8, % of GDP (tables.txt, the year-8 budget: 0.7% of the floor's cost). */
export const ADMIN_Y8 = 0.038;
/** Adults on the floor at year 8, millions (tables.txt, `full central`). */
export const ADULTS_ON_FLOOR_Y8 = 161.5;
/** SNAP administration per household a month, FY2023, $ (FNS). */
export const SNAP_PER_HOUSEHOLD_MONTH = 41.62;

export const adminPerAdult = calc({
  title: 'The plan’s administration line for each adult paid',
  where: 'report §3.3, “Costing”',
  inputs: { ADMIN_Y8, ADULTS_ON_FLOOR_Y8, SNAP_PER_HOUSEHOLD_MONTH, ONE_PCT_GDP_BN },
  run: (i) => {
    const bn = i.ADMIN_Y8 * i.ONE_PCT_GDP_BN;
    return { bn, perAdult: (bn * 1e9) / (i.ADULTS_ON_FLOOR_Y8 * 1e6), snapPerHousehold: i.SNAP_PER_HOUSEHOLD_MONTH * 12 };
  },
});
