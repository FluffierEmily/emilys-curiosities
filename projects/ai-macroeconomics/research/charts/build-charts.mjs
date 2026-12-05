// Builds the SVG charts for report.md and policy-proposal.md.
// Run: node projects/ai-macroeconomics/research/charts/build-charts.mjs
// Every figure is static, so each chart's data is also printed as a table in the report.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = dirname(fileURLToPath(import.meta.url));
const W = 720;
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Reference palette (dataviz skill). Slots 1-5 pass the adjacent-pair checks in both modes;
// slots 2-5 sit below 3:1 on the light surface, so every chart has value labels and a data table.
const STYLE = `
  .root { --surface:#ffffff; --ink:#191919; --ink2:#666666; --grid:#e7e7e7; --axis:#c2c2c2;
          --s1:#257de0; --s2:#f47230; --s3:#00b894; --s4:#f2a600; --s5:#ee7fac; }
  @media (prefers-color-scheme: dark) {
    .root { --surface:#191919; --ink:#efefef; --ink2:#9c9c9c; --grid:#303030; --axis:#474747;
            --s1:#338ced; --s2:#e76624; --s3:#00a888; --s4:#d28e05; --s5:#e24d8b; }
  }
  text { font-family:${FONT}; fill:var(--ink); }
  .title { font-size:17px; font-weight:600; }
  .sub, .tick, .note, .legend { fill:var(--ink2); }
  .sub { font-size:13px; } .tick { font-size:12px; } .note { font-size:11px; } .legend { font-size:12px; }
  .label { font-size:12px; } .value { font-size:12px; font-weight:600; }
  .grid { stroke:var(--grid); stroke-width:1; } .axis { stroke:var(--axis); stroke-width:1; }
  .line { fill:none; stroke-width:2.5; stroke-linejoin:round; stroke-linecap:round; }
  .ring { stroke:var(--surface); stroke-width:2; }
  .gap { stroke:var(--surface); stroke-width:2; }
`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const usd = (v) => `$${Math.round(v).toLocaleString("en-US")}`;
const usdK = (v) => (v === 0 ? "$0" : `$${Math.round(v / 1000)}k`);

function frame({ title, subtitle, note, height, body, desc }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}" width="${W}" height="${height}" role="img" aria-labelledby="t d" class="root">
<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>
<style>${STYLE}</style>
<rect width="${W}" height="${height}" fill="var(--surface)" rx="8"/>
<text class="title" x="24" y="34">${esc(title)}</text>
<text class="sub" x="24" y="56">${esc(subtitle)}</text>
${body}
${note
  .map((line, i) => `<text class="note" x="24" y="${height - 14 - (note.length - 1 - i) * 15}">${esc(line)}</text>`)
  .join("\n")}
