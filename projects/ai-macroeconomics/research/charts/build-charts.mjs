// Builds the SVG charts for abundance-dividend-report.md.
// Run: node projects/ai-macroeconomics/research/charts/build-charts.mjs
// Every figure is static, so each chart's data is also printed as a table in the report.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = dirname(fileURLToPath(import.meta.url));
const W = 720;
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Reference palette (dataviz skill), slots 1-3 validated all-pairs in both modes.
const STYLE = `
  .root { --surface:#ffffff; --ink:#191919; --ink2:#666666; --grid:#e7e7e7; --axis:#c2c2c2;
          --s1:#257de0; --s2:#f47230; --s3:#00b894; }
  @media (prefers-color-scheme: dark) {
    .root { --surface:#191919; --ink:#efefef; --ink2:#9c9c9c; --grid:#303030; --axis:#474747;
            --s1:#338ced; --s2:#e76624; --s3:#00a888; }
  }
  text { font-family:${FONT}; fill:var(--ink); }
  .title { font-size:17px; font-weight:600; }
  .sub, .tick, .note, .legend { fill:var(--ink2); }
  .sub { font-size:13px; } .tick { font-size:12px; } .note { font-size:11px; } .legend { font-size:12px; }
  .label { font-size:12px; } .value { font-size:12px; font-weight:600; }
  .grid { stroke:var(--grid); stroke-width:1; } .axis { stroke:var(--axis); stroke-width:1; }
  .line { fill:none; stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
  .ring { stroke:var(--surface); stroke-width:2; }
`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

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

// Bar from baseline x0 to x1, 4px rounded at the data end, square at the baseline.
function hbar(x0, x1, y, h, color) {
  const r = Math.min(4, Math.abs(x1 - x0));
  if (x1 >= x0) {
    return `<path fill="${color}" d="M${x0} ${y}H${x1 - r}Q${x1} ${y} ${x1} ${y + r}V${y + h - r}Q${x1} ${y + h} ${x1 - r} ${y + h}H${x0}Z"/>`;
  }
  return `<path fill="${color}" d="M${x0} ${y}H${x1 + r}Q${x1} ${y} ${x1} ${y + r}V${y + h - r}Q${x1} ${y + h} ${x1 + r} ${y + h}H${x0}Z"/>`;
}

function vbar(x, w, y0, y1, color) {
  const r = Math.min(4, y0 - y1);
  return `<path fill="${color}" d="M${x} ${y0}V${y1 + r}Q${x} ${y1} ${x + r} ${y1}H${x + w - r}Q${x + w} ${y1} ${x + w} ${y1 + r}V${y0}Z"/>`;
}

// Horizontal bar chart. rows: [{label, value, color?, valueLabel?}]
function barChart({ file, title, subtitle, note, rows, min, max, ticks, fmt, legend, desc }) {
  const left = 230;
  const right = W - 70;
  const top = legend ? 100 : 84;
  const rowH = 38;
  const barH = 22;
  const height = top + rows.length * rowH + 30 + note.length * 15 + 20;
  const sx = (v) => left + ((v - min) / (max - min)) * (right - left);
  const plotBottom = top + rows.length * rowH;
  let body = "";
  if (legend) {
    let lx = 24;
    for (const item of legend) {
      body += `<rect x="${lx}" y="${72}" width="12" height="12" rx="3" fill="${item.color}"/><text class="legend" x="${lx + 18}" y="${82}">${esc(item.label)}</text>`;
      lx += 30 + item.label.length * 6.6;
    }
  }
  for (const t of ticks) {
    body += `<line class="grid" x1="${sx(t)}" x2="${sx(t)}" y1="${top - 6}" y2="${plotBottom}"/>`;
    body += `<text class="tick" x="${sx(t)}" y="${plotBottom + 18}" text-anchor="middle">${esc(fmt(t))}</text>`;
  }
  const zero = sx(Math.max(min, 0));
  rows.forEach((row, i) => {
    const y = top + i * rowH + (rowH - barH) / 2;
    body += `<text class="label" x="${left - 12}" y="${y + barH / 2 + 4}" text-anchor="end">${esc(row.label)}</text>`;
    body += hbar(zero, sx(row.value), y, barH, row.color ?? "var(--s1)");
    const neg = row.value < 0;
    const text = esc(row.valueLabel ?? fmt(row.value));
    const ty = y + barH / 2 + 4;
    if (neg) {
      // Negative bars point at the row labels, so the value sits inside the bar in white.
      body += `<text class="value" x="${sx(row.value) + 8}" y="${ty}" style="fill:#ffffff">${text}</text>`;
    } else {
      body += `<text class="value" x="${sx(row.value) + 8}" y="${ty}">${text}</text>`;
    }
  });
  body += `<line class="axis" x1="${zero}" x2="${zero}" y1="${top - 6}" y2="${plotBottom}"/>`;
  writeFileSync(join(OUT, file), frame({ title, subtitle, note, height, body, desc }));
}

