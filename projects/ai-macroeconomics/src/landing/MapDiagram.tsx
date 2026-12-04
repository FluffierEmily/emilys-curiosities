// The policy map: funding streams fill the abundance reservoir, which pays the dividend to households.
// Drawn at a fixed natural size inside a full-bleed canvas you can drag, scroll or arrow-key around.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { flows, type NodeId } from './content';
import { groupLabel, nodeView } from './data';
import { CARD_H, CARD_W, LAKE, MAP_H, MAP_W, NODE_POS, ROUTES, routeLabelPoint, routePath } from './map-layout';

type Flow = (typeof flows)[number];
type Kind = Flow['kind'];

const CSS = `
@keyframes map-dash { to { stroke-dashoffset: -40; } }
.map-flow { animation: map-dash 2.4s linear infinite; }
@media (prefers-reduced-motion: reduce) { .map-flow { animation: none; } }
`;

const INK: Record<Kind, string> = { money: '#0284c7', rule: '#db2777', goods: '#7c3aed' };

const LABEL_TONE: Record<Kind, string> = {
  money: 'text-sky-900 ring-sky-200',
  rule: 'text-pink-900 ring-pink-200',
  goods: 'text-violet-900 ring-violet-200',
};

const keyOf = (f: Flow) => `${f.from}>${f.to}`;

function ActorGlyph({ id }: { id: NodeId }) {
  const d =
    id === 'ACCOUNT'
      ? 'M3 14c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M3 18c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M12 3v7m-3-3 3 3 3-3'
      : id === 'HOUSEHOLDS'
        ? 'M4 11 12 4l8 7v9H4Z M10 20v-5h4v5'
        : 'M3 9h18l-2-5H5Z M5 9v11h14V9 M10 20v-6h4v6';
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

function NodeCard({ id, dim, onOpen, onHover }: { id: NodeId; dim: boolean; onOpen: (id: NodeId) => void; onHover: (id: NodeId | null) => void }) {
  const v = nodeView(id);
  const [x, y] = NODE_POS[id];
  const kicker = v.policy ? groupLabel[v.policy.group] : id === 'ACCOUNT' ? 'The reservoir' : 'The economy';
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
        id === 'ACCOUNT' ? 'ring-sky-300' : 'ring-sky-200'
      } ${dim ? 'opacity-40' : 'opacity-100'}`}
      style={{ left: x - CARD_W / 2, top: y - CARD_H / 2, width: CARD_W, height: CARD_H }}
    >
      <span
        aria-hidden
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[0.78rem] font-bold tracking-tight ${v.policy ? 'bg-sky-700 text-white' : 'bg-pink-200 text-pink-900'}`}
      >
        {v.policy ? id : <ActorGlyph id={id} />}
      </span>
      <span className="min-w-0">
        <span className="block text-[11px] leading-tight font-semibold tracking-wide text-sky-800 uppercase">{kicker}</span>
        <span className="mt-0.5 block text-[13px] leading-[1.2] font-semibold text-slate-900">{v.name}</span>
      </span>
    </button>
  );
}

function Lake() {
  const { cx, cy, rx, ry } = LAKE;
  return (
    <g aria-hidden>
      <defs>
        <radialGradient id="map-lake" cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#e0f2fe" />
          <stop offset="1" stopColor="#a5d8f7" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx + 14} ry={ry + 12} fill="#e0f2fe" opacity="0.7" />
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
  const r = ROUTES[keyOf(f)];
  if (!r) return null;
  const d = routePath(r);
  const marker = `url(#map-arrow-${f.kind})`;
  return (
    <g data-map-flow={keyOf(f)} opacity={on ? 1 : 0.18} className="transition-opacity duration-300">
      {f.kind === 'money' ? (
        <>
          <path d={d} stroke="#bae6fd" strokeWidth={r.main ? 16 : 12} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={r.later ? '14 10' : undefined} />
          <path d={d} stroke="#38bdf8" strokeWidth={r.main ? 5 : 4} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={r.later ? '14 10' : undefined} markerEnd={marker} />
          <path className="map-flow" d={d} stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 16" />
        </>
      ) : f.kind === 'rule' ? (
        <path d={d} stroke="#f472b6" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.1 9" markerEnd={marker} />
      ) : (
        <path className="map-flow" d={d} stroke="#8b5cf6" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="12 8" markerEnd={marker} />
      )}
    </g>
  );
}

/** Measures the in-flow column so the canvas can break out to the viewport width, right of the progress track. */
function useBleed() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      // Stop short of the fixed progress track on the left edge (see ScrollTrack: left-1 w-8, sm:left-4 sm:w-10).
      const gutter = window.matchMedia('(min-width: 640px)').matches ? 64 : 40;
      const left = el.getBoundingClientRect().left - gutter;
      // The body excludes a reserved scrollbar gutter, which documentElement.clientWidth may not.
      const width = Math.min(document.documentElement.clientWidth, document.body.clientWidth || Infinity) - gutter;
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

