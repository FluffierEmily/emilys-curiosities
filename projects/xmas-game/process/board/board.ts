// The plan board: pages of the dev server. The home page draws the roadmap, with one node
// for each milestone and a short description. A click opens the milestone: its plans, one
// for each iteration, each with its task graph and the state of each task. The board reads the files in
// `process/` and `state.json` next to this file, and the dev server reloads the page when
// one of them changes. Not part of the build.
import design from '../../GAME_DESIGN.md?raw';
import roadmap from '../roadmap.md?raw';
import status from '../status.md?raw';
import state from './state.json';

type TaskState = 'done' | 'running' | 'waiting' | 'failed';

interface GraphNode {
  id: string;
  label: string;
}

interface Edge {
  from: string;
  to: string;
  label: string;
}

interface Graph {
  nodes: GraphNode[];
  edges: Edge[];
}

interface Plan extends Graph {
  name: string;
  title: string;
  scope: string;
  /** The header of the task table, and its rows by task id. */
  columns: string[];
  tasks: Map<string, string[]>;
}

/** One row of the history in the status file. */
interface Iteration {
  milestone: string;
  iteration: string;
  result: string;
  plan: string;
}

interface Milestone {
  id: string;
  name: string;
  scope: string;
}

/** What a node of a drawn graph shows. */
interface NodeView {
  /** The lines of the name, and the smaller lines under it. */
  lines: string[];
  small: string[];
  state: TaskState;
  note: string;
  /** Attributes of the node, such as the page that a click opens. */
  attrs: string;
}

const files = import.meta.glob<string>('../plans/*.md', { query: '?raw', import: 'default', eager: true });
const board = state as {
  /** The plans in progress. */
  current: string[];
  /** The state of each task of a plan in progress. */
  tasks: Record<string, Record<string, TaskState>>;
  /** Work of a milestone that no plan covers yet. A milestone with no plan needs no entry. */
  left: Record<string, string[]>;
};

const GAP_X = 24;
const GAP_Y = 44;
const LINE_H = 17;
const SMALL_H = 15;

const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

/** The rows of the first table under `heading` whose header starts with `first`. */
function table(lines: string[], heading: string, first: string): string[][] {
  const from = lines.findIndex((l) => l.startsWith(heading));
  const head = lines.findIndex((l, i) => i > from && new RegExp(String.raw`^\|\s*${first}\s*\|`).test(l));
  const rows: string[][] = [];
  if (from < 0 || head < 0) return rows;
  rows.push(cells(lines[head]!));
  for (let i = head + 2; i < lines.length && lines[i]!.startsWith('|'); i++) rows.push(cells(lines[i]!));
  return rows;
}

/** The first Mermaid flowchart of a file: its nodes in the order in which they appear, and its arrows. */
function parseGraph(lines: string[]): Graph {
  const nodes = new Map<string, GraphNode>();
  const edges: Edge[] = [];
  const start = lines.findIndex((l) => l.trim() === '```mermaid');
  const end = lines.findIndex((l, i) => i > start && l.trim() === '```');
  const side = String.raw`(\w+)(?:\(\[(.+?)\]\)|\[(.+?)\]|\{(.+?)\})?`;
  const arrow = new RegExp(String.raw`^\s*${side}\s*-->\s*(?:\|(.+?)\|\s*)?${side}\s*$`);
  const see = (id: string, label: string | undefined) => {
    const known = nodes.get(id);
    if (!known) nodes.set(id, { id, label: label ?? id });
    else if (label) known.label = label;
  };
  for (const line of start < 0 ? [] : lines.slice(start + 1, end)) {
    const m = arrow.exec(line);
    if (!m) continue;
    see(m[1]!, m[2] ?? m[3] ?? m[4]);
    see(m[6]!, m[7] ?? m[8] ?? m[9]);
    edges.push({ from: m[1]!, to: m[6]!, label: m[5] ?? '' });
  }
  return { nodes: [...nodes.values()], edges };
}

