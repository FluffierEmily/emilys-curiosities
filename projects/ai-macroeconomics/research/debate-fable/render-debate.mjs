// Combines debate/rounds/round-N-{critique,defense}.json into debate.json and debate-log.md.
// Run: node projects/ai-macroeconomics/research/debate-fable/render-debate.mjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const ROUNDS = join(DIR, "rounds");
// Optional config.json: { "model": "Claude Opus 5.5", "maxRounds": 3 }
const CONFIG = existsSync(join(DIR, "config.json")) ? JSON.parse(readFileSync(join(DIR, "config.json"), "utf8")) : {};
const MODEL = CONFIG.model ?? "Claude Opus 5.5";
const MAX_ROUNDS = CONFIG.maxRounds ?? 3;

const load = (name) => JSON.parse(readFileSync(join(ROUNDS, name), "utf8"));
const files = readdirSync(ROUNDS).filter((f) => /^round-\d+-(critique|defense)\.json$/.test(f));
const roundNums = [...new Set(files.map((f) => Number(f.match(/^round-(\d+)/)[1])))].sort((a, b) => a - b);

const exchanges = new Map(); // id -> exchange
const rounds = [];
for (const n of roundNums) {
  const critique = files.includes(`round-${n}-critique.json`) ? load(`round-${n}-critique.json`) : null;
  const defense = files.includes(`round-${n}-defense.json`) ? load(`round-${n}-defense.json`) : null;
  rounds.push({ round: n, newObjections: critique?.objections?.length ?? 0, verdicts: critique?.verdicts?.length ?? 0 });
  for (const v of critique?.verdicts ?? []) {
    const ex = exchanges.get(v.id);
    if (!ex) throw new Error(`Verdict for unknown id ${v.id} in round ${n}`);
    ex.verdict = { ...v, status: v.status ?? v.verdict, judgedInRound: n };
  }
  for (const o of critique?.objections ?? []) {
    exchanges.set(o.id, { round: n, objection: o, response: null, verdict: null });
  }
  for (const r of defense?.responses ?? []) {
    const ex = exchanges.get(r.id);
    if (!ex) throw new Error(`Response for unknown id ${r.id} in round ${n}`);
    ex.response = r;
  }
}

// Optional rounds/final-verdicts.json: the critic's verdicts on the last round's answers, with no new objections.
let hasFinal = false;
if (existsSync(join(ROUNDS, "final-verdicts.json"))) {
  hasFinal = true;
  for (const v of load("final-verdicts.json").verdicts ?? []) {
    const ex = exchanges.get(v.id);
    if (!ex) throw new Error(`Final verdict for unknown id ${v.id}`);
    ex.verdict = { ...v, status: v.status ?? v.verdict, judgedInRound: "final" };
  }
}

// An objection that was reopened takes its final status from the objection that reopened it.
const reopenedBy = new Map();
for (const ex of exchanges.values()) if (ex.objection.reopens) reopenedBy.set(ex.objection.reopens, ex.objection.id);
function finalStatus(id) {
  const ex = exchanges.get(id);
  if (ex.verdict?.status === "reopened" && reopenedBy.has(id)) return finalStatus(reopenedBy.get(id));
  return ex.verdict?.status ?? (ex.response ? "unjudged" : "unanswered");
}

const all = [...exchanges.values()].map((ex) => ({
  ...ex,
  reopenedAs: ex.verdict?.status === "reopened" ? (reopenedBy.get(ex.objection.id) ?? null) : null,
  finalStatus: finalStatus(ex.objection.id),
}));
// Distinct issues: a reopened objection and the one that reopened it count once.
const chainEnds = all.filter((ex) => !ex.reopenedAs);
writeFileSync(join(DIR, "debate.json"), JSON.stringify({ rounds, exchanges: all }, null, 2) + "\n");