// Column chart, single series.
function columnChart({ file, title, subtitle, note, cols, max, ticks, fmt, xTitle, desc }) {
  const left = 64;
  const right = W - 24;
  const top = 84;
  const plotH = 220;
  const bottom = top + plotH;
  const height = bottom + 56 + note.length * 15 + 16;
  const sy = (v) => bottom - (v / max) * plotH;
  const slot = (right - left) / cols.length;
  const bw = 24;
  let body = "";
  for (const t of ticks) {
    body += `<line class="grid" x1="${left}" x2="${right}" y1="${sy(t)}" y2="${sy(t)}"/>`;
    body += `<text class="tick" x="${left - 8}" y="${sy(t) + 4}" text-anchor="end">${esc(fmt(t))}</text>`;
  }
  cols.forEach((c, i) => {
    const cx = left + slot * i + slot / 2;
    body += vbar(cx - bw / 2, bw, bottom, sy(c.value), "var(--s1)");
    body += `<text class="value" x="${cx}" y="${sy(c.value) - 8}" text-anchor="middle">${esc(c.valueLabel ?? fmt(c.value))}</text>`;
    body += `<text class="tick" x="${cx}" y="${bottom + 18}" text-anchor="middle">${esc(c.label)}</text>`;
  });
  body += `<line class="axis" x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}"/>`;
  body += `<text class="tick" x="${(left + right) / 2}" y="${bottom + 40}" text-anchor="middle">${esc(xTitle)}</text>`;
  writeFileSync(join(OUT, file), frame({ title, subtitle, note, height, body, desc }));
}

// Line chart with a labelled horizontal reference line.
function lineChart({ file, title, subtitle, note, series, xs, xMax, yMax, xTicks, yTicks, xFmt, yFmt, xTitle, reference, desc }) {
  const left = 64;
  const right = W - 190;
  const top = 100;
  const plotH = 250;
  const bottom = top + plotH;
  const height = bottom + 56 + note.length * 15 + 16;
  const sx = (v) => left + (v / xMax) * (right - left);
  const sy = (v) => bottom - (Math.min(v, yMax) / yMax) * plotH;
  let body = "";
  let lx = 24;
  for (const s of series) {
    body += `<line x1="${lx}" x2="${lx + 16}" y1="${78}" y2="${78}" stroke="${s.color}" stroke-width="3" stroke-linecap="round"/><text class="legend" x="${lx + 22}" y="${82}">${esc(s.name)}</text>`;
    lx += 34 + s.name.length * 6.6;
  }
  for (const t of yTicks) {
    body += `<line class="grid" x1="${left}" x2="${right}" y1="${sy(t)}" y2="${sy(t)}"/>`;
    body += `<text class="tick" x="${left - 8}" y="${sy(t) + 4}" text-anchor="end">${esc(yFmt(t))}</text>`;
  }
  for (const t of xTicks) {
    body += `<text class="tick" x="${sx(t)}" y="${bottom + 18}" text-anchor="middle">${esc(xFmt(t))}</text>`;
  }
  body += `<line class="axis" x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}"/>`;
  if (reference) {
    body += `<line x1="${left}" x2="${right}" y1="${sy(reference.value)}" y2="${sy(reference.value)}" stroke="var(--ink2)" stroke-width="1.5"/>`;
    body += `<text class="label" x="${left + 6}" y="${sy(reference.value) - 8}">${esc(reference.label)}</text>`;
  }
  for (const s of series) {
    const pts = xs.map((x, i) => `${sx(x).toFixed(1)},${sy(s.values[i]).toFixed(1)}`).join(" ");
    body += `<polyline class="line" stroke="${s.color}" points="${pts}"/>`;
    const lastX = xs[xs.length - 1];
    const lastV = s.values[s.values.length - 1];
    body += `<circle class="ring" cx="${sx(lastX)}" cy="${sy(lastV)}" r="5" fill="${s.color}"/>`;
    body += `<text class="value" x="${sx(lastX) + 12}" y="${sy(lastV) + 4}">${esc(s.endLabel)}</text>`;
  }
  body += `<text class="tick" x="${(left + right) / 2}" y="${bottom + 40}" text-anchor="middle">${esc(xTitle)}</text>`;
  writeFileSync(join(OUT, file), frame({ title, subtitle, note, height, body, desc }));
}

