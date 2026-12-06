// Line ranges in the cost model's files (tables.txt, output.txt, the .py files), found by an exact text anchor.
// vite.config.ts resolves every anchor in src/dignity/model-lines.json at build time and serves the ranges as
// `virtual:model-lines`, so a link to a model line is computed from the file and cannot drift from it.

/**
 * `find` must occur in exactly one line of the file; that line starts the range. Without `through` or `until`
 * the range is that one line. `through` ends the range at the first later line that contains it (inclusive);
 * `until` ends it before the first later line that contains it, without trailing blank lines.
 */
export type LineAnchor = { file: string; label: string; find: string; through?: string; until?: string };

export type LineRange = { file: string; label: string; start: number; end: number };

/** The 1-based range an anchor names in `text`. Throws if `find` is missing or not unique, or an end is missing. */
export function anchorRange(text: string, a: LineAnchor): LineRange {
  const lines = text.split(/\r?\n/);
  const hits = lines.flatMap((l, i) => (l.includes(a.find) ? [i] : []));
  if (hits.length !== 1) throw new Error(`research/${a.file}: "${a.find}" is on ${hits.length} lines, not exactly one`);
  const start = hits[0];
  let end = start;
  if (a.through !== undefined || a.until !== undefined) {
    const needle = (a.through ?? a.until)!;
    const at = lines.findIndex((l, i) => i > start && l.includes(needle));
    if (at < 0) throw new Error(`research/${a.file}: no line after "${a.find}" contains "${needle}"`);
    end = a.through !== undefined ? at : at - 1;
    while (end > start && !lines[end].trim()) end--;
  }
  return { file: a.file, label: a.label, start: start + 1, end: end + 1 };
}
