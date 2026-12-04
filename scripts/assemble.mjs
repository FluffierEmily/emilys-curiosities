// Combine every site's build output into one dist/ folder for Firebase Hosting:
//   apps/home/dist        -> dist/
//   projects/<slug>/dist  -> dist/<slug>/
// Folders in projects/ that start with "_" (such as _template) are skipped.
import fs from 'node:fs/promises';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const outDir = path.join(rootDir, 'dist');
const homeDist = path.join(rootDir, 'apps/home/dist');
const projectsDir = path.join(rootDir, 'projects');

async function assertDir(dir, hint) {
  const stat = await fs.stat(dir).catch(() => null);
  if (!stat?.isDirectory()) {
    throw new Error(`Missing build output at ${path.relative(rootDir, dir)}. ${hint}`);
  }
}

await assertDir(homeDist, 'Run `pnpm build` from the repo root.');
await fs.rm(outDir, { recursive: true, force: true });
await fs.cp(homeDist, outDir, { recursive: true });

const homeEntries = new Set(await fs.readdir(homeDist));
const projects = (await fs.readdir(projectsDir, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
  .map((entry) => entry.name);

for (const slug of projects) {
  if (homeEntries.has(slug)) {
    throw new Error(`Project "${slug}" collides with a file or folder in the home app's output.`);
  }
  const projectDist = path.join(projectsDir, slug, 'dist');
  await assertDir(projectDist, `Does projects/${slug} have a "bundle" script?`);
  await fs.cp(projectDist, path.join(outDir, slug), { recursive: true });
}

console.log(`Assembled dist/ with the home page and ${projects.length} project(s).`);