const pct = (v) => `${v}%`;
const pct1 = (v) => `${Number(v.toFixed(1))}%`;

// 1. Seigniorage capacity: s = m * (g + pi), as a share of GDP, at 2% inflation.
//    m = money that pays no interest, as a share of GDP (see report section 6.3).
const PI = 2;
const growth = Array.from({ length: 16 }, (_, i) => i);
const BASES = [
  // FRED: WCURCIR $2.52T (Dec 2026), BOGMBASE $5.46T and M2SL $23.53T (Oct 2026), GDP $33.06T (Q3 2026).
  { name: "Currency (7.6% of GDP)", m: 0.076, color: "var(--s1)" },
  { name: "Monetary base (16.5%)", m: 0.165, color: "var(--s2)" },
  { name: "Sovereign money (71%)", m: 0.712, color: "var(--s3)" },
];
lineChart({
  file: "seigniorage-capacity.svg",
  title: "Only sovereign money in a boom could fund a full dividend",
  subtitle: "Non-inflationary money creation, % of GDP per year, at 2% inflation",
  desc: "Line chart. Money-creation capacity rises with real growth for three money bases. Only sovereign money above about 11.5% growth passes the 9.6% of GDP cost of a $12,000 adult dividend.",
  xs: growth,
  xMax: 15,
  yMax: 14,
  xTicks: [0, 3, 5, 10, 15],
  yTicks: [0, 2, 4, 6, 8, 10, 12, 14],
  xFmt: pct,
  yFmt: pct,
  xTitle: "Real GDP growth per year",
  series: BASES.map((b) => {
    const values = growth.map((g) => b.m * (g + PI));
    return { name: b.name, color: b.color, values, endLabel: pct1(values[values.length - 1]) };
  }),
  reference: { value: 9.6, label: "Cost of $12,000 a year per US adult ≈ 9.6% of GDP" },
  note: [
    "Formula: capacity ≈ money base × (real growth + inflation). Ignores the small fall in money demand at 2% inflation.",
    "Reserves earn 3.90% interest (Dec 2026), so the base counts only if that stops. Sovereign money needs a 100%-reserve reform.",
  ],
});

