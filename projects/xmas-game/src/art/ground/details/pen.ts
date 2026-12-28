// What draws the traces on the finished ground. A pen paints on dry ground only, so a trail that
// comes to water ends there, or with `wet` only on the bottom of the shallows. No trace lies on wood,
// or on thin ice, where only a crack may show.
import { LEVEL_SIZE } from '../../../game/levels/level.ts';
import { hash, mix, shade } from '../../canvas.ts';
import { unitIndex, type GroundMap } from '../areas.ts';

export type Point = [number, number];
type Paint = number | ((under: number, x: number, y: number) => number);

/** The shade in a print in the snow, as in the paths. */
const SNOW_SHADE = 0x75809a;

export interface Pen {
  /** Paints a unit. `alpha` is how much of the ground it covers. */
  dab(x: number, y: number, color: Paint, alpha?: number): void;
  /** Presses a unit into the ground: blue in snow, a white scratch on ice, and darker on anything else. */
  press(x: number, y: number, depth?: number): void;
  /** Makes a unit lighter: the edge of a print that catches the light, or a scratch in ice. */
  lift(x: number, y: number, amount?: number): void;
  /** An ellipse by its centre and its two radii. */
  disc(x: number, y: number, rx: number, ry: number, paint: (x: number, y: number, out: number) => void): void;
  /** Rows of characters round a centre. A character without a color is see-through. */
  rows(x: number, y: number, rows: readonly string[], colors: Record<string, Paint>, alpha?: number): void;
}

export function createPen(pixels: Int32Array, { kinds, units }: GroundMap, wet = false): Pen {
  const takes = kinds.map((k) => (wet ? k === 'shallow' : k !== 'water' && k !== 'shallow' && k !== 'wood' && k !== 'thinIce'));
  const snow = kinds.map((k) => k === 'snow');
  const ice = kinds.map((k) => k === 'ice');
  const on = (x: number, y: number): number => {
    const at = unitIndex(Math.round(x), Math.round(y));
    return takes[units[at]!] ? at : -1;
  };
  const pen: Pen = {
    dab(x, y, color, alpha = 1) {
      const at = on(x, y);
      if (at < 0) return;
      const under = pixels[at]!;
      const paint = typeof color === 'number' ? color : color(under, at % LEVEL_SIZE, Math.floor(at / LEVEL_SIZE));
      pixels[at] = alpha >= 1 ? paint : mix(under, paint, alpha);
    },
    press(x, y, depth = 0.3) {
      const at = on(x, y);
      if (at < 0) return;
      const kind = units[at]!;
      // A dark line on the ice is a crack, so what presses on ice leaves a white scratch.
      if (ice[kind]) pixels[at] = shade(pixels[at]!, depth);
      else pixels[at] = snow[kind] ? mix(pixels[at]!, SNOW_SHADE, depth) : shade(pixels[at]!, -depth * 0.6);
    },
    lift(x, y, amount = 0.4) {
      const at = on(x, y);
      if (at >= 0) pixels[at] = shade(pixels[at]!, amount);
    },
    disc(x, y, rx, ry, paint) {
      for (let dy = -Math.ceil(ry); dy <= ry; dy++) {
        for (let dx = -Math.ceil(rx); dx <= rx; dx++) {
          const out = Math.hypot(dx / rx, dy / ry);
          if (out <= 1) paint(x + dx, y + dy, out);
        }
      }
    },
    rows(x, y, rows, colors, alpha) {
      const left = Math.round(x) - (rows[0]!.length >> 1);
      const top = Math.round(y) - (rows.length >> 1);
      rows.forEach((row, j) => [...row].forEach((c, i) => colors[c] !== undefined && pen.dab(left + i, top + j, colors[c]!, alpha)));
    },
  };
  return pen;
}

/** A place on a way, with the direction of the way there and the length up to it. */
export interface Step {
  x: number;
  y: number;
  ux: number;
  uy: number;
  along: number;
}

/** A smooth curve through the points, cut into steps of half a unit. */
export function walk(points: Point[]): Step[] {
  const curve: Point[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)]!, points[i]!, points[i + 1]!, points[Math.min(points.length - 1, i + 2)]!];
    const cuts = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5));
    for (let k = 0; k < cuts; k++) {
      const t = k / cuts;
      const on = (n: 0 | 1) => b[n] + 0.5 * t * (c[n] - a[n] + t * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n] + t * (3 * (b[n] - c[n]) + d[n] - a[n])));
      curve.push([on(0), on(1)]);
    }
  }
  curve.push(points[points.length - 1]!);
  const steps: Step[] = [];
  let before = 0;
  let next = 0;
  for (let i = 0; i + 1 < curve.length; i++) {
    const [ax, ay] = curve[i]!;
    const [bx, by] = curve[i + 1]!;
    const length = Math.hypot(bx - ax, by - ay);
    if (length === 0) continue;
    const [ux, uy] = [(bx - ax) / length, (by - ay) / length];
    for (; next <= before + length; next += 0.5) steps.push({ x: ax + ux * (next - before), y: ay + uy * (next - before), ux, uy, along: next });
    before += length;
  }
  return steps;
}

/** A fixed number from 0 to under 1 for the `n`th choice at a place. */
export const roll = (x: number, y: number, n: number): number => hash(Math.round(x), Math.round(y), 800 + n);
