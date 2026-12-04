import { Shapes } from 'lucide-react';
import { useState } from 'react';
import { Board, EMPTY_NOTE } from './canvas/Board';
import { Memo, ProjectCard } from './canvas/Pieces';
import { loadView, saveView, type View } from './canvas/storage';
import { PROJECTS, type Project } from './projects';
import { ToolButton, Toolbar } from './Toolbar';

// A few resting tilts so the list still looks like a pinboard.
const TILTS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'];

/** The plain, scrollable view: the same cards in a grid. Phones start here. */
function ListPage({ projects, onShowBoard }: { projects: Project[]; onShowBoard: () => void }) {
  return (
    <main className="mx-auto max-w-5xl px-4 pb-32 pt-12 sm:px-6 sm:pt-20">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Emily&apos;s Curiosities{' '}
          <span aria-hidden="true" className="text-sakura">
            ♡
          </span>
        </h1>
        <p className="mt-3 text-sm text-ink-soft dark:text-moon/70">
          Small projects and experiments. (｡•ᴗ•｡)
        </p>
      </header>

      {projects.length === 0 ? (
        <Memo message={EMPTY_NOTE} className="max-w-56" />
      ) : (
        <ul aria-label="Projects" className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <li
              key={project.slug}
              className={`mx-auto w-full ${project.card === 'postcard' ? 'max-w-80' : 'max-w-72'} ${TILTS[index % TILTS.length]} motion-reduce:rotate-0`}
            >
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      )}

      <Toolbar label="View">
        <ToolButton label="Board view" onClick={onShowBoard}>
          <Shapes aria-hidden="true" className="size-4" />
          <span>Board</span>
        </ToolButton>
      </Toolbar>
    </main>
  );
}

function defaultView(): View {
  // Dragging cards fights with scrolling on phones, so phones start on the list.
  const narrow =
    typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 639px)').matches;
  return narrow ? 'list' : 'canvas';
}

export default function App({ projects = PROJECTS }: { projects?: Project[] }) {
  const [view, setView] = useState<View>(() => loadView() ?? defaultView());

  function choose(next: View) {
    setView(next);
    saveView(next);
  }

  return view === 'canvas' ? (
    <Board projects={projects} onShowList={() => choose('list')} />
  ) : (
    <ListPage projects={projects} onShowBoard={() => choose('canvas')} />
  );
}
