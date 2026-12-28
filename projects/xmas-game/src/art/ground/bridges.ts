// The bridges, drawn over the ground that they lie on: a footbridge of logs and two bridges of
// split trunks in the forest, the sandstone bridges of Dresden, and the road bridge of Sandy Hook. Only the picture is here: where
// she can walk follows from the ground areas of the level.
import type { Bridge } from '../../game/levels/level.ts';
import { hash, mix, shade } from '../canvas.ts';
import { unitIndex } from './areas.ts';
import { choose, DUSTING, noise, stonePixel } from './tile.ts';

/** The picture of the ground, how much of the waves shows at each unit, and whether a unit is water. */
export interface Surface {
  pixels: Int32Array;
  sheer: Uint8Array;
  wet(at: number): boolean;
}

/** Changes the color of a unit, counted from the left upper corner of the bridge. */
type Put = (x: number, y: number, color: number | ((under: number) => number)) => void;

/** How far the shadow of a bridge falls on the water at its right and below it. */
const SHADOW = 6;
const inShadow = (under: number) => shade(under, -0.32);

function blockOf(put: Put, left: number, top: number, w: number, h: number, paint: (x: number, y: number) => number): void {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) put(left + x, top + y, paint(x, y));
}

/** Snow that lies on the top of a rail or a wall, in runs with gaps. `along` is the place on it. */
function snowRun(along: number, seed: number): boolean {
  return noise(along, 0, 10, 10, seed) * 0.8 + hash(along, 0, seed) * 0.2 > 0.48;
}

// ---- The footbridge of the forest --------------------------------------------------------

const BOARDS = [0x9c7650, 0x8f6b48, 0xa7825b, 0x86654a, 0x977455];
const BOARD_GAP = 0x35261c;
const BARK = [0x3b2819, 0x8a6342, 0x74502f, 0x65442a, 0x3b2819];
/** About the width of a board with its gap, and the width of a log rail. */
const BOARD = 7;
const LOG = BARK.length;

/** Weathered boards across the way, between two rails of round logs on posts. She walks up and down. */
function logBridge(put: Put, w: number, h: number): void {
  const middle = w / 2;
  const boards = Math.round(h / BOARD);
  for (let y = 0; y < h; y++) {
    // The boards share the whole deck, so that none is cut at its end.
    const row = Math.floor((y * boards) / h);
    const sy = y - Math.ceil((row * h) / boards);
    const board = Math.ceil(((row + 1) * h) / boards) - Math.ceil((row * h) / boards);
    const color = shade(choose(BOARDS, hash(row, 0, 301)), (hash(row, 1, 301) - 0.5) * 0.12);
    const knot = 10 + Math.floor(hash(row, 2, 301) * (w - 20));
    for (let x = 1; x < w - 1; x++) {
      let c = BOARD_GAP;
      if (sy < board - 1) {
        c = sy === 0 ? shade(color, 0.16) : sy === board - 2 ? shade(color, -0.2) : color;
        if (sy > 0 && sy < board - 2) {
          if (noise(x + row * 37, y, 12, 1, 302) > 0.7) c = shade(c, -0.12);
          // Feet have worn the middle pale.
          c = shade(c, Math.max(0, 0.12 - Math.abs(x + 0.5 - middle) * 0.011));
          if (row % 3 === 1 && Math.abs(x - knot) <= 1 && Math.abs(sy - 2.5) < 1) c = shade(color, x === knot ? -0.45 : -0.28);
          if (sy === 2 && (x === LOG + 4 || x === w - LOG - 5)) c = 0x3f3a38;
        }
        // Snow lies along the rails, where nobody treads, and at both ends of the deck.
        const side = Math.min(x - LOG, w - 1 - LOG - x);
        const end = Math.min(y, h - 1 - y);
        const snow = noise(x, y, 10, 6, 303) * 0.7 + hash(x, y, 303) * 0.3;
        if (snow > 0.5 + Math.min(side * 0.055, 0.12 + end * 0.08)) c = mix(c, DUSTING, 0.85);
      }
      // The rail on the left shades the deck beside it.
      put(x, y, x === LOG || x === LOG + 1 ? shade(c, -0.28) : c);
    }
  }
  for (const [left, seed] of [[0, 304], [w - LOG, 305]] as const) {
    blockOf(put, left, 0, LOG, h, (x, y) => {
      if (x > 0 && x < LOG - 1 && x < 3 + (hash(y >> 1, 1, seed) < 0.4 ? 1 : 0) && snowRun(y, seed)) return x === 1 ? 0xf6fafd : DUSTING;
      return shade(BARK[x]!, x > 0 && x < LOG - 1 && hash(x, y >> 1, seed) < 0.2 ? -0.18 : 0);
    });
    // The posts, from above: a sawn end with its rings, half under snow.
    for (const top of [-3, Math.round(h / 2) - 4, h - 5]) {
      for (let x = 0; x < 6; x++) put(left + x, top + 8, (under) => shade(under, -0.4));
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const r = Math.hypot(x - 3.5, y - 3.5);
          if (r > 4.1) continue;
          const wood = r > 3.2 ? BARK[0]! : Math.round(r) === 2 ? 0xa57a4c : 0xcaa06c;
          put(left - 1 + x, top + y, r <= 3.2 && x + y < 6 + hash(x, y, seed) * 2 ? 0xf4f8fb : wood);
        }
      }
    }
  }
}

