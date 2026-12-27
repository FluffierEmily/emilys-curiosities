import { configDefaults, mergeConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import { defineProjectConfig } from '@curiosities/config/vite';

// The balance run is not part of the tests. It needs Emily's consent each
// time: see "Testing" in process/PREFERENCES.md. With consent, this variable
// makes the test command run only the balance run.
const balance = process.env.XMAS_BALANCE === 'consented';

// Served at /xmas-game in production. Firebase Hosting strips the trailing slash, so the
// scope of the installed app and of the service worker is "/xmas-game" with no slash. A scope
// above the worker's own folder needs the Service-Worker-Allowed header, set in firebase.json.
const SCOPE = '/xmas-game';

const config = mergeConfig(defineProjectConfig(import.meta.url), {
  plugins: [
    VitePWA({
      disable: Boolean(process.env.VITEST),
      registerType: 'autoUpdate',
      includeManifestIcons: false, // globPatterns already precaches them
      injectRegister: 'script-defer',
      scope: SCOPE,
      manifest: {
        id: SCOPE,
        name: 'Xmas Game',
        short_name: 'Xmas Game',
        description: 'A Christmas game.',
        start_url: SCOPE,
        scope: SCOPE,
        // No browser frame and no status bar. A phone that can't do it falls back to standalone.
        display: 'fullscreen',
        background_color: '#0f172a',
        theme_color: '#0f172a',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        // The page itself is not precached: it comes from the network first, so a new deploy
        // shows at once, and its lazy chunks always match it. The stored copy is for offline play.
        globPatterns: ['**/*.{js,css,svg,png,woff2}'],
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ request }: { request: Request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: { cacheName: 'xmas-game-page', networkTimeoutSeconds: 4 },
          },
        ],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  // Lets `vite preview` register the worker with the same scope as production.
  preview: { headers: { 'Service-Worker-Allowed': SCOPE } },
  test: balance
    ? { include: ['src/tests/balance/**/*.test.ts'] }
    : { exclude: [...configDefaults.exclude, 'src/tests/balance/**'] },
});

// The shared setup loads jest-dom, which is slow, in each test file. Here only the files that
// use its matchers import it. This is set after the merge, because a merge adds to the list.
config.test.setupFiles = ['src/tests/setup.ts'];

export default config;
