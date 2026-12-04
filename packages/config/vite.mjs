import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { searchForWorkspaceRoot } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const isTest = Boolean(process.env.VITEST);
const setupFile = fileURLToPath(new URL('./vitest-setup.mjs', import.meta.url));

/**
 * Shared Vite + Vitest config for every site in the monorepo.
 * `.env` files are read from the workspace root so all sites share one Firebase config.
 */
export function defineSiteConfig(configUrl, { base = '/' } = {}) {
  const root = path.dirname(fileURLToPath(configUrl));

  return defineConfig({
    root,
    base,
    envDir: searchForWorkspaceRoot(root),
    plugins: [react(), !isTest && tailwindcss()],
    test: {
      environment: 'happy-dom',
      pool: 'threads',
      globals: true,
      setupFiles: [setupFile],
    },
  });
}

/**
 * Config for a project in `projects/<slug>`. The project is served at `/<slug>/`,
 * so the base path comes from the folder name.
 */
export function defineProjectConfig(configUrl) {
  const slug = path.basename(path.dirname(fileURLToPath(configUrl)));
  return defineSiteConfig(configUrl, { base: `/${slug}/` });
}