</svg>
`;
}

function legendRow(items, y, kind = "box") {
  let out = "";
  let lx = 24;
  for (const item of items) {
    if (kind === "line") {
      out += `<line x1="${lx}" x2="${lx + 16}" y1="${y - 4}" y2="${y - 4}" stroke="${item.color}" stroke-width="3" stroke-linecap="round"${item.dash ? ` stroke-dasharray="${item.dash}"` : ""}/>`;
      out += `<text class="legend" x="${lx + 22}" y="${y}">${esc(item.label)}</text>`;
      lx += 34 + item.label.length * 6.4;
    } else {
      out += `<rect x="${lx}" y="${y - 10}" width="12" height="12" rx="3" fill="${item.color}"/><text class="legend" x="${lx + 18}" y="${y}">${esc(item.label)}</text>`;
      lx += 30 + item.label.length * 6.4;
    }
  }
  return out;
}

// Segment of a horizontal stack; only the last segment gets the 4px rounded data end.
function hseg(x0, x1, y, h, color, last) {
  if (!last) return `<rect x="${x0}" y="${y}" width="${Math.max(0, x1 - x0)}" height="${h}" fill="${color}" class="gap"/>`;
  const r = Math.min(4, Math.abs(x1 - x0));
  return `<path fill="${color}" class="gap" d="M${x0} ${y}H${x1 - r}Q${x1} ${y} ${x1} ${y + r}V${y + h - r}Q${x1} ${y + h} ${x1 - r} ${y + h}H${x0}Z"/>`;
}

function vseg(x, w, y0, y1, color, last) {
  if (!last) return `<rect x="${x}" y="${y1}" width="${w}" height="${Math.max(0, y0 - y1)}" fill="${color}" class="gap"/>`;
  const r = Math.min(4, y0 - y1);
  return `<path fill="${color}" class="gap" d="M${x} ${y0}V${y1 + r}Q${x} ${y1} ${x + r} ${y1}H${x + w - r}Q${x + w} ${y1} ${x + w} ${y1 + r}V${y0}Z"/>`;
}

// Horizontal stacked bars. rows: [{label, parts:[values], total label}], series: [{name, color}]
function hStackChart({ file, title, subtitle, note, rows, series, max, ticks, fmt, desc }) {
  const left = 230;
  const right = W - 90;
  const top = 100;
  const rowH = 30;
  const barH = 18;
  const height = top + rows.length * rowH + 30 + note.length * 15 + 20;
  const sx = (v) => left + (v / max) * (right - left);
  const plotBottom = top + rows.length * rowH;
  let body = legendRow(series.map((s) => ({ label: s.name, color: s.color })), 82);
  for (const t of ticks) {
    body += `<line class="grid" x1="${sx(t)}" x2="${sx(t)}" y1="${top - 6}" y2="${plotBottom}"/>`;
    body += `<text class="tick" x="${sx(t)}" y="${plotBottom + 18}" text-anchor="middle">${esc(fmt(t))}</text>`;
  }
  rows.forEach((row, i) => {
    const y = top + i * rowH + (rowH - barH) / 2 + (row.gapBefore ? 0 : 0);
    if (row.label) body += `<text class="label" x="${left - 12}" y="${y + barH / 2 + 4}" text-anchor="end">${esc(row.label)}</text>`;
    let acc = 0;
    const parts = row.parts.map((v, si) => ({ v, si })).filter((p) => p.v > 0);
    parts.forEach((p, k) => {
      body += hseg(sx(acc), sx(acc + p.v), y, barH, series[p.si].color, k === parts.length - 1);
      acc += p.v;
    });
    body += `<text class="value" x="${sx(acc) + 8}" y="${y + barH / 2 + 4}">${esc(row.valueLabel ?? fmt(acc))}</text>`;
  });
  body += `<line class="axis" x1="${sx(0)}" x2="${sx(0)}" y1="${top - 6}" y2="${plotBottom}"/>`;
  writeFileSync(join(OUT, file), frame({ title, subtitle, note, height, body, desc }));
}

// Vertical stacked columns with a total label on each column.
function vStackChart({ file, title, subtitle, note, groups, series, max, ticks, tickFmt, totalFmt, xTitle, bw = 56, totals, desc }) {
  const left = 64;
  const right = W - 24;
  const top = 108;
  const plotH = 250;
  const bottom = top + plotH;
  const height = bottom + 60 + note.length * 15 + 16;
  const sy = (v) => bottom - (v / max) * plotH;
  const slot = (right - left) / groups.length;
  let body = legendRow(series.map((s) => ({ label: s.name, color: s.color })), 82);
  for (const t of ticks) {
    body += `<line class="grid" x1="${left}" x2="${right}" y1="${sy(t)}" y2="${sy(t)}"/>`;
    body += `<text class="tick" x="${left - 8}" y="${sy(t) + 4}" text-anchor="end">${esc(tickFmt(t))}</text>`;
  }
  groups.forEach((g, gi) => {
    const cx = left + slot * gi + slot / 2;
    const x = cx - bw / 2;
    let acc = 0;
    const parts = series.map((s, si) => ({ v: s.values[gi], si })).filter((p) => p.v > 0);
    parts.forEach((p, k) => {
      body += vseg(x, bw, sy(acc), sy(acc + p.v), series[p.si].color, k === parts.length - 1);
      acc += p.v;
    });
    const tl = totals ? totals[gi] : totalFmt(acc);
    if (tl) body += `<text class="value" x="${cx}" y="${sy(acc) - 8}" text-anchor="middle">${esc(tl)}</text>`;
    const lines = String(g).split("\n");
    lines.forEach((ln, li) => {
      body += `<text class="tick" x="${cx}" y="${bottom + 18 + li * 14}" text-anchor="middle">${esc(ln)}</text>`;
    });
  });
  body += `<line class="axis" x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}"/>`;
  body += `<text class="tick" x="${(left + right) / 2}" y="${bottom + 50}" text-anchor="middle">${esc(xTitle)}</text>`;
  writeFileSync(join(OUT, file), frame({ title, subtitle, note, height, body, desc }));
}

