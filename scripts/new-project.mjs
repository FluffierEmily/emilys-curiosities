// Usage: pnpm new-project <slug> ["Title"]
// Copies projects/_template to projects/<slug> and fills in its name and title.
import fs from 'node:fs/promises';
import path from 'node:path';

const [slug, titleArg] = process.argv.slice(2);
const rootDir = path.resolve(import.meta.dirname, '..');
const templateDir = path.join(rootDir, 'projects/_template');
const targetDir = path.join(rootDir, 'projects', slug ?? '');

if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: pnpm new-project <slug> ["Title"]  (slug is kebab-case: a-z, 0-9, -)');
  process.exit(1);
}

if (await fs.stat(targetDir).catch(() => null)) {
  console.error(`projects/${slug} already exists.`);
  process.exit(1);
}

const title = titleArg ?? slug.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const skip = new Set(['node_modules', 'dist', '.turbo']);

await fs.cp(templateDir, targetDir, {
  recursive: true,
  filter: (src) => !skip.has(path.basename(src)),
});

const pkgPath = path.join(targetDir, 'package.json');
const pkg = JSON.parse(await fs.readFile(pkgPath, 'utf8'));
pkg.name = `@curiosities/${slug}`;
pkg.curiosity.title = title;
pkg.curiosity.created = new Date().toISOString().slice(0, 10);
await fs.writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

for (const file of ['index.html', 'src/App.tsx', 'src/tests/App.test.tsx']) {
  const filePath = path.join(targetDir, file);
  const contents = await fs.readFile(filePath, 'utf8');
  await fs.writeFile(filePath, contents.replaceAll('Project title', title));
}

console.log(`Created projects/${slug}.`);
console.log('Next: run `pnpm install`, then edit the "curiosity" description in its package.json.');
console.log(`Dev server: pnpm dev --filter=@curiosities/${slug}`);
