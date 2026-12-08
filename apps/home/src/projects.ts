/** How the board draws a project. */
export type CardStyle = 'polaroid' | 'postcard';
const CARD_STYLES: CardStyle[] = ['polaroid', 'postcard'];

export interface Project {
  /** Folder name under `projects/`; also the URL path the project is served at. */
  slug: string;
  title: string;
  description: string;
  tags: string[];
  /** ISO date (YYYY-MM-DD) the project was started. */
  created: string;
  /** Defaults to "polaroid". */
  card: CardStyle;
}

/** The `curiosity` field of a project's package.json. */
type ProjectMeta = Partial<Omit<Project, 'slug'>> & {
  /** When true, the project is still built and served at its URL but left off the index board. */
  unlisted?: boolean;
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Turn the `curiosity` field of each `projects/<slug>/package.json` into a validated,
 * newest-first list. Unlisted projects are validated but left out.
 * Throws on bad metadata so a broken project fails the build instead of shipping.
 */
export function parseProjects(modules: Record<string, ProjectMeta | undefined>): Project[] {
  return Object.entries(modules)
    .map(([file, meta]) => {
      const slug = file.split('/').at(-2) ?? '';
      const where = `projects/${slug}/package.json`;

      if (!SLUG_PATTERN.test(slug)) {
        throw new Error(`Project folder "${slug}" must be kebab-case (a-z, 0-9, -).`);
      }
      if (!meta) {
        throw new Error(`${where} is missing the "curiosity" field.`);
      }
      if (!meta.title?.trim()) {
        throw new Error(`${where} needs a "curiosity.title".`);
      }
      if (!meta.description?.trim()) {
        throw new Error(`${where} needs a "curiosity.description".`);
      }
      if (!meta.created || !DATE_PATTERN.test(meta.created)) {
        throw new Error(`${where} needs a "curiosity.created" date as YYYY-MM-DD.`);
      }

      if (meta.card !== undefined && !CARD_STYLES.includes(meta.card)) {
        throw new Error(`${where} has an unknown "curiosity.card". Use "polaroid" or "postcard".`);
      }

      if (meta.unlisted !== undefined && typeof meta.unlisted !== 'boolean') {
        throw new Error(`${where} has a non-boolean "curiosity.unlisted".`);
      }
      if (meta.unlisted) return null;

      return {
        slug,
        title: meta.title,
        description: meta.description,
        tags: meta.tags ?? [],
        created: meta.created,
        card: meta.card ?? 'polaroid',
      };
    })
    .filter((project): project is Project => project !== null)
    .sort((a, b) => b.created.localeCompare(a.created) || a.title.localeCompare(b.title));
}

// Every folder in projects/ except `_`-prefixed ones (such as `_template`).
// Importing only the `curiosity` key keeps the rest of each package.json out of the bundle.
const modules = import.meta.glob<ProjectMeta | undefined>(
  ['../../../projects/*/package.json', '!../../../projects/_*/package.json'],
  { eager: true, import: 'curiosity' }
);

export const PROJECTS: Project[] = parseProjects(modules);
