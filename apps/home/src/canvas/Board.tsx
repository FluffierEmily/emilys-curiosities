import { List, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import type { Project } from '../projects';
import { ToolButton, ToolDivider, Toolbar } from '../Toolbar';
import {
  CELL,
  columnsFor,
  initialCamera,
  layoutWidth,
  scatter,
  zoomCamera,
  type Placement,
  type Point,
} from './layout';
import { CHUNK, chunkRange, fieldStickerById, fieldStickers, type Rect } from './field';
import { Memo, ProjectCard, Sticker, type StickerKind } from './Pieces';
import { loadPositions, savePositions } from './storage';
import { useCamera } from './useCamera';

type Item =
  | { id: string; kind: 'project'; project: Project }
  | { id: string; kind: 'note'; message: string }
  | { id: string; kind: 'sticker'; sticker: StickerKind; home: (columns: number) => Placement };

type Gesture =
  | { kind: 'item'; id: string; pointerId: number; start: Point; origin: Point; moved: boolean }
  | { kind: 'pan'; pointerId: number; start: Point; origin: Point };

export const HELLO_NOTE =
  'Drag a card or a sticker to move it ♡ Click a card to open its project. Tidy up puts everything back.';
export const EMPTY_NOTE = 'No projects yet ♡';

function sticker(
  sticker: StickerKind,
  home: (columns: number) => Placement
): Extract<Item, { kind: 'sticker' }> {
  return { id: `sticker:${sticker}`, kind: 'sticker', sticker, home };
}

/** Stickers sit at fixed spots around the heading and between the first two rows. */
const STICKERS = [
  sticker('star', () => ({ x: 312, y: -190, rotate: 12 })),
  sticker('strawberry', (columns) => ({ x: Math.max(400, layoutWidth(columns) * 0.5), y: -150, rotate: -12 })),
  sticker('cherries', (columns) => ({ x: Math.max(470, layoutWidth(columns) - 200), y: -196, rotate: 6 })),
  sticker('heart', (columns) => ({ x: Math.max(540, layoutWidth(columns) - 80), y: -104, rotate: -10 })),
  sticker('flower', () => ({ x: -44, y: CELL.height - 28, rotate: 8 })),
  sticker('blueberries', (columns) => ({ x: Math.min(2, columns) * CELL.width - 36, y: CELL.height - 4, rotate: -8 })),
];

/** Pixels a pointer must travel before a press on a card becomes a drag instead of a click. */
const DRAG_THRESHOLD = 4;
const NUDGE = 16;
const ARROWS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};
/**
 * Ctrl + wheel zoom. A mouse wheel sends a delta of about 100 per notch and a
 * trackpad pinch sends a few units per event. Capping the delta limits one notch
 * to a 14% step and leaves pinches continuous.
 */
const WHEEL_ZOOM_SPEED = 0.006;
const WHEEL_DELTA_CAP = 25;
const BUTTON_ZOOM_STEP = 1.25;

function buildItems(projects: Project[]): Item[] {
  const items: Item[] = projects.map((project) => ({
    id: `project:${project.slug}`,
    kind: 'project',
    project,
  }));
  // The memo takes the second slot so the newest project gets the first.
  items.splice(Math.min(1, items.length), 0, {
    id: 'note:hello',
    kind: 'note',
    message: projects.length > 0 ? HELLO_NOTE : EMPTY_NOTE,
  });
  return [...items, ...STICKERS];
}

/**
 * The index page as a pannable, zoomable pinboard of draggable project cards.
 * Dragged positions are saved per visitor. Tidy up restores the default layout.
 */
