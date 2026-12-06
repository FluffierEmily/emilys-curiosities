// @vitest-environment node
// Every GitHub URL the page can render, checked for validity.
//
// Offline (always): each URL has the one allowed shape, names this repository (the `origin` remote) and the ref the
// page was built for (__SOURCE_REF__), points at a file that exists and is tracked by git, and cites lines inside it.
// content.test.ts and figures.test.ts check what the lines say (the right heading, the right anchor); this file checks
// that the link itself works.
//
// Online (when CI is set, with CHECK_GITHUB_LINKS=1, or through `pnpm test:links`): each file is fetched once as
// GitHub serves it at the ref, and the cited lines must be the same as in the local file, so a link opens exactly the
// text the page was built from. Locally the ref is `main` unless SOURCE_REF names another (see vite.config.ts):
//   SOURCE_REF=<pushed sha or branch> pnpm test:links
// In GitHub Actions the ref is GITHUB_SHA, the commit being built.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { dignityPage } from '../dignity/index';

/** One place a GitHub URL appears: its path in the page object, e.g. `sources.proposalN1.url`. */
type Found = { at: string; url: string };

/** Anything that mentions github.com or githubusercontent.com, up to a space, quote or bracket. */
const GITHUB = /[^\s"'`<>()[\]{}]*github(?:usercontent)?\.com[^\s"'`<>()[\]{}]*/gi;

/** Walks every string in `value` (arrays, objects, rich text; not functions) and records each GitHub URL it holds. */
function collectGithubUrls(value: unknown, at = '', out: Found[] = [], path = new Set<object>()): Found[] {
  if (typeof value === 'string') {
    for (const m of value.matchAll(GITHUB)) out.push({ at: at || '(root)', url: m[0].replace(/[.,;:!?]+$/, '') });
    return out;
  }
  if (!value || typeof value !== 'object' || path.has(value)) return out;
  path.add(value);
  for (const [k, v] of Object.entries(value)) collectGithubUrls(v, Array.isArray(value) ? `${at}[${k}]` : at ? `${at}.${k}` : k, out, path);
  path.delete(value);
  return out;
}

const git = (...args: string[]) => execFileSync('git', args, { cwd: __dirname, encoding: 'utf8' }).trim();
const ROOT = git('rev-parse', '--show-toplevel');
const ORIGIN = git('remote', 'get-url', 'origin').match(/github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?\/?$/);
const [OWNER, REPO] = ORIGIN ? [ORIGIN[1], ORIGIN[2]] : ['?', '?'];
const REF = __SOURCE_REF__;

/** A file's lines as GitHub numbers them: no line after a final newline; CRLF and LF alike. */
const linesOf = (text: string) => text.replace(/\r?\n$/, '').split(/\r?\n/);

const local = new Map<string, string[] | null>();
const localLines = (path: string) => {
  if (!local.has(path)) {
    const file = resolve(ROOT, path);
    local.set(path, existsSync(file) ? linesOf(readFileSync(file, 'utf8')) : null);
  }
  return local.get(path)!;
};

/** `https://github.com/<owner>/<repo>/blob/<ref>/<path>[?plain=1]#L<a>[-L<b>]`. The ref may contain slashes. */
const SHAPE = /^https:\/\/github\.com\/([^/?#]+)\/([^/?#]+)\/blob\/([^?#]+?)(\?plain=1)?#L(\d+)(?:-L(\d+))?$/;

type Link = { url: string; at: string[]; owner: string; repo: string; ref: string; path: string; plain: boolean; start: number; end: number };

/** Parses a URL, or says what is wrong with its shape. */
function parse(url: string): Link | string {
  const m = url.match(SHAPE);
  if (!m) return `is not a line link of the form https://github.com/<owner>/<repo>/blob/<ref>/<path>?plain=1#L<a>-L<b>`;
  const [, owner, repo, rest, plain, a, b] = m;
  if (!rest.startsWith(`${REF}/`)) return `does not open the ref the page was built for (${REF}): blob/${rest}`;
  const start = Number(a);
  return { url, at: [], owner, repo, ref: REF, path: decodeURIComponent(rest.slice(REF.length + 1)), plain: !!plain, start, end: b ? Number(b) : start };
}

// ---------- The links the page can render ----------

const found = collectGithubUrls(dignityPage);
const byUrl = new Map<string, string[]>();
for (const f of found) byUrl.set(f.url, [...(byUrl.get(f.url) ?? []), f.at]);
const urls = [...byUrl].map(([url, at]) => ({ url, at, name: at.length > 1 ? `${at[0]} (+${at.length - 1} more)` : at[0] }));
const links = urls.flatMap(({ url, at }) => {
  const l = parse(url);
  return typeof l === 'string' ? [] : [{ ...l, at }];
});
const files = [...new Set(links.map((l) => l.path))].sort();
const tracked = new Set(files.length ? git('-C', ROOT, 'ls-files', '--', ...files).split('\n') : []);

const count = (keys: string[]) =>
  Object.entries(keys.reduce<Record<string, number>>((n, k) => ({ ...n, [k]: (n[k] ?? 0) + 1 }), {}))
    .map(([k, n]) => `${n} ${k}`)
    .join(', ');
const KINDS = count(found.map((f) => f.at.split(/[.[]/)[0]));
const where = (l: { at: string[] }) => l.at.join(', ');

describe(`GitHub links: ${found.length} on the page (${KINDS}), ${urls.length} distinct, to ${files.length} files at ${REF}`, () => {
  test('the collector reaches every field and every string', () => {
    const u = 'https://github.com/o/r/blob/main/a.md?plain=1#L1-L2';
    const planted = { a: [{ b: { url: u } }], rich: `see [it](${u}). Or ${u}, and raw https://raw.githubusercontent.com/o/r/main/a.md`, f: () => u };
    expect(collectGithubUrls(planted)).toEqual([
      { at: 'a[0].b.url', url: u },
      { at: 'rich', url: u },
      { at: 'rich', url: u },
      { at: 'rich', url: 'https://raw.githubusercontent.com/o/r/main/a.md' },
    ]);
  });

  test('there are links to check, from sources and from the cost model', () => {
    expect(found.length).toBeGreaterThan(60);
    expect(byUrl.get(dignityPage.sources.proposal.url)).toContain('sources.proposal.url');
    expect(Object.values(dignityPage.modelLines).every((s) => byUrl.has(s.url))).toBe(true);
  });

  test('the origin remote is this repository on GitHub', () => {
    expect(ORIGIN, `git remote get-url origin: ${git('remote', 'get-url', 'origin')}`).not.toBeNull();
  });

  test.each(urls)('$name', ({ url, at }) => {
    const l = parse(url);
    const say = `${at.join(', ')}: ${url}`;
    if (typeof l === 'string') expect.fail(`${say} ${l}`);
    expect(`${l.owner}/${l.repo}`, `${say} names another repository than origin`).toBe(`${OWNER}/${REPO}`);
    // GitHub renders Markdown, and a rendered file ignores #L: only ?plain=1 opens the lines.
    if (l.path.endsWith('.md')) expect(l.plain, `${say} links into Markdown without ?plain=1, so the lines are not shown`).toBe(true);
    const lines = localLines(l.path);
    if (!lines) expect.fail(`${say} names ${l.path}, which is not in the working tree`);
    expect(tracked.has(l.path), `${say} names ${l.path}, which git does not track, so GitHub cannot have it`).toBe(true);
    expect(l.start, `${say} starts before line 1`).toBeGreaterThanOrEqual(1);
    expect(l.start, `${say} ends before it starts`).toBeLessThanOrEqual(l.end);
    expect(l.end, `${say} runs past the end of ${l.path} (${lines.length} lines)`).toBeLessThanOrEqual(lines.length);
  });
});

// ---------- The same links as GitHub serves them ----------

const ONLINE = !!process.env.CI || process.env.CHECK_GITHUB_LINKS === '1' || process.env.npm_lifecycle_event === 'test:links';
const TOKEN = process.env.GITHUB_TOKEN;
const TIMEOUT_MS = 20_000;
const CONCURRENCY = 4;

type Served = { status: number; lines?: string[]; error?: string };
const served = new Map<string, Served>();

/** The file at `ref` as GitHub serves it: through the API when GITHUB_TOKEN is set (higher rate limit), else raw. */
async function fetchOnce(ref: string, path: string): Promise<Served> {
  const enc = (s: string) => s.split('/').map(encodeURIComponent).join('/');
  const [url, headers] = TOKEN
    ? [`https://api.github.com/repos/${OWNER}/${REPO}/contents/${enc(path)}?ref=${encodeURIComponent(ref)}`, { Accept: 'application/vnd.github.raw', Authorization: `Bearer ${TOKEN}` }]
    : [`https://raw.githubusercontent.com/${OWNER}/${REPO}/${enc(ref)}/${enc(path)}`, {}];
  const res = await fetch(url, { headers: { 'User-Agent': 'github-links-test', ...headers }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  return res.ok ? { status: res.status, lines: linesOf(await res.text()) } : { status: res.status, error: `${url}: HTTP ${res.status}` };
}

/** Retries a network error, a 429 or a 5xx twice; a 404 is an answer. */
async function fetchFile(ref: string, path: string): Promise<Served> {
  let last: Served = { status: 0 };
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      last = await fetchOnce(ref, path);
      if (last.status !== 429 && last.status < 500) return last;
    } catch (e) {
      last = { status: 0, error: `${path}: ${e instanceof Error ? e.message : String(e)}` };
    }
    if (attempt < 2) await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
  }
  return last;
}

if (ONLINE) {
  describe(`GitHub links, as GitHub serves them at ${REF}`, () => {
    beforeAll(async () => {
      const queue = [...files];
      const worker = async () => {
        for (let path = queue.shift(); path !== undefined; path = queue.shift()) served.set(path, await fetchFile(REF, path));
      };
      await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    }, Math.ceil(files.length / CONCURRENCY) * (3 * TIMEOUT_MS + 3000) + 10_000);

    test.each(files)('%s is served at the ref', (path) => {
      const s = served.get(path)!;
      const by = links.filter((l) => l.path === path).flatMap((l) => l.at);
      expect(s.status, `GitHub does not serve ${path} at ${REF} (${s.error}); cited by ${by.join(', ')}`).toBe(200);
    });

    test.each(links.map((l) => ({ ...l, name: l.at.length > 1 ? `${l.at[0]} (+${l.at.length - 1} more)` : l.at[0] })))('$name', (l) => {
      const say = `${where(l)}: ${l.url}`;
      const s = served.get(l.path)!;
      if (!s.lines) expect.fail(`${say}: GitHub does not serve ${l.path} at ${REF} (${s.error})`);
      expect(l.end, `${say} runs past the end of ${l.path} as GitHub serves it at ${REF} (${s.lines.length} lines)`).toBeLessThanOrEqual(s.lines.length);
      const mine = localLines(l.path)!.slice(l.start - 1, l.end);
      const theirs = s.lines.slice(l.start - 1, l.end);
      const i = mine.findIndex((line, k) => line !== theirs[k]);
      const cut = (t: string | undefined) => JSON.stringify(t === undefined ? t : t.length > 120 ? `${t.slice(0, 117)}...` : t);
      if (i >= 0)
        expect.fail(
          `${say}: line ${l.start + i} differs from the local file, so the link opens other text than the page was built from.\n` +
            `  local:          ${cut(mine[i])}\n  GitHub at ${REF}: ${cut(theirs[i])}`,
        );
    });
  });
} else {
  // One line in the report instead of a skipped test per link.
  test.skip(`GitHub links, as GitHub serves them at ${REF}: run with CI set, CHECK_GITHUB_LINKS=1 or \`pnpm test:links\``);
}
