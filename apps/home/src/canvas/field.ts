import { hashString, type Placement } from './layout';
import type { StickerKind } from './Pieces';

/**
 * Procedural stickers for the open board. The board is split into square
 * chunks, and each chunk's stickers come from a hash of its coordinates, so
 * an area shows the same stickers every time it comes back into view.
 */

/** Side of one chunk in board pixels. */
export const CHUNK = 640;
/** Stop generating past this many chunks, in case of an extreme zoom. */
const MAX_CHUNKS = 400;
const KINDS: StickerKind[] = ['star', 'heart', 'flower', 'cherries', 'strawberry', 'blueberries'];
const SIZES = ['size-10', 'size-12', 'size-14', 'size-16'];
/** How many stickers a chunk gets, picked by hash: empty a quarter of the time. */
const COUNTS = [0, 1, 1, 2];
const PREFIX = 'sticker:field:';

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface ChunkRange {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface FieldSticker extends Placement {
  id: string;
  kind: StickerKind;
  /** Tailwind size class. */
  size: string;
}

/** The chunks a board rectangle touches. */
export function chunkRange(rect: Rect): ChunkRange {
  return {
    x0: Math.floor(rect.left / CHUNK),
    x1: Math.floor(rect.right / CHUNK),
    y0: Math.floor(rect.top / CHUNK),
    y1: Math.floor(rect.bottom / CHUNK),
  };
}

function overlaps(a: Rect, b: Rect) {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

/** Board space a sticker takes up, with a little room for its tilt and outline. */
const STICKER_BOX = 72;

/** The stickers of one chunk, minus any that would land in `keepClear`. */
export function chunkStickers(cx: number, cy: number, keepClear: Rect): FieldSticker[] {
  const chunk = { left: cx * CHUNK, top: cy * CHUNK };
  const count = COUNTS[hashString(`chunk:${cx}:${cy}`) % COUNTS.length];
  const stickers: FieldSticker[] = [];
  for (let i = 0; i < count; i++) {
    const hash = hashString(`chunk:${cx}:${cy}:${i}`);
    // With two stickers, each takes one half of the chunk so they don't overlap.
    const span = count === 2 ? CHUNK / 2 : CHUNK;
    const x = chunk.left + i * span + 32 + ((hash >>> 8) % (span - 128));
    const y = chunk.top + 32 + ((hash >>> 18) % (CHUNK - 128));
    if (overlaps({ left: x, top: y, right: x + STICKER_BOX, bottom: y + STICKER_BOX }, keepClear)) continue;
    stickers.push({
      id: `${PREFIX}${cx}:${cy}:${i}`,
      kind: KINDS[hash % KINDS.length],
      size: SIZES[(hash >>> 4) % SIZES.length],
      x,
      y,
      rotate: ((hash >>> 26) % 41) - 20,
    });
  }
  return stickers;
}

/** Every sticker in the chunks of `range`. */
export function fieldStickers(range: ChunkRange, keepClear: Rect): FieldSticker[] {
  const chunks = (range.x1 - range.x0 + 1) * (range.y1 - range.y0 + 1);
  if (chunks > MAX_CHUNKS) return [];

  const stickers: FieldSticker[] = [];
  for (let cy = range.y0; cy <= range.y1; cy++) {
    for (let cx = range.x0; cx <= range.x1; cx++) {
      stickers.push(...chunkStickers(cx, cy, keepClear));
    }
  }
  return stickers;
}

/** Rebuild a field sticker from its id, or undefined if the id is not one. */
export function fieldStickerById(id: string, keepClear: Rect): FieldSticker | undefined {
  if (!id.startsWith(PREFIX)) return undefined;
  const [cx, cy] = id.slice(PREFIX.length).split(':').map(Number);
  if (!Number.isInteger(cx) || !Number.isInteger(cy)) return undefined;
  return chunkStickers(cx, cy, keepClear).find((sticker) => sticker.id === id);
}
