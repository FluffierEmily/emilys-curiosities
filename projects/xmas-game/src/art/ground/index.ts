// The ground of a level as one picture of `LEVEL_SIZE` by `LEVEL_SIZE`: a texture for each kind of
// ground, the edges where two of them meet, the tram rails, and the centre lines of the roads.
import { LEVEL_SIZE, type ExpandedLevel } from '../../game/levels/level.ts';
import type { GroundKind } from '../../game/types.ts';
import { hash, mix, shade } from '../canvas.ts';
import { eachEdge, groundMap, lineUnits, unitIndex } from './areas.ts';
import { drawBridge } from './bridges.ts';
import { lawnTile, parkingTile, parkTile, roadTile, sandTile, shallowTile, snowTile, thickIceTile, thinIceTile, waterTile, woodTile } from './open.ts';
import { drawPaths } from './paths.ts';
import { deadLawnTile, lushLawnTile, patchyLawnTile, tiredLawnTile } from './lawns.ts';
import { cobbleTile, mosaicTile, sidewalkTile, squareTile, stoneTile } from './stone.ts';
import { drivewayTile, gardenTile } from './yards.ts';
import { DUSTING, noise, TILE, tileIndex, type Tile } from './tile.ts';
import { OPEN_SHALLOWS, OPEN_WATER, type GroundArt } from './waves.ts';

/** The kinds that lie on another ground and have no texture of their own. */
type Overlay = 'tram' | 'path';

/** The texture of each kind of ground. */
const TILES: Record<Exclude<GroundKind, Overlay>, () => Tile> = {
  snow: snowTile,
  road: roadTile,
  square: squareTile,
  ice: thickIceTile,
  wood: woodTile,
  stone: stoneTile,
  grass: parkTile,
  parking: parkingTile,
  water: waterTile,
  shallow: shallowTile,
  sand: sandTile,
  cobble: cobbleTile,
  sidewalk: sidewalkTile,
  thinIce: thinIceTile,
  lawn: lawnTile,
  lushLawn: lushLawnTile,
  tiredLawn: tiredLawnTile,
  patchyLawn: patchyLawnTile,
  deadLawn: deadLawnTile,
  driveway: drivewayTile,
  garden: gardenTile,
};

/** Each texture is made at its first use and kept. */
const made = new Map<() => Tile, Tile>();
function tileOf(make: () => Tile): Tile {
  let tile = made.get(make);
  if (!tile) made.set(make, (tile = make()));
  return tile;
}

/** How far an edge reaches into a ground. */
const EDGE_REACH = 6;
const CURB = 0xd3cfc7;
const CURB_JOINT = 0x8f8b85;
const BANK = 0x3f6f9f;
/** The blue edge round the snow on the ice. */
const SNOW_EDGE = 0x88adce;

/** Snow blown over an edge: less of it with each unit further in. */
function blown(color: number, x: number, y: number, depth: number): number {
  return hash(x, y, 201) < 0.75 - depth * 0.24 ? mix(color, DUSTING, 0.75) : color;
}

/** Snow that lies over the side of a yard in soft waves, so that the yard has no straight side. */
function drifted(color: number, x: number, y: number, depth: number): number {
  const reach = noise(x, y, 20, 20, 205) * 9 - 1;
  return depth <= reach ? tileOf(snowTile)[tileIndex(x, y)]! : blown(color, x, y, Math.max(1, depth - Math.floor(reach)));
}

/** The color of a unit near another ground. `depth` is 1 at the edge. `color` is what the texture has there. */
function edgeColor(kind: GroundKind, other: GroundKind, depth: number, x: number, y: number, color: number): number {
  switch (kind) {
    case 'sidewalk':
      // The plazas lie level with the slabs. At every other side is a curb of long stones, and along
      // a street a band of mosaic stones behind it.
      if (other === 'square') return depth === 1 ? CURB_JOINT : color;
      if (depth === 1) return (x + y) % 17 === 0 ? CURB_JOINT : CURB;
      if (depth === 2) return shade(CURB, -0.1);
      if (depth === 3) return CURB_JOINT;
      if (other !== 'cobble') return color;
      return depth === EDGE_REACH ? CURB_JOINT : tileOf(mosaicTile)[tileIndex(x, y)]!;
    case 'cobble':
      // The gutter under the curb.
      if (other === 'sidewalk') return depth === 1 ? shade(color, -0.35) : depth === 2 ? shade(color, -0.12) : color;
      return other === 'snow' ? blown(color, x, y, depth) : color;
    case 'square':
      return depth === 1 ? shade(color, -0.12) : color;
    case 'water':
      // The floor drops from the shallows into deep water, with no bank.
      if (other === 'shallow') return depth === 1 ? 0x82b5d6 : depth === 2 ? 0x6ca4d0 : color;
      return depth === 1 ? BANK : depth === 2 ? shade(color, -0.12) : color;
    case 'shallow':
      if (other === 'water') return depth === 1 ? shade(color, -0.1) : color;
      if (other !== 'sand') return depth === 1 ? shade(color, -0.2) : color;
      // Foam along the beach. The waves behind it move: see `sheerAt`.
      return depth === 1 ? 0xf1f8f8 : depth === 2 ? 0xc6e6ea : color;
    case 'sand':
      if (other === 'snow') return blown(color, x, y, depth);
      // The sand is wet where the waves reach it.
      return other === 'shallow' || other === 'water' ? shade(color, depth <= 2 ? -0.2 : depth <= 4 ? -0.1 : 0) : color;
    case 'stone':
      return depth === 1 ? (other === 'water' ? 0x565d65 : 0x747b83) : depth === 2 ? shade(color, 0.22) : color;
    case 'wood':
      return depth === 1 ? 0x4a3020 : depth === 2 ? 0xb07d4e : color;
    case 'lawn':
      return depth === 1 ? shade(color, -0.3) : depth === 2 ? blown(color, x, y, 1) : color;
    case 'driveway':
      // Snow lies at its sides, where the shovel threw it.
      return other === 'road' ? color : blown(color, x, y, depth + 1);
    case 'garden':
      // A frame of boards.
      return depth === 1 ? 0x5a4029 : depth === 2 ? (hash(x >> 2, y >> 2, 206) < 0.35 ? DUSTING : 0x9b7650) : color;
    case 'lushLawn':
    case 'tiredLawn':
    case 'patchyLawn':
    case 'deadLawn':
      return other === 'snow' ? drifted(color, x, y, depth) : color;
    case 'ice':
    case 'thinIce':
      return depth === 1 && other === 'snow' ? SNOW_EDGE : color;
    case 'road':
    case 'parking':
    case 'grass':
      return other === 'snow' ? blown(color, x, y, depth) : color;
    default:
      return color;
  }
}

