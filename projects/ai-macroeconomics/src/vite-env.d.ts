/// <reference types="vite/client" />

/** The git commit (or branch) that links to this repository's files point at. Set in vite.config.ts. */
declare const __SOURCE_REF__: string;

/** Line ranges of a Markdown file's sections, served by the markdown-sections plugin in vite.config.ts. */
declare module '*.md?sections' {
  // The same shape as SectionRanges in research-sections.ts (a relative import is not allowed here).
  const sections: Record<string, readonly [start: number, end: number]>;
  export default sections;
}
