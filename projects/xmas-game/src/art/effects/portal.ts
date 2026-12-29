// The open portal: a whirlpool of light in the ground, the glow round it, and the sparks that it
// pulls in. Its pixels are half as large as those of a character. No import, so Node reads it too.

/** Texels to a world unit. */
export const PORTAL_DETAIL = 2;
/** Units from the middle to the bright rim. */
export const PORTAL_MOUTH = 24;
/** Half the side of the drawing of the whirl, and of the glow, in units. */
export const WHIRL_REACH = 32;
export const GLOW_REACH = 60;

const ARMS = 5;
/** How far the arms wind round, in turns, for each doubling of the way out. */
const WIND = 0.42;
/** Turns of the whirl a second. The arms wind so that they seem to run inward as it turns. */
const SPIN = 0.16;

/** From the depth of the whirl to its brightest light. */
const TONES = [0x12082a, 0x24104c, 0x40208a, 0x6a35c0, 0x9b5de5, 0xc79bff, 0xeedcff, 0xffffff];
const GLOW = 0x9b5de5;

/** The order in which the pixels of a 4 by 4 block turn to the next tone. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const ditherAt = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)]!;

/** One turn of a cosine, as numbers from 0 to 1. A look-up is several times faster than `Math.cos`. */
const WAVES = Float32Array.from({ length: 1024 }, (_, i) => 0.5 + 0.5 * Math.cos((i / 1024) * 2 * Math.PI));
const wave = (turns: number) => WAVES[Math.floor(turns * 1024) & 1023]!;

/** Writes one premultiplied texel. */
function put(out: Uint8Array, at: number, color: number, alpha: number): void {
  out[at] = Math.round((color >> 16) * alpha);
  out[at + 1] = Math.round(((color >> 8) & 255) * alpha);
  out[at + 2] = Math.round((color & 255) * alpha);
  out[at + 3] = Math.round(255 * alpha);
}

/** Texels along the side of the whirl, and of the glow. */
export const WHIRL_SIDE = 2 * WHIRL_REACH * PORTAL_DETAIL;
export const GLOW_SIDE = 2 * GLOW_REACH * PORTAL_DETAIL;

export interface WhirlPainter {
  /** Writes the whirl at `time`, in seconds, with a `pulse` from 0 to 1, into `out`: `WHIRL_SIDE` squared premultiplied texels. */
  (out: Uint8Array, time: number, pulse: number): void;
}

/** Works out once what does not change from frame to frame: how far each texel is, and where on the arms. */
export function createWhirlPainter(): WhirlPainter {
  const count = WHIRL_SIDE * WHIRL_SIDE;
  const far = new Float32Array(count);
  const turn = new Float32Array(count);
  const wound = new Float32Array(count);
  for (let y = 0; y < WHIRL_SIDE; y++) {
    for (let x = 0; x < WHIRL_SIDE; x++) {
      const dx = (x + 0.5) / PORTAL_DETAIL - WHIRL_REACH;
      const dy = (y + 0.5) / PORTAL_DETAIL - WHIRL_REACH;
      const i = y * WHIRL_SIDE + x;
      far[i] = Math.hypot(dx, dy);
      turn[i] = Math.atan2(dy, dx) / (2 * Math.PI);
      wound[i] = turn[i]! + WIND * Math.log2(far[i]! + 3);
    }
  }
  return (out, time, pulse) => {
    for (let i = 0; i < count; i++) {
      const r = far[i]!;
      const at = i * 4;
      if (r >= WHIRL_REACH) continue;
      // Tongues of light run round the rim.
      const edge = PORTAL_MOUTH - 1.9 + 2.2 * wave(turn[i]! * 7 + time * 0.5) + 1.6 * wave(turn[i]! * 4 + time * 0.9);
      const dither = ditherAt(i % WHIRL_SIDE, Math.floor(i / WHIRL_SIDE));
      const spun = wound[i]! + time * SPIN;
      if (r > edge) {
        // Wisps of the arms reach over the rim.
        const reach = (r - edge) / (WHIRL_REACH - PORTAL_MOUTH - 2);
        const wisp = wave(spun * ARMS) * (1 - reach) - 0.25;
        if (wisp > dither * 0.75) put(out, at, wisp > 0.5 ? TONES[5]! : TONES[4]!, 0.9);
        else put(out, at, 0, 0);
        continue;
      }
      const way = r / edge;
      // Broad arms, with a second, finer set between them that turns faster.
      const arms = wave(spun * ARMS) ** 2;
      const fine = wave((spun + time * 0.07) * ARMS * 2 + 0.3) ** 4;
      const rim = Math.max(0, 1 - (edge - r) / 3.2);
      const heart = Math.max(0, 1 - r / 4.5);
      const light = way * (0.9 + 3.3 * arms + 1.5 * fine) + 0.7 * pulse * way + 4.4 * rim + (3.5 + 2.5 * pulse) * heart;
      const tone = Math.min(TONES.length - 1, Math.floor(light + dither));
      put(out, at, TONES[tone]!, 1);
    }
  };
}