// Piecewise-linear schedule chart. Each series has its own [x, y] points.
function scheduleChart({ file, title, subtitle, note, series, xMax, yMax, xTicks, yTicks, xTitle, markers, labels, desc }) {
  const left = 72;
  const right = W - 40;
  const top = 112;
  const plotH = 270;
  const bottom = top + plotH;
  const height = bottom + 56 + note.length * 15 + 16;
  const sx = (v) => left + (v / xMax) * (right - left);
  const sy = (v) => bottom - (v / yMax) * plotH;
  const half = Math.ceil(series.length / 2);
  let body = legendRow(series.slice(0, half).map((s) => ({ label: s.name, color: s.color, dash: s.dash })), 80, "line");
  body += legendRow(series.slice(half).map((s) => ({ label: s.name, color: s.color, dash: s.dash })), 98, "line");
  for (const t of yTicks) {
    body += `<line class="grid" x1="${left}" x2="${right}" y1="${sy(t)}" y2="${sy(t)}"/>`;
    body += `<text class="tick" x="${left - 8}" y="${sy(t) + 4}" text-anchor="end">${esc(usdK(t))}</text>`;
  }
  for (const t of xTicks) {
    body += `<text class="tick" x="${sx(t)}" y="${bottom + 18}" text-anchor="middle">${esc(usdK(t))}</text>`;
  }
  body += `<line class="axis" x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}"/>`;
  for (const m of markers) {
    body += `<line x1="${sx(m.x)}" x2="${sx(m.x)}" y1="${top}" y2="${bottom}" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    const ax = m.anchor === "end" ? sx(m.x) - 6 : sx(m.x) + 6;
    body += `<text class="label" x="${ax}" y="${top + 12 + (m.dy ?? 0)}"${m.anchor ? ` text-anchor="${m.anchor}"` : ""}>${esc(m.label)}</text>`;
  }
  for (const s of series) {
    const pts = s.points.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(" ");
    body += `<polyline class="line" stroke="${s.color}" points="${pts}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/>`;
  }
  for (const l of labels) {
    body += `<circle class="ring" cx="${sx(l.x)}" cy="${sy(l.y)}" r="4.5" fill="${l.color}"/>`;
    body += `<text class="value" x="${sx(l.x) + (l.dx ?? 10)}" y="${sy(l.y) + (l.dy ?? 4)}"${l.anchor ? ` text-anchor="${l.anchor}"` : ""}>${esc(l.text)}</text>`;
  }
  body += `<text class="tick" x="${(left + right) / 2}" y="${bottom + 40}" text-anchor="middle">${esc(xTitle)}</text>`;
  writeFileSync(join(OUT, file), frame({ title, subtitle, note, height, body, desc }));
}