/** How many arrows lie on the longest way from a start node to each node. */
function layers(graph: Graph): Map<string, number> {
  const layer = new Map<string, number>();
  const depth = (id: string, seen: string[] = []): number => {
    if (layer.has(id)) return layer.get(id)!;
    const before = graph.edges.filter((e) => e.to === id && !seen.includes(e.from));
    const d = before.length === 0 ? 0 : 1 + Math.max(...before.map((e) => depth(e.from, [...seen, id])));
    layer.set(id, d);
    return d;
  };
  graph.nodes.forEach((n) => depth(n.id));
  return layer;
}

function parsePlan(name: string, text: string): Plan {
  const lines = text.split(/\r?\n/);
  const title = (lines.find((l) => l.startsWith('# ')) ?? name).slice(2);
  const scope = (lines.find((l) => l.startsWith('- **Scope.**')) ?? '').replace('- **Scope.**', '').trim();
  const [columns = [], ...rows] = table(lines, '## Tasks', 'Id');
  return { name, title, scope, ...parseGraph(lines), columns, tasks: new Map(rows.map((r) => [r[0]!, r])) };
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}

/** The inline Markdown that the plans use: code, bold, and links, which show as their text. */
function inline(text: string): string {
  return escapeHtml(text)
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

/** Plain text for the SVG: the Markdown marks are left out. */
function plain(text: string): string {
  return text.replace(/\[(.+?)\]\(.+?\)/g, '$1').replace(/[`*]/g, '');
}

function wrap(text: string, width: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line !== '' && line.length + 1 + word.length > width) {
      out.push(line);
      line = word;
    } else line = line === '' ? word : `${line} ${word}`;
  }
  if (line !== '') out.push(line);
  return out;
}

const plans = new Map<string, Plan>();
for (const [path, text] of Object.entries(files)) {
  const name = path.slice(path.lastIndexOf('/') + 1, -3);
  plans.set(name, parsePlan(name, text));
}

const history: Iteration[] = table(status.split(/\r?\n/), '## History', 'Milestone')
  .slice(1)
  .map((r) => ({ milestone: r[0]!, iteration: r[1]!, result: r[3]!, plan: /plans\/(.+?)\.md/.exec(r[5] ?? '')?.[1] ?? '' }));

function stateOf(plan: Plan, id: string): TaskState {
  const known = board.tasks[plan.name];
  // A plan with no entry belongs to an iteration that is over.
  return known ? (known[id] ?? 'waiting') : 'done';
}

/**
 * A graph as SVG, in layers: each node sits one layer under the lowest node before it.
 * With `columns`, a node keeps the column of its place in the layer, and an arrow that
 * comes from another column runs down beside the nodes. Without it, each layer is centered.
 */
function drawGraph(graph: Graph, nodeW: number, columns: boolean, name: string, view: (n: GraphNode) => NodeView): string {
  const layer = layers(graph);
  const rows: GraphNode[][] = [];
  for (const n of graph.nodes) (rows[layer.get(n.id)!] ??= []).push(n);
  const width = Math.max(...rows.map((r) => r.length)) * (nodeW + GAP_X) - GAP_X;
  const box = new Map<string, { x: number; y: number; h: number; view: NodeView }>();
  let y = 0;
  for (const row of rows) {
    const views = row.map(view);
    const h = Math.max(...views.map((v) => v.lines.length * LINE_H + v.small.length * SMALL_H)) + LINE_H + 18;
    const left = columns ? 0 : (width - (row.length * (nodeW + GAP_X) - GAP_X)) / 2;
    row.forEach((n, i) => box.set(n.id, { x: left + i * (nodeW + GAP_X), y, h, view: views[i]! }));
    y += h + GAP_Y;
  }
  const height = y - GAP_Y;

  const edges = graph.edges.map((e) => {
    const a = box.get(e.from)!;
    const b = box.get(e.to)!;
    const x1 = a.x + nodeW / 2;
    const y1 = a.y + a.h;
    // An arrow from another column ends right of the middle, clear of the arrow from above.
    const x2 = b.x + nodeW / 2 + (columns && a.x !== b.x ? nodeW / 4 : 0);
    const y2 = b.y - 7;
    // Straight down to the gap above the target, then a curve into it.
    const bend = Math.max(y1, b.y - GAP_Y);
    const mid = (bend + y2) / 2;
    const label = e.label
      ? `<text class="edge-label" x="${(x1 + x2) / 2 + 6}" y="${mid + 4}">${escapeHtml(e.label)}</text>`
      : '';
    return `<path class="edge" marker-end="url(#tip)" d="M${x1} ${y1} L${x1} ${bend} C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}"/>${label}`;
  });

  const nodes = graph.nodes.map((n) => {
    const b = box.get(n.id)!;
    const v = b.view;
    const cx = b.x + nodeW / 2;
    const bold = v.small.length > 0 ? ' class="name"' : '';
    const text =
      v.lines.map((l, i) => `<text${bold} x="${cx}" y="${b.y + 22 + i * LINE_H}" text-anchor="middle">${escapeHtml(l)}</text>`).join('') +
      v.small
        .map((l, i) => `<text class="small" x="${cx}" y="${b.y + 22 + v.lines.length * LINE_H + i * SMALL_H}" text-anchor="middle">${escapeHtml(l)}</text>`)
        .join('');
    return (
      `<g class="node ${v.state}" tabindex="0" role="button" ${v.attrs}>` +
      `<rect x="${b.x}" y="${b.y}" width="${nodeW}" height="${b.h}" rx="8"/>${text}` +
      `<text class="state" x="${cx}" y="${b.y + b.h - 9}" text-anchor="middle">${v.note}</text></g>`
    );
  });

  return (
    `<svg viewBox="-2 -2 ${width + 4} ${height + 4}" width="${width + 4}" role="img" aria-label="${escapeHtml(name)}">` +
    `<defs><marker id="tip" viewBox="0 0 8 8" refX="1" refY="4" markerWidth="8" markerHeight="8" orient="auto">` +
    `<path d="M0 0 L8 4 L0 8 z" fill="var(--line)"/></marker></defs>${edges.join('')}${nodes.join('')}</svg>`
  );
}

const roadmapLines = roadmap.split(/\r?\n/);
const milestones = new Map<string, Milestone>(
  table(roadmapLines, '## Milestones', 'Id')
    .slice(1)
    .map((r) => [r[0]!, { id: r[0]!, name: r[1]!, scope: r[2]! }]),
);

/** A milestone is done when its last iteration closed it, and in progress while it has a plan. */
function milestoneState(id: string): { state: TaskState; note: string } {
  if (board.current.some((name) => name.split('-i')[0] === id)) return { state: 'running', note: 'in progress' };
  const last = history.filter((h) => h.milestone === id).at(-1);
  if (!last) return { state: 'waiting', note: 'not planned' };
  return /closed/i.test(last.result) ? { state: 'done', note: 'done' } : { state: 'running', note: 'in progress' };
}

/** The home page: the graph of the roadmap, with one node for each milestone. */
function drawOverview(): string {
  const graph = parseGraph(roadmapLines);
  const states = graph.nodes.map((n) => milestoneState(n.id).state);
  const count = (s: TaskState) => states.filter((x) => x === s).length;
  const deadline = /\*\*Deadline:\*\*\s*(.+?)\.?\s*$/m.exec(design)?.[1] ?? '';
  const summary =
    `${count('done')} milestones done, ${count('running')} in progress, ${count('waiting')} not planned.` +
    (deadline ? ` Deadline: ${escapeHtml(deadline)}.` : '');
  const svg = drawGraph(graph, 300, true, 'Roadmap', (n) => {
    const m = milestones.get(n.id);
    return {
      lines: wrap(m ? `${m.id} ${m.name}` : n.label, 36),
      // A pointer to another section of the roadmap is left out.
      small: wrap(plain(m?.scope ?? '').replace(/\s*See ".+$/, ''), 46),
      ...milestoneState(n.id),
      attrs: `data-open="${n.id}"`,
    };
  });
  return `<p>${summary}</p>${svg}`;
}

/** The task graph of one plan, under its title and its result. */
function drawPlan(plan: Plan): string {
  const result = history.find((h) => h.plan === plan.name)?.result ?? 'In progress';
  const svg = drawGraph(plan, 210, false, `Task graph of ${plan.title}`, (n) => {
    const s = stateOf(plan, n.id);
    return { lines: wrap(n.label, 28), small: [], state: s, note: s, attrs: `data-plan="${plan.name}" data-id="${n.id}"` };
  });
  return `<section><h2>${escapeHtml(plan.title)}</h2><p>${inline(result)}</p><p>${inline(plan.scope)}</p>${svg}</section>`;
}

/** The page of one milestone: what is left to plan, and its plans, the newest first. */
function drawMilestone(m: Milestone): string {
  const names = [
    ...history.filter((h) => h.milestone === m.id).map((h) => h.plan),
    ...board.current.filter((name) => name.split('-i')[0] === m.id),
  ];
  const left = board.left[m.id] ?? [];
  const todo =
    names.length === 0
      ? '<p>No plan yet.</p>'
      : left.length > 0
        ? `<h2>Left to plan</h2><ul class="left">${left.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`
        : '';
  const drawn = names
    .reverse()
    .map((name) => plans.get(name))
    .filter((p) => p !== undefined)
    .map(drawPlan);
  return `<p>${inline(m.scope)}</p>${todo}${drawn.join('')}`;
}

const host = document.querySelector<HTMLDivElement>('#page')!;
const heading = document.querySelector<HTMLHeadingElement>('h1')!;
const back = document.querySelector<HTMLAnchorElement>('#back')!;
const detail = document.querySelector<HTMLDivElement>('#detail')!;

/** The address after `#` names a milestone. With no name, the home page shows. */
function show(): void {
  const m = milestones.get(decodeURIComponent(location.hash.slice(1)));
  detail.hidden = true;
  back.hidden = !m;
  heading.textContent = m ? `${m.id} ${m.name}` : 'Plan board';
  host.innerHTML = m ? drawMilestone(m) : drawOverview();
  window.scrollTo(0, 0);
}

/** The row of the task table for a node, in a sheet beside the node. */
function open(node: SVGGElement): void {
  const plan = plans.get(node.dataset.plan!)!;
  const id = node.dataset.id!;
  const row = plan.tasks.get(id);
  const label = plan.nodes.find((n) => n.id === id)!.label;
  const fields = row
    ? plan.columns.map((c, i) => (i === 0 ? '' : `<dt>${escapeHtml(c)}</dt><dd>${inline(row[i] ?? '')}</dd>`)).join('')
    : '';
  detail.innerHTML = `<h3>${escapeHtml(label)}</h3><dl>${fields}</dl>`;
  detail.hidden = false;
  // On a wide screen the sheet sits right of the node, or left of it when the right has no room.
  const r = node.getBoundingClientRect();
  const left = r.right + 12 + 320 <= window.innerWidth ? r.right + 12 : Math.max(8, r.left - 332);
  detail.style.left = `${left + window.scrollX}px`;
  detail.style.top = `${r.top + window.scrollY}px`;
}

/** A node of the roadmap opens its milestone. A task opens its row of the task table. */
function press(node: SVGGElement): void {
  if (node.dataset.open) location.hash = node.dataset.open;
  else open(node);
}

document.addEventListener('click', (e) => {
  const node = (e.target as Element).closest<SVGGElement>('.node');
  if (node) press(node);
  else if (!detail.contains(e.target as Node)) detail.hidden = true;
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') detail.hidden = true;
  const node = (e.target as Element).closest<SVGGElement>('.node');
  if (node && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    press(node);
  }
});
window.addEventListener('hashchange', show);
show();
