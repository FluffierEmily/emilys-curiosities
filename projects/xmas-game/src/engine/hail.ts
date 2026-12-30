// Draws the hail: a storm cloud that lies on the ground as far as the gust reaches, and the
// stones that fall in it. The rules know only a circle, a warning, and a life.
import { Container, Graphics, GraphicsContext, Sprite, type Texture } from 'pixi.js';
import { CLOUD_FRAMES, hailCloud, HAIL_FALL, HAIL_HIT, HAIL_REST } from '../art/effects/hail';
import { tuning, type Zone } from '../game';
import { spriteContext } from './draw';
import { place } from './pool';
import { textureOf } from './texture';

/** Drawings a second of the cloud as it rolls. */
const CLOUD_RATE = 6;
/** The opacity of the cloud when its warning starts. It is whole when the hail falls. */
const CLOUD_FAINT = 0.45;
/** The dark core that grows from the middle to the edge while a gust warns. */
const CORE_RADIUS = 100;
const CORE_COLOR = 0x1c2c42;
const CORE_ALPHA = 0.4;
/** Seconds of the cloud's fade after its gust. */
const FADE_SECONDS = 0.4;

/** Square units of the ground for each stone. */
const UNITS_PER_STONE = 60;
/** Seconds that a stone falls, breaks or bounces, and lies, and then the next one falls. */
const FALL_SECONDS = 0.32;
const HIT_SECONDS = 0.16;
const REST_SECONDS = 0.7;
const STONE_SECONDS = FALL_SECONDS + HIT_SECONDS + REST_SECONDS;
/** Where a fall starts, in units from where it ends. */
const FALL_HEIGHT = 46;
const FALL_DRIFT = 14;

export interface Stone {
  /** Its number in the gust. */
  k: number;
  x: number;
  y: number;
  kind: 'fall' | 'hit' | 'rest';
  /** Which drawing of the kind. */
  look: number;
}

/** A number from 0 to 1 that depends only on three whole numbers, with no pattern among neighbours. */
function hash(a: number, b: number, c: number): number {
  let h = Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca77) ^ Math.imul(c, 0xc2b2ae3d);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 2 ** 32;
}

const stoneCount = (radius: number) => Math.round(radius ** 2 / UNITS_PER_STONE);

/**
 * The stones of a gust at `x`, `y`, `age` seconds after the first one starts to fall. Each has
 * its own beat and lands in a new place every time. With `calm` they only lie there.
 */
export function stonesOf(gust: Pick<Zone, 'id' | 'x' | 'y' | 'radius'>, age: number, calm: boolean): Stone[] {
  const count = stoneCount(gust.radius);
  const stones: Stone[] = [];
  for (let k = 0; k < count; k++) {
    const beats = age / STONE_SECONDS - hash(gust.id, k, 0);
    if (!calm && beats < 0) continue;
    const round = calm ? 0 : Math.floor(beats);
    const angle = hash(gust.id, k, 2 + 2 * round) * Math.PI * 2;
    // Nothing lands on the edge of the cloud.
    const away = Math.sqrt(hash(gust.id, k, 3 + 2 * round)) * (gust.radius - 5);
    const x = gust.x + Math.cos(angle) * away;
    const y = gust.y + Math.sin(angle) * away;
    const big = hash(gust.id, k, 1) < 0.4 ? 1 : 0;
    const t = calm ? STONE_SECONDS : (beats - round) * STONE_SECONDS;
    if (t < FALL_SECONDS) {
      const left = 1 - t / FALL_SECONDS;
      stones.push({ k, x: x + left * FALL_DRIFT, y: y - left * FALL_HEIGHT, kind: 'fall', look: big });
    } else if (t < FALL_SECONDS + HIT_SECONDS) {
      stones.push({ k, x, y, kind: 'hit', look: t < FALL_SECONDS + HIT_SECONDS / 2 ? 0 : 1 });
    } else stones.push({ k, x, y, kind: 'rest', look: big });
  }
  return stones;
}

export interface Hail {
  /** The clouds and the stones that lie: on the ground, under the bodies. */
  readonly ground: Container;
  /** The stones that fall: over the bodies. */
  readonly air: Container;
  /** Shows the hail among `zones` at `time`, in seconds of the game. */
  update(zones: readonly Zone[], time: number): void;
  destroy(): void;
}

interface Cloud {
  zone: Zone;
  sprite: Sprite;
  core: Graphics;
  /** The drawings of its roll, each made when it is first shown. */
  frames: Texture[];
  /** When the gust started to fall, and when it was gone. */
  fellAt: number | null;
  goneAt: number | null;
}

