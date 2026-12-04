import { hashString } from './layout';

/** Same order as the palette tokens in index.css. */
const PASTELS = ['#f6b3cb', '#bfe6d3', '#d8c8f2', '#fde8a8', '#c3e0f7', '#ffd3c0'];
const GLYPHS = ['✿', '♡', '☆', '☁', '✦', '❀', '☾', '♪'];
const PATTERNS = [
  'radial-gradient(rgb(255 255 255 / 0.55) 2px, transparent 2.5px) 0 0 / 18px 18px',
  'repeating-linear-gradient(135deg, rgb(255 255 255 / 0.3) 0 10px, transparent 10px 20px)',
  'conic-gradient(rgb(255 255 255 / 0.22) 25%, transparent 0 50%, rgb(255 255 255 / 0.22) 0 75%, transparent 0) 0 0 / 28px 28px',
];

function pick<T>(list: T[], hash: number): T {
  return list[hash % list.length];
}

/**
 * A generated pastel "photo" for a project with no screenshot: a soft gradient with
 * a dot, stripe or gingham pattern. Use it as a CSS `background` value.
 */
export function photo(slug: string): string {
  const hash = hashString(slug);
  const from = hash % 360;
  const to = (from + 50 + ((hash >>> 9) % 80)) % 360;
  const angle = (hash >>> 17) % 360;
  return `${pick(PATTERNS, hash >>> 5)}, linear-gradient(${angle}deg, oklch(0.91 0.06 ${from}), oklch(0.84 0.09 ${to}))`;
}

/** A cute symbol drawn on the project's photo. */
export function glyph(slug: string): string {
  return pick(GLYPHS, hashString(`${slug}:glyph`));
}

/** Washi tape colour for a project's polaroid. */
export function tapeColor(slug: string): string {
  return pick(PASTELS, hashString(`${slug}:tape`));
}

/** Tags keep the same colour everywhere they appear. */
export function tagColor(tag: string): string {
  return pick(PASTELS, hashString(`tag:${tag}`));
}
