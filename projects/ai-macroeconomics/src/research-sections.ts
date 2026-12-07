// Line ranges of the sections of a Markdown file. vite.config.ts uses this to serve `research/<file>.md?sections`,
// so a link to a section is computed from the file at build time and cannot drift from it.

/** 1-based first and last line of each section, keyed by its heading line, e.g. "### N3: Housing guarantee". */
export type SectionRanges = Record<string, readonly [start: number, end: number]>;

/**
 * A section runs from its heading to the line before the next heading of the same or a higher level
 * (or the end of the file), without trailing blank lines and `---` rules. Headings inside code fences
 * are ignored. A heading that occurs more than once is left out, because a link to it would be ambiguous.
 */
export function sectionRanges(markdown: string): SectionRanges {
  const lines = markdown.split(/\r?\n/);
  const headings: { line: number; level: number; text: string }[] = [];
  let fenced = false;
  lines.forEach((l, i) => {
    if (/^(```|~~~)/.test(l)) fenced = !fenced;
    const m = fenced ? null : l.match(/^(#{1,6}) \S/);
    if (m) headings.push({ line: i + 1, level: m[1].length, text: l.trim() });
  });

  const out: Record<string, readonly [number, number]> = {};
  const seen = new Set<string>();
  headings.forEach((h, i) => {
    const next = headings.slice(i + 1).find((n) => n.level <= h.level);
    let end = next ? next.line - 1 : lines.length;
    while (end > h.line && /^\s*(---)?\s*$/.test(lines[end - 1])) end--;
    if (seen.has(h.text)) delete out[h.text];
    else out[h.text] = [h.line, end];
    seen.add(h.text);
  });
  return out;
}
