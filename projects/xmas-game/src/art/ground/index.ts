// The ground of a level as one picture of `LEVEL_SIZE` by `LEVEL_SIZE`: a texture for each kind of
// ground, the edges where two of them meet, the tram rails, and the centre lines of the roads.
import { LEVEL_SIZE, type ExpandedLevel } from '../../game/levels/level.ts';
import type { GroundKind } from '../../game/types.ts';
import { hash, mix, shade, type PixelArt } from '../canvas.ts';
import { eachEdge, groundMap, lineUnits } from './areas.ts';
import { drawBridge } from './bridges.ts';
import { lawnTile, parkingTile, parkTile, pathTile, roadTile, sandTile, shallowTile, snowTile, thickIceTile, thinIceTile, waterTile, woodTile } from './open.ts';
import { cobbleTile, mosaicTile, sidewalkTile, squareTile, stoneTile } from './stone.ts';
import { DUSTING, TILE, tileIndex, type Tile } from './tile.ts';

/** The texture of each kind of ground. Rails have none: they lie on another ground. */
const TILES: Record<Exclude<GroundKind, 'tram'>, () => Tile> = {
  snow: snowTile,
  path: pathTile,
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
      return depth === 1 ? BANK : depth === 2 ? shade(color, -0.12) : depth === 3 && hash(x >> 2, y >> 1, 202) < 0.5 ? 0x9cc6e6 : color;
    case 'shallow':
      if (other === 'water') return depth === 1 ? shade(color, -0.1) : color;
      if (other !== 'sand') return depth === 1 ? shade(color, -0.2) : color;
      // Foam along the beach, and a thin, broken wave behind it.
      return depth === 1 ? 0xf1f8f8 : depth === 2 ? 0xc6e6ea : depth === 5 && hash(x >> 3, y >> 3, 204) < 0.6 ? 0xd9eff0 : color;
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
    case 'ice':
    case 'thinIce':
      return depth === 1 && other === 'snow' ? SNOW_EDGE : color;
    case 'road':
    case 'parking':
    case 'path':
    case 'grass':
      return other === 'snow' ? blown(color, x, y, depth) : color;
    default:
      return color;
  }
}

const RAIL = 0xb9bec4;
const RAIL_GROOVE = 0x3a3d42;
const CENTRE_LINE = 0xe8d98c;
/** Dash and gap of a road's centre line, units. */
const DASH = 12;

/** Draws the ground of a level. It takes a moment: see `src/engine/ground.ts`. */
export function groundArt(level: ExpandedLevel): PixelArt {
  const pixels = new Int32Array(LEVEL_SIZE * LEVEL_SIZE);
  const map = groundMap(level);
  const { kinds, units } = map;
  const tiles = kinds.map((kind) => tileOf(TILES[kind as Exclude<GroundKind, 'tram'>]));
  for (let y = 0; y < LEVEL_SIZE; y++) {
    const row = (y % TILE) * TILE;
    for (let x = 0; x < LEVEL_SIZE; x++) {
      const at = y * LEVEL_SIZE + x;
      pixels[at] = tiles[units[at]!]![row + (x % TILE)]!;
    }
  }
  eachEdge(map, EDGE_REACH, (at, depth, other) => {
    const x = at % LEVEL_SIZE;
    pixels[at] = edgeColor(kinds[units[at]!]!, kinds[other]!, depth, x, (at - x) / LEVEL_SIZE, pixels[at]!);
  });
  const wet = (at: number) => kinds[units[at]!] === 'water' || kinds[units[at]!] === 'shallow';
  for (const bridge of level.bridges) drawBridge({ pixels, wet }, bridge);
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
  return { width: LEVEL_SIZE, height: LEVEL_SIZE, pixels };
}
