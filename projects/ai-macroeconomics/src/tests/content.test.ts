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

  test('questions follow walkthrough steps, and eight are flagged as not solved', () => {
    const qs = p.walkthrough.steps.flatMap((w) => w.questions ?? []);
    expect(qs).toHaveLength(32);
    for (const q of qs) expect(q.question).toMatch(/[?.]$/);
    expect(qs.filter((q) => q.unsolved).map((q) => q.question)).toEqual([
      'Won’t the market pull the social homes back out over time?',
      'Will hospitals and doctors accept public prices?',
      'What if AI takes the jobs?',
      'What if growth comes to depend on scarce resources, not on work?',
      'Does it really balance, or only on paper?',
      'What if people cut work more than the central estimate?',
      'Is a federal tax on land or wealth constitutional?',
      'What stops a later Congress from repealing it?',
    ]);
    expect(JSON.stringify(p.walkthrough.steps) + JSON.stringify(p.sections)).not.toMatch(/sceptic|skeptic/i);
  });

  test('never mentions another proposal', () => {
    const text = JSON.stringify(p.debate.plain) + allRich().join(' ') + JSON.stringify(p.policies) + JSON.stringify(p.actors) + JSON.stringify(p.flowNotes);
    expect(text).not.toMatch(/abundance|earlier proposal|other proposal|alternative proposal|previous proposal/i);
  });
});
