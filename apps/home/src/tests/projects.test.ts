import { PROJECTS, parseProjects } from '../projects';

const meta = (overrides: Record<string, unknown> = {}) => ({
  title: 'A',
  description: 'B',
  created: '2026-01-01',
  ...overrides,
});

test('every real project folder has valid metadata', () => {
  // Importing PROJECTS runs validation over projects/*; reaching here means it passed.
  for (const project of PROJECTS) {
    expect(project.slug).toMatch(/^[a-z0-9-]+$/);
  }
});

test('derives the slug from the folder name and sorts newest first', () => {
  const result = parseProjects({
    '../../../projects/old-one/package.json': meta({ created: '2025-05-05' }),
    '../../../projects/new-one/package.json': meta({ created: '2026-06-06', tags: ['x'] }),
  });
  expect(result.map((p) => p.slug)).toEqual(['new-one', 'old-one']);
  expect(result[0].tags).toEqual(['x']);
  expect(result[1].tags).toEqual([]);
  expect(result[0].card).toBe('polaroid');
});

test('accepts a postcard card style and rejects unknown ones', () => {
  const [project] = parseProjects({ '../../../projects/a/package.json': meta({ card: 'postcard' }) });
  expect(project.card).toBe('postcard');
  expect(() =>
    parseProjects({ '../../../projects/a/package.json': meta({ card: 'envelope' }) })
  ).toThrow(/card/);
});

test('leaves unlisted projects off the list', () => {
  const result = parseProjects({
    '../../../projects/shown/package.json': meta(),
    '../../../projects/hidden/package.json': meta({ unlisted: true }),
  });
  expect(result.map((p) => p.slug)).toEqual(['shown']);
  expect(() =>
    parseProjects({ '../../../projects/a/package.json': meta({ unlisted: 'yes' }) })
  ).toThrow(/unlisted/);
});

test('rejects missing or malformed metadata', () => {
  expect(() => parseProjects({ '../../../projects/a/package.json': undefined })).toThrow(/curiosity/);
  expect(() =>
    parseProjects({ '../../../projects/a/package.json': meta({ title: ' ' }) })
  ).toThrow(/title/);
  expect(() =>
    parseProjects({ '../../../projects/a/package.json': meta({ created: 'soon' }) })
  ).toThrow(/created/);
  expect(() =>
    parseProjects({ '../../../projects/Bad_Name/package.json': meta() })
  ).toThrow(/kebab-case/);
});
