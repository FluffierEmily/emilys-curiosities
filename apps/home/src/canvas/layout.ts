export interface Point {
  x: number;
  y: number;
}

/** Where an item sits on the board, in board (world) pixels. */
export interface Placement extends Point {
  /** Resting tilt in degrees. */
  rotate: number;
}

/** Pan and zoom of the board. `x`/`y` are where the board origin sits on screen. */
export interface Camera extends Point {
  zoom: number;
}

/** Size of one slot in the scatter grid. Cards are narrower so neighbours don't touch. */
export const CELL = { width: 272, height: 344 };
export const MIN_ZOOM = 0.4;
export const MAX_ZOOM = 2;
/** Space above the board for the page heading. */
const TOP_OFFSET = 236;

/** FNV-1a: a small, stable string hash. */
export function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** A stable number in [0, 1) derived from `seed`. */
function unit(seed: string): number {
  return hashString(seed) / 2 ** 32;
}

/** How many grid columns fit a viewport of the given width (1 to 5). */
export function columnsFor(viewportWidth: number): number {
  return Math.max(1, Math.min(5, Math.floor((viewportWidth - 48) / CELL.width)));
}

/** Width of the default layout in board pixels. */
export function layoutWidth(columns: number): number {
  // Odd rows shift right by a third of a cell.
  return columns * CELL.width + (columns > 1 ? CELL.width / 3 : 0);
}

/**
 * Lay items out on a loose, staggered grid in the given order, with a little
 * jitter and tilt. The same ids always land in the same places.
 */
export function scatter(ids: string[], columns: number): Record<string, Placement> {
  const cols = Math.max(1, Math.floor(columns));
  const placements: Record<string, Placement> = {};

  ids.forEach((id, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const stagger = cols > 1 && row % 2 === 1 ? CELL.width / 3 : 0;
    placements[id] = {
      x: Math.round(col * CELL.width + stagger + (unit(`${id}:x`) - 0.5) * 40),
      y: Math.round(row * CELL.height + (unit(`${id}:y`) - 0.5) * 40),
      rotate: Number(((unit(`${id}:r`) - 0.5) * 7).toFixed(2)),
    };
  });

  return placements;
}

/** The starting camera: zoom 1, layout centred horizontally under the heading. */
export function initialCamera(columns: number, viewportWidth: number): Camera {
  return {
    x: Math.max(24, Math.round((viewportWidth - layoutWidth(columns)) / 2)),
    y: TOP_OFFSET,
    zoom: 1,
  };
}

/**
 * Zoom by `factor` while keeping the board point under the screen point
 * (`screenX`, `screenY`) fixed. Zoom is clamped to [MIN_ZOOM, MAX_ZOOM].
 */
export function zoomCamera(camera: Camera, screenX: number, screenY: number, factor: number): Camera {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, camera.zoom * factor));
  const worldX = (screenX - camera.x) / camera.zoom;
  const worldY = (screenY - camera.y) / camera.zoom;
  return { x: screenX - worldX * zoom, y: screenY - worldY * zoom, zoom };
}
