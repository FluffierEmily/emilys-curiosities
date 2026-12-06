/** Everything is stored in metric (cm, kg). The unit system only changes what is shown and typed. */
export type UnitSystem = 'metric' | 'imperial';
export type Quantity = 'length' | 'mass';

const CM_PER_IN = 2.54;
const KG_PER_LB = 0.45359237;

/** Highest plausible stored value, used to reject typos such as an extra zero. */
export const MAX_METRIC: Record<Quantity, number> = { length: 300, mass: 500 };

export function unitLabel(quantity: Quantity, units: UnitSystem): string {
  if (quantity === 'length') return units === 'metric' ? 'cm' : 'in';
  return units === 'metric' ? 'kg' : 'lb';
}

/** Metric value to the display unit. */
export function toDisplay(metric: number, quantity: Quantity, units: UnitSystem): number {
  if (units === 'metric') return metric;
  return quantity === 'length' ? metric / CM_PER_IN : metric / KG_PER_LB;
}

/** Display-unit value to metric, rounded to 3 decimals so a value survives the round trip. */
export function toMetric(display: number, quantity: Quantity, units: UnitSystem): number {
  const metric = units === 'metric' ? display : quantity === 'length' ? display * CM_PER_IN : display * KG_PER_LB;
  return Math.round(metric * 1000) / 1000;
}

/** One decimal place in the display unit, without a trailing ".0". */
export function formatNumber(value: number): string {
  return (Math.round(value * 10) / 10).toLocaleString(undefined, { maximumFractionDigits: 1 });
}

export function formatValue(metric: number, quantity: Quantity, units: UnitSystem): string {
  return `${formatNumber(toDisplay(metric, quantity, units))} ${unitLabel(quantity, units)}`;
}

/** A signed change, such as "+1.2 cm" or "−0.5 kg". */
export function formatDelta(metricDelta: number, quantity: Quantity, units: UnitSystem): string {
  const shown = Math.round(toDisplay(metricDelta, quantity, units) * 10) / 10;
  const sign = shown > 0 ? '+' : shown < 0 ? '−' : '±';
  return `${sign}${formatNumber(Math.abs(shown))} ${unitLabel(quantity, units)}`;
}

/**
 * Parses what the person typed into a metric value.
 * Returns an error message instead when the input is empty, not a number, or implausible.
 */
export function parseInput(text: string, quantity: Quantity, units: UnitSystem): { value: number } | { error: string } {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed === '') return { error: 'Enter a value.' };
  const display = Number(trimmed);
  if (!Number.isFinite(display) || display <= 0) return { error: 'Enter a number greater than 0.' };
  const value = toMetric(display, quantity, units);
  if (value > MAX_METRIC[quantity]) return { error: 'That looks too large. Check the value and unit.' };
  return { value };
}