// ---- The trunk bridges of the forest -----------------------------------------------------

/** The flat side of a split trunk. */
const HEARTWOOD = [0xb58a5c, 0xa67d52, 0xc09768, 0x9c7550];
const TRUNK = 7;
const ROPE = [0x6b5636, 0xd9bf8c, 0xb89a66, 0x6b5636];

/** Trunks split in half and laid over the river, flat side up, tied with rope near both banks. She walks up and down. */
function trunkBridge(put: Put, w: number, h: number, seed: number): void {
  const count = Math.round(w / TRUNK);
  const cut = (k: number) => Math.round((k * w) / count);
  for (let k = 0; k < count; k++) {
    const left = cut(k);
    const size = cut(k + 1) - left;
    const color = shade(choose(HEARTWOOD, hash(k, 0, seed)), (hash(k, 1, seed) - 0.5) * 0.12);
    const knot = 14 + Math.floor(hash(k, 2, seed) * (h - 28));
    // No two trunks are of one length: their ends reach onto the banks.
    const top = -Math.floor(hash(k, 3, seed) * 5);
    const bottom = h + Math.floor(hash(k, 4, seed) * 5);
    for (let y = top; y < bottom; y++) {
      for (let x = 0; x < size; x++) {
        const end = Math.min(y - top, bottom - 1 - y);
        const rim = x === 0 || x === size - 1;
        // The corners of an end are round.
        if (end === 0 && rim) continue;
        let c = rim ? BARK[0]! : x === 1 ? BARK[1]! : x === size - 2 ? BARK[3]! : color;
        if (end === 0) c = BARK[0]!;
        else if (!rim && end === 1) c = 0xd8b483;
        else if (x > 1 && x < size - 2) {
          // The grain runs along the trunk.
          if (noise(left + x, y, 1, 14, seed) > 0.66) c = shade(c, -0.14);
          if (Math.abs(y - knot) <= 1 && x === size >> 1) c = shade(color, y === knot ? -0.45 : -0.28);
        }
        // Snow lies in the grooves between the trunks, on the outer trunks, and at both ends.
        const side = Math.min(left + x, w - 1 - left - x);
        const snow = noise(left + x, y, 6, 10, seed + 1) * 0.7 + hash(left + x, y, seed + 1) * 0.3;
        if (end > 0 && snow > 0.5 + Math.min(side * 0.03, 0.12 + Math.max(0, end) * 0.02) - (rim && side > 0 ? 0.06 : 0)) c = mix(c, DUSTING, 0.85);
        put(left + x, y, c);
      }
    }
  }
  for (const top of [7, h - 7 - ROPE.length]) {
    for (let x = -1; x <= w; x++) {
      // The rope sinks a little where two trunks meet, and its strands run aslant.
      const dip = x > 0 && x < w - 1 && Array.from({ length: count - 1 }, (_, k) => cut(k + 1)).some((c) => x === c || x === c - 1) ? 1 : 0;
      ROPE.forEach((c, i) => put(x, top + i + dip, (x + i) % 3 === 0 ? shade(c, -0.25) : c));
      put(x, top + ROPE.length + dip, (under) => shade(under, -0.3));
    }
  }
}

// ---- The bridges of Dresden --------------------------------------------------------------

/** Elbe sandstone: it turns dark with age, block by block. */
const SANDSTONE = [0xc9b48e, 0xbfa981, 0xd2bf9b, 0xa99673, 0xc4ae88, 0x9a8a6e];
const SANDSTONE_JOINT = 0x6f6350;
const WALL_LINE = 0x4d4538;
/** The width of a wall with its dark outline on the outer side. */
const WALL = 6;
const SLAB_COLOR = 0xbcb9b3;
const SLAB_JOINT = 0x878480;
/** The length of a slab of the sidewalk with its joint. */
const SLAB = 13;
/** The width of a pier at the wall, and how far its point reaches into the river. */
const PIER_W = 20;
const PIER_REACH = 9;

