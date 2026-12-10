// Prints what the agents of one Claude Code session cost, for the feedback report.
//
//   node process/tools/agent-cost.mjs               every agent of the newest session of this repo
//   node process/tools/agent-cost.mjs L-i1          only the agents whose description contains "L-i1"
//   node process/tools/agent-cost.mjs --session cf48   the session whose id starts with "cf48"
//
// The numbers come from the transcripts that Claude Code writes to ~/.claude/projects.
// Each request sends the whole context of its agent again, so the cost of an agent is
// about its requests times its context. The size of the last context alone says little.
//
// "Late" counts the follow-up messages that came after the cache of the agent was gone.
// Each one writes the whole context again, at 25 times the price of a read.
//
// The prices are dollars for a million tokens. Update them when the price list changes.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PRICE = {
  'claude-haiku-5-5': { in: 0.1, out: 0.5, read: 0.01, write5m: 0.125, write1h: 0.2 },
  'claude-sonnet-5-5': { in: 2, out: 10, read: 0.1, write5m: 2.5, write1h: 4 },
  'claude-opus-5-5': { in: 4, out: 20, read: 0.2, write5m: 5, write1h: 8 },
  'claude-fable-5-2': { in: 8, out: 40, read: 0.2, write5m: 10, write1h: 16 },
};

const args = process.argv.slice(2);
const sessionFlag = args.indexOf('--session');
const sessionPrefix = sessionFlag >= 0 ? (args[sessionFlag + 1] ?? '') : '';
const filter = args.filter((_, i) => sessionFlag < 0 || (i !== sessionFlag && i !== sessionFlag + 1))[0] ?? '';

const repoRoot = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const projectDir = join(homedir(), '.claude', 'projects', repoRoot.replace(/[^a-zA-Z0-9]/g, '-'));
if (!existsSync(projectDir)) {
  console.error(`No transcripts for this repo: ${projectDir}`);
  process.exit(1);
}

const sessions = readdirSync(projectDir)
  .filter((name) => name.endsWith('.jsonl') && name.startsWith(sessionPrefix))
  .map((name) => ({ name, time: statSync(join(projectDir, name)).mtimeMs }))
  .sort((a, b) => b.time - a.time);
if (sessions.length === 0) {
  console.error(`No session starts with "${sessionPrefix}".`);
  process.exit(1);
}
const sessionId = basename(sessions[0].name, '.jsonl');

/** Reads one transcript and adds up its requests. A request can appear on several lines, so each id counts once. */
function readTranscript(file) {
  const requests = new Map();
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line) continue;
    let record;
    try {
      record = JSON.parse(line);
    } catch {
      continue;
    }
    const usage = record.message?.usage;
    if (record.type !== 'assistant' || !usage || !PRICE[record.message.model]) continue;
    const request = {
      time: record.timestamp,
      model: record.message.model,
      effort: record.effort ?? '',
      in: usage.input_tokens ?? 0,
      out: usage.output_tokens ?? 0,
      read: usage.cache_read_input_tokens ?? 0,
      write5m: usage.cache_creation?.ephemeral_5m_input_tokens ?? 0,
      write1h: usage.cache_creation?.ephemeral_1h_input_tokens ?? 0,
    };
    const id = record.message.id ?? record.uuid;
    const before = requests.get(id);
    if (!before || before.out <= request.out) requests.set(id, request);
  }
  const list = [...requests.values()].sort((a, b) => a.time.localeCompare(b.time));
  const total = { requests: list.length, cost: 0, context: 0, late: 0, model: '', effort: '', start: list[0]?.time ?? '' };
  let contextBefore = 0;
  for (const r of list) {
    const p = PRICE[r.model];
    total.cost += (r.in * p.in + r.out * p.out + r.read * p.read + r.write5m * p.write5m + r.write1h * p.write1h) / 1e6;
    const context = r.in + r.read + r.write5m + r.write1h;
    const written = r.write5m + r.write1h;
    if (contextBefore > 20000 && r.read < contextBefore / 2 && written > contextBefore / 2) total.late += 1;
    total.context = Math.max(total.context, context);
    total.model = r.model.replace('claude-', '');
    total.effort = r.effort;
    contextBefore = context;
  }
  return total;
}

const rows = [];
const agentDir = join(projectDir, sessionId, 'subagents');
if (existsSync(agentDir)) {
  for (const name of readdirSync(agentDir)) {
    if (!name.endsWith('.jsonl')) continue;
    let meta = {};
    try {
      meta = JSON.parse(readFileSync(join(agentDir, name.replace('.jsonl', '.meta.json')), 'utf8'));
    } catch {
      // An agent without a meta file still counts.
    }
    const total = readTranscript(join(agentDir, name));
    if (total.requests === 0) continue;
    rows.push({ ...total, description: meta.description ?? name, type: meta.agentType ?? '' });
  }
}
rows.sort((a, b) => a.start.localeCompare(b.start));
const shown = rows.filter((row) => row.description.toLowerCase().includes(filter.toLowerCase()));

const dollars = (n) => `$${n.toFixed(2)}`;
console.log(`Session ${sessionId}${filter ? `, agents with "${filter}"` : ''}\n`);
console.log('| Agent | Type | Model | Effort | Requests | Largest context | Late | Cost |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- |');
const byModel = {};
for (const row of shown) {
  console.log(
    `| ${row.description} | ${row.type} | ${row.model} | ${row.effort} | ${row.requests} | ${Math.round(row.context / 1000)}K | ${row.late} | ${dollars(row.cost)} |`,
  );
  const sum = (byModel[row.model] ??= { agents: 0, cost: 0, late: 0 });
  sum.agents += 1;
  sum.cost += row.cost;
  sum.late += row.late;
}
console.log('\n| Model | Agents | Late follow-ups | Cost |');
console.log('| --- | --- | --- | --- |');
for (const [model, sum] of Object.entries(byModel).sort()) {
  console.log(`| ${model} | ${sum.agents} | ${sum.late} | ${dollars(sum.cost)} |`);
}
const main = readTranscript(join(projectDir, `${sessionId}.jsonl`));
console.log(`\nThe main thread of the whole session: ${main.model}, ${main.requests} requests, ${dollars(main.cost)}.`);
