// Runs every calculation and prints its inputs and results. `pnpm calc` prints them all; `pnpm calc housing` or
// `pnpm calc bridgeCap` prints the topics or calculations whose name contains the word.
import { all } from './index.ts';

/** A number as it comes out of the arithmetic, to at most four decimals, with thousands separators. */
const show = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: Math.abs(x) < 1 ? 6 : 4 });

const filter = process.argv.slice(2).map((a) => a.toLowerCase());
const chosen = all.filter(({ topic, id }) => !filter.length || filter.some((f) => topic.toLowerCase().includes(f) || id.toLowerCase().includes(f)));

const lines: string[] = [];
let topic = '';
for (const { topic: t, id, calc } of chosen) {
  if (t !== topic) {
    topic = t;
    lines.push('', `== ${t}.ts`);
  }
  lines.push('', `${id}: ${calc.title}`, `  where: ${calc.where}`);
  const width = Math.max(...[...Object.keys(calc.inputs), ...Object.keys(calc.results)].map((k) => k.length));
  for (const [k, v] of Object.entries(calc.inputs)) lines.push(`  in   ${k.padEnd(width)}  ${show(v)}`);
  for (const [k, v] of Object.entries(calc.results)) lines.push(`  out  ${k.padEnd(width)}  ${show(v)}`);
}
lines.push('', `${chosen.length} of ${all.length} calculations.`, '');
process.stdout.write(lines.join('\n'));