// 2. Who pays for inflation: euro area 2021-23 (Pallotti et al., NBER w31896).
barChart({
  file: "inflation-incidence.svg",
  title: "Inflation's cost fell hardest on retirees",
  subtitle: "Euro area 2021–23 inflation surge: welfare loss, % of three years' income",
  desc: "Bar chart. Average losses: France 3%, Spain 3%, Germany 7%, Italy 9%; retirees up to 14%.",
  rows: [
    { label: "France (average)", value: 3 },
    { label: "Spain (average)", value: 3 },
    { label: "Germany (average)", value: 7 },
    { label: "Italy (average)", value: 9 },
    { label: "Retirees (worst case)", value: 14, valueLabel: "up to 14%" },
  ],
  min: 0,
  max: 16,
  ticks: [0, 4, 8, 12, 16],
  fmt: pct,
  note: ["Source: Pallotti, Paz-Pardo, Slacalek, Tristani & Violante, NBER w31896. About half of 25–44-year-olds gained, as inflation eroded their debts."],
});

// 3. Relative prices vs the price level, Dec 1997 to Aug 2015 (BLS TED 2015; CPI-U 161.3 -> 238.316).
barChart({
  file: "relative-prices.svg",
  title: "Tech prices collapsed while overall prices rose",
  subtitle: "US price change, December 1997 to August 2015, quality-adjusted",
  desc: "Bar chart. TVs -94%, PCs -96%, software -63%, audio -60%, photo equipment -59%, cable and satellite TV +80%, all-items CPI +47.7%.",
  legend: [
    { label: "Single item", color: "var(--s1)" },
    { label: "Overall price level (CPI)", color: "var(--s2)" },
  ],
  rows: [
    { label: "PCs and peripherals", value: -96 },
    { label: "Televisions", value: -94 },
    { label: "Software", value: -63 },
    { label: "Audio equipment", value: -60 },
    { label: "Photographic equipment", value: -59 },
    { label: "All items (CPI-U)", value: 47.7, color: "var(--s2)" },
    { label: "Cable and satellite TV", value: 80 },
  ],
  min: -100,
  max: 100,
  ticks: [-100, -50, 0, 50, 100],
  fmt: (v) => `${v > 0 ? "+" : ""}${Number(v.toFixed(1))}%`,
  note: ["Source: BLS, The Economics Daily, 2015; CPI-U all items, not seasonally adjusted."],
});

// 4. Generic competition (FDA, Conrad & Lutter 2019, AMP-based).
columnChart({
  file: "generic-competition.svg",
  title: "More competitors, lower prices",
  subtitle: "Generic drug price below the brand price before generic entry, by number of makers",
  desc: "Column chart. 1 maker 39%, 2 makers 54%, 4 makers 79%, 6 or more makers over 95% below the brand price.",
  cols: [
    { label: "1 maker", value: 39 },
    { label: "2 makers", value: 54 },
    { label: "4 makers", value: 79 },
    { label: "6+ makers", value: 95, valueLabel: ">95%" },
  ],
  max: 100,
  ticks: [0, 25, 50, 75, 100],
  fmt: pct,
  xTitle: "Number of generic makers",
  note: ["Source: FDA, Conrad & Lutter (2019), entry 2015–17, average manufacturer prices. Figures for 3 and 5 makers not shown."],
});

// 5. Anthropic Economic Scenarios (Sept 2026): US labor share in 2030.
barChart({
  file: "ai-scenarios-labor-share.svg",
  title: "In the extreme AI scenario, labor's share falls to 45%",
  subtitle: "US labor share of national income in 2030, by AI scenario",
  desc: "Bar chart. Labor share: baseline about 60%, modest 59.4%, substantial 56.1%, extreme 45.2%.",
  rows: [
    { label: "Baseline (no AI)", value: 60, valueLabel: "≈60%" },
    { label: "Modest (GDP +1.6%)", value: 59.4 },
    { label: "Substantial (GDP +8.3%)", value: 56.1 },
    { label: "Extreme (GDP +32.4%)", value: 45.2 },
  ],
  min: 0,
  max: 70,
  ticks: [0, 10, 20, 30, 40, 50, 60, 70],
  fmt: pct1,
  note: [
    "Source: Anthropic Institute, Scenarios for our Economic Future (v1.0, Sept 2026); technical report by Korinek, Jones and others.",
    "GDP gains are relative to a no-AI path in 2030.",
  ],
});
