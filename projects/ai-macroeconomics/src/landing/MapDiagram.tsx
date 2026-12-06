// The policy map: funding streams fill the page's reservoir, which pays out to households.
// Drawn at a fixed natural size, scaled by a zoom level, inside a canvas wider than the text column that you can drag, scroll or arrow-key around.
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { routeLabelPoint, routePath } from './map-geometry';
import { usePage, type Flow, type FlowKind as Kind, type Glyph } from './page';
import { InfoTip } from './Rich';

const CSS = `
@keyframes map-dash { to { stroke-dashoffset: -40; } }
.map-flow { animation: map-dash 2.4s linear infinite; }
@media (prefers-reduced-motion: reduce) { .map-flow { animation: none; } }
`;

const INK: Record<Kind, string> = { money: '#005cbb', rule: '#198f4b', goods: '#4d4bbe' };

const LABEL_TONE: Record<Kind, string> = {
  money: 'text-sky-900 ring-sky-200',
  rule: 'text-pink-900 ring-pink-200',
  goods: 'text-violet-900 ring-violet-200',
};

const keyOf = (f: Flow) => `${f.from}>${f.to}`;

const GLYPHS: Record<Glyph, string> = {
  reservoir: 'M3 14c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M3 18c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M12 3v7m-3-3 3 3 3-3',
  home: 'M4 11 12 4l8 7v9H4Z M10 20v-5h4v5',
};

function ActorGlyph({ glyph }: { glyph: Glyph }) {
  const d = GLYPHS[glyph];
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

function NodeCard({ id, dim, onOpen, onHover }: { id: string; dim: boolean; onOpen: (id: string) => void; onHover: (id: string | null) => void }) {
  const { nodeView, map } = usePage();
  const { pos, cardW: CARD_W, cardH: CARD_H, reservoir } = map.layout;
  const v = nodeView(id);
  const [x, y] = pos[id];
  return (
    <button
      type="button"
      data-map-node={id}
      onClick={() => onOpen(id)}
      onPointerEnter={() => onHover(id)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(id)}
      onBlur={() => onHover(null)}
      aria-label={`${v.name}: ${v.tagline} Open details`}
      className={`group absolute flex items-center gap-2.5 rounded-2xl bg-white px-2.5 text-left shadow-[0_8px_20px_-12px_rgba(30,64,120,0.45)] ring-1 transition-[opacity,box-shadow,background-color] duration-300 hover:bg-pink-50 hover:ring-pink-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
        id === reservoir ? 'ring-sky-300' : 'ring-sky-200'
      } ${dim ? 'opacity-40' : 'opacity-100'}`}
      style={{ left: x - CARD_W / 2, top: y - CARD_H / 2, width: CARD_W, height: CARD_H }}
    >
      <span
        aria-hidden
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[0.85rem] font-bold tracking-tight ${v.policy ? 'bg-sky-700 text-white' : 'bg-pink-200 text-pink-900'}`}
      >
        {v.actor ? <ActorGlyph glyph={v.actor.glyph} /> : id}
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] leading-tight font-semibold tracking-wide text-sky-800 uppercase">{v.kicker}</span>
        <span className="mt-0.5 block text-[15px] leading-[1.2] font-semibold text-slate-900">{v.name}</span>
      </span>
    </button>
  );
}

function Lake() {
  const { cx, cy, rx, ry } = usePage().map.layout.lake;
  return (
    <g aria-hidden>
      <defs>
        <radialGradient id="map-lake" cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#dfecfd" />
          <stop offset="1" stopColor="#a5d8f7" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx + 14} ry={ry + 12} fill="#dfecfd" opacity="0.7" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#map-lake)" />
      {[
        [cx - 70, cy - 70],
        [cx + 60, cy + 72],
      ].map(([x, y]) => (
        <path key={x} d={`M${x - 18} ${y} q9 -6 18 0 t18 0`} stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.9" />
      ))}
    </g>
  );
}

function FlowPath({ f, on }: { f: Flow; on: boolean }) {
  const r = usePage().map.layout.routes[keyOf(f)];
  if (!r) return null;
  const d = routePath(r);
  const marker = `url(#map-arrow-${f.kind})`;
  return (
    <g data-map-flow={keyOf(f)} opacity={on ? 1 : 0.18} className="transition-opacity duration-300">
      {f.kind === 'money' ? (
        <>
          <path d={d} stroke="#c0d9fb" strokeWidth={r.main ? 16 : 12} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={r.later ? '14 10' : undefined} />
          <path d={d} stroke="#5898ee" strokeWidth={r.main ? 5 : 4} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={r.later ? '14 10' : undefined} markerEnd={marker} />
          <path className="map-flow" d={d} stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 16" />
        </>
      ) : f.kind === 'rule' ? (
        <path d={d} stroke="#6dc486" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.1 9" markerEnd={marker} />
      ) : (
        <path className="map-flow" d={d} stroke="#5e5ce6" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="12 8" markerEnd={marker} />
      )}
    </g>
  );
}

/** The canvas's widest size: wider than the text column, but never wider than this. */
const CANVAS_MAX_W = 1400;

/**
 * Measures the map's column so the canvas can break out of it: centred on the viewport, as wide as
 * CANVAS_MAX_W allows, and always a gutter short of the viewport's edges.
 */
function useBreakout() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      // The body excludes a reserved scrollbar gutter, which documentElement.clientWidth may not.
      const vw = Math.min(document.documentElement.clientWidth, document.body.clientWidth || Infinity);
      const gutter = vw >= 640 ? 24 : 12;
      const column = el.getBoundingClientRect();
      const width = Math.max(column.width, Math.min(CANVAS_MAX_W, vw - 2 * gutter));
      const left = column.left - (vw - width) / 2;
      setBox((b) => (b && b.left === left && b.width === width ? b : { left, width }));
    };
    update();
    window.addEventListener('resize', update);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    ro?.observe(el);
    return () => {
      window.removeEventListener('resize', update);
      ro?.disconnect();
    };
  }, []);
  return { ref, box };
}

