/// <reference types="vite/client" />

/** The git commit (or branch) that links to this repository's files point at. Set in vite.config.ts. */
declare const __SOURCE_REF__: string;

/** Line ranges of a Markdown file's sections, served by the markdown-sections plugin in vite.config.ts. */
declare module '*.md?sections' {
  // The same shape as SectionRanges in research-sections.ts (a relative import is not allowed here).
  const sections: Record<string, readonly [start: number, end: number]>;
  export default sections;
}

/** Line ranges in the cost model's files, served by the model-lines plugin in vite.config.ts from src/dignity/model-lines.json. */
declare module 'virtual:model-lines' {
  // The same shape as LineRange in research-lines.ts.
  const lines: Record<string, { file: string; label: string; start: number; end: number }>;
  export default lines;
}