function sandstone(k: number, row: number): number {
  return shade(choose(SANDSTONE, hash(k, row, 311)), (hash(k, row, 312) - 0.5) * 0.08);
}

/**
 * Walls of sandstone blocks along both sides, with a pillar at each end and the points of the piers
 * in the river. A row of slabs and a curb lie inside each wall. The roadway keeps its setts.
 */
function stoneBridge(put: Put, onWater: Put, w: number, h: number, ledge: number): void {
  const piers = [0.36, 0.7].map((share) => Math.round(h * share));
  for (const right of [false, true]) {
    // From the outer side of the wall inward.
    const side = (off: number) => (right ? w - 1 - off : off);
    for (const middle of piers) {
      for (let y = -PIER_W / 2; y < PIER_W / 2; y++) {
        const reach = Math.round(PIER_REACH * Math.sqrt(1 - Math.abs(y + 0.5) / (PIER_W / 2)));
        // The river breaks on the point.
        onWater(side(-reach - 1), middle + y, 0x3f6f9f);
        if (hash(y, middle, 313) < 0.6) onWater(side(-reach - 2), middle + y, 0xb9d9ef);
        for (let off = 1; off <= reach; off++) {
          const row = Math.floor((y + PIER_W / 2) / 5);
          const block = shade(sandstone(row + middle, right ? 7 : 8), y < 0 ? 0.04 : -0.14);
          const joint = (y + PIER_W / 2) % 5 === 4;
          onWater(side(-off), middle + y, off === reach ? WALL_LINE : joint ? mix(block, SANDSTONE_JOINT, 0.7) : block);
        }
      }
    }
    for (let y = 0; y < h; y++) {
      const slab = Math.floor(y / SLAB);
      const color = shade(SLAB_COLOR, (hash(slab, right ? 1 : 0, 317) - 0.5) * 0.14);
      for (let off = WALL; off < ledge - 2; off++) {
        const grain = hash(off, y, right ? 318 : 319);
        const c = y % SLAB === SLAB - 1 ? SLAB_JOINT : shade(color, y % SLAB === 0 ? 0.1 : grain < 0.06 ? -0.09 : grain > 0.94 ? 0.12 : 0);
        put(side(off), y, c);
      }
      put(side(ledge - 2), y, SLAB_JOINT);
      put(side(ledge - 1), y, y % 17 === 0 ? SLAB_JOINT : 0xd3cfc7);
    }
    for (let y = 0, k = 0; y < h; k++) {
      const len = Math.min(h - y, 9 + Math.floor(hash(k, right ? 1 : 0, 314) * 5));
      for (let i = 0; i < len; i++) {
        put(side(0), y + i, WALL_LINE);
        for (let off = 1; off < WALL; off++) {
          const x = right ? WALL - 1 - off : off - 1;
          let c = i === len - 1 ? SANDSTONE_JOINT : stonePixel(sandstone(k, right ? 1 : 0), SANDSTONE_JOINT, x, i, WALL - 1, len - 1, 0.14);
          if (off > 1 && off < WALL - 1 && snowRun(y + i, right ? 316 : 315)) c = off === 2 ? DUSTING : 0xf4f8fb;
          put(side(off), y + i, c);
        }
        // The foot of the wall on the sidewalk: the left wall throws a wider shadow.
        put(side(WALL), y + i, (under) => shade(under, right ? -0.22 : -0.38));
        if (!right) put(side(WALL + 1), y + i, (under) => shade(under, -0.2));
      }
      y += len;
    }
    for (const top of [-2, h - 8]) {
      const size = 10;
      blockOf(put, right ? w - size + 1 : -1, top, size, size, (x, y) => {
        const edge = Math.min(x, y, size - 1 - x, size - 1 - y);
        if (edge === 0) return WALL_LINE;
        if (edge === 1) return x === 1 || y === 1 ? 0xdccba9 : 0x9a8867;
        if (edge === 2) return SANDSTONE_JOINT;
        return x + y < 10 ? 0xf6fafd : DUSTING;
      });
    }
  }
}

// ---- The road bridge of Sandy Hook -------------------------------------------------------

const CONCRETE = 0xc3c5c2;
const CONCRETE_LINE = 0x5c6266;
/** The length of one span between two joints of the deck. */
const SPAN = 34;
/** The width of a parapet with its outline. A raised ledge lies between it and the road. */
const PARAPET = 5;

