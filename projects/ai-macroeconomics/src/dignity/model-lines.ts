// Line-accurate links into the cost model's files. The anchors are in model-lines.json; vite.config.ts finds each one
// in its file at build time (the build fails if an anchor is missing or not unique), so a link always opens the line
// that holds the figure, at the commit the page was built from. A test checks each anchor against the file again.
import type { Source } from '../landing/page';
import type anchors from './model-lines.json';
import { REPO } from './sources';
import lines from 'virtual:model-lines';

export type ModelLineId = keyof typeof anchors;

export const modelLines = Object.fromEntries(
  Object.entries(lines).map(([id, r]) => [id, { label: r.label, url: `${REPO}/${r.file}#L${r.start}${r.end > r.start ? `-L${r.end}` : ''}` }]),
) as Record<ModelLineId, Source>;
