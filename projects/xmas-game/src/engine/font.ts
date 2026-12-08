// A tiny pixel font for the HUD timer, so the text stays crisp at the base resolution.

/** Glyph rows, top to bottom; `#` is a lit pixel. All glyphs are 5 rows tall. */
const GLYPHS: Record<string, string[]> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['###', '..#', '###', '#..', '###'],
  '3': ['###', '..#', '.##', '..#', '###'],
  '4': ['#.#', '#.#', '###', '..#', '..#'],
  '5': ['###', '#..', '###', '..#', '###'],
  '6': ['###', '#..', '###', '#.#', '###'],
  '7': ['###', '..#', '.#.', '.#.', '.#.'],
  '8': ['###', '#.#', '###', '#.#', '###'],
  '9': ['###', '#.#', '###', '..#', '###'],
  ':': ['.', '#', '.', '#', '.'],
};

/** Glyph height in font pixels. */
export const GLYPH_HEIGHT = 5;

/** Lit pixels of `text` in font pixels, with 1 pixel between glyphs. Unknown characters are skipped. */
export function textPixels(text: string): { pixels: [number, number][]; width: number } {
  const pixels: [number, number][] = [];
  let x = 0;
  for (const ch of text) {
    const rows = GLYPHS[ch];
    if (!rows) continue;
    rows.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) if (row[i] === '#') pixels.push([x + i, y]);
    });
    x += rows[0].length + 1;
  }
  return { pixels, width: Math.max(0, x - 1) };
}
