import { defineProjectConfig } from '@curiosities/config/vite';
import { mergeConfig, type Connect, type Plugin } from 'vite';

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

// Served at /<folder name>/ in production.
export default mergeConfig(defineProjectConfig(import.meta.url), { plugins: [bareBaseRedirect()] });
