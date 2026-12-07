// Every hand calculation in the report and the proposal, one file per topic. The page imports this module; `pnpm calc`
// runs it and prints each calculation's inputs and results (run.ts).
import * as budget from './budget.ts';
import * as building from './building.ts';
import * as floor from './floor.ts';
import * as funding from './funding.ts';
import * as housing from './housing.ts';
import * as land from './land.ts';
import type { Calc } from './lib.ts';
import * as rates from './rates.ts';
import * as records from './records.ts';
import * as services from './services.ts';
import * as shared from './shared.ts';

export * from './lib.ts';
export { budget, building, floor, funding, housing, land, rates, records, services, shared };

/** The topics in the order the report takes them. */
export const topics = { budget, floor, rates, records, housing, building, services, land, funding, shared };

const isCalc = (v: unknown): v is Calc => typeof v === 'object' && v !== null && 'run' in v && 'results' in v && 'inputs' in v;

/** Every calculation, with its topic and its exported name. */
export const all = Object.entries(topics).flatMap(([topic, m]) =>
  Object.entries(m).flatMap(([id, v]) => (isCalc(v) ? [{ topic, id, calc: v }] : [])),
);