/** How much of the waves shows near an edge of the water: the most just off a shore, where they break. */
function sheerAt(kind: GroundKind, other: GroundKind, depth: number): number {
  if (kind === 'shallow') return other === 'sand' ? [0, 160, 255, 255, 220, 130][depth - 1]! : OPEN_SHALLOWS;
  if (kind === 'water' && other !== 'shallow') return depth === 1 ? 0 : depth <= 3 ? 150 : OPEN_WATER;
  return OPEN_WATER;
}

const RAIL = 0xb9bec4;
const RAIL_GROOVE = 0x3a3d42;
const CENTRE_LINE = 0xe8d98c;
/** Dash and gap of a road's centre line, units. */
const DASH = 12;

/** Draws the ground of a level. It takes a moment: see `src/engine/ground.ts`. */
export function groundArt(level: ExpandedLevel): GroundArt {
  const pixels = new Int32Array(LEVEL_SIZE * LEVEL_SIZE);
  const sheer = new Uint8Array(LEVEL_SIZE * LEVEL_SIZE);
  // The paths are drawn over the ground that lies below them, so that it shows at their ragged sides.
  const map = groundMap({ base: level.base, ground: level.ground.filter((g) => g.kind !== 'path') });
  const { kinds, units } = map;
  const whole = groundMap(level);
  const isPath = (at: number) => whole.kinds[whole.units[at]!] === 'path';
  const tiles = kinds.map((kind) => tileOf(TILES[kind as Exclude<GroundKind, Overlay>]));
  const wet = (at: number) => kinds[units[at]!] === 'water' || kinds[units[at]!] === 'shallow';
  for (let y = 0; y < LEVEL_SIZE; y++) {
    const row = (y % TILE) * TILE;
    for (let x = 0; x < LEVEL_SIZE; x++) {
      const at = y * LEVEL_SIZE + x;
      pixels[at] = tiles[units[at]!]![row + (x % TILE)]!;
      if (wet(at)) sheer[at] = kinds[units[at]!] === 'water' ? OPEN_WATER : OPEN_SHALLOWS;
    }
  }
  const nearPath = (x: number, y: number, d: number) =>
    isPath(unitIndex(x - d, y)) || isPath(unitIndex(x + d, y)) || isPath(unitIndex(x, y - d)) || isPath(unitIndex(x, y + d));
  eachEdge(map, EDGE_REACH, (at, depth, other) => {
    const x = at % LEVEL_SIZE;
    // No snow lies on a road where a path runs into it.
    if (kinds[units[at]!] === 'road' && nearPath(x, (at - x) / LEVEL_SIZE, depth)) return;
    pixels[at] = edgeColor(kinds[units[at]!]!, kinds[other]!, depth, x, (at - x) / LEVEL_SIZE, pixels[at]!);
    if (wet(at)) sheer[at] = sheerAt(kinds[units[at]!]!, kinds[other]!, depth);
  });
  drawPaths(pixels, level, map, isPath);
  for (const bridge of level.bridges) drawBridge({ pixels, sheer, wet }, bridge);
  for (const g of level.ground) {
    if (g.kind !== 'tram' || g.shape.type !== 'line') continue;
    // Two rails 8 apart, each of bright steel with a dark groove on its inner side. At a bend a unit
    // is near to two segments, and the nearer one counts.
    const near = new Map<number, number>();
    lineUnits(g.shape, (at, off) => near.set(at, Math.min(near.get(at) ?? Infinity, off)));
    for (const [at, d] of near) {
      if (d >= 3.5 && d < 4.5) pixels[at] = RAIL;
      else if (d >= 2.5 && d < 3.5) pixels[at] = RAIL_GROOVE;
    }
  }
  for (const road of level.roads) {
    lineUnits({ width: 2, points: road.points }, (at, _off, along) => {
      // The paint is worn: a grain of the asphalt shows here and there.
      if (along % (2 * DASH) < DASH && hash(at, 0, 203) > 0.12) pixels[at] = CENTRE_LINE;
    });
  }
  return { width: LEVEL_SIZE, height: LEVEL_SIZE, pixels, sheer };
}