// ---------------------------------------------------------------------------
// 1. Dignified budgets by household type: what is provided in kind, what cash must cover, and the floor.
// Budgets: report section 1.2 (after tax, national median, 2026 $); cash need: report section 1.4.
const HH = [
  { label: "Single adult", budget: 50857, cash: 22823, floor: 22800, adults: 22800 },
  { label: "Parent + child aged 4", budget: 79993, cash: 31254, floor: 31200, adults: 22800 },
  { label: "Couple", budget: 71919, cash: 34412, floor: 34400, adults: 34400 },
  { label: "Couple + children 4 and 8", budget: 121541, cash: 48669, floor: 48600, adults: 34400 },
];
// Children's amounts are paid in full from launch; an adult with no entitlement to more is paid 70% of the adult amount.
const lowFloor = (h) => h.floor - 0.3 * h.adults;
const rows1 = [];
for (const h of HH) {
  rows1.push({ label: `${h.label}: budget`, parts: [h.budget - h.cash, h.cash, 0, 0] });
  rows1.push({ label: "cash floor", parts: [0, 0, lowFloor(h), h.floor - lowFloor(h)], valueLabel: `${usd(lowFloor(h))} → ${usd(h.floor)}` });
}
hStackChart({
  file: "household-budgets.svg",
  title: "Services cover most of a dignified budget; the floor covers the rest",
  subtitle: "After-tax budget for a modest, dignified life at national median prices, and the cash floor, 2026 dollars a year",
  desc:
    "Horizontal stacked bars for four household types. Single adult: budget $50,857, of which $28,034 is housing, health care and child care " +
    "(provided in kind) and $22,823 is cash needs; cash floor $15,960 with the adult amount at 70% and $22,800 in full. " +
    "Parent with a 4-year-old: $79,993, $48,739 in kind, $31,254 cash; floor $24,360 at launch, with the child's amount in full and the " +
    "parent's at 70%, and $31,200 in full. Couple: $71,919, $37,507 in kind, $34,412 cash; floor $24,080 and $34,400. " +
    "Couple with children aged 4 and 8: $121,541, $72,872 in kind, $48,669 cash; floor $38,280 at launch and $48,600 in full.",
  series: [
    { name: "Housing, health, child care (in kind)", color: "var(--s1)" },
    { name: "Cash needs", color: "var(--s2)" },
    { name: "Floor, adults at 70%", color: "var(--s3)" },
    { name: "To the floor in full", color: "var(--s4)" },
  ],
  rows: rows1,
  max: 130000,
  ticks: [0, 25000, 50000, 75000, 100000, 125000],
  fmt: usdK,
  note: [
    "Budgets: HUD FY2026 median rent, USDA Low-Cost food, unsubsidized ACA silver cover, EPI child care, MIT and BLS CE items, 5% reserve.",
    "Cash needs = food, transport, phone and internet, clothing and household items, social participation, plus the 5% reserve on them.",
    "Floor = $17,200 per adult + $5,600 living alone + $8,400 first child + $5,800 each further child. Sources in report.md section 2.",
    "Paid in full: every child, adults 65 or older or disabled, and adults for 24 months after a job loss, from launch; parents of a",
    "child under 6 from year 4; all parents from year 8. Other adults are paid 70% of the adult amount (report.md sections 3.2, 5.4).",
  ],
});