const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n+/g, " ");
const statusLabel = {
  resolved: "Resolved",
  reopened: "Reopened",
  "accepted-limitation": "Accepted limitation",
  unjudged: "Not yet judged",
  unanswered: "Not answered",
};
const typeLabel = { fix: "Fix", rebuttal: "Rebuttal", concession: "Concession" };
// Evidence URLs that are not web links are relative to research/, one folder up from this log.
const href = (url) => (/^https?:/.test(url) ? url : `../${url}`);
const evidence = (list) =>
  list?.length ? list.map((e) => `  - ${e.claim}${e.url ? ` ([source](${href(e.url)}))` : ""}`).join("\n") + "\n" : "";

const counts = {};
for (const ex of chainEnds) counts[ex.finalStatus] = (counts[ex.finalStatus] ?? 0) + 1;
const last = rounds[rounds.length - 1];

let md = `# Stress test: counterarguments and answers

This log records an adversarial review of [the policy proposal](../policy-proposal.md). Two ${MODEL} agents took turns:

- **Critic:** raised the strongest counterarguments it could find, then judged each answer.
- **Defender:** answered each one with a fix to the proposal, a rebuttal, or an honest concession.

The loop ran for at most ${MAX_ROUNDS} rounds, stopping early if the critic found no new counterarguments.${hasFinal ? " After the last round's answers, the critic gave final verdicts without raising new counterarguments." : ""} Each round's raw data is in [\`rounds/\`](rounds/) and the combined data is in [\`debate.json\`](debate.json).

## Result

- **Rounds:** ${rounds.length}. The last round raised ${last.newObjections} new counterargument${last.newObjections === 1 ? "" : "s"}.
- **Counterarguments:** ${all.length} raised, covering ${chainEnds.length} distinct issues (${all.length - chainEnds.length} ${all.length - chainEnds.length === 1 ? "was" : "were"} reopened and raised again). Final status of each issue:
${Object.entries(counts)
  .map(([k, v]) => `- **${statusLabel[k]}:** ${v}`)
  .join("\n")}

| ID | Targets | Severity | Counterargument | Answer | Final status |
|---|---|---|---|---|---|
${all
  .map(
    (ex) =>
      `| [${ex.objection.id}](#${ex.objection.id.toLowerCase()}) | ${ex.objection.targets.join(", ")} | ${ex.objection.severity} | ${esc(ex.objection.title)} | ${ex.response ? `${typeLabel[ex.response.type]}: ${esc(ex.response.title)}` : "—"} | ${statusLabel[ex.finalStatus]}${ex.reopenedAs ? ` (via [${ex.reopenedAs}](#${ex.reopenedAs.toLowerCase()}))` : ""} |`,
  )
  .join("\n")}
`;

for (const n of roundNums) {
  const items = all.filter((ex) => ex.round === n);
  if (!items.length) continue;
  md += `\n## Round ${n}\n`;
  for (const ex of items) {
    const o = ex.objection;
    md += `\n### ${o.id}\n\n**${o.title}**\n\n`;
    md += `- **Targets:** ${o.targets.join(", ")} · **Severity:** ${o.severity}${o.reopens ? ` · **Reopens:** [${o.reopens}](#${o.reopens.toLowerCase()})` : ""}\n\n`;
    md += `**Counterargument.** ${o.argument}\n\n${evidence(o.evidence)}`;
    if (ex.response) {
      const r = ex.response;
      md += `\n**Answer (${typeLabel[r.type].toLowerCase()}): ${r.title}.** ${r.response}\n\n${evidence(r.evidence)}`;
      if (r.proposal_change) md += `\n- **Change to the proposal:** ${r.proposal_change}\n`;
    }
    if (ex.verdict) {
      md += `\n**Verdict (${ex.verdict.judgedInRound === "final" ? "final" : `round ${ex.verdict.judgedInRound}`}): ${statusLabel[ex.verdict.status]}.** ${ex.verdict.reason}\n`;
      if (ex.reopenedAs) md += `\n- **Raised again as:** [${ex.reopenedAs}](#${ex.reopenedAs.toLowerCase()})\n`;
    }
  }
}

writeFileSync(join(DIR, "debate-log.md"), md);
console.warn(`Rendered ${all.length} exchanges over ${rounds.length} rounds.`);
