// Every figure on the page must be traceable: each sentence that states one carries a citation or a calculation
// marker, a cited section of this project's documents contains the figure, and each calculation's inputs,
// steps and result check out against the files they cite.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { dignityPage as p } from '../dignity/index';
import anchors from '../dignity/model-lines.json';
import type { CalcInput } from '../landing/page';
import { anchorRange, type LineAnchor } from '../research-lines';

const RESEARCH = resolve(__dirname, '../../research');
const cache = new Map<string, string[]>();
const fileLines = (file: string) => {
  if (!cache.has(file)) cache.set(file, readFileSync(resolve(RESEARCH, file), 'utf8').split(/\r?\n/));
  return cache.get(file)!;
};

/** The text a link into this repository points at: a Markdown section (?plain=1#La-Lb) or model lines (#La or #La-Lb). */
function linkedText(url: string): string | undefined {
  const m = url.match(/\/projects\/ai-macroeconomics\/research\/([^?#]+)(?:\?plain=1)?#L(\d+)(?:-L(\d+))?$/);
  if (!m) return undefined;
  return fileLines(m[1])
    .slice(Number(m[2]) - 1, Number(m[3] ?? m[2]))
    .join('\n');
}
const sourceText = (id: string) => linkedText(p.sources[id]?.url ?? '');

/** Rich text as the reader sees it: terms as their shown text, citations and markers dropped. */
const plain = (rich: string) =>
  rich
    .replace(/\[\[([a-zA-Z]+)(?:\|([^\]]+))?\]\]/g, (_, id: string, shown?: string) => shown ?? p.glossary[id]?.term ?? id)
    .replace(/\{\{[^}]+\}\}/g, '');

/**
 * What counts as a figure: any number, except labels that only name something. These are left out:
 * part and exchange ids (N3, C1-1, F2-3, S1–S4), phase and step labels ("year 4", "years 0–2", "step 2", "round 3"),
 * section numbers, the review models' names (Opus 5.5), calendar years (1900–2099) and ordinals (the 1st).
 * Figures written in words ("three times", "nine million") are not caught; they are checked by reading.
 */
const LABELS = [
  /\b[NS]\d+(?:\s*(?:–|to)\s*[NS]\d+)?\b/g,
  /\b[CF]\d-\d+\b/g,
  /\b(?:[Yy]ears?|[Ss]teps?|[Pp]hases?|[Rr]ounds?|[Ss]ections?)[\s-]+\d+(?:\.\d+)?(?:\s*(?:–|to|and|or)\s*\d+(?![.,]?\d))*\b(?![.,]\d)/g,
  /\b(?:Opus|Fable)\s+\d\.\d\b/g,
  /(?<![\d,.$])\b(?:19|20)\d\d\b(?![\d,%]|\.\d|\s*(?:homes|people|members|places|a year|million|bn))/g,
  /\b\d+(?:st|nd|rd|th)\b/g,
];
const unlabel = (text: string) => LABELS.reduce((t, re) => t.replace(re, ' '), text);
const NUM = /\d+(?:,\d{3})*(?:\.\d+)?/g;
const numbers = (text: string) => (unlabel(text).match(NUM) ?? []).map((n) => Number(n.replace(/,/g, '')));
const hasFigure = (text: string) => numbers(text).length > 0;
/** All numbers in a source's text; a fraction the source writes in words ("two-thirds") counts as its digits. */
const numberSet = (text: string) => new Set((text.replace(/\btwo-thirds\b/gi, '2/3').match(NUM) ?? []).map((n) => Number(n.replace(/,/g, ''))));

/** Splits rich text into sentences; a citation before the full stop stays with its sentence. */
const sentences = (rich: string) => rich.split(/(?<=[.?!])\s+(?=[A-Z0-9‘“$[−])/).filter((s) => s.trim());

/** An input's figures as one text: its value, or each part's value. */
const inputValues = (i: CalcInput) => i.value ?? i.parts.map((f) => f.value).join('; ');

/**
 * The pieces of a value or result that a list would separate: at ", ", "; ", " and " or " then ". A piece with a
 * figure but no word of its own ("$34,400", "+0.67") is a figure cut off from its label.
 */
const pieces = (text: string) => text.split(/,\s|;\s|\sand\s|\sthen\s/).map((x) => x.trim());
const withFigure = (text: string) => pieces(text).filter((x) => /\d/.test(x));
const unlabelled = (piece: string) => !/[A-Za-z]{2,}/.test(piece.replace(/\d+(?:bn|m)\b/g, ''));

const markers = (rich: string) => [...rich.matchAll(/\{\{(calc:)?([a-zA-Z0-9]+)\}\}/g)].map((m) => ({ calc: !!m[1], id: m[2] }));

/** Every figure-bearing text the page shows, with where it is and the references that sit with it. */
function displayed() {
  const items: { where: string; rich: string; whole?: boolean }[] = [];
  const add = (where: string, rich: string | undefined, whole = false) => rich && items.push({ where, rich, whole });
  add('hero', p.headline);
  for (const x of p.overview.problems) {
    add(`problem ${x.id}: stat`, `${x.stat.value} ${x.stat.label} {{${x.stat.source}}}`);
    add(`problem ${x.id}`, x.body);
  }
  p.overview.trends.forEach((t, i) => add(`trend ${i + 1}`, t));
  for (const [k, c] of Object.entries(p.charts)) {
    add(`chart ${k}: title`, `${c.title} {{${c.source}}}`);
    add(`chart ${k}: takeaway`, c.takeaway);
  }
  add('map: stress test', p.map.stressTest);
  for (const row of p.map.stressStats ?? []) add(`map: ${row.label}`, `${row.stats.map((s) => `${s.value} ${s.label}`).join(', ')} {{${row.source}}}`);
  add('walkthrough note', p.walkthrough.note);
  for (const w of p.walkthrough.steps) {
    add(`step ${w.id}`, w.body);
    w.points?.items.forEach((t) => add(`step ${w.id}: points`, t));
    (w.questions ?? []).forEach((q, i) => add(`step ${w.id}: question ${i + 1}`, q.answer));
  }
  p.timeline.phases.forEach((ph) => [...ph.starts, ...(ph.taxes ? [ph.taxes] : [])].forEach((t) => add(`timeline ${ph.when}`, t)));
  p.timeline.rules.items.forEach((t) => add('timeline rules', t));
  // The table's one source sits under the note and the table.
  add('funding table', `${p.funding.note}. {{${p.funding.source}}}`, true);
  for (const x of p.policies)
    for (const [part, list] of [
      ['design', x.design],
      ['more', (x.more ?? []).flatMap((m) => m.items)],
      ['why', x.why],
      ['alternatives', x.alternatives],
      ['risks', x.risks],
    ] as const)
      list.forEach((t) => add(`policy ${x.id}: ${part}`, t));
  for (const a of p.actors) a.why.forEach((t) => add(`actor ${a.id}`, t));
  for (const [id, d] of Object.entries(p.debate.plain)) {
    add(`debate ${id}: objection`, d.objection);
    add(`debate ${id}: answer`, d.answer);
  }
  // A tooltip shows its one source under the whole definition.
  for (const [id, g] of Object.entries(p.glossary)) add(`glossary ${id}`, `${g.definition}${g.source ? ` {{${g.source}}}` : ''}`, true);
  return items;
}

const items = displayed();
const unitsOf = (x: { rich: string; whole?: boolean }) => (x.whole ? [x.rich] : sentences(x.rich));
const calcUses = new Map<string, string[]>();
for (const { rich } of items) for (const m of markers(rich)) if (m.calc) calcUses.set(m.id, [...(calcUses.get(m.id) ?? []), rich]);

describe('every figure is traceable', () => {
  test('a sentence that states a figure carries a citation or a calculation marker', () => {
    const bare = items.flatMap((x) => unitsOf(x).flatMap((s) => (hasFigure(plain(s)) && !markers(s).length ? [`${x.where}: ${plain(s).trim()}`] : [])));
    expect(bare).toEqual([]);
  });

  test('a cited section of the project’s documents contains every figure in the sentence', () => {
    const missing: string[] = [];
    for (const x of items)
      for (const s of unitsOf(x)) {
        const where = x.where;
        const ms = markers(s);
        const cites = ms.filter((m) => !m.calc);
        // Only this project's documents can be read here; a sentence that also cites an outside source is checked by reading.
        if (!cites.length || cites.some((m) => sourceText(m.id) === undefined)) continue;
        const known = new Set<number>();
        for (const m of cites) for (const n of numberSet(sourceText(m.id)!)) known.add(n);
        // Figures a calculation marker in the sentence accounts for.
        for (const m of ms.filter((x) => x.calc)) for (const f of p.calculations[m.id]?.figures ?? []) for (const n of numbers(f)) known.add(n);
        const absent = numbers(plain(s)).filter((n) => !known.has(n));
        if (absent.length) missing.push(`${where}: ${absent.join(', ')} not in ${cites.map((m) => m.id).join(', ')}: ${plain(s).trim()}`);
      }
    expect(missing).toEqual([]);
  });

  test('a question’s title and one-line verdict only use figures its answer or the answer’s sources give', () => {
    const missing: string[] = [];
    for (const w of p.walkthrough.steps)
      for (const q of w.questions ?? []) {
        const known = new Set(numbers(plain(q.answer)));
        for (const m of markers(q.answer)) for (const n of m.calc ? [] : numberSet(sourceText(m.id) ?? '')) known.add(n);
        const absent = numbers(`${q.question} ${q.verdict}`).filter((n) => !known.has(n));
        if (absent.length) missing.push(`${w.id}: ${absent.join(', ')}: ${q.question} ${q.verdict}`);
      }
    expect(missing).toEqual([]);
  });

  test('a card’s tagline only uses figures its card gives', () => {
    const missing: string[] = [];
    for (const id of [...p.policies.map((x) => x.id), ...p.actors.map((a) => a.id)]) {
      const v = p.nodeView(id);
      const text = v.policy ? [...v.policy.design, ...(v.policy.more ?? []).flatMap((m) => m.items), ...v.why, ...v.policy.risks].join(' ') : v.why.join(' ');
      const known = new Set(numbers(plain(text)));
      const absent = numbers(v.tagline).filter((n) => !known.has(n));
      if (absent.length) missing.push(`${id}: ${absent.join(', ')}: ${v.tagline}`);
    }
    expect(missing).toEqual([]);
  });
});

describe('calculations', () => {
  const ids = Object.keys(p.calculations);
  const named = [...Object.values(p.charts).flatMap((c) => c.calc ?? []), ...(p.funding.calc ? [p.funding.calc] : [])];

  test('every calculation marker and every chart’s or table’s calculation exists, and every calculation is used', () => {
    for (const id of [...calcUses.keys(), ...named]) expect(p.calculations[id], id).toBeDefined();
    for (const id of ids) expect(calcUses.has(id) || named.includes(id), `${id} is never shown`).toBe(true);
  });

  test.each(ids)('%s: every input has a reference that resolves and contains its value', (id) => {
    const c = p.calculations[id];
    for (const i of c.inputs) {
      expect(!!i.source !== !!i.model, `${id}: ${i.label} needs exactly one of source or model`).toBe(true);
      const ref = i.source ? p.sources[i.source] : p.modelLines[i.model!];
      expect(ref, `${id}: ${i.label}`).toBeDefined();
      const text = linkedText(ref.url);
      // An outside source cannot be read here; a link into this repository must hold the value.
      if (text !== undefined) {
        const known = numberSet(text);
        for (const n of numbers(inputValues(i))) expect(known.has(n), `${id}: ${i.label} = ${inputValues(i)}: ${n} is not in ${ref.label}`).toBe(true);
      }
    }
    for (const k of [...(c.output ? [c.output] : []), ...(c.code ?? [])]) expect(p.modelLines[k], `${id}: ${k}`).toBeDefined();
  });

  test.each(ids)('%s: the result follows from the steps or the model output, and matches the text it is attached to', (id) => {
    const c = p.calculations[id];
    const result = numbers(c.result);
    const stepNumbers = new Set(c.steps.flatMap(numbers));
    const output = c.output ? numberSet(linkedText(p.modelLines[c.output].url)!) : new Set<number>();
    expect(result.length, `${id} has a numeric result`).toBeGreaterThan(0);
    // The arithmetic uses the signs ×, ÷ and −, never x, *, / or a hyphen.
    for (const s of c.steps) expect(s, id).not.toMatch(/\d\s*[x*/-]\s*\$?\d/);
    if (c.kind === 'arithmetic') {
      expect(c.steps.length, id).toBeGreaterThan(0);
      for (const n of result) expect(stepNumbers.has(n), `${id}: ${n} is not reached by the steps`).toBe(true);
    } else if (c.kind === 'model') {
      expect(c.output, `${id} links to its output line`).toBeDefined();
      expect(c.method && c.assumptions?.length, `${id} explains the model`).toBeTruthy();
      for (const n of result) expect(output.has(n) || stepNumbers.has(n), `${id}: ${n} is neither on the output line nor reached by the steps`).toBe(true);
    } else {
      const stated = new Set(c.inputs.flatMap((i) => numbers(inputValues(i))));
      for (const n of result) expect(stated.has(n), `${id}: ${n} is not where it is stated`).toBe(true);
    }
    // The figures it explains come from the calculation, and every text that carries its marker writes them.
    expect(c.figures.length, id).toBeGreaterThan(0);
    const own = new Set([...result, ...stepNumbers, ...output, ...c.inputs.flatMap((i) => numbers(inputValues(i)))]);
    for (const f of c.figures) for (const n of numbers(f)) expect(own.has(n), `${id}: figure ${f} does not come from the calculation`).toBe(true);
    const shows = (text: string, f: string) => numbers(f).every((n) => numbers(text).includes(n));
    for (const rich of calcUses.get(id) ?? []) for (const f of c.figures) expect(shows(plain(rich), f), `${id}: "${f}" is not in: ${plain(rich)}`).toBe(true);
    // A chart or table that names the calculation plots its figures (or its takeaway or question answer states them).
    const answers = (k: string) => p.walkthrough.steps.flatMap((w) => (w.questions ?? []).filter((q) => q.chart === k).map((q) => plain(q.answer)));
    for (const [k, ch] of Object.entries(p.charts))
      if (ch.calc === id) {
        const text = `${JSON.stringify(ch, null, 1)} ${plain(ch.takeaway ?? '')} ${answers(k).join(' ')}`.replace(/\\n/g, ' ');
        for (const f of c.figures) expect(shows(text, f), `${k}: "${f}"`).toBe(true);
      }
    if (p.funding.calc === id) for (const f of c.figures) expect(shows(`${p.funding.note} ${JSON.stringify(p.funding, null, 1)}`, f), `funding: "${f}"`).toBe(true);
  });
});

describe('every figure stays with its label', () => {
  const calcs = Object.entries(p.calculations);

  test('an input’s value is one figure; several figures from one reference are parts, each with its own label', () => {
    const lists: string[] = [];
    for (const [id, c] of calcs)
      for (const i of c.inputs) {
        if (i.value !== undefined && withFigure(i.value).length > 1) lists.push(`${id}: ${i.label} = ${i.value}`);
        for (const f of i.parts ?? []) if (!f.label.trim() || withFigure(f.value).length !== 1) lists.push(`${id}: ${i.label}: ${f.label} = ${f.value}`);
      }
    expect(lists).toEqual([]);
  });

  test('a calculation’s result names what each figure after the first is (the title names the first)', () => {
    const cut = calcs.flatMap(([id, c]) => (withFigure(c.result).slice(1).some(unlabelled) ? [`${id}: ${c.result}`] : []));
    expect(cut).toEqual([]);
  });

  test('the rule catches a list of figures after a list of labels', () => {
    expect(withFigure('$4,288, $8,611, $1,763').length).toBe(3);
    expect(withFigure('$31,200, $34,400 and $48,600 a year').slice(1).some(unlabelled)).toBe(true);
    expect(withFigure('$15,960 for a single adult; $24,080 for a couple').slice(1).some(unlabelled)).toBe(false);
  });
});

describe('links into the cost model', () => {
  const entries = Object.entries(anchors as Record<string, LineAnchor>);

  test.each(entries)('%s: the anchor is on exactly one line, and the link opens that line', (id, a) => {
    const text = readFileSync(resolve(RESEARCH, a.file), 'utf8');
    const r = anchorRange(text, a);
    const url = p.modelLines[id].url;
    expect(url).toMatch(/^https:\/\/github\.com\/FluffierEmily\/emilys-curiosities\/blob\/[\w.-]+\/projects\/ai-macroeconomics\/research\/(?:model|calculations)\/[\w.-]+#L\d+(-L\d+)?$/);
    expect(url.endsWith(`/${a.file}#L${r.start}${r.end > r.start ? `-L${r.end}` : ''}`), url).toBe(true);
    expect(linkedText(url), id).toContain(a.find);
    expect(p.modelLines[id].label, id).toBe(a.label);
  });

  test('a missing or repeated anchor fails', () => {
    expect(() => anchorRange('a\nb\na', { file: 'x', label: 'x', find: 'a' })).toThrow(/2 lines/);
    expect(() => anchorRange('a\nb', { file: 'x', label: 'x', find: 'c' })).toThrow(/0 lines/);
    expect(() => anchorRange('a\nb', { file: 'x', label: 'x', find: 'a', through: 'z' })).toThrow(/no line after/);
    expect(anchorRange('a\nb\nc\n\nd', { file: 'x', label: 'x', find: 'b', until: 'd' })).toMatchObject({ start: 2, end: 3 });
  });
});
