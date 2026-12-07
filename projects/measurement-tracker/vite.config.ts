import { mergeConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineProjectConfig } from '@curiosities/config/vite';

// Served at /measurement-tracker in production. Firebase Hosting strips the trailing slash,
// so the service worker scope is "/measurement-tracker" (no slash) to cover the bare URL.
// A scope above the worker's own folder needs the Service-Worker-Allowed header, set in firebase.json.
const SCOPE = '/measurement-tracker';

export default mergeConfig(defineProjectConfig(import.meta.url), {
  plugins: [
    VitePWA({
      disable: Boolean(process.env.VITEST),
      registerType: 'autoUpdate',
      includeManifestIcons: false, // globPatterns already precaches them
      injectRegister: 'script-defer',
      scope: SCOPE,
      manifest: {
        id: SCOPE,
        name: 'Measurement Tracker',
        short_name: 'Measurements',
        description: 'Track body measurements and weight. Data stays on this device.',
        start_url: SCOPE,
        scope: SCOPE,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#faf9f6',
        theme_color: '#7c3aed',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // A new version takes over on the next launch instead of waiting for every tab to close.
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: `${SCOPE}/index.html`,
        // The scope is a string prefix, so it would also match a sibling such as /measurement-tracker-v2.
        navigateFallbackAllowlist: [/^\/measurement-tracker(?:[/?]|$)/],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  // Lets `vite preview` register the worker with the same scope as production.
  preview: { headers: { 'Service-Worker-Allowed': SCOPE } },
});