export function Board({ projects, onShowList }: { projects: Project[]; onShowList: () => void }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);

  const [columns] = useState(() => columnsFor(window.innerWidth));
  const { camera, easeTo, jumpTo, panBy } = useCamera(() => initialCamera(columns, window.innerWidth));
  const [moved, setMoved] = useState<Record<string, Point>>(loadPositions);
  const [stack, setStack] = useState<string[]>([]);
  const [dragging, setDragging] = useState<string | null>(null);
  const [panning, setPanning] = useState(false);
  const [viewSize, setViewSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));

  useEffect(() => {
    const onResize = () => setViewSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const items = useMemo(() => buildItems(projects), [projects]);
  const home = useMemo(() => {
    const scattered = items.filter((item) => item.kind !== 'sticker').map((item) => item.id);
    const placements = scatter(scattered, columns);
    for (const item of items) {
      if (item.kind === 'sticker') placements[item.id] = item.home(columns);
    }
    return placements;
  }, [items, columns]);

  // Procedural stickers stay out of the area around the default layout.
  const keepClear = useMemo<Rect>(() => {
    const spots = Object.values(home);
    return {
      left: Math.min(...spots.map((spot) => spot.x)) - 40,
      top: -240,
      right: Math.max(...spots.map((spot) => spot.x)) + 300,
      bottom: Math.max(...spots.map((spot) => spot.y)) + 380,
    };
  }, [home]);

  // Chunks on screen plus half a chunk around it, so stickers exist before they scroll in.
  const margin = CHUNK / 2;
  const { x0, x1, y0, y1 } = chunkRange({
    left: -camera.x / camera.zoom - margin,
    top: -camera.y / camera.zoom - margin,
    right: (viewSize.width - camera.x) / camera.zoom + margin,
    bottom: (viewSize.height - camera.y) / camera.zoom + margin,
  });
  const field = useMemo(() => {
    const stickers = fieldStickers({ x0, x1, y0, y1 }, keepClear);
    // A sticker the visitor moved stays, even when its home chunk is off screen.
    const shown = new Set(stickers.map((sticker) => sticker.id));
    for (const id of Object.keys(moved)) {
      const sticker = shown.has(id) ? undefined : fieldStickerById(id, keepClear);
      if (sticker) stickers.push(sticker);
    }
    return stickers;
  }, [x0, x1, y0, y1, keepClear, moved]);
  const fieldHome = useMemo(() => new Map(field.map((sticker) => [sticker.id, sticker])), [field]);

  const placeOf = (id: string): Placement => ({ ...(home[id] ?? fieldHome.get(id)), ...moved[id] });

  useEffect(() => {
    if (!dragging) savePositions(moved);
  }, [moved, dragging]);

  const raise = useCallback((id: string) => {
    setStack((ids) => (ids.at(-1) === id ? ids : [...ids.filter((other) => other !== id), id]));
  }, []);

  // Wheel pans; ctrl/cmd + wheel (and trackpad pinch) zooms. Needs a non-passive
  // listener so it can stop the browser from scrolling or zooming the page.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
      if (event.ctrlKey || event.metaKey) {
        const rect = viewport.getBoundingClientRect();
        const delta = Math.max(-WHEEL_DELTA_CAP, Math.min(WHEEL_DELTA_CAP, event.deltaY * unit));
        const factor = Math.exp(-delta * WHEEL_ZOOM_SPEED);
        easeTo((c) => zoomCamera(c, event.clientX - rect.left, event.clientY - rect.top, factor));
      } else {
        panBy(-event.deltaX * unit, -event.deltaY * unit);
      }
    };
    viewport.addEventListener('wheel', onWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', onWheel);
  }, [easeTo, panBy]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || gesture.current) return;
    suppressClick.current = false;
    const start = { x: event.clientX, y: event.clientY };
    const id = (event.target as Element).closest<HTMLElement>('[data-item-id]')?.dataset.itemId;

    if (id) {
      const { x, y } = placeOf(id);
      gesture.current = { kind: 'item', id, pointerId: event.pointerId, start, origin: { x, y }, moved: false };
      raise(id);
    } else {
      gesture.current = { kind: 'pan', pointerId: event.pointerId, start, origin: camera };
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setPanning(true);
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.pointerId !== event.pointerId) return;
    const dx = event.clientX - g.start.x;
    const dy = event.clientY - g.start.y;

    if (g.kind === 'pan') {
      jumpTo({ ...camera, x: g.origin.x + dx, y: g.origin.y + dy });
      return;
    }
    if (!g.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      // Capture only once it is a real drag: capturing earlier would retarget
      // the click away from the card's link and break plain clicks.
      g.moved = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setDragging(g.id);
    }
    const zoom = camera.zoom;
    setMoved((m) => ({ ...m, [g.id]: { x: g.origin.x + dx / zoom, y: g.origin.y + dy / zoom } }));
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.pointerId !== event.pointerId) return;
    gesture.current = null;
    if (g.kind === 'item' && g.moved) suppressClick.current = true;
    setDragging(null);
    setPanning(false);
  }

  /** A drag that ends over a card must not also follow its link. */
  function onClickCapture(event: MouseEvent) {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  function nudge(event: KeyboardEvent, id: string) {
    const direction = ARROWS[event.key];
    if (!direction) return;
    event.preventDefault();
    const step = event.shiftKey ? NUDGE * 4 : NUDGE;
    const { x, y } = placeOf(id);
    setMoved((m) => ({ ...m, [id]: { x: x + direction.x * step, y: y + direction.y * step } }));
    raise(id);
  }

  /** Pan so a keyboard-focused card is fully on screen. */
  function reveal(element: HTMLElement) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const view = viewport.getBoundingClientRect();
    const card = element.getBoundingClientRect();
    const margin = { side: 24, top: 24, bottom: 88 }; // bottom clears the toolbar
    let dx = 0;
    let dy = 0;
    if (card.left < view.left + margin.side) dx = view.left + margin.side - card.left;
    else if (card.right > view.right - margin.side) dx = view.right - margin.side - card.right;
    if (card.top < view.top + margin.top) dy = view.top + margin.top - card.top;
    else if (card.bottom > view.bottom - margin.bottom) dy = view.bottom - margin.bottom - card.bottom;
    if (dx || dy) easeTo((c) => ({ ...c, x: c.x + dx, y: c.y + dy }));
  }

  /** Zoom around the middle of the screen. `factor` gets the target camera's zoom. */
  function zoomAroundCentre(factor: (zoom: number) => number) {
    const viewport = viewportRef.current;
    const cx = (viewport?.clientWidth ?? 0) / 2;
    const cy = (viewport?.clientHeight ?? 0) / 2;
    easeTo((c) => zoomCamera(c, cx, cy, factor(c.zoom)));
  }

  function tidyUp() {
    setMoved({});
    setStack([]);
    easeTo(() => initialCamera(columns, viewportRef.current?.clientWidth || window.innerWidth));
  }

  function itemProps(id: string): { style: CSSProperties; className: string; 'data-item-id': string } {
    const place = placeOf(id);
    const lifted = dragging === id;
    return {
      'data-item-id': id,
      style: {
        transform: `translate(${place.x}px, ${place.y}px) rotate(${lifted ? 0 : place.rotate}deg) scale(${lifted ? 1.05 : 1})`,
        zIndex: stack.indexOf(id) + 1,
      },
      className: `absolute left-0 top-0 ${lifted ? 'cursor-grabbing' : 'cursor-grab transition-transform duration-300 ease-out motion-reduce:transition-none'}`,
    };
  }

  return (
    <main className="fixed inset-0 overflow-hidden">
      <div
        ref={viewportRef}
        data-testid="board"
        className={`board-dots absolute inset-0 touch-none overflow-hidden select-none ${panning ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{
          backgroundPosition: `${camera.x}px ${camera.y}px, 0 0, 0 0`,
          backgroundSize: `${22 * camera.zoom}px ${22 * camera.zoom}px, 100% 100%, 100% 100%`,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={onClickCapture}
        // Focusing an off-screen card can scroll even an overflow-hidden box; undo it.
        onScroll={(event) => {
          event.currentTarget.scrollTop = 0;
          event.currentTarget.scrollLeft = 0;
        }}
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})` }}
        >
          <header className="absolute -top-44 left-0 w-max">
            <h1 className="text-5xl font-bold leading-[0.95] tracking-tight">
              <span className="block">Emily&apos;s</span> Curiosities{' '}
              <span aria-hidden="true" className="text-sakura">
                ♡
              </span>
            </h1>
            <p className="mt-3 text-sm text-ink-soft dark:text-moon/70">
              Small projects and experiments. (｡•ᴗ•｡)
            </p>
          </header>

          <ul aria-label="Projects">
            {items.map((item) =>
              item.kind === 'project' ? (
                <li
                  key={item.id}
                  {...itemProps(item.id)}
                  onFocus={(event) => {
                    raise(item.id);
                    reveal(event.currentTarget);
                  }}
                >
                  <ProjectCard
                    project={item.project}
                    lifted={dragging === item.id}
                    className={item.project.card === 'postcard' ? 'w-64' : 'w-56'}
                    onKeyDown={(event) => nudge(event, item.id)}
                  />
                </li>
              ) : null
            )}
          </ul>

          {items.map((item) => {
            if (item.kind === 'project') return null;
            const lifted = dragging === item.id;
            return (
              <div key={item.id} {...itemProps(item.id)}>
                <div className={lifted ? '' : 'hop'}>
                  {item.kind === 'note' ? (
                    <Memo message={item.message} className="w-56" />
                  ) : (
                    <Sticker kind={item.sticker} />
                  )}
                </div>
              </div>
            );
          })}

          {field.map((sticker) => (
            <div key={sticker.id} {...itemProps(sticker.id)}>
              <div className={dragging === sticker.id ? '' : 'hop'}>
                <Sticker kind={sticker.kind} className={sticker.size} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <Toolbar label="Board controls">
        <ToolButton label="Zoom out" onClick={() => zoomAroundCentre(() => 1 / BUTTON_ZOOM_STEP)}>
          <ZoomOut aria-hidden="true" className="size-4" />
        </ToolButton>
        <ToolButton label="Reset zoom" onClick={() => zoomAroundCentre((zoom) => 1 / zoom)}>
          <span className="w-9 text-xs tabular-nums">{Math.round(camera.zoom * 100)}%</span>
        </ToolButton>
        <ToolButton label="Zoom in" onClick={() => zoomAroundCentre(() => BUTTON_ZOOM_STEP)}>
          <ZoomIn aria-hidden="true" className="size-4" />
        </ToolButton>
        <ToolDivider />
        <ToolButton label="Tidy up" onClick={tidyUp}>
          <Sparkles aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">Tidy up</span>
        </ToolButton>
        <ToolButton label="List view" onClick={onShowList}>
          <List aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">List</span>
        </ToolButton>
      </Toolbar>
    </main>
  );
}