/** Mouse drag-to-pan on a scroll container. Touch and trackpads keep native scrolling. */
function useDragPan() {
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const swallowClick = useRef(false);
  const [dragging, setDragging] = useState(false);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    swallowClick.current = false;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = e.currentTarget;
    drag.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = e.currentTarget;
    if (!d) return;
    if (!(e.buttons & 1)) return end();
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    el.scrollLeft = d.left - dx;
    el.scrollTop = d.top - dy;
  };
  const end = () => {
    if (drag.current?.moved) {
      swallowClick.current = true;
      setDragging(false);
    }
    drag.current = null;
  };
  // A drag that ends over a card must not open it.
  const onClickCapture = (e: ReactMouseEvent) => {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  };
  return { dragging, handlers: { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end, onClickCapture } };
}

/** Flow label on its path. With a note it is a button that explains the arrow in a tooltip. */
function FlowLabel({ f, on }: { f: Flow; on: boolean }) {
  const { map, flowNotes, nodeName } = usePage();
  const r = map.layout.routes[keyOf(f)];
  if (!r) return null;
  const [lx, ly] = routeLabelPoint(r);
  const note = flowNotes[keyOf(f)];
  const look = `block rounded-full bg-white px-3 py-0.5 text-[14px] font-medium whitespace-nowrap shadow-sm ring-1 transition-[opacity,background-color] duration-300 ${LABEL_TONE[f.kind]} ${on ? 'opacity-100' : 'opacity-30'}`;
  return (
    <span data-map-label={keyOf(f)} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: lx, top: ly }}>
      {note ? (
        <InfoTip
          label={`Arrow from ${nodeName(f.from)} to ${nodeName(f.to)}: ${f.label}`}
          width={260}
          estHeight={120}
          className={`${look} cursor-help underline decoration-current/40 decoration-dotted underline-offset-[3px] hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700`}
          tip={
            <>
              <span className="mb-0.5 block font-semibold text-slate-900">
                {nodeName(f.from)} → {nodeName(f.to)}
              </span>
              <span className="block">{note}</span>
            </>
          }
        >
          {f.label}
        </InfoTip>
      ) : (
        <span aria-hidden className={look}>
          {f.label}
        </span>
      )}
    </span>
  );
}