export function MapDiagram({ onOpen }: { onOpen: (id: NodeId) => void }) {
  const [hover, setHover] = useState<NodeId | null>(null);
  const related = (f: Flow) => !hover || f.from === hover || f.to === hover;
  const dimNode = (id: NodeId) => !!hover && hover !== id && !flows.some((f) => (f.from === hover && f.to === id) || (f.to === hover && f.from === id));

  const { ref: columnRef, box } = useBleed();
  const scroller = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const { dragging, handlers } = useDragPan();
  const [edges, setEdges] = useState({ start: false, end: true });

  const updateEdges = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const start = el.scrollLeft > 4;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdges((s) => (s.start === start && s.end === end ? s : { start, end }));
  }, []);

  // Start with the reservoir in the middle of the view.
  const centred = useRef(false);
  useLayoutEffect(() => {
    const el = scroller.current;
    const c = canvas.current;
    if (!el || !c || !box || centred.current) return;
    centred.current = true;
    el.scrollLeft = Math.max(0, c.offsetLeft + LAKE.cx - el.clientWidth / 2);
    updateEdges();
  }, [box, updateEdges]);

  useEffect(() => {
    window.addEventListener('resize', updateEdges);
    return () => window.removeEventListener('resize', updateEdges);
  }, [updateEdges]);

  return (
    <div>
      <style>{CSS}</style>
      <p className="mb-3 flex justify-end">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-sm font-medium text-sky-900 shadow-sm ring-1 ring-sky-100">
          Drag or scroll to explore <span aria-hidden>→</span>
        </span>
      </p>

      <div ref={columnRef}>
        <div className="relative" style={box ? { marginLeft: -box.left, width: box.width } : undefined}>
          <div
            ref={scroller}
            tabIndex={0}
            role="region"
            aria-label="Policy map. Scrolls sideways: drag, scroll, or use the arrow keys. Each card opens its details."
            onScroll={updateEdges}
            {...handlers}
            className={`overflow-x-auto overscroll-x-contain [scrollbar-width:thin] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-sky-700 ${dragging ? 'cursor-grabbing select-none' : 'cursor-grab'}`}
          >
            <div className="mx-auto w-max pt-2 pr-4 pb-4 pl-12 sm:pr-6 sm:pl-20">
              <div
                ref={canvas}
                className="relative overflow-hidden rounded-[2rem] bg-white/75 shadow-[0_24px_60px_-30px_rgba(30,90,160,0.45)] ring-1 ring-sky-100 select-none"
                style={{
                  width: MAP_W,
                  height: MAP_H,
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

                {/* Flow labels sit on their paths. */}
                {flows.map((f) => {
                  const r = ROUTES[keyOf(f)];
                  if (!r) return null;
                  const [lx, ly] = routeLabelPoint(r);
                  return (
                    <span
                      key={`label-${keyOf(f)}`}
                      aria-hidden
                      data-map-label={keyOf(f)}
                      className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-2.5 py-0.5 text-[12.5px] font-medium whitespace-nowrap shadow-sm ring-1 transition-opacity duration-300 ${LABEL_TONE[f.kind]} ${related(f) ? 'opacity-100' : 'opacity-30'}`}
                      style={{ left: lx, top: ly }}
                    >
                      {f.label}
                    </span>
                  );
                })}

                {(Object.keys(NODE_POS) as NodeId[]).map((id) => (
                  <NodeCard key={id} id={id} dim={dimNode(id)} onOpen={onOpen} onHover={setHover} />
                ))}
              </div>
            </div>
          </div>

          {/* Edge fades hint at more canvas off-screen. */}
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#f3f7fd] to-transparent transition-opacity duration-300 sm:w-28 ${edges.start ? 'opacity-100' : 'opacity-0'}`}
          />
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#f3f7fd] to-transparent transition-opacity duration-300 sm:w-24 ${edges.end ? 'opacity-100' : 'opacity-0'}`}
          />
        </div>
      </div>

      {/* Legend */}
      <ul className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-sm text-slate-700">
        <li className="flex items-center gap-2">
          <svg aria-hidden width="38" height="14">
            <path d="M3 7h32" stroke="#bae6fd" strokeWidth="12" strokeLinecap="round" />
            <path d="M3 7h32" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          </svg>
          Money
        </li>
        <li className="flex items-center gap-2">
          <svg aria-hidden width="38" height="14">
            <path d="M3 7h32" stroke="#f472b6" strokeWidth="3.5" strokeDasharray="0.1 8" strokeLinecap="round" />
          </svg>
          Rules and support
        </li>
        <li className="flex items-center gap-2">
          <svg aria-hidden width="38" height="14">
            <path d="M3 7h32" stroke="#8b5cf6" strokeWidth="3.5" strokeDasharray="10 6" strokeLinecap="round" />
          </svg>
          Goods
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-sky-700 text-[0.6rem] font-bold text-white">P</span>
          Policy
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-6 w-6 rounded-full bg-pink-200 ring-1 ring-pink-300" />
          Part of the economy
        </li>
      </ul>
    </div>
  );
}