/** The glow on the ground round the mouth, in premultiplied texels. A `pulse` of 1 is the widest and the brightest. */
export function glowTexels(pulse: number): Uint8Array {
  const out = new Uint8Array(GLOW_SIDE * GLOW_SIDE * 4);
  const inner = PORTAL_MOUTH - 4;
  const outer = GLOW_REACH - 16 * (1 - pulse);
  /** Steps of the light. The dither blends them. */
  const steps = 12;
  for (let y = 0; y < GLOW_SIDE; y++) {
    for (let x = 0; x < GLOW_SIDE; x++) {
      const r = Math.hypot((x + 0.5) / PORTAL_DETAIL - GLOW_REACH, (y + 0.5) / PORTAL_DETAIL - GLOW_REACH);
      if (r >= outer || r < inner - 4) continue;
      const left = 1 - Math.max(0, r - inner) / (outer - inner);
      const alpha = (0.45 + 0.55 * pulse) * left ** 1.5;
      const step = Math.floor(alpha * steps + ditherAt(x, y)) / steps;
      if (step > 0) put(out, (y * GLOW_SIDE + x) * 4, GLOW, Math.min(1, step));
    }
  }
  return out;
}

/** Sparks on their way at once. */
export const SPARK_COUNT = 60;
const SPARK_COLORS = [0xffc933, 0xffffff, 0xd7b8ff, 0xff8ae8] as const;

export interface PortalSpark {
  /** From the middle of the portal, in units. */
  x: number;
  y: number;
  /** 0 is a single dot, 1 a small star, and 2 a large one. */
  size: 0 | 1 | 2;
  color: number;
  alpha: number;
}

/** A number from 0 to 1 that looks random and is always the same for the same `n`. */
const scatter = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Spark `i` at `time`, in seconds. Each drifts in slowly, winds round the middle, and starts again somewhere else. */
export function portalSpark(i: number, time: number): PortalSpark {
  const life = 4.5 + 3 * scatter(i);
  const run = time / life + scatter(i + 100);
  const lap = Math.floor(run);
  const t = run - lap;
  const seed = i + lap * SPARK_COUNT;
  const start = 40 + 22 * scatter(seed + 0.3);
  // The pull grows as it comes near.
  const r = 3 + (start - 3) * (1 - t ** 1.7);
  const angle = scatter(seed + 0.6) * 2 * Math.PI - 1.9 * Math.log(start / r);
  const twinkle = 0.5 + 0.5 * Math.sin(time * (5 + 3 * scatter(i + 200)) + i);
  // It gets smaller as it falls in.
  const largest = r < 9 ? 0 : i % 3 === 0 ? 2 : 1;
  return {
    x: Math.cos(angle) * r,
    y: Math.sin(angle) * r,
    size: Math.min(largest, Math.floor(twinkle * 3)) as 0 | 1 | 2,
    color: SPARK_COLORS[i % SPARK_COLORS.length]!,
    alpha: Math.min(1, t * 6, (1 - t) * 8),
  };
}