function Legend() {
  const { policyKey, layout } = usePage().map;
  const hasLater = Object.values(layout.routes).some((r) => r.later);
  return (
    <ul aria-label="Map key" className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.8rem] text-slate-700 sm:gap-x-5 sm:text-sm">
      <li className="flex items-center gap-1.5">
        <svg aria-hidden width="30" height="12">
          <path d="M3 6h24" stroke="#c0d9fb" strokeWidth="10" strokeLinecap="round" />
          <path d="M3 6h24" stroke="#5898ee" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
        Money
      </li>
      <li className="flex items-center gap-1.5">
        <svg aria-hidden width="30" height="12">
          <path d="M3 6h24" stroke="#6dc486" strokeWidth="3.5" strokeDasharray="0.1 7" strokeLinecap="round" />
        </svg>
        Rules and support
      </li>
      <li className="flex items-center gap-1.5">
        <svg aria-hidden width="30" height="12">
          <path d="M3 6h24" stroke="#5e5ce6" strokeWidth="3.5" strokeDasharray="8 5" strokeLinecap="round" />
        </svg>
        Goods
      </li>
      {hasLater && (
        <li className="flex items-center gap-1.5">
          <svg aria-hidden width="30" height="12">
            <path d="M3 6h24" stroke="#5898ee" strokeWidth="3.5" strokeDasharray="9 6" strokeLinecap="round" />
          </svg>
          Starts later
        </li>
      )}
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-sky-700 text-[0.55rem] font-bold text-white">
          {policyKey.letter}
        </span>
        {policyKey.label}
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="inline-block h-5 w-5 rounded-full bg-pink-200 ring-1 ring-pink-300" />
        Part of the economy
      </li>
    </ul>
  );
}

/** Largest zoom step, and the zoom below which text is too small to read (a tap then zooms in). */
const ZOOM_MAX = 1.25;
/** Below this, a tap anywhere first zooms to ZOOM_OVERVIEW, where cards are big enough to tap and neighbours stay in view. */
const ZOOM_TINY = 0.4;
const ZOOM_OVERVIEW = 0.55;
/** Below this, tapping empty canvas zooms on in to 100%. */
const ZOOM_READABLE = 0.7;
/** Zoom levels for the + and − buttons. */
const LEVELS = [0.55, 0.75, 1, ZOOM_MAX];

type Anchor = { mx: number; my: number; ax: number; ay: number };

const iconBtn =
  'grid h-10 w-10 place-items-center rounded-full bg-white text-sky-900 shadow-sm ring-1 ring-sky-200 transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:opacity-40 disabled:hover:bg-white';

