// Pixel art as data. Pure: no PixiJS, no React, and no browser, so that the engine, the
// menus, and the render script of the art track can all read the same sprite.

export interface Sprite {
  /** Rows from the top. Every row has the same length. One character is one pixel, and `.` is see-through. */
  rows: string[];
  /** The color of each character, as 0xRRGGBB. */
  palette: Record<string, number>;
  /**
   * The pixel that sits on the body's place: columns from the left, and rows from the top.
   * For something that stands on the ground, it is the middle of its base.
   */
  anchorX: number;
  anchorY: number;
}

/** Pixels of one color that lie side by side in one row. */
export interface SpriteRun {
  x: number;
  y: number;
  width: number;
  color: number;
}

/** The sprite as runs, from the top row down. A drawing layer draws one rectangle for each. */
export function spriteRuns(sprite: Sprite): SpriteRun[] {
  const runs: SpriteRun[] = [];
  sprite.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x]!;
      let end = x + 1;
      while (end < row.length && row[end] === ch) end++;
      const color = sprite.palette[ch];
      if (ch !== '.' && color !== undefined) runs.push({ x, y, width: end - x, color });
      x = end;
    }
  });
  return runs;
}

/** What is wrong with the data of a sprite. An empty list means that it can be drawn. */
export function spriteProblems(sprite: Sprite): string[] {
  const problems: string[] = [];
  const width = sprite.rows[0]?.length ?? 0;
  if (width === 0) problems.push('The sprite has no pixels.');
  sprite.rows.forEach((row, y) => {
    if (row.length !== width) problems.push(`Row ${y} has ${row.length} pixels, and row 0 has ${width}.`);
    for (const ch of row) {
      if (ch !== '.' && sprite.palette[ch] === undefined) problems.push(`Row ${y} uses "${ch}", which has no color.`);
    }
  });
  if (sprite.anchorX < 0 || sprite.anchorX >= width || sprite.anchorY < 0 || sprite.anchorY >= sprite.rows.length) {
    problems.push('The anchor is outside the sprite.');
  }
  return [...new Set(problems)];
}