// 2. Single adult on the floor and the housing guarantee, median one-bedroom.
const SC = 0.7; // the 70% tier: an adult under 65 with no children, no disability and no job loss in the last 24 months
const G = 22800 * SC; // guarantee, single adult living alone
const RENT = 17568; // HUD FY2026 50th-percentile 1-BR, national median, x 12
const LEVY = 0.27; // dignity levy from year 4 on every dollar of income
const LEVY_TOP = 0.15; // on income above $201,775 (single), where the 32% federal bracket starts
const BRACKETS = [[0, 0.1], [12400, 0.12], [50400, 0.22], [105700, 0.24], [201775, 0.32], [256225, 0.35], [640600, 0.37]];
const takeHome = (e) => {
  // cost model's rule: 2026 standard deduction $16,100 and federal brackets (single); state 4%; payroll 7.65%; levy
  const taxable = Math.max(0, e - 16100);
  let fed = 0;
  BRACKETS.forEach(([lo, r], i) => {
    const hi = i + 1 < BRACKETS.length ? BRACKETS[i + 1][0] : Infinity;
    fed += r * Math.max(0, Math.min(taxable, hi) - lo);
  });
  const levy = LEVY * Math.min(e, 201775) + LEVY_TOP * Math.max(0, e - 201775);
  return e - fed - 0.04 * taxable - 0.0765 * e - levy;
};
// Rent paid: 30% of (take-home pay + floor - guarantee) up to the floor's breakeven, 50% above it.
const rentPaid = (th, floor) => {
  const base = Math.max(0, th + floor - G);
  return 0.3 * Math.min(base, G) + 0.5 * Math.max(0, base - G);
};
const pts = { floor: [], help: [], left: [], noHelp: [] };
for (let e = 0; e <= 160000; e += 1000) {
  const th = takeHome(e);
  const floor = Math.max(0, G - 0.5 * th);
  const help = Math.max(0, RENT - rentPaid(th, floor));
  pts.floor.push([e, floor]);
  pts.help.push([e, help]);
  pts.left.push([e, th + floor + help - RENT]);
  pts.noHelp.push([e, th - RENT]);
}
const solve = (f) => {
  let lo = 0, hi = 400000;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
  return Math.round(lo / 100) * 100;
};
const be = solve((e) => takeHome(e) - 2 * G);
const hEnd = solve((e) => rentPaid(takeHome(e), 0) - RENT);
scheduleChart({
  file: "single-adult-schedule.svg",
  title: "Every extra dollar earned leaves the worker better off, but not by much",
  subtitle: "Single adult on the 70% tier renting a median one-bedroom ($17,568 a year), 27% levy (from year 4), dollars a year by gross earnings",
  desc:
    `Line chart for a single adult under 65 with no children, paid 70% of the adult amount. With no earnings the floor pays ${usd(G)}, housing help pays the whole $17,568 rent and ${usd(G)} is left after rent. ` +
    `The floor falls by 50 cents per dollar of take-home pay and ends at about ${usd(be)} of gross earnings. Housing help falls by 15 cents per take-home dollar ` +
    `while the floor is paid and 50 cents after, ending at about ${usd(hEnd)}. Money left after rent rises at every earnings level: to about ${usd(pts.left[30][1])} at $30,000 ` +
    `and ${usd(pts.left[60][1])} at $60,000. Without help, take-home pay minus rent is negative below about $30,000.`,
  series: [
    { name: "Money left after rent", color: "var(--s1)", points: pts.left },
    { name: "Cash floor (N1)", color: "var(--s2)", points: pts.floor },
    { name: "Housing help (N3)", color: "var(--s3)", points: pts.help },
    { name: "Take-home pay minus rent, no help", color: "var(--ink2)", dash: "5 5", points: pts.noHelp.filter(([, y]) => y >= 0) },
  ],
  xMax: 160000,
  yMax: 80000,
  xTicks: [0, 20000, 40000, 60000, 80000, 100000, 120000, 140000, 160000],
  yTicks: [0, 20000, 40000, 60000, 80000],
  xTitle: "Gross earnings, dollars a year",
  markers: [
    { x: be, label: `Floor ends ${usdK(be)}` },
    { x: hEnd, label: `Housing help ends ${usdK(hEnd)}`, anchor: "end" },
  ],
  labels: [
    { x: 0, y: G, color: "var(--s1)", text: usd(G), dx: 10, dy: -8 },
    { x: 0, y: RENT, color: "var(--s3)", text: usd(RENT), dx: 10, dy: 14 },
  ],
  note: [
    "Floor = $15,960 (70% of $22,800) − 50% of take-home pay. Rent paid = 30% of (take-home pay + floor − $15,960) up to the floor's",
    "breakeven, 50% above it: 15% of take-home pay while the floor is paid, then $4,788 plus 50% of take-home pay above $31,920.",
    "Take-home pay: 2026 federal standard deduction and brackets, 4% state tax, 7.65% payroll tax, 27% levy on all earnings.",
    "The no-help line is cut at $0 on the chart; below about $30,000 of earnings it is negative. Health and child-care charges start",
    "only above the point where housing help ends. Paid in full ($22,800), the floor ends at about $91,800.",
  ],
});

