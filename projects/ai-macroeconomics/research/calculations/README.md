# Calculations

The hand arithmetic in the [report](../report.md) and the [proposal](../policy-proposal.md), written as code. Each figure the docs work out by hand, such as the full standard, the budgets, the mortgage bridge's cap, the levy's net yield or the cost of inspections, is a named calculation here. You can rerun each one and change its inputs.

## How it relates to the cost model

The [cost model](../model/README.md) simulates every person in the Census survey and prints its results in `tables.txt` and `output.txt`. This module does not simulate anything. Where the docs do arithmetic on a model result, for example the year-8 balance or the cost of each worker a slower withdrawal keeps, the model's printed figure is a named input here, and only the arithmetic is done here. If the model is re-run, update those inputs by hand.

## Files

| File | What it holds |
|---|---|
| `lib.ts` | The `calc` record, the rounding rule and the formatters that write numbers the way the docs do. No figures live here |
| `shared.ts` | Inputs used by several topics: GDP, the floor's amounts and rules, median rents, and the model's cost and revenue in each phase |
| `budget.ts` | The dignified budgets, their shares, the poverty multiple, the city spread, and SNAP for a jobless adult |
| `floor.ts` | The full standard, the 70% amount, the disability element, the claimant and job-loss costs, and arithmetic on the work response |
| `rates.ts` | Labor cost, the tax on an extra dollar, the levy's top rate and the rate checks |
| `records.ts` | What records that answer software could save, and the administration line for each adult |
| `housing.ts` | The owner element, the mortgage bridge, the rent ceilings, household formation, and running the housing guarantee |
| `building.ts` | The social-housing loans, the build-out, design types, building labor, upkeep and inspections |
| `services.ts` | Health cover, the employers' contribution, doctors, child care, the pay premium and the building corps |
| `land.ts` | The land value tax: the land base, the price fall, the yield and what an owner loses |
| `funding.ts` | The balance in each phase, the revenue lines worked out by hand, the levy's levers, the VAT test and the AI scenarios |
| `index.ts` | Gathers every topic and lists every calculation in `all` |
| `run.ts` | Prints every calculation's inputs and results |

Each input is a named constant with a comment that gives its unit and source. Each calculation is a pure function of its inputs, kept with them and its results:

```ts
export const bridgeCap = calc({
  title: 'The mortgage bridge’s usual cap against a typical mortgage payment',
  where: 'report §3.4, “Staying put after a job loss”; proposal N3',
  inputs: { RENT_2BR_MONTH, OWNER_ELEMENT, PRINCIPAL_INTEREST },
  run: (i) => { ... },
});
bridgeCap.results.cap; // 13,045
bridgeCap.run({ ...bridgeCap.inputs, RENT_2BR_MONTH: 2000 }); // the same rule with another rent
```

Where the docs round a figure before using it in the next step, the code rounds it at the same point, and a comment says so.

## Run

From `projects/ai-macroeconomics`:

```sh
pnpm calc            # every calculation
pnpm calc housing    # one topic
pnpm calc bridgeCap  # calculations whose name contains the word
```

The script needs no build step: Node 22.18 or later runs TypeScript files directly.

## Checks

- `src/tests/calculations.test.ts` rebuilds each written-out sentence of arithmetic from the module and checks that the report or the proposal contains it word for word. Where the docs round differently from the exact result, for example a budget total that is $1 off because each item is rounded on its own, the test allows that difference and says why.
- The page reads its figures from this module. `src/dignity/calculations.ts` builds each arithmetic dialog's inputs, steps and results from it, and each dialog links to its function here. The page text in `src/dignity` interpolates the same results.
