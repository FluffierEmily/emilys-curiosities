// Shows a level at night: the lit pictures of its buildings, the tint of each body, and the glow of the
// lamps, the trees, the trams, and the garlands. The light itself is worked out in `src/art/night`.
import { Container, Graphics, type GraphicsContext, type Texture } from 'pixi.js';
import type { NightTexels } from '../art/ground/texels';
import { GRID } from '../art/night/light';
import { LEVEL_SIZE, levelOf, tuning, type Biome, type Obstacle, type Part } from '../game';
import { garlandContext, haloContext, headlightContext, litPartContext, nightTreeContext, wagonLightContext } from './draw';
import { mod } from './math';
import { fillKinds } from './pool';
import { textureOf } from './texture';

/** Where the lights of a lamppost and of a tree are, over the foot. */
const LANTERN_UP = 21;
const TREE_UP = 13;
const SIDE = LEVEL_SIZE / GRID;
const DAY = 0xffffff;
/** How far a garland may reach out of the view and still show in it, in units. */
const GARLAND_REACH = 130;

interface Wagon {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export interface Night {
  /** The light of the trams on the ground, under the bodies. */
  readonly ground: Container;
  /** The garlands and the glow of the lamps, over the bodies. */
  readonly air: Container;
  /** The tree at night. */
  readonly tree: GraphicsContext;
  /** Takes the night of a level, or null for a level by day, and frees the one before. */
  show(biome: Biome, night: NightTexels | null): void;
  /** Whether it is night. */
  on(): boolean;
  /** The drawing of a building in the light of its place, or null for one that has none. */
  part(p: Part): GraphicsContext | null;
  /** The tint of a body at a place. By day it is white, which changes nothing. */
  tint(x: number, y: number): number;
  /** Places the lights round the middle of the view. */
  update(time: number, x: number, y: number, reach: number, lamps: readonly Obstacle[], trams: readonly (readonly Wagon[])[]): void;
  destroy(): void;
}

/** Whether the drawing of a building covers the lantern of a lamp, or the middle of a tree. */
function isBehind(o: Obstacle, p: Part): boolean {
  const y = o.y - (o.look === 'tree' ? TREE_UP : LANTERN_UP);
  return o.y < p.y + p.halfH && Math.abs(o.x - p.x) < p.halfW && y > p.y - p.halfH - p.rise;
}

/** With `calm` no light flickers. */
export function createNight(calm: boolean): Night {
  const ground = new Container();
  const air = new Container();
  const strings = air.addChild(new Container());
  const glows = air.addChild(new Container());
  ground.blendMode = glows.blendMode = 'add';
  const tree = nightTreeContext();
  const lamp = haloContext(17, 0xffc56a);
  const treeGlow = haloContext(15, 0xffa54a);
  const beam = headlightContext();
  const wagonLight = wagonLightContext(tuning.TRAM_LENGTH, tuning.TRAM_WIDTH);
  const glowPool: Graphics[] = [];
  const beamPool: Graphics[] = [];
  let tints: Int32Array | null = null;
  let textures: Texture[] = [];
  let garlands: { graphics: Graphics; context: GraphicsContext; x: number; y: number }[] = [];
  const parts = new Map<string, GraphicsContext>();
  /** The lamps that stand behind a building. Their glow would lie on its front. */
  let hidden = new Set<string>();

  function clear(): void {
    for (const g of garlands) {
      g.graphics.destroy();
      g.context.destroy();
    }
    garlands = [];
    for (const c of parts.values()) c.destroy();
    parts.clear();
    for (const t of textures) t.destroy(true);
    textures = [];
  }

  return {
    ground,
    air,
    tree,
    show(biome, night) {
      clear();
      tints = night?.tints ?? null;
      ground.visible = air.visible = night !== null;
      if (!night) return;
      const level = levelOf({ biome });
      const byId = new Map(level.parts.map((p) => [p.id, p]));
      for (const b of night.buildings) {
        const texture = textureOf(b.texels, b.width, b.height);
        textures.push(texture);
        parts.set(b.id, litPartContext(byId.get(b.id)!, texture, b.height));
      }
      hidden = new Set(level.obstacles.filter((o) => o.kind === 'tall' && level.parts.some((p) => isBehind(o, p))).map((o) => o.id));
      garlands = level.garlands.map((g) => {
        const context = garlandContext(g);
        return { graphics: strings.addChild(new Graphics(context)), context, x: g.from[0], y: g.from[1] };
      });
    },
    on: () => tints !== null,
    part: (p) => parts.get(p.id) ?? null,
    tint(x, y) {
      if (!tints) return DAY;
      return tints[Math.floor(mod(y, LEVEL_SIZE) / GRID) * SIDE + Math.floor(mod(x, LEVEL_SIZE) / GRID)] ?? DAY;
    },
    update(time, x, y, reach, lamps, trams) {
      if (!tints) return;
      const lit = lamps.filter((o) => o.kind === 'tall' && !hidden.has(o.id));
      fillKinds(glowPool, glows, lit, (o) => (o.look === 'tree' ? treeGlow : lamp));
      lit.forEach((o, i) => {
        const g = glowPool[i]!;
        g.position.set(Math.round(o.x), Math.round(o.y) - (o.look === 'tree' ? TREE_UP : LANTERN_UP));
        // Each flame flickers a little, at its own time.
        g.alpha = calm ? 0.9 : 0.86 + 0.09 * Math.sin(time * 2.3 + o.x) + 0.05 * Math.sin(time * 7.1 + o.y);
      });
      for (const g of garlands) {
        const gx = x + mod(g.x - x + LEVEL_SIZE / 2, LEVEL_SIZE) - LEVEL_SIZE / 2;
        const gy = y + mod(g.y - y + LEVEL_SIZE / 2, LEVEL_SIZE) - LEVEL_SIZE / 2;
        g.graphics.visible = Math.abs(gx - x) < reach + GARLAND_REACH && Math.abs(gy - y) < reach + GARLAND_REACH;
        g.graphics.position.set(Math.round(gx), Math.round(gy));
      }
      const beams = trams.flatMap((wagons) => wagons.map((wagon, i) => ({ wagon, context: wagonLight, first: i === 0 })));
      const all = [...beams, ...beams.filter((b) => b.first).map((b) => ({ ...b, context: beam }))];
      fillKinds(beamPool, ground, all, (b) => b.context);
      all.forEach(({ wagon, context }, i) => {
        const g = beamPool[i]!;
        const ahead = context === beam ? tuning.TRAM_LENGTH / 2 : 0;
        const length = Math.hypot(wagon.dx, wagon.dy) || 1;
        g.position.set(Math.round(wagon.x + (wagon.dx / length) * ahead), Math.round(wagon.y + (wagon.dy / length) * ahead));
        g.rotation = Math.atan2(wagon.dy, wagon.dx);
      });
    },
    destroy() {
      clear();
      for (const c of [tree, lamp, treeGlow, beam, wagonLight]) c.destroy();
    },
  };
}