// 3. Cost by phase, % of GDP, from model/tables.txt (central case of the behavioral model).
vStackChart({
  file: "cost-by-phase.svg",
  title: "The plan costs about 12% of GDP at year 15; the full standard for every adult about 14%",
  subtitle: "Net cost by component and phase, % of GDP (today's economy), central case, after offsets, work responses and errors",
  desc:
    "Stacked columns. In every phase children's amounts are paid in full, with the full adult amount for adults who are 65 or older or disabled " +
    "and for 24 months after a job loss; parents of a child under 6 are paid in full from year 4 and all parents from year 8; other adults are paid 70%. " +
    "Phase 0 (years 0-2): 1.25% of GDP, mostly health care. Launch (year 2): 10.40%: cash floor 4.51, housing 3.23, health 1.81, " +
    "child care 0.60, essentials, building corps and the pay premium 0.25. Year 4: 11.37. Year 6: 11.44. Year 8: 12.07. Year 15: 12.32: cash floor 5.65, " +
    "housing 3.78, health 1.98, child care 0.63, essentials, corps and premium 0.28. The full standard for every adult at year 15, which is not funded, " +
    "would cost 14.02: cash floor 7.09, housing 3.95, health 2.07, child care 0.63, essentials, corps and premium 0.28; revenue at the central case is 12.08.",
  groups: ["Phase 0\nyears 0–2", "Launch\nyear 2", "Year 4", "Year 6", "Year 8", "Year 15", "Every adult\nin full, yr 15"],
  series: [
    { name: "N1 cash floor", color: "var(--s1)", values: [0, 4.51, 5.11, 5.11, 5.65, 5.65, 7.09] },
    { name: "N3–N5 housing", color: "var(--s2)", values: [0.048, 3.23, 3.42, 3.47, 3.53, 3.78, 3.95] },
    { name: "N6 health", color: "var(--s3)", values: [0.958, 1.81, 1.96, 1.96, 1.98, 1.98, 2.07] },
    { name: "N7 child care", color: "var(--s4)", values: [0, 0.60, 0.62, 0.62, 0.63, 0.63, 0.63] },
    { name: "N8, N13, pay premium, SNAP", color: "var(--s5)", values: [0.247, 0.246, 0.258, 0.278, 0.278, 0.278, 0.278] },
  ],
  max: 16,
  ticks: [0, 2, 4, 6, 8, 10, 12, 14, 16],
  tickFmt: (v) => `${v}%`,
  totals: ["1.3%", "10.4%", "11.4%", "11.4%", "12.1%", "12.3%", "14.0%"],
  xTitle: "Phase; the last column is the full standard for every adult at year 15, which is not funded",
  bw: 50,
  note: [
    "Source: model/tables.py on CPS ASEC 2026 (2025 incomes); shares of 2025 GDP applied to 2026 GDP of $33.06 trillion.",
    "One behavioral model sets costs and revenue together. Revenue, central case: 11.00, 12.28, 12.28, 12.43, 12.38; 12.08 for every adult in full.",
    "Housing includes the owner element, Housing First, new households, inspection and the social-housing credit cost. Health is net of the",
    "employers' 10% contribution and of charges and includes cleared HCBS waiting lists. Child care is net of fees.",
    "Excludes recoverable social-housing loans (0.12–0.61% of GDP a year) and mortgage-bridge loans (0.08–0.09%).",
  ],
});

// 4. Social-housing build-out: homes started or acquired each year, cumulative total as labels.
const years = Array.from({ length: 15 }, (_, i) => i + 1);
const newB = years.map((y) => (y <= 2 ? 50 : y <= 5 ? 250 : 500));
const acq = years.map((y) => (y <= 2 ? 100 : y <= 5 ? 150 : 250));
let cum = 0;
const cumL = years.map((y, i) => {
  cum += newB[i] + acq[i];
  return [2, 5, 8, 11, 15].includes(y) ? `${(cum / 1000).toFixed(2).replace(/0$/, "")}m` : "";
});
vStackChart({
  file: "housing-buildout.svg",
  title: "Nine million social homes in fifteen years",
  subtitle: "Social homes added each year, thousands; labels show the cumulative total",
  desc:
    "Stacked columns by year. Years 1-2: 50,000 new and 100,000 acquired homes a year. Years 3-5: 250,000 new and 150,000 acquired. " +
    "Years 6-15: 500,000 new and 250,000 acquired. Cumulative: 0.3 million by year 2, 1.5 million by year 5, 3.75 million by year 8, " +
    "6 million by year 11 and 9 million by year 15.",
  groups: years.map(String),
  series: [
    { name: "New homes (factory-built where possible)", color: "var(--s1)", values: newB },
    { name: "Existing homes bought and renovated", color: "var(--s2)", values: acq },
  ],
  max: 1000,
  ticks: [0, 250, 500, 750, 1000],
  tickFmt: (v) => `${v}k`,
  totals: cumL,
  bw: 26,
  xTitle: "Year after enactment",
  note: [
    "Capital: new homes at $280,000 and acquisitions at $250,000 (2026 $), lent by the national social-housing bank and repaid from cost rents.",
    "Lending peaks at $202.5bn a year (0.61% of GDP) in years 6–15. Peak rate ≈ 2.2 homes per 1,000 people a year.",
    "Booked robotics saving (conservative): 1.5% of a new home's cost by year 10, 2.5% by year 15; about $21bn less lending over 15 years.",
  ],
});

console.log("Wrote household-budgets.svg, single-adult-schedule.svg, cost-by-phase.svg, housing-buildout.svg");
