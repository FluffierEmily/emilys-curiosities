// Integrity checks for the page's content bundle: every reference resolves.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { dignityPage } from '../dignity/index';
import type { Page } from '../landing/page';

const p: Page = dignityPage;

/** Every rich string in the bundle, including dialogs, flow notes and glossary-free fields. */
function allRich() {
  return [
    ...p.readingOrder.filter((r): r is string => typeof r === 'string'),
    ...p.overview.problems.map((x) => x.stat.label),
    ...Object.values(p.charts).flatMap((c) => c.takeaway ?? []),
  ];
}

const exchangesOf = () => p.debate.reviews.flatMap((r) => r.exchanges);

describe('page content', () => {
  test('every glossary term and citation resolves', () => {
    for (const r of allRich()) {
      for (const s of p.parse(r)) {
        if (s.kind === 'term') expect(p.glossary[s.id], `term ${s.id} in: ${r}`).toBeDefined();
        if (s.kind === 'cite') expect(p.sources[s.id], `source ${s.id} in: ${r}`).toBeDefined();
      }
    }
    for (const g of Object.values(p.glossary)) if (g.source) expect(p.sources[g.source]).toBeDefined();
    for (const c of Object.values(p.charts)) expect(p.sources[c.source]).toBeDefined();
    for (const x of p.overview.problems) expect(p.sources[x.stat.source]).toBeDefined();
    expect(p.sources[p.funding.source]).toBeDefined();
  });

  test('every flow has a route, a note and known ends', () => {
    const nodes = Object.keys(p.map.layout.pos);
    for (const f of p.flows) {
      const key = `${f.from}>${f.to}`;
      expect(p.map.layout.routes[key], key).toBeDefined();
      expect(p.flowNotes[key], key).toBeTruthy();
      expect(nodes).toContain(f.from);
      expect(nodes).toContain(f.to);
    }
    expect(Object.keys(p.map.layout.routes).sort()).toEqual(p.flows.map((f) => `${f.from}>${f.to}`).sort());
    expect(Object.keys(p.flowNotes).sort()).toEqual(p.flows.map((f) => `${f.from}>${f.to}`).sort());
  });

  test('every map node has a card and every step links to real nodes and charts', () => {
    for (const id of Object.keys(p.map.layout.pos)) expect(p.nodeView(id).name).toBeTruthy();
    for (const w of p.walkthrough.steps) {
      for (const id of w.policies) expect(Object.keys(p.map.layout.pos)).toContain(id);
      if (w.chart) expect(p.charts[w.chart]).toBeDefined();
    }
    for (const k of p.carousel) expect(p.charts[k]).toBeDefined();
  });

  test('every stress-test exchange has a plain summary', () => {
    const ids = exchangesOf().map((e) => e.objection.id);
    expect(Object.keys(p.debate.plain).sort()).toEqual([...ids].sort());
  });

  describe('links to files on GitHub', () => {
    // Every GitHub link the page can show: the sources, and the evidence links in the stress-test cards.
    const evidence = exchangesOf().flatMap((ex) => [...(ex.objection.evidence ?? []), ...(ex.response?.evidence ?? [])]);
    const links = [
      ...Object.values(p.sources).map((s) => ({ ...s, namesHeading: true })),
      ...evidence.flatMap((e) => (e.url ? [{ label: e.claim, url: e.url, namesHeading: false }] : [])),
    ].filter((l) => l.url.includes('github.com'));
    const RANGE = /^https:\/\/github\.com\/FluffierEmily\/emilys-curiosities\/blob\/[\w.-]+\/projects\/ai-macroeconomics\/research\/(.+\.md)\?plain=1#L(\d+)-L(\d+)$/;
    const read = (file: string) => readFileSync(resolve(__dirname, '../../research', file), 'utf8').replace(/\r?\n$/, '').split(/\r?\n/);
    /** "## 3.2 The cash floor (N1)" and "section 3.2: the cash floor" both become "3 2 the cash floor". */
    const words = (s: string) =>
      s
        .toLowerCase()
        .replace(/^#+ /, '')
        .replace(/\(.*?\)|\bsection\b/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

    test('there are links to check', () => expect(links.length).toBeGreaterThan(60));

    test.each(links)('$label', ({ label, url, namesHeading }) => {
      const m = url.match(RANGE);
      expect(m, `${url} must point at a Markdown file in research/ and name a line range`).not.toBeNull();
      const lines = read(m![1]);
      const [start, end] = [Number(m![2]), Number(m![3])];
      expect(start, url).toBeLessThanOrEqual(end);
      expect(end, `${url} runs past the end of ${m![1]} (${lines.length} lines)`).toBeLessThanOrEqual(lines.length);

      // The first line is a heading, and a source's label names that heading.
      const heading = lines[start - 1];
      const level = heading.match(/^(#+) /)?.[1].length;
      expect(level, `${url} starts at: ${heading}`).toBeDefined();
      if (namesHeading) expect(` ${words(label)}`.endsWith(` ${words(heading)}`), `label "${label}" does not name the heading "${heading}"`).toBe(true);

      // The range is the whole section: no heading of the same or a higher level inside it, and one straight after it (or the file ends).
      const closes = (l: string) => new RegExp(`^#{1,${level}} `).test(l);
      expect(lines.slice(start, end).some(closes), `${url} contains the next section`).toBe(false);
      const after = lines.slice(end).find((l) => l.trim() && l.trim() !== '---');
      expect(after === undefined || closes(after), `${url} stops before its section ends, at: ${after}`).toBe(true);
    });
  });

  test('every evidence link is absolute', () => {
    for (const ex of exchangesOf())
      for (const e of [...(ex.objection.evidence ?? []), ...(ex.response?.evidence ?? [])]) if (e.url) expect(e.url, ex.objection.id).toMatch(/^https:\/\//);
  });
});

describe('dignity page', () => {
  const p = dignityPage;

  test('has all 28 exchanges from both reviews, each shown on at least one card', () => {
    expect(p.debate.reviews.map((r) => r.label)).toEqual(['First review (Claude Opus 5.5)', 'Second review (Claude Fable 5.2)']);
    expect(p.debate.reviews.map((r) => r.exchanges.length)).toEqual([14, 14]);
    const nodes = Object.keys(p.map.layout.pos);
    const covered = new Set(nodes.flatMap((id) => p.debateFor(id).map((d) => d.id)));
    expect(covered.size).toBe(28);
  });

  test('every exchange aimed at the whole package is routed to a real card', () => {
    const system = exchangesOf().filter((e) => e.objection.targets.includes('SYSTEM'));
    expect(Object.keys(p.debate.routes ?? {}).sort()).toEqual(system.map((e) => e.objection.id).sort());
    for (const ids of Object.values(p.debate.routes ?? {})) for (const id of ids) expect(Object.keys(p.map.layout.pos)).toContain(id);
  });

  test('the stress-test totals match the debates', () => {
    const [first, second] = p.debate.reviews.map((r) => r.exchanges);
    const count = (xs: typeof first, s: string) => xs.filter((x) => x.finalStatus === s).length;
    expect([first.length, count(first, 'resolved'), count(first, 'accepted-limitation')]).toEqual([14, 11, 3]);
    // The second review counts 13 issues: F2-3 reopened as F3-1, so one of its six accepted limitations repeats.
    expect([second.length, count(second, 'resolved')]).toEqual([14, 8]);
    expect(p.map.stressStats?.map((r) => r.stats.map((s) => s.value))).toEqual([
      ['3', '14', '11', '3'],
      ['3', '14', '8', '5'],
    ]);
  });

  test('has thirteen cards with short taglines and both reviews on the N1 card', () => {
    expect(p.policies.map((x) => x.id)).toEqual(Array.from({ length: 13 }, (_, i) => `N${i + 1}`));
    for (const x of p.policies) expect(x.tagline.length, x.id).toBeLessThanOrEqual(90);
    const n1 = p.debateFor('N1');
    expect(new Set(n1.map((d) => d.review))).toEqual(new Set([0, 1]));
  });

  test('questions follow walkthrough steps, and nine are flagged as not solved', () => {
    const qs = p.walkthrough.steps.flatMap((w) => w.questions ?? []);
    expect(qs).toHaveLength(59);
    for (const q of qs) expect(q.question).toMatch(/[?.]$/);
    expect(qs.filter((q) => q.unsolved).map((q) => q.question)).toEqual([
      'Won’t the market pull the social homes back out over time?',
      'Will hospitals and doctors accept public prices?',
      'Is a federal tax on land or wealth constitutional?',
      'Does it really balance, or only on paper?',
      'What if people cut work more than the central estimate?',
      'What if growth comes to depend on scarce resources, not on work?',
      'Why are 27.9 million adults paid less than the standard?',
      'What if AI takes the jobs?',
      'What stops a later Congress from repealing it?',
    ]);
    expect(JSON.stringify(p.walkthrough.steps) + JSON.stringify(p.sections) + JSON.stringify(p.timeline) + p.walkthrough.note).not.toMatch(/sceptic|skeptic/i);
  });

  describe('question charts', () => {
    const asked = p.walkthrough.steps.flatMap((w) => w.questions ?? []).filter((q) => q.chart);

    test('eighteen question cards carry a chart, each a different one', () => {
      expect(asked).toHaveLength(18);
      expect(new Set(asked.map((q) => q.chart)).size).toBe(18);
    });

    test.each(asked.map((q) => [q.chart!, q] as const))('%s resolves, names its source and fits its scale', (k, q) => {
      const c = p.charts[k];
      expect(c, k).toBeDefined();
      expect(c.title.length, k).toBeGreaterThan(10);
      expect(p.sources[c.source], `${k} source ${c.source}`).toBeDefined();
      expect(p.citedSources, k).toContain(c.source);
      // Only the small kinds belong on a card.
      expect(['bars', 'columns'], k).toContain(c.kind);
      if (c.kind === 'bars') {
        expect(c.unit, k).toBeTruthy();
        const tones = [...c.groups.flatMap((g) => g.rows.map((r) => r.tone)), ...(c.legend ?? []).map((l) => l.tone), c.marker?.tone];
        // Red is for what is unsolved, so only a red card's chart may use it.
        if (tones.includes('red')) expect(q.unsolved, `${k} uses red on a card that is not red`).toBe(true);
        for (const g of c.groups) {
          const [min, max] = [g.min ?? c.min ?? 0, g.max ?? c.max];
          for (const r of g.rows) {
            expect(r.display, `${k}: ${r.label}`).toBeTruthy();
            for (const v of Array.isArray(r.value) ? r.value : [r.value]) {
              expect(v, `${k}: ${r.label}`).toBeGreaterThanOrEqual(min);
              expect(v, `${k}: ${r.label}`).toBeLessThanOrEqual(max);
            }
          }
        }
      } else if (c.kind === 'columns') {
        expect(c.height ?? 260, `${k} is a small chart`).toBeLessThanOrEqual(220);
        for (const s of c.series) expect(Math.max(...s.values), k).toBeLessThanOrEqual(c.max);
      }
    });
  });

  test('never mentions another proposal', () => {
    const text = JSON.stringify(p.debate.plain) + allRich().join(' ') + JSON.stringify(p.policies) + JSON.stringify(p.actors) + JSON.stringify(p.flowNotes);
    expect(text).not.toMatch(/abundance|earlier proposal|other proposal|alternative proposal|previous proposal/i);
  });
});

/** The page must make sense to a reader who skips the map and its dialogs: the steps, their questions and the timeline. */
describe('the walkthrough without the map', () => {
  const steps = dignityPage.walkthrough.steps;
  const stepOf = (id: string) => steps.find((s) => s.id === id)!;
  const questionsOf = (id: string) => (stepOf(id).questions ?? []).map((q) => `${q.question} ${q.verdict} ${q.answer}`).join('\n');

  test('every one of the thirteen parts is explained in some step', () => {
    const named = new Set(steps.flatMap((s) => s.policies));
    for (const x of dignityPage.policies) expect(named.has(x.id), `${x.id} ${x.name}`).toBe(true);
    // The parts that used to appear only in dialogs now have a step that explains them in its own text.
    expect(stepOf('delivery').body).toMatch(/withholding code/);
    expect(stepOf('delivery').body).toMatch(/federal right/);
    expect(stepOf('delivery').body).toMatch(/only a named official can cut or stop one/);
    expect(stepOf('care').body).toMatch(/\$30 a month/);
    expect(stepOf('corps').body).toMatch(/within 60 days/);
    expect(stepOf('when').timeline).toBe(true);
  });

  test('the timeline lists every phase, the remaining steps and the shortfall rule', () => {
    const { phases, rules } = dignityPage.timeline;
    expect(phases.map((ph) => ph.when)).toEqual(['Years 0–2', 'Year 2', 'Year 4', 'Year 8', 'Year 15', 'When funded']);
    expect(phases.filter((ph) => ph.pending).map((ph) => ph.title)).toEqual(['The three remaining steps']);
    const remaining = phases.at(-1)!.starts.join(' ');
    expect(remaining).toMatch(/work allowance.*age 60.*every adult/);
    expect(remaining).toMatch(/certifies/);
    expect(rules.items.join(' ')).toMatch(/shortfallRule/);
    expect(rules.items.join(' ')).toMatch(/below 2% of GDP/);
  });

  test('private record holders answer software on the dates in N2', () => {
    const { phases } = dignityPage.timeline;
    const startsIn = (when: string) => phases.find((ph) => ph.when === when)!.starts.join(' ');
    expect(stepOf('delivery').body).toMatch(/large employers answer pay checks by year 4 and other employers above a set size by year 8/);
    expect(startsIn('Year 4')).toMatch(/Payroll providers and large employers/);
    expect(startsIn('Year 8')).toMatch(/Other employers above the size set in law/);
  });

  test('every limitation in section 7 of the proposal has a question card after the step it concerns', () => {
    const limits: [string, RegExp][] = [
      ['when', /27\.9 million adults/],
      ['balance', /cut work more than the central estimate/],
      ['taxes', /no official score/],
      ['taxes', /constitutional/],
      ['taxes', /wipe out homeowners/],
      ['balance', /\+0\.06% of GDP/],
      ['taxes', /Has the US ever taxed this much/],
      ['when', /repealing it/],
      ['balance', /scarce resources/],
      ['slums', /pull the social homes back out/],
      ['health', /accept public prices/],
      ['health', /20% less than scored/],
      ['build', /add nine million homes/],
      ['home', /move out and live alone/],
      ['home', /force people out of their home/],
      ['home', /run the housing guarantee/],
      ['care', /0\.8 million more child-care jobs/],
      ['build', /short of workers/],
      ['when', /AI takes the jobs/],
      ['delivery', /60 Senate votes/],
      ['delivery', /automated checks wrongly cut people off/],
      ['when', /shock mode, the shortfall rule and the move to master leases/],
    ];
    for (const [step, pattern] of limits) expect(questionsOf(step), `${pattern} after ${step}`).toMatch(pattern);
  });

  test('the walkthrough explains how to read it and fits a phone-sized pager', () => {
    expect(dignityPage.walkthrough.note).toMatch(/thirteen parts/);
    expect(dignityPage.walkthrough.note).toMatch(/red card/);
    // The dot pager gives each step a 24px button inside 8px of padding a side; it must fit 390px with a 16px gutter.
    expect(steps.length * 24 + 16).toBeLessThanOrEqual(390 - 2 * 16);
  });
});