/** A concrete deck with parapets, steel joints, and piers in the bay. The asphalt runs through. She walks left and right. */
function roadBridge(put: Put, onWater: Put, w: number, h: number, ledge: number): void {
  // The heads of the piers show at both sides of the deck, more of them at the near side.
  for (let x = SPAN / 2; x < w; x += SPAN) {
    for (const [top, rows] of [[-3, 3], [h, 6]] as const) {
      for (let i = -5; i <= 5; i++) {
        for (let y = 0; y < rows; y++) {
          const rim = Math.abs(i) === 5 || y === (top < 0 ? 0 : rows - 1);
          onWater(x + i, top + y, rim ? CONCRETE_LINE : shade(CONCRETE, top < 0 ? -0.12 : -0.34 + (i < 0 ? 0.08 : 0)));
        }
        if (top > 0 && i % 4 !== 0) onWater(x + i, h + rows, 0xe6f4f5);
      }
    }
  }
  for (let x = 0; x < w; x++) {
    const inSpan = x % SPAN;
    const joint = inSpan === SPAN - 1;
    for (let y = 0; y < h; y++) {
      const far = y < h / 2;
      const off = far ? y : h - 1 - y;
      const grain = hash(x, y, 321);
      if (off >= ledge) {
        // A steel joint with teeth crosses the road, and tires have polished a track in each lane.
        const track = [5, 14].some((t) => Math.abs(y - ledge - t) <= 1);
        if (joint) put(x, y, y % 2 === 0 ? 0xa3a9ae : 0x2f3236);
        else if (inSpan === SPAN - 2 || inSpan === 0) put(x, y, (under) => shade(under, -0.25));
        else if (track) put(x, y, (under) => shade(under, 0.07));
        continue;
      }
      let c = shade(CONCRETE, (noise(x, y, 20, 5, 322) - 0.5) * 0.12 + (grain < 0.06 ? -0.08 : grain > 0.95 ? 0.1 : 0));
      if (off === 0) c = CONCRETE_LINE;
      else if (off < PARAPET) {
        // The parapet: a bright top with an open steel rail, and the side toward the road.
        if (off === 1) c = shade(c, far ? 0.3 : -0.22);
        else if (off === PARAPET - 1) c = shade(c, far ? -0.32 : 0.3);
        else c = shade(c, 0.12);
        if (x % 17 === 16) c = shade(c, -0.3);
      } else {
        c = shade(c, off === PARAPET ? (far ? -0.42 : -0.28) : -0.14);
        // The curb, and a drain in the middle of each span.
        if (off === ledge - 1) c = inSpan >= 15 && inSpan <= 19 ? 0x33373a : 0xdadbd6;
        if (joint) c = CONCRETE_LINE;
      }
      put(x, y, c);
    }
  }
  // A square post over each joint, and at both ends.
  const posts = [0, ...cutsBetween(w), w - 7];
  for (const left of posts) {
    for (const top of [-1, h - 6]) {
      blockOf(put, left, top, 7, 7, (x, y) => {
        if (x === 0 || y === 0 || x === 6 || y === 6) return CONCRETE_LINE;
        return x === 1 || y === 1 ? 0xf0f1ed : x === 5 || y === 5 ? 0x989d9e : 0xd3d5d1;
      });
    }
  }
}

/** The left side of the post on each joint that is not near an end. */
function cutsBetween(w: number): number[] {
  const out: number[] = [];
  for (let x = SPAN - 1; x < w - 12; x += SPAN) out.push(x - 3);
  return out;
}

/** Draws a bridge with its shadow on the water. */
export function drawBridge({ pixels, sheer, wet }: Surface, bridge: Bridge): void {
  const left = Math.round(bridge.left);
  const top = Math.round(bridge.top);
  const w = Math.round(bridge.right) - left;
  const h = Math.round(bridge.bottom) - top;
  const put: Put = (x, y, color) => {
    const at = unitIndex(left + x, top + y);
    pixels[at] = typeof color === 'number' ? color : color(pixels[at]!);
    // Water in a shadow still moves. What stands on it does not.
    if (typeof color === 'number') sheer[at] = 0;
  };
  const onWater: Put = (x, y, color) => {
    if (wet(unitIndex(left + x, top + y))) put(x, y, color);
  };
  // The light comes from the upper left.
  for (let y = 0; y < h + SHADOW; y++) {
    for (let x = 0; x < w + SHADOW; x++) if ((x >= w || y >= h) && x >= y - h && y >= x - w) onWater(x, y, inShadow);
  }
  if (bridge.look === 'road') roadBridge(put, onWater, w, h, bridge.ledge);
  else if (bridge.look === 'stone') stoneBridge(put, onWater, w, h, bridge.ledge);
  else if (bridge.look === 'trunks') trunkBridge(put, w, h, 330 + (left % 97));
  else logBridge(put, w, h);
}
