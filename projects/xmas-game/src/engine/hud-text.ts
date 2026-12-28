// The text of the HUD. The drawings of the game have one pixel to a world unit, which is too coarse for
// small letters. So each block of text has a small canvas of its own over it, with finer pixels.
import { GLYPH_DETAIL, type TextPixels } from './font';

/** One line in a block. Places and sizes are in world units. */
export interface TextLine {
  text: TextPixels;
  x: number;
  y: number;
  /** World units of one font unit: a whole number. */
  scale: number;
  color: number;
  /** A border of one world unit round the letters. */
  outline?: number;
}

export interface HudText {
  canvas: HTMLCanvasElement;
  /** Replaces the text. The block is `width` by `height` world units. */
  draw(width: number, height: number, lines: TextLine[]): void;
  /** Puts the corner of the block at (x, y) of a view that `fit` places on the host, CSS px. */
  place(x: number, y: number, fit: { left: number; top: number; scale: number }): void;
  show(visible: boolean): void;
}

const css = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

export function createHudText(): HudText {
  const canvas = document.createElement('canvas');
  canvas.className = 'game-canvas game-text';
  canvas.setAttribute('aria-hidden', 'true');
  let width = 0;
  let height = 0;
  let placed = '';
  return {
    canvas,
    draw(w, h, lines) {
      width = w;
      height = h;
      // A new size also clears the canvas.
      canvas.width = w * GLYPH_DETAIL;
      canvas.height = h * GLYPH_DETAIL;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      for (const { text, x, y, scale, color, outline } of lines) {
        const letters = (fill: number, grow: number) => {
          ctx.fillStyle = css(fill);
          const side = scale + 2 * grow;
          for (const [px, py] of text.pixels) {
            ctx.fillRect(x * GLYPH_DETAIL + px * scale - grow, y * GLYPH_DETAIL + py * scale - grow, side, side);
          }
        };
        if (outline !== undefined) letters(outline, GLYPH_DETAIL);
        letters(color, 0);
      }
    },
    place(x, y, fit) {
      const key = [x, y, width, height, fit.left, fit.top, fit.scale].join();
      if (key === placed) return;
      placed = key;
      canvas.style.left = `${fit.left + x * fit.scale}px`;
      canvas.style.top = `${fit.top + y * fit.scale}px`;
      canvas.style.width = `${width * fit.scale}px`;
      canvas.style.height = `${height * fit.scale}px`;
    },
    show(visible) {
      canvas.style.display = visible ? '' : 'none';
    },
  };
}
