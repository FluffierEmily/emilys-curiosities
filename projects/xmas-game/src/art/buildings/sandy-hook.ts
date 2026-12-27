// The drawings of the buildings of Sandy Hook: the lighthouse, the houses of Officers' Row, and
// the gun batteries. The homes and the fence there are those of homes.ts.
import type { PartKind } from '../../game/types.ts';
import { createArt, dome, hash, hline, mix, outline, pixel, rect, shade, trapezoid, vline, type PixelArt } from '../canvas.ts';
import { PALETTE } from '../palette.ts';
import { CONCRETE, INK, METAL, SNOW, brickPaint, chimney, doorAt, eaveShadow, flatRoof, ridgeRoof, shadow, sideTone, tones, windowAt } from './homes-kit.ts';
import { frontTop, pictureHeight, type BuildingDrawer } from './types.ts';

const WHITEWASH = tones(0xe9e6dd);
const LANTERN_RED = tones(0xb5302f);
/** The yellow brick of the fort. */
const BUFF = tones(0xcfae74);
const SLATE = tones(0x5b5f6b);
const PORCH = 0xe4e0d4;

// ---------------------------------------------------------------------------------------------
// The lighthouse: a white tower with eight sides that gets narrower toward a red lantern.

/** One of the four sides of the tower that show, as shares of its width with the tone of each. */
const SIDES: [number, number][] = [
  [0.18, WHITEWASH.base],
  [0.52, WHITEWASH.hi],
  [0.82, WHITEWASH.lo],
  [1, mix(WHITEWASH.lo, WHITEWASH.dark, 0.6)],
];

const lighthouse: BuildingDrawer = (size) => {
  const { w } = size;
  const height = pictureHeight(size);
  const art = createArt(w, height);
  const mid = w / 2;
  const top = 31;
  const foot = height - 4;
  // The tower, row by row: from 7 units each side of the middle to nearly the whole base.
  for (let y = top; y < foot; y++) {
    const half = Math.round(7 + ((mid - 2 - 7) * (y - top)) / (foot - top));
    rect(art, mid - half, y, half * 2, 1, (px) => {
      const k = (px - (mid - half) + 0.5) / (half * 2);
      const c = SIDES.find(([to]) => k <= to)?.[1] ?? WHITEWASH.dark;
      // Courses of stone show through the whitewash here and there.
      return y % 6 === 0 && hash(px >> 2, y, 3) < 0.35 ? shade(c, -0.1) : c;
    });
  }
  // The stone foot, the door, and the small windows of the stairs.
  rect(art, 0, foot, w, 4, (px, py) => (py === foot ? SNOW.top : (px + py * 3) % 7 === 0 ? CONCRETE.dark : CONCRETE.base));
  doorAt(art, mid - 4, foot - 13, 7, 13, 0x7d3a32, CONCRETE.lo);
  for (const y of [top + 12, top + 30, top + 48]) {
    rect(art, mid - 3, y, 4, 6, CONCRETE.lo);
    rect(art, mid - 2, y + 1, 2, 4, INK);
    hline(art, mid - 3, y + 6, 4, SNOW.lit);
  }
  shadow(art, mid - 8, top, 16, 2, 0.45);
  // The gallery with its rail, wider than the tower.
  rect(art, mid - 10, top - 3, 20, 3, LANTERN_RED.dark);
  hline(art, mid - 10, top - 3, 20, SNOW.top);
  for (let x = mid - 10; x < mid + 10; x += 3) vline(art, x, top - 7, 4, METAL.dark);
  hline(art, mid - 10, top - 7, 20, METAL.lo);
  // The lantern: warm glass between red posts, a red dome, and the ball on top.
  rect(art, mid - 6, top - 15, 12, 12, (px, py) => {
    if (Math.abs(px + 0.5 - mid) < 2 && py > top - 13 && py < top - 5) return PALETTE.goldLight;
    return (px - mid + 6) % 4 === 0 ? LANTERN_RED.lo : PALETTE.gold;
  });
  rect(art, mid - 7, top - 16, 14, 2, LANTERN_RED.base);
  dome(art, mid - 7, top - 24, 14, 8, (px) => (px < mid - 2 ? LANTERN_RED.hi : px < mid + 3 ? LANTERN_RED.base : LANTERN_RED.lo));
  rect(art, mid - 2, top - 26, 4, 3, SNOW.top);
  rect(art, mid - 1, top - 30, 2, 4, LANTERN_RED.lo);
  outline(art, INK);
  return art;
};

// ---------------------------------------------------------------------------------------------
// A house of Officers' Row: yellow brick, a slate roof, and a white porch over both floors.