export function MapDiagram({ onOpen }: { onOpen: (id: string) => void }) {
  const { flows, map } = usePage();
  const { width: MAP_W, height: MAP_H, pos: NODE_POS, cardW: CARD_W } = map.layout;
  /** Horizontal extent of the cards, so the desktop map can open with every card fully in view. */
  const CONTENT_L = Math.min(...Object.values(NODE_POS).map((p) => p[0])) - CARD_W / 2 - 32;
  const CONTENT_R = Math.max(...Object.values(NODE_POS).map((p) => p[0])) + CARD_W / 2 + 48;
  const [hover, setHover] = useState<string | null>(null);
  const related = (f: Flow) => !hover || f.from === hover || f.to === hover;
  const dimNode = (id: string) => !!hover && hover !== id && !flows.some((f) => (f.from === hover && f.to === id) || (f.to === hover && f.from === id));

  const { ref: columnRef, box } = useBreakout();
  const scroller = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const { dragging, handlers } = useDragPan();
  const [edges, setEdges] = useState({ start: false, end: false });

  // Zoom: "fit" follows the available width and screen height; "free" is a chosen scale.
  const [pad, setPad] = useState(24);
  const [fit, setFit] = useState(1);
  const [mode, setMode] = useState<'fit' | 'free' | null>(null);
  const [free, setFree] = useState(1);
  const zoom = mode === 'free' ? Math.max(fit, free) : fit;
  const isFit = zoom <= fit + 0.001;
  const pending = useRef<Anchor | 'initial' | null>(null);

  const updateEdges = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const start = el.scrollLeft > 4;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdges((s) => (s.start === start && s.end === end ? s : { start, end }));
  }, []);

  const started = useRef(false);
  const measureFit = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const p = window.innerWidth < 640 ? 12 : 24;
    const w = el.clientWidth - 2 * p;
    const h = window.innerHeight - 150;
    const f = Math.max(0.12, w > 0 ? Math.min(1, w / MAP_W, Math.max(h, 200) / MAP_H) : 1);
    setPad(p);
    setFit(f);
    // First measurement: phones and tablets start on the whole map. Desktops start at the largest zoom
    // (up to 100%) that shows every card in full and fits the screen height.
    if (!started.current) {
      started.current = true;
      pending.current = 'initial';
      if (window.innerWidth >= 1024) {
        const byHeight = (window.innerHeight - 130) / MAP_H;
        const byWidth = (el.clientWidth - 2 * p) / (CONTENT_R - CONTENT_L);
        setFree(Math.max(f, Math.min(1, byHeight, byWidth)));
        setMode('free');
      } else setMode('fit');
    }
  }, [MAP_W, MAP_H, CONTENT_L, CONTENT_R]);

  useLayoutEffect(() => {
    if (box) measureFit();
  }, [box, measureFit]);

  useEffect(() => {
    window.addEventListener('resize', measureFit);
    return () => window.removeEventListener('resize', measureFit);
  }, [measureFit]);

  // After a zoom change, keep the anchor point where it was on screen.
  useLayoutEffect(() => {
    const el = scroller.current;
    const c = canvas.current;
    const a = pending.current;
    pending.current = null;
    if (!el || !c) return;
    if (a === 'initial') {
      // Centre the cards when they fit; otherwise start at the leftmost card so none is cut in half.
      const spare = el.clientWidth - (CONTENT_R - CONTENT_L) * zoom;
      el.scrollLeft = Math.max(0, pad + CONTENT_L * zoom - Math.max(0, spare / 2));
    } else if (a) {
      const r = c.getBoundingClientRect();
      el.scrollLeft += r.left + a.mx * zoom - a.ax;
      const dy = r.top + a.my * zoom - a.ay;
      if (Math.abs(dy) > 1) window.scrollBy({ top: dy, behavior: 'instant' });
    }
    updateEdges();
  }, [zoom, pad, mode, updateEdges, CONTENT_L, CONTENT_R]);

  const zoomTo = (z: number, at?: { x: number; y: number }) => {
    if (Math.abs(Math.max(fit, Math.min(ZOOM_MAX, z)) - zoom) < 0.001) return;
    const el = scroller.current;
    const c = canvas.current;
    if (el && c) {
      const r = c.getBoundingClientRect();
      const s = el.getBoundingClientRect();
      // Default anchor: the middle of the part of the map that is on screen.
      const ax = at?.x ?? (Math.max(r.left, s.left) + Math.min(r.right, s.right)) / 2;
      const ay = at?.y ?? (Math.max(r.top, 0) + Math.min(r.bottom, window.innerHeight)) / 2;
      pending.current = { mx: (ax - r.left) / zoom, my: (ay - r.top) / zoom, ax, ay };
    }
    const next = Math.min(ZOOM_MAX, z);
    if (next <= fit + 0.001) setMode('fit');
    else {
      setFree(next);
      setMode('free');
    }
  };
  // + and − step through fixed levels (with "fit" as the lowest), so one press from the phone overview reaches a readable size.
  const levels = [fit, ...LEVELS.filter((l) => l > fit + 0.02)];
  const zoomIn = () => zoomTo(levels.find((l) => l > zoom + 0.001) ?? ZOOM_MAX);
  const zoomOut = () => zoomTo([...levels].reverse().find((l) => l < zoom - 0.001) ?? fit);

  const onKey = (e: ReactKeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') zoomIn();
    else if (e.key === '-') zoomOut();
    else if (e.key === '0') zoomTo(fit);
    else return;
    e.preventDefault();
  };

  // While the map is tiny, a tap or click anywhere (cards included) zooms to an overview around that point.
  // At the overview, cards open as usual and a tap on empty canvas zooms on in to 100%.
  // Keyboard activation (detail 0) always opens cards and labels.
  const tapToZoom = (e: ReactMouseEvent) => {
    if (zoom >= ZOOM_READABLE || e.detail === 0) return;
    const onControl = !!(e.target as Element).closest('button');
    if (zoom >= ZOOM_TINY && onControl) return;
    e.preventDefault();
    e.stopPropagation();
    zoomTo(zoom < ZOOM_TINY ? Math.max(ZOOM_OVERVIEW, zoom * 1.5) : 1, { x: e.clientX, y: e.clientY });
  };

  const scrollable = edges.start || edges.end;
  const nodes = Object.keys(NODE_POS);

  return (
    <div>
      <style>{CSS}</style>
      <div className="mb-3">
        <Legend />
      </div>
      {/* The zoom controls stay in reach while the map is on screen. */}
      <div className="pointer-events-none sticky top-2 z-20 mb-2 flex justify-end">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/85 p-1 shadow-sm ring-1 ring-sky-100 backdrop-blur" role="group" aria-label="Map zoom">
          <button type="button" className={iconBtn} onClick={zoomOut} disabled={isFit} aria-label="Zoom out">
            <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M5 10h10" />
            </svg>
          </button>
          <span aria-live="polite" className="w-11 text-center text-sm font-semibold text-sky-900 tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button type="button" className={iconBtn} onClick={zoomIn} disabled={zoom >= ZOOM_MAX - 0.001} aria-label="Zoom in">
            <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M5 10h10M10 5v10" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => zoomTo(isFit ? 1 : fit)}
            disabled={isFit && fit >= 0.999}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-sky-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:opacity-40"
          >
            {isFit ? 'Zoom in to read' : 'Fit whole map'}
          </button>
        </div>
      </div>

      <div ref={columnRef}>
        <div className="relative" style={box ? { marginLeft: -box.left, width: box.width } : undefined}>
          <div
            ref={scroller}
            tabIndex={0}
            role="region"
            aria-label="Policy map. Scrolls sideways: drag, scroll, or use the arrow keys; plus and minus zoom. Each card opens its details."
            onScroll={updateEdges}
            onKeyDown={onKey}
            {...handlers}
            className={`overflow-x-auto overscroll-x-contain [scrollbar-width:thin] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-sky-700 ${
              dragging ? 'cursor-grabbing select-none' : scrollable ? 'cursor-grab' : ''
            }`}
          >
            <div className="mx-auto w-max" style={{ padding: `4px ${pad}px ${pad}px` }}>
              {/* Sized to the scaled map so the scroll extents match what is drawn. */}
              <div className="relative" style={{ width: MAP_W * zoom, height: MAP_H * zoom }}>
                <div
                  ref={canvas}
                  onClickCapture={tapToZoom}
                  className={`absolute top-0 left-0 origin-top-left overflow-hidden rounded-[2rem] bg-white/75 shadow-[0_24px_60px_-30px_rgba(30,90,160,0.45)] ring-1 ring-sky-100 select-none ${
                    zoom < ZOOM_TINY ? 'cursor-zoom-in' : ''
                  }`}
                  style={{
                    width: MAP_W,
                    height: MAP_H,
                    transform: `scale(${zoom})`,
                    backgroundImage: 'radial-gradient(circle, rgb(125 211 252 / 0.35) 1.2px, transparent 1.8px)',
                    backgroundSize: '28px 28px',
                  }}
                >
                  <svg aria-hidden viewBox={`0 0 ${MAP_W} ${MAP_H}`} width={MAP_W} height={MAP_H} className="absolute inset-0">
                    <defs>
                      {(Object.keys(INK) as Kind[]).map((k) => (
                        <marker key={k} id={`map-arrow-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
                          <path d="M0 0.8 9 5 0 9.2Z" fill={INK[k]} />
                        </marker>
                      ))}
                    </defs>
                    {flows.map((f) => (
                      <FlowPath key={keyOf(f)} f={f} on={related(f)} />
                    ))}
                    <Lake />
                  </svg>

                  {/* Each card is followed by the labels of its outgoing arrows, so Tab reads the map node by node. */}
                  {nodes.map((id) => (
                    <NodeGroup key={id} id={id} dim={dimNode(id)} onOpen={onOpen} onHover={setHover} related={related} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Narrow edge fades hint at more canvas off-screen. */}
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-[#f3f7fd] to-transparent transition-opacity duration-300 sm:w-8 ${edges.start ? 'opacity-100' : 'opacity-0'}`}
          />
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-[#f3f7fd] to-transparent transition-opacity duration-300 sm:w-8 ${edges.end ? 'opacity-100' : 'opacity-0'}`}
          />
        </div>
      </div>

      <p className="mt-3 text-center text-sm font-medium text-sky-900 sm:text-right">
        <span className="inline-block rounded-2xl bg-white/90 px-3 py-1 shadow-sm ring-1 ring-sky-100 sm:rounded-full">
          {[zoom < ZOOM_READABLE && 'Tap to zoom', scrollable && 'drag to move', 'tap a card or arrow label for details']
            .filter(Boolean)
            .join(' · ')
            .replace(/^./, (c) => c.toUpperCase())}
        </span>
      </p>
    </div>
  );
}

function NodeGroup({
  id,
  dim,
  onOpen,
  onHover,
  related,
}: {
  id: string;
  dim: boolean;
  onOpen: (id: string) => void;
  onHover: (id: string | null) => void;
  related: (f: Flow) => boolean;
}) {
  const { flows } = usePage();
  return (
    <>
      <NodeCard id={id} dim={dim} onOpen={onOpen} onHover={onHover} />
      {flows
        .filter((f) => f.from === id)
        .map((f) => (
          <FlowLabel key={keyOf(f)} f={f} on={related(f)} />
        ))}
    </>
  );
}