/** With `calm`, for a phone that asks for reduced motion, the cloud doesn't roll and no stone falls. */
export function createHail(calm: boolean): Hail {
  const ground = new Container();
  const air = new Container();
  const cores = new Container();
  const clouds = new Container();
  const lying = new Container();
  ground.addChild(clouds, cores, lying);
  const coreContext = new GraphicsContext().circle(0, 0, CORE_RADIUS).fill({ color: CORE_COLOR, alpha: CORE_ALPHA });
  const looks = { fall: HAIL_FALL.map((s) => spriteContext(s)), hit: HAIL_HIT.map((s) => spriteContext(s)), rest: HAIL_REST.map((s) => spriteContext(s)) };
  const contextOf = (s: Stone) => looks[s.kind][s.look]!;
  const airPool: Graphics[] = [];
  const lyingPool: Graphics[] = [];
  const shown = new Map<number, Cloud>();

  /**
   * Shows the stones, each by its place in the list. A stone keeps its place for the whole gust, and
   * so its graphic: a graphic is slow to give another drawing, and there are hundreds.
   */
  function show(pool: Graphics[], parent: Container, stones: (Stone | undefined)[]): void {
    while (pool.length < stones.length) pool.push(parent.addChild(new Graphics({ context: looks.rest[0], visible: false })));
    pool.forEach((g, i) => {
      const s = stones[i];
      g.visible = s !== undefined;
      if (!s) return;
      const c = contextOf(s);
      if (g.context !== c) g.context = c;
      place(g, s.x, s.y);
    });
  }

  function remove(id: number, cloud: Cloud): void {
    cloud.sprite.destroy();
    // The drawing of the core is shared, so it stays.
    cloud.core.destroy();
    for (const t of cloud.frames) t?.destroy(true);
    shown.delete(id);
  }

  function draw(cloud: Cloud, time: number): void {
    const { zone, sprite, core } = cloud;
    const r = Math.round(zone.radius);
    const frame = calm ? 0 : Math.floor(time * CLOUD_RATE + zone.id) % CLOUD_FRAMES;
    sprite.texture = cloud.frames[frame] ??= textureOf(hailCloud(r, frame), 2 * r + 1, 2 * r + 1);
    place(sprite, zone.x - r, zone.y - r);
    const near = Math.min(1, Math.max(0, 1 - zone.warn / tuning.HAIL_WARN));
    const fade = cloud.goneAt === null ? 1 : 1 - (time - cloud.goneAt) / FADE_SECONDS;
    sprite.alpha = (CLOUD_FAINT + (1 - CLOUD_FAINT) * near) * fade;
    core.visible = zone.warn > 0 && cloud.goneAt === null;
    place(core, zone.x, zone.y);
    core.scale.x = core.scale.y = (near * (r - 2)) / CORE_RADIUS;
  }

  return {
    ground,
    air,
    update(zones, time) {
      const live = new Set<number>();
      for (const zone of zones) {
        if (zone.kind !== 'hail') continue;
        live.add(zone.id);
        if (shown.has(zone.id)) continue;
        const sprite = new Sprite();
        const core = new Graphics(coreContext);
        clouds.addChild(sprite);
        cores.addChild(core);
        shown.set(zone.id, { zone, sprite, core, frames: [], fellAt: null, goneAt: null });
      }
      const falling: (Stone | undefined)[] = [];
      const resting: (Stone | undefined)[] = [];
      /** The place of the first stone of the gust. */
      let first = 0;
      for (const [id, cloud] of shown) {
        if (!live.has(id)) {
          cloud.goneAt ??= time;
          if (time - cloud.goneAt >= FADE_SECONDS) {
            remove(id, cloud);
            continue;
          }
        }
        draw(cloud, time);
        if (cloud.zone.warn > 0 || cloud.goneAt !== null) continue;
        cloud.fellAt ??= time;
        for (const s of stonesOf(cloud.zone, time - cloud.fellAt, calm)) (s.kind === 'fall' ? falling : resting)[first + s.k] = s;
        first += stoneCount(cloud.zone.radius);
      }
      show(airPool, air, falling);
      show(lyingPool, lying, resting);
    },
    destroy() {
      // The sprites are gone with the stage.
      for (const { frames } of shown.values()) for (const t of frames) t?.destroy(true);
      shown.clear();
      coreContext.destroy();
      for (const c of [...looks.fall, ...looks.hit, ...looks.rest]) c.destroy();
    },
  };
}
