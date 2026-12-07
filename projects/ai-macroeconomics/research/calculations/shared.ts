// Figures that several topics use: the size of the economy, the cash floor's amounts and the cost model's headline
// results. Each is copied from the report, the proposal or the cost model's printed output, never worked out here.
import { calc } from './lib.ts';

// ---------- The economy ----------

/** Nominal GDP, Q3 2026, $bn (FRED, cited in report §3.4 and proposal N3). Turns $bn into % of GDP. */
export const GDP_BN = 33_056.2;
/** 1% of GDP in $bn, as both docs round it when they turn a share of GDP into dollars (“0.06% × $331bn”). */
export const ONE_PCT_GDP_BN = 331;
/** GDP over CBO's ten-year window, $bn: the docs divide a ten-year score by it (“1,500 ÷ 360,000 × 100”, report §5.1). */
export const CBO_GDP_10Y_BN = 360_000;

/** $bn as % of GDP. */
export const pctOfGdp = (billions: number) => (billions / GDP_BN) * 100;
/** % of GDP as $bn, at the docs' $331bn a point. */
export const bnOfGdp = (percent: number) => percent * ONE_PCT_GDP_BN;
/** A ten-year CBO score in $bn as % of GDP a year. */
export const cboPctOfGdp = (billions10y: number) => (billions10y / CBO_GDP_10Y_BN) * 100;

// ---------- The cash floor ----------

/** Per adult, $ a year (report §3.2, “The guarantee by household type”). */
export const ADULT = 17_200;
/** Extra for living alone, $ a year (report §3.2). */
export const ALONE = 5_600;
/** First child under 18, $ a year (report §3.2). */
export const CHILD_FIRST = 8_400;
/** Each further child, $ a year (report §3.2). */
export const CHILD_MORE = 5_800;
/** Share of the adult amount paid to an adult with no entitlement to more (report §3.2; proposal §2.3). */
export const TIER_70 = 0.7;
/** Disability element, $ a year for each qualifying adult (report §3.2; proposal N1). */
export const DISABILITY = 6_400;
/** Senior health element for adults 65+ not on Medicaid, $ a year (report §3.2, §3.6). */
export const SENIOR_HEALTH = 5_388;
/** The floor's withdrawal, per dollar of take-home pay (proposal N1). */
export const WITHDRAWAL = 0.5;
/** Rent paid from take-home income above the guarantee, up to the floor's breakeven (proposal N3). */
export const RENT_SHARE = 0.3;
/** Rent paid above the floor's breakeven (proposal N3). */
export const RENT_SHARE_ABOVE = 0.5;
/** Errors and fraud, a share of cash and housing payments (report §5.1). */
export const ERRORS = 0.1;

// ---------- Rents and health costs ----------

/** HUD FY2026 50th-percentile one-bedroom rent with utilities, population-weighted median county, $ a month (report §1.2). */
export const RENT_1BR_MONTH = 1_464;
/** The same for two bedrooms, $ a month (report §1.2). */
export const RENT_2BR_MONTH = 1_797;
/** Medicaid's cost per expansion adult, $ a year (MACPAC, report §3.6). */
export const MEDICAID_ADULT = 8_677;

export const rents = calc({
  title: 'Median rents a year',
  where: 'report §1.2 (housing row) and §3.4',
  inputs: { RENT_1BR_MONTH, RENT_2BR_MONTH },
  run: (i) => ({ oneBedYear: i.RENT_1BR_MONTH * 12, twoBedYear: i.RENT_2BR_MONTH * 12 }),
});
/** Median one-bedroom rent with utilities, $ a year. */
export const RENT_1BR_YEAR = rents.results.oneBedYear;

// ---------- The cost model's headline results (model/tables.txt, central case), % of GDP ----------

/** Launch (year 2): revenue and cost (tables.txt, `launch central`). */
export const LAUNCH = { revenue: 11.0, cost: 10.4 };
/** Year 4 (tables.txt, `year4 central`). */
export const YEAR4 = { revenue: 12.28, cost: 11.37 };
/** Year 8 (tables.txt, `full central`). */
export const YEAR8 = { revenue: 12.43, cost: 12.07 };
/** Year 15 (tables.txt, `steady central`). */
export const YEAR15 = { revenue: 12.38, cost: 12.32 };
/** Output lost with the work response at year 15, a share (tables.txt, `steady central: none: output`). */
export const LOST_OUTPUT = 0.168;
/** The reserve's target, % of GDP (proposal N11). */
export const RESERVE_TARGET = 6;
