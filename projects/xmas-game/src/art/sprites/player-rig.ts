// The body of her that `player.ts` poses: joints in three dimensions, seen from one of four
// sides, and drawn as rows of characters. Pure, as every sprite.
//
// A joint has three numbers, in pixels: how far it is in front of her middle, how far to her
// left, and how high over the soles of her shoes. The camera looks down at a slant. So when she
// faces the viewer, what is in front of her lies a little lower in the picture.
//
// Each part is painted over the parts behind it. The light comes from the upper left, whichever
// way she faces: the lower right side of each part is in the shade. A dark edge of 1 pixel
// goes round the finished figure.

/** The size of a drawing. The anchor is the middle of her body, 10 pixels above her soles. */
export const WIDTH = 48;
export const HEIGHT = 38;
export const ANCHOR_X = 24;
export const ANCHOR_Y = 24;
/** The row under her soles when she stands. A foot that comes towards the viewer lands up to 2 rows lower. */
export const GROUND = 35;
/** Pixels down in the picture for each pixel towards the viewer. */
const SLANT = 0.3;

/** In front of her middle, to her left, and over the ground. */
export type Joint = readonly [ahead: number, left: number, up: number];
/** A place in the picture: from her middle, and from the top. */
export type Spot = readonly [x: number, y: number];

/** The view of her: 0 she faces right, 1 the viewer, 2 left, and 3 away. */
export type View = 0 | 1 | 2 | 3;

export function spot(view: View, [ahead, left, up]: Joint): Spot {
  if (view === 0) return [ahead, GROUND - up - left * SLANT];
  if (view === 2) return [-ahead, GROUND - up + left * SLANT];
  const towards = view === 1 ? 1 : -1;
  return [left * towards, GROUND - up + ahead * towards * SLANT];
}

/** Two characters: a color in the light, and in the shade. */
export type Tone = readonly [light: string, shade: string];

const SUIT = new Set(['W', 'w']);
/** Where a part of the suit lies over another part of it, the one behind gets a fold of this color. */
const FOLD = 'v';

export class Figure {
  private readonly cells: string[][] = Array.from({ length: HEIGHT }, () => Array<string>(WIDTH).fill('.'));

  private set(x: number, y: number, ch: string): void {
    if (x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT) this.cells[y]![x] = ch;
  }

  private get(x: number, y: number): string {
    return this.cells[y]?.[x] ?? '.';
  }

  /**
   * A limb through `spots`, as wide as twice `radii` at each. The shade starts `lit` pixels from
   * its middle line, on the side away from the light. With `fold`, a line sets it off from the suit behind it.
   */
  limb(spots: readonly Spot[], radii: readonly number[], [light, shade]: Tone, lit = 0.5, fold = false): void {
    const mask = new Map<number, string>();
    // Only the box round the limb can hold a pixel of it.
    const wide = Math.max(...radii);
    const xs = spots.map((s) => s[0] + ANCHOR_X);
    const ys = spots.map((s) => s[1]);
    const right = Math.min(WIDTH, Math.ceil(Math.max(...xs) + wide));
    const bottom = Math.min(HEIGHT, Math.ceil(Math.max(...ys) + wide));
    for (let y = Math.max(0, Math.floor(Math.min(...ys) - wide)); y < bottom; y++) {
      for (let x = Math.max(0, Math.floor(Math.min(...xs) - wide)); x < right; x++) {
        const px = x + 0.5 - ANCHOR_X;
        const py = y + 0.5;
        let depth = 0;
        let side = 0;
        for (let i = 0; i + 1 < spots.length; i++) {
          const from = spots[i]!;
          const to = spots[i + 1]!;
          const ax = from[0];
          const ay = from[1];
          const dx = to[0] - ax;
          const dy = to[1] - ay;
          const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
          const offX = px - ax - t * dx;
          const offY = py - ay - t * dy;
          const inside = radii[i]! + (radii[i + 1]! - radii[i]!) * t - Math.sqrt(offX * offX + offY * offY);
          if (inside > depth) {
            depth = inside;
            side = offX * 0.8 + offY * 0.6;
          }
        }
        if (depth > 0) mask.set(y * WIDTH + x, side > lit ? shade : light);
      }
    }
    if (fold) {
      for (const at of mask.keys()) {
        const x = at % WIDTH;
        const y = Math.floor(at / WIDTH);
        for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1]] as const) {
          if (!mask.has(ny * WIDTH + nx) && SUIT.has(this.get(nx, ny))) this.set(nx, ny, FOLD);
        }
      }
    }
    for (const [at, ch] of mask) this.set(at % WIDTH, Math.floor(at / WIDTH), ch);
  }

  /** Rows of characters with their upper left corner `x` pixels from her middle and in row `y`. `shift` moves each row to the side. */
  stamp(rows: readonly string[], x: number, y: number, shift: (row: number) => number = () => 0): void {
    rows.forEach((row, j) => {
      [...row].forEach((ch, i) => {
        if (ch !== '.') this.set(ANCHOR_X + x + i + shift(j), y + j, ch);
      });
    });
  }

  /** The drawing with the dark edge round it. */
  rows(): string[] {
    return this.cells.map((row, y) =>
      row
        .map((ch, x) => {
          if (ch !== '.') return ch;
          const beside = [this.get(x - 1, y), this.get(x + 1, y), this.get(x, y - 1), this.get(x, y + 1)];
          return beside.some((c) => c !== '.') ? 'o' : '.';
        })
        .join(''),
    );
  }
}
