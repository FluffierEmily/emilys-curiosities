import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineProjectConfig } from '@curiosities/config/vite';
import { mergeConfig, type Connect, type Plugin } from 'vite';
import { anchorRange, type LineAnchor, type LineRange } from './src/research-lines.ts';
import { sectionRanges } from './src/research-sections.ts';

/**
 * Firebase Hosting (cleanUrls, trailingSlash: false) serves the project root without a trailing slash,
 * which is how the home page links to it. Vite's dev and preview servers only answer on the slashed
 * base, so redirect the bare base there.
 */
function bareBaseRedirect(): Plugin {
  let base = '/';
  const redirect: Connect.NextHandleFunction = (req, res, next) => {
    const [path, query] = (req.url ?? '').split('?');
    if (base !== '/' && path === base.slice(0, -1)) {
      res.statusCode = 302;
      res.setHeader('Location', base + (query ? `?${query}` : ''));
      res.end();
      return;
    }
    next();
  };
  return {
    name: 'bare-base-redirect',
    configResolved: (c) => void (base = c.base),
    configureServer: (s) => void s.middlewares.use(redirect),
    configurePreviewServer: (s) => void s.middlewares.use(redirect),
  };
}

/**
 * `import sections from './file.md?sections'` gives the line range of each section of the file (see
 * src/research-sections.ts). Only the numbers reach the bundle, not the text.
 */
function markdownSections(): Plugin {
  return {
    name: 'markdown-sections',
    enforce: 'pre',
    async load(id) {
      const [file, query] = id.split('?');
      if (query !== 'sections' || !file.endsWith('.md')) return null;
      this.addWatchFile(file);
      return `export default ${JSON.stringify(sectionRanges(await readFile(file, 'utf8')))};`;
    },
  };
}

/**
 * `import lines from 'virtual:model-lines'` gives the line range of every anchor in src/dignity/model-lines.json
 * (see src/research-lines.ts), keyed like the JSON. The build fails if an anchor is missing or not unique.
 */
function modelLines(): Plugin {
  const ID = 'virtual:model-lines';
  const anchorsFile = fileURLToPath(new URL('./src/dignity/model-lines.json', import.meta.url));
  const research = fileURLToPath(new URL('./research/', import.meta.url));
  return {
    name: 'model-lines',
    resolveId: (id) => (id === ID ? `\0${ID}` : null),
    async load(id) {
      if (id !== `\0${ID}`) return null;
      this.addWatchFile(anchorsFile);
      const anchors = JSON.parse(await readFile(anchorsFile, 'utf8')) as Record<string, LineAnchor>;
      const texts = new Map<string, string>();
      const out: Record<string, LineRange> = {};
      for (const [key, a] of Object.entries(anchors)) {
        const path = research + a.file;
        if (!texts.has(path)) {
          this.addWatchFile(path);
          texts.set(path, await readFile(path, 'utf8'));
        }
        out[key] = anchorRange(texts.get(path)!, a);
      }
      return `export default ${JSON.stringify(out)};`;
    },
  };
}

// Served at /<folder name>/ in production.
export default mergeConfig(defineProjectConfig(import.meta.url), {
  plugins: [bareBaseRedirect(), markdownSections(), modelLines()],
  // The commit that links to this repository's files point at: the commit being built in GitHub Actions,
  // so each link opens the same file the line numbers were computed from. Elsewhere SOURCE_REF if set (to check
  // the links against a pushed commit or branch, see src/tests/github-links.test.ts), else main.
  define: { __SOURCE_REF__: JSON.stringify(process.env.GITHUB_SHA || process.env.SOURCE_REF || 'main') },
});
