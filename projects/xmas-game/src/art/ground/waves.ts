// The motion of the water. The picture of the ground is fixed and too large to redraw, so its water
// is a little see-through, and a small tile of waves plays under it in a few frames. `sheer` of a
// unit says how much of the waves shows there: more along a shore, which makes the surf.
import type { Biome } from '../../game/types.ts';
import { hash, type PixelArt } from '../canvas.ts';
import { noise, TILE, tileIndex, type Tile } from './tile.ts';

/** The picture of a ground. `sheer` is 0 for a unit that hides the waves, up to 255. */
export interface GroundArt extends PixelArt {
  sheer: Uint8Array;
}

/** `sheer` of open water, and of the shallows, where the sand below is still. */
export const OPEN_WATER = 100;
export const OPEN_SHALLOWS = 55;

/** The color of the waves that leaves the ground as it is painted. A lighter one lights the water up. */
const STILL = { r: 60, g: 90, b: 115 };

/** The color of the waves for each strength of light, 0 to 255. */
const COLORS = Array.from({ length: 256 }, (_, l) => (Math.min(255, STILL.r + l) << 16) | (Math.min(255, STILL.g + l) << 8) | Math.min(255, STILL.b + l));

/** The look of the water of one map. */
interface WaterStyle {
  /** Units a second that the water runs to the right. */
  flow: number;
  /** Frames a second. */
  rate: number;
  /** The size of a swell. Both divide `TILE`. */
  swellW: number;
  swellH: number;
  /** How bright the crest of a swell is. */
  crest: number;
  /** Glints of light in one tile, and the longest of them. */
  glints: number;
  glint: number;
  /** Whether a glint bends down at both ends, as a small wave does. */
  curved: boolean;
}

/** The maps with open water. */
export const WATER: Partial<Record<Biome, WaterStyle>> = {
  // A quick, narrow stream with many short glints.
  forest: { flow: 16, rate: 8, swellW: 20, swellH: 6, crest: 60, glints: 900, glint: 6, curved: false },
  // The Elbe at night: long, slow ripples that shine only a little.
  dresden: { flow: 6, rate: 5, swellW: 60, swellH: 10, crest: 26, glints: 420, glint: 11, curved: false },
  // The sea rolls in place, and its swell breaks on the beaches.
  sandyHook: { flow: 0, rate: 5, swellW: 20, swellH: 12, crest: 64, glints: 520, glint: 9, curved: true },
};

/** Frames of the waves. After the last one the first one follows without a jump. */
const WAVE_FRAMES = 12;

/** The brightness steps of a band of light, so that it has hard edges as pixel art does. */
const STEPS = 4;

/** Steps in a tile from one copy of the field to the next: 100 rows down. */
const FAR = 100 * TILE;

/** The frames of the waves of a style. Each is a tile of `TILE` by `TILE`. */
export function waveFrames(style: WaterStyle): Tile[] {
  const field = new Float32Array(TILE * TILE);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) field[y * TILE + x] = noise(x, y, style.swellW, style.swellH, 401);
  return Array.from({ length: WAVE_FRAMES }, (_, frame) => {
    // Three copies of the field, far apart, fade into one another in turn, so the swell changes and
    // comes back to its start.
    const [a, b, c] = [0, 1, 2].map((i) => (1 + Math.cos(2 * Math.PI * (frame / WAVE_FRAMES + i / 3))) / 3) as [number, number, number];
    const light = new Uint8Array(TILE * TILE);
    for (let at = 0; at < light.length; at++) {
      const n = field[at]! * a + field[(at + FAR) % light.length]! * b + field[(at + 2 * FAR) % light.length]! * c;
      // Only the upper part of the field is lit.
      const step = Math.max(0, Math.min(STEPS, Math.ceil((n - 0.52) * 14)));
      light[at] = (step / STEPS) * style.crest;
    }
    for (let k = 0; k < style.glints; k++) {
      // Each glint opens from its middle and closes again, in half of the frames, at its own time.
      const age = (frame + Math.floor(hash(k, 3, 411) * WAVE_FRAMES)) % WAVE_FRAMES;
      const open = Math.sin((Math.PI * (age + 0.5)) / (WAVE_FRAMES / 2));
      if (open <= 0) continue;
      const w = Math.max(1, Math.round(open * (3 + hash(k, 4, 411) * (style.glint - 2))));
      const x = Math.floor(hash(k, 1, 411) * TILE) - (w >> 1);
      const y = Math.floor(hash(k, 2, 411) * TILE);
      for (let i = 0; i < w; i++) light[tileIndex(x + i, style.curved && w > 2 && (i === 0 || i === w - 1) ? y + 1 : y)] = open > 0.6 ? 170 : 105;
    }
    const tile = new Int32Array(TILE * TILE);
    for (let at = 0; at < tile.length; at++) tile[at] = COLORS[light[at]!]!;
    return tile;
  });
}

/** The color that shows where a wave lies under a unit of the ground, as the screen blends the two. */
export function overWave(color: number, sheer: number, wave: number): number {
  const channel = (shift: number, still: number) =>
    Math.min(255, Math.round(Math.max(0, ((color >> shift) & 255) - (still * sheer) / 255) + (((wave >> shift) & 255) * sheer) / 255)) << shift;
  return channel(16, STILL.r) | channel(8, STILL.g) | channel(0, STILL.b);
}

/** The picture as premultiplied texels, with its water see-through. */
export function groundTexels({ pixels, sheer }: GroundArt): Uint8Array<ArrayBuffer> {
  const texels = new Uint8Array(pixels.length * 4);
  for (let i = 0; i < pixels.length; i++) {
    const color = pixels[i]!;
    const s = sheer[i]! / 255;
    // Over waves of the color `STILL`, the result is the painted color.
    texels[i * 4] = Math.max(0, (color >> 16) - STILL.r * s);
    texels[i * 4 + 1] = Math.max(0, ((color >> 8) & 255) - STILL.g * s);
    texels[i * 4 + 2] = Math.max(0, (color & 255) - STILL.b * s);
    texels[i * 4 + 3] = 255 - sheer[i]!;
  }
  return texels;
}