const officersHouse: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  ridgeRoof(art, w, d, Math.round(d * 0.5), { shingle: SLATE, trim: PORCH, bare: 4, seed: w });
  rect(art, 1, f, w - 2, rise, brickPaint(1, w - 2, BUFF));
  rect(art, 1, base - 3, w - 2, 3, (px) => sideTone(CONCRETE, px / w));
  eaveShadow(art, 1, f, w - 2);
  chimney(art, 6, 3, 5, 9, BUFF, 3);
  chimney(art, w - 12, 3, 5, 9, BUFF, 3);

  // The windows beside the porch, on both floors.
  const porch = w > 60 ? 40 : 24;
  const left = Math.round((w - porch) / 2);
  const look = { trim: PORCH, bars: 'cross' as const };
  const lit = (i: number) => hash(i, w, 5) < 0.45;
  const beside = left - 4;
  const count = Math.max(1, Math.floor(beside / 10));
  for (let i = 0; i < count; i++) {
    const x = 3 + Math.round(((i + 0.5) * beside) / count) - 3;
    windowAt(art, x, f + 5, 5, 8, { ...look, lit: lit(i) });
    windowAt(art, w - x - 5, f + 5, 5, 8, { ...look, lit: lit(i + 7) });
    windowAt(art, x, f + 20, 5, 8, { ...look, lit: lit(i + 13) });
    windowAt(art, w - x - 5, f + 20, 5, 8, { ...look, lit: lit(i + 19) });
  }
  porchAt(art, left, f, porch, rise, lit(29));
  outline(art, INK);
  return art;
};

/** A porch of two floors in front of a wall: what lies behind it is in its shade. */
function porchAt(art: PixelArt, x: number, f: number, width: number, rise: number, lit: boolean): void {
  const base = f + rise;
  const floor = f + 17;
  shadow(art, x, f + 2, width, rise - 5, 0.3);
  const mid = Math.round(x + width / 2);
  doorAt(art, mid - 3, base - 15, 6, 12, 0x3e5a4c, PORCH);
  windowAt(art, mid - 3, f + 6, 5, 8, { trim: PORCH, bars: 'cross', lit });
  // The roof of the porch, the upper floor, and the step.
  for (const y of [f, floor]) {
    rect(art, x - 1, y, width + 2, 3, PORCH);
    hline(art, x - 1, y, width + 2, SNOW.lit);
    shadow(art, x - 1, y + 3, width + 2, 1, 0.4);
  }
  rect(art, x - 1, base - 3, width + 2, 3, CONCRETE.hi);
  hline(art, x - 1, base - 3, width + 2, SNOW.top);
  // Its posts, and the rail between them, open in the middle of the lower floor.
  const bays = Math.round(width / 8);
  for (let i = 0; i <= bays; i++) {
    const px = Math.round(x + (i * (width - 2)) / bays);
    vline(art, px, f + 3, rise - 6, PORCH);
    vline(art, px + 1, f + 3, rise - 6, shade(PORCH, -0.25));
  }
  hline(art, x, floor - 4, width, PORCH);
  for (const [from, to] of [[x, mid - 5], [mid + 5, x + width]] as const) hline(art, from, base - 7, to - from, PORCH);
}

// ---------------------------------------------------------------------------------------------
// A gun battery: a low block of old concrete with snow on its roof, and dark rooms behind steel doors.

const battery: BuildingDrawer = (size) => {
  const { w, d, rise } = size;
  const art = createArt(w, pictureHeight(size));
  const f = frontTop(size);
  const base = f + rise;
  flatRoof(art, w, d, CONCRETE, w);
  // The round pits of the guns, with a short barrel that points out to sea.
  const guns = Math.max(1, Math.round(w / 40));
  for (let i = 0; i < guns; i++) {
    const cx = Math.round(((i + 0.5) * w) / guns);
    const cy = Math.round(d / 2) + 1;
    for (const [r, c] of [[8, CONCRETE.dark], [7, CONCRETE.lo], [4, METAL.dark]] as const) {
      rect(art, cx - r, cy - r, r * 2, r * 2, (px, py) => ((px + 0.5 - cx) ** 2 + (py + 0.5 - cy) ** 2 <= r * r ? c : art.pixels[py * w + px]!));
    }
    rect(art, cx - 1, cy - 11, 3, 11, METAL.lo);
    vline(art, cx - 1, cy - 11, 11, METAL.hi);
  }
  // The front, with the marks of its boards and long stains under the edge.
  rect(art, 0, f, w, rise, (px, py) => {
    const c = sideTone(CONCRETE, px / w);
    if ((py - f) % 6 === 5) return shade(c, -0.1);
    return hash(px, 1, 9) < 0.16 && py - f < hash(px, 2, 9) * rise ? shade(c, -0.18) : c;
  });
  eaveShadow(art, 0, f, w);
  const doors = Math.max(1, Math.floor(w / 24));
  for (let i = 0; i < doors; i++) {
    const x = Math.round(((i + 0.5) * w) / doors) - 4;
    trapezoid(art, x - 2, f + 3, 12, 2, 1, CONCRETE.hi);
    rect(art, x, f + 5, 8, rise - 5, INK);
    // Every second room has its steel door shut.
    if (i % 2 === 0) {
      rect(art, x + 1, f + 6, 6, rise - 6, 0x6b5a4e);
      vline(art, x + 1, f + 6, rise - 6, 0x8a7566);
      pixel(art, x + 5, f + 12, PALETTE.goldDark);
    }
  }
  for (let x = 0; x < w; x++) if (hash(x >> 2, 3, w) < 0.4) pixel(art, x, base - 1, SNOW.shade);
  outline(art, INK);
  return art;
};

export const SANDY_HOOK_ART: Partial<Record<PartKind, BuildingDrawer>> = { lighthouse, officersHouse, battery };
