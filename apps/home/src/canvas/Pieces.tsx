import { ArrowUpRight } from 'lucide-react';
import { useId, type CSSProperties, type KeyboardEventHandler, type ReactNode } from 'react';
import { formatDate } from '../format';
import type { Project } from '../projects';
import { glyph, photo, tagColor, tapeColor } from './decor';

interface CardProps {
  project: Project;
  /** True while the card is being dragged: stronger shadow, no hover bounce. */
  lifted?: boolean;
  className?: string;
  onKeyDown?: KeyboardEventHandler<HTMLAnchorElement>;
}

/** A project's card in the style its metadata asks for. The whole card links to the project. */
export function ProjectCard(props: CardProps) {
  return props.project.card === 'postcard' ? <Postcard {...props} /> : <Polaroid {...props} />;
}

function CardLink({
  project,
  lifted = false,
  className = '',
  onKeyDown,
  children,
}: CardProps & { children: ReactNode }) {
  return (
    <a
      href={`/${project.slug}`}
      draggable={false}
      onKeyDown={onKeyDown}
      className={`group relative block rounded-[3px] bg-paper text-ink transition-shadow focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-sakura ${lifted ? 'shadow-paper-lift' : 'hop shadow-paper hover:shadow-paper-lift'} ${className}`}
    >
      {children}
    </a>
  );
}

function Tags({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-1 text-[10px] text-ink-soft">
      <time dateTime={project.created} className="mr-0.5">
        {formatDate(project.created)} ♡
      </time>
      {project.tags.map((tag) => (
        <span
          key={tag}
          className="rounded-full px-2 py-0.5 font-medium text-ink"
          style={{ backgroundColor: tagColor(tag) }}
        >
          #{tag}
        </span>
      ))}
    </div>
  );
}

function OpenIcon({ className = '' }: { className?: string }) {
  return (
    <ArrowUpRight
      aria-hidden="true"
      className={`size-4 shrink-0 text-ink-soft transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${className}`}
    />
  );
}

/** A project as a polaroid held on with washi tape. */
export function Polaroid(props: CardProps) {
  const { project } = props;
  return (
    <CardLink {...props} className={`p-3 pb-2.5 ${props.className ?? ''}`}>
      <span
        aria-hidden="true"
        className="washi absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-3"
        style={{ '--tape': tapeColor(project.slug) } as CSSProperties}
      />
      <div
        aria-hidden="true"
        className="relative grid h-44 place-items-center overflow-hidden"
        style={{ background: photo(project.slug) }}
      >
        <span className="text-6xl text-white drop-shadow-[0_2px_6px_rgb(93_74_102/0.25)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
          {glyph(project.slug)}
        </span>
        <span className="absolute inset-0 bg-linear-to-br from-white/35 via-transparent to-transparent" />
      </div>
      <div className="px-1 pt-2.5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-hand text-[26px] font-semibold leading-[0.95]">{project.title}</h2>
          <OpenIcon className="mt-0.5" />
        </div>
        <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-ink-soft">
          {project.description}
        </p>
        <div className="mt-2">
          <Tags project={project} />
        </div>
      </div>
    </CardLink>
  );
}

/** A project as a postcard: the description is the message, the stamp shows its photo. */
export function Postcard(props: CardProps) {
  const { project } = props;
  return (
    <CardLink {...props} className={`p-4 ${props.className ?? ''}`}>
      <div className="flex gap-3">
        <div className="min-w-0 flex-1 border-r border-dashed border-sakura pr-3">
          <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-ink-soft">
            Greetings from
          </p>
          <h2 className="font-hand text-[26px] font-semibold leading-none">{project.title}</h2>
          <p className="mt-2 line-clamp-4 font-hand text-lg leading-snug">{project.description}</p>
          <p className="mt-1.5 font-hand text-base text-ink-soft">Love, Emily (◕ᴗ◕✿)</p>
        </div>
        <div className="flex w-16 flex-col items-end gap-2.5 pt-0.5">
          <div className="stamp rotate-3">
            <div
              aria-hidden="true"
              className="grid h-14 w-12 place-items-center text-2xl text-white"
              style={{ background: photo(project.slug) }}
            >
              {glyph(project.slug)}
            </div>
          </div>
          <span className="mt-2 h-px w-full bg-sakura/70" />
          <span className="h-px w-full bg-sakura/70" />
          <span className="h-px w-full bg-sakura/70" />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="absolute right-12 top-11 grid size-14 -rotate-12 place-items-center whitespace-pre-line rounded-full border-2 border-dashed border-lilac text-center text-[8px] font-bold uppercase leading-tight tracking-widest text-lilac"
      >
        {formatDate(project.created).replace(' ', '\n')}
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <Tags project={project} />
        <OpenIcon />
      </div>
    </CardLink>
  );
}

