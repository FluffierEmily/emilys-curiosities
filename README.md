# Emily's Curiosities

A collection of small projects. This repo is a pnpm and Turborepo monorepo deployed to Firebase Hosting.

Live site: <https://emilys-curiosities.web.app>

## Layout

```text
apps/home/            Index page with an overview of every project. Served at /.
projects/<slug>/      One folder per project. Served at /<slug>.
projects/_template/   Starting point for new projects. Not deployed.
packages/config/      Shared Vite, Vitest, and TypeScript config.
packages/firebase/    Firebase and Analytics setup shared by every site.
packages/theme/       Shared fonts and base styles.
scripts/              Build assembly and project scaffolding.
```

Each project is its own Vite and React app. The index page finds projects automatically. It reads the `curiosity` field in each `projects/*/package.json` file and lists the projects newest first. Folders whose names start with `_` are skipped.

## Getting started

1. Copy `.env.example` to `.env` and fill in the Firebase web app config. Every site reads this one root `.env` file.
2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Start a dev server:

   ```bash
   pnpm dev --filter=@curiosities/home        # the index page
   pnpm dev --filter=@curiosities/<slug>      # one project
   pnpm dev                                   # everything, each on its own port
   ```

   In development, each site runs on its own server, so links from the index page to a project don't work. To test the whole site with real paths, run `pnpm firebase:emulate`.

## Add a project

1. Scaffold it from the template:

   ```bash
   pnpm new-project my-idea "My Idea"
   pnpm install
   ```

2. In `projects/my-idea/package.json`, edit the `curiosity` field:

   ```json
   "curiosity": {
     "title": "My Idea",
     "description": "One or two sentences for the overview card.",
     "tags": ["react", "canvas"],
     "created": "2026-12-04",
     "card": "polaroid"
   }
   ```

   The folder name is the URL path, so it must be kebab-case. The build fails if `title`, `description`, or `created` is missing. `card` sets how the index board draws the project: `"polaroid"` (the default) or `"postcard"`. Add `"unlisted": true` to keep a project off the index board. It is still built and served at `/<slug>`.

3. Build the project in `projects/my-idea/src`. Follow the design rules in [DESIGN.md](DESIGN.md). To remove a project, delete its folder.

### Client-side routing in a project

Firebase Hosting serves `projects/<slug>/dist/index.html` at `/<slug>`. If a project uses client-side routes such as `/<slug>/settings`, add a rewrite to `firebase.json`:

```json
"rewrites": [{ "source": "/my-idea/**", "destination": "/my-idea/index.html" }]
```

## Available scripts

Run these from the repository root.

| Command | Description |
| --- | --- |
| `pnpm dev` | Start dev servers. Add `--filter=<package>` to start only one. |
| `pnpm build` | Type-check and bundle every site, then combine them into `dist/`. |
| `pnpm test` | Run the Vitest suite in every package. |
| `pnpm typecheck` | Type-check every package. |
| `pnpm lint` | Lint the whole repository with ESLint. |
| `pnpm new-project <slug> ["Title"]` | Create `projects/<slug>` from the template. |
| `pnpm deploy:preview` | Build and deploy to a Firebase Hosting preview channel. |
| `pnpm firebase:emulate` | Build and serve `dist/` through the Firebase Hosting emulator. |

## How the build works

`pnpm build` runs `turbo run typecheck bundle`. Turborepo builds each site into its own `dist/` folder and caches the result. Then `scripts/assemble.mjs` combines them for Firebase Hosting:

- `apps/home/dist` is copied to `dist/`.
- `projects/<slug>/dist` is copied to `dist/<slug>/`.

Shared dependency versions are set in the `catalog` section of `pnpm-workspace.yaml`. Packages refer to them as `"catalog:"`.

## Deployment

GitHub Actions deploys to Firebase Hosting on every push to `main` and creates a preview channel for each pull request. The workflows need:

- The `FIREBASE_SERVICE_ACCOUNT_EMILYS_CURIOSITIES` repository secret.
- The `VITE_FIREBASE_*` repository variables. To update them from your local `.env`, run `gh variable set -f .env`.
