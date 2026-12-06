import { readFile } from 'node:fs/promises';
import { defineProjectConfig } from '@curiosities/config/vite';
import { mergeConfig, type Connect, type Plugin } from 'vite';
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

// Served at /<folder name>/ in production.
export default mergeConfig(defineProjectConfig(import.meta.url), {
  plugins: [bareBaseRedirect(), markdownSections()],
  // The commit that links to this repository's files point at: the commit being built in GitHub Actions,
  // so each link opens the same file the line numbers were computed from. Elsewhere, main.
  define: { __SOURCE_REF__: JSON.stringify(process.env.GITHUB_SHA || 'main') },
});