/** A lined memo note pinned with a cherry sticker. Not a link. */
export function Memo({ message, className = '' }: { message: string; className?: string }) {
  return (
    <div
      className={`relative rounded-sm bg-[#fff7dc] px-4 pb-3 pt-6 text-ink shadow-paper ${className}`}
      style={{
        backgroundImage: 'repeating-linear-gradient(transparent 0 23px, rgb(246 179 203 / 0.55) 23px 24px)',
      }}
    >
      <span className="absolute -right-4 -top-6 rotate-12">
        <Sticker kind="cherries" className="size-12" />
      </span>
      <p className="font-hand text-lg leading-6">{message}</p>
    </div>
  );
}

export type StickerKind = 'star' | 'heart' | 'flower' | 'cherries' | 'strawberry' | 'blueberries';

const INK = '#5d4a66';
const BLUSH = '#f6b3cb';

/** A little face: two eyes, a smile and blushing cheeks, centred on (x, y). */
function Face({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x - 4.5} cy={y} r="1.6" fill={INK} />
      <circle cx={x + 4.5} cy={y} r="1.6" fill={INK} />
      <path d={`M${x - 2} ${y + 3.5}q2 2 4 0`} fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx={x - 7.5} cy={y + 3.5} rx="2.2" ry="1.3" fill={BLUSH} />
      <ellipse cx={x + 7.5} cy={y + 3.5} rx="2.2" ry="1.3" fill={BLUSH} />
    </g>
  );
}

function StickerArt({ kind }: { kind: StickerKind }) {
  switch (kind) {
    case 'heart':
      return (
        <>
          <path
            d="M24 41S9 32 5 23C2 16 6 8 13.5 8c4.5 0 7.6 2.6 10.5 6.4C26.9 10.6 30 8 34.5 8 42 8 46 16 43 23c-4 9-19 18-19 18z"
            fill="#f6b3cb"
          />
          <ellipse cx="15" cy="17" rx="4" ry="2.5" fill="white" opacity="0.6" transform="rotate(-30 15 17)" />
        </>
      );
    case 'flower':
      return (
        <>
          {[0, 72, 144, 216, 288].map((angle) => (
            <circle key={angle} cx="24" cy="12" r="9" fill="#d8c8f2" transform={`rotate(${angle} 24 24)`} />
          ))}
          <circle cx="24" cy="24" r="6.5" fill="#fde8a8" />
        </>
      );
    case 'cherries':
      return (
        <>
          <path d="M14 30C17 20 25 11 33 6M32 31C31 21 32 12 33 6" fill="none" stroke="#8cc7a1" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M33 6c5-4 11-2 12 3-5 3-10 2-12-3z" fill="#bfe6d3" />
          <circle cx="13" cy="36" r="8.5" fill="#f59ab5" />
          <circle cx="32" cy="37" r="8.5" fill="#f59ab5" />
          <ellipse cx="10" cy="33" rx="2.4" ry="1.6" fill="white" opacity="0.7" transform="rotate(-35 10 33)" />
          <ellipse cx="29" cy="34" rx="2.4" ry="1.6" fill="white" opacity="0.7" transform="rotate(-35 29 34)" />
        </>
      );
    case 'strawberry':
      return (
        <>
          <path d="M24 45C12 37 7 25 11 18c3-5 23-5 26 0 4 7-1 19-13 27z" fill="#f7a8ba" />
          {[
            [16, 23],
            [32, 23],
            [14, 31],
            [34, 31],
            [24, 38],
            [19, 40],
            [29, 40],
          ].map(([cx, cy]) => (
            <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx="1.1" ry="1.6" fill="#fde8a8" />
          ))}
          <path d="M13 16q6-9 11-2 5-7 11 2-6 4-11 1-5 3-11-1z" fill="#a6dcb9" />
          <path d="M24 14V8" stroke="#8cc7a1" strokeWidth="2.5" strokeLinecap="round" />
          <Face x={24} y={27} />
        </>
      );
    case 'blueberries':
      return (
        <>
          {[
            [15, 20],
            [33, 22],
            [24, 35],
          ].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r="10" fill="#b9c6f3" />
              <circle cx={cx - 3.5} cy={cy - 3.5} r="2" fill="white" opacity="0.6" />
              <path
                d={`M${cx - 2.5} ${cy - 0.5}l2.5 2 2.5-2M${cx} ${cy + 1.5}v-3`}
                fill="none"
                stroke="#8d9ad6"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>
          ))}
        </>
      );
    case 'star':
      return (
        <>
          <path d="M24 4l5.6 12.2 13.3 1.5-9.9 9 2.8 13.1L24 33.2l-11.8 6.6 2.8-13.1-9.9-9 13.3-1.5z" fill="#fde8a8" />
          <Face x={24} y={23} />
        </>
      );
  }
}

/** A decorative die-cut sticker: the art gets a white outline and a soft shadow. */
export function Sticker({ kind, className = 'size-14' }: { kind: StickerKind; className?: string }) {
  const filterId = `outline-${useId().replace(/[^\w-]/g, '')}`;
  return (
    <svg className={`sticker overflow-visible ${className}`} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="2.5" result="grown" />
          <feFlood floodColor="white" />
          <feComposite in2="grown" operator="in" result="outline" />
          <feMerge>
            <feMergeNode in="outline" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${filterId})`}>
        <StickerArt kind={kind} />
      </g>
    </svg>
  );
}
