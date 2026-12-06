// The building blocks: a calculation record, the rounding rules and the formatters that write a number the way the
// report and the proposal write it. No figures live here.

/** Named numbers: a calculation's inputs or its results. */
export type Values = Record<string, number>;

/** One calculation: where the docs write it, its named inputs, the function and the named results. */
export type Calc<I extends Values = Values, R extends Values = Values> = {
  title: string;
  /** Where the report or the proposal writes the arithmetic out. */
  where: string;
  inputs: I;
  /** Pure: the results from the inputs. Call it with changed inputs to see what moves. */
  run: (inputs: I) => R;
  results: R;
};

/** Runs a calculation once on its own inputs and keeps the inputs, the function and the results together. */
export function calc<I extends Values, R extends Values>(def: { title: string; where: string; inputs: I; run: (inputs: I) => R }): Calc<I, R> {
  return { ...def, results: def.run(def.inputs) };
}

// ---------- Rounding ----------

/**
 * Rounds half away from zero to `dp` decimal places; a negative `dp` rounds to tens (−1), hundreds (−2) and so on.
 * The tiny nudge stops a binary fraction such as 0.8775 (stored as 0.87749999…) from rounding down.
 */
export function round(x: number, dp = 0): number {
  const f = 10 ** dp;
  return (Math.sign(x) * Math.round(Math.abs(x) * f * (1 + 1e-12))) / f;
}

// ---------- Formatters ----------

const MINUS = '−';

/** Digits with thousands separators, rounded to `dp` places (negative `dp` as in `round`). */
export function num(x: number, dp = 0): string {
  const r = round(x, dp);
  const s = Math.abs(r).toLocaleString('en-US', { minimumFractionDigits: Math.max(dp, 0), maximumFractionDigits: Math.max(dp, 0) });
  return (r < 0 ? MINUS : '') + s;
}

/** A sign in front of a non-negative number: "+0.36", "−2.19". */
export const signed = (x: number, dp = 2) => (round(x, dp) >= 0 ? '+' : '') + num(x, dp);

/** Dollars: usd(13045) → "$13,045", usd(13240, −2) → "$13,200", usd(41.62, 2) → "$41.62", usd(−4381) → "−$4,381". */
export function usd(x: number, dp = 0): string {
  const s = num(x, dp);
  return s.startsWith(MINUS) ? `${MINUS}$${s.slice(1)}` : `$${s}`;
}

/** A fraction as a percentage: pct(0.816, 1) → "81.6%". */
export const pct = (fraction: number, dp = 0) => `${num(fraction * 100, dp)}%`;

/** Billions of dollars: bn(50.615) → "$50.6bn". */
export const bn = (billions: number, dp = 1) => `${usd(billions, dp)}bn`;

/** Trillions of dollars: tn(2.43) → "$2.43 trillion". */
export const tn = (trillions: number, dp = 2) => `${usd(trillions, dp)} trillion`;

/** Millions of people or homes: mn(41.9) → "41.9 million". */
export const mn = (millions: number, dp = 1) => `${num(millions, dp)} million`;

/** Two fractions as a range of percentages: pctRange(0.497, 0.580) → "50–58%". */
export const pctRange = (low: number, high: number, dp = 0) => `${num(low * 100, dp)}–${pct(high, dp)}`;
