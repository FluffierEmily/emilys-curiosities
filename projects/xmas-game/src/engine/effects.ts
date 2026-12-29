// The effects that only please the eye: the flame and the blood of wounded enemies, the sparks of
// a pickup, and the shake and the red flicker of a heavy hit. No rule of the game reads them.
import { Container, Graphics, type GraphicsContext } from 'pixi.js';
import { DIZZY } from '../art/effects/dizzy';
import { EFFECT_ART } from '../art/effects/index';
import { ITEMS, type GameEvent, type GameState, type Snowman } from '../game';
import { TIER_COLORS } from './celebrate';
import { COLORS, spriteContext } from './draw';
import { fillKinds, place } from './pool';

/** She takes a heavy hit when she loses more than this much health in less than this many seconds. */
export const HEAVY_DAMAGE = 15;
export const HEAVY_SECONDS = 2;
/** Shortest time between two heavy hits, ms. */
const HEAVY_GAP_MS = 1000;
/** How long the screen shakes, ms, how far at most, in units, and how long it stays in one place, ms. */
const SHAKE_MS = 450;
const SHAKE_REACH = 4;
const SHAKE_BEAT_MS = 32;
/**
 * The red flicker: how long, ms, and how many times it flashes. With `HEAVY_GAP_MS` between two
 * of them, no second has more than 3 flashes: more of them can hurt people who react to light.
 */
const RED_MS = 700;
const RED_FLASHES = 2;
const RED_ALPHA = 0.75;

/** Frames a second of the flame, and of the falling drops. */
const FLAME_RATE = 10;
const DRIP_RATE = 7;
/** Frames a second of the stars over a dazed enemy. */
const DIZZY_RATE = 12;
/** Added to the place in the drawing order of the stars, so that no enemy or tree near by hides them. */
const DIZZY_FRONT = 61;
/** A bleeding enemy leaves a spot each time it has moved this far, in units. */
const SPOT_DISTANCE = 7;
/** Seconds that a spot lies, the seconds of its fade at the end, and the most spots at once. */
const SPOT_LIFE = 5;
const SPOT_FADE = 2;
const SPOT_MAX = 150;
/** With many bleeding enemies a spot makes room for a new one early. It fades over this many new spots before that. */
const SPOT_FADE_COUNT = 40;

/** Seconds that a spark flies at most. */
const SPARK_LIFE = 0.8;
/** Units a second squared that a spark falls. */
const SPARK_FALL = 60;
/** How many sparks an item throws, and how many a treat does. */
const ITEM_SPARKS = 26;
const TREAT_SPARKS = 7;
const TREAT_COLORS = [COLORS.red, 0xff8fc0] as const;

/** Counts the health that she loses, and tells when it is a heavy hit. Times are seconds of the game. */
export class HeavyHits {
  private losses: { at: number; amount: number }[] = [];

  /** Adds a loss. Returns true for a heavy hit, and then the count starts again. */
  add(amount: number, at: number): boolean {
    this.losses = this.losses.filter((l) => at - l.at < HEAVY_SECONDS);
    this.losses.push({ at, amount });
    const sum = this.losses.reduce((n, l) => n + l.amount, 0);
    if (sum <= HEAVY_DAMAGE) return false;
    this.losses.length = 0;
    return true;
  }
}

/** Where the screen is moved to by a shake, and the opacity of the red over it. */
export interface HitLook {
  x: number;
  y: number;
  red: number;
}

/** The look of a heavy hit `ms` after it. With `calm`, nothing moves and the red only fades. */
export function hitLook(ms: number, calm = false): HitLook {
  const look = { x: 0, y: 0, red: 0 };
  if (ms < 0) return look;
  if (ms < SHAKE_MS && !calm) {
    const reach = SHAKE_REACH * (1 - ms / SHAKE_MS);
    // Each beat throws the screen to the other side, at an angle that changes.
    const beat = Math.floor(ms / SHAKE_BEAT_MS);
    const side = beat % 2 === 0 ? 1 : -1;
    look.x = Math.round(side * reach * Math.cos(beat * 0.9));
    look.y = Math.round(side * reach * Math.sin(beat * 0.9 + 0.6));
  }
  if (ms < RED_MS) {
    const t = ms / RED_MS;
    const wave = calm ? 1 : 0.5 + 0.5 * Math.cos(t * RED_FLASHES * 2 * Math.PI);
    look.red = RED_ALPHA * (1 - t) * wave;
  }
  return look;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  at: number;
  life: number;
  color: number;
  /** True for a small star, false for a single pixel. */
  star: boolean;
}

interface Spot {
  /** When it fell, and how many fell before it. */
  at: number;
  n: number;
}

/** What the effects show now, for the tests and the debug handle. */
export interface EffectCounts {
  burning: number;
  bleeding: number;
  /** Enemies with the stars of a daze over them. */
  dazed: number;
  spots: number;
  sparks: number;
  /** Heavy hits so far. */
  heavyHits: number;
}

export interface Effects {
  /** The trail of blood: it lies on the ground, under the bodies. */
  readonly ground: Container;
  /** The sparks: over the bodies. */
  readonly air: Graphics;
  /** The snowball in flight, by what it does. */
  ballContext(id: number, time: number): GraphicsContext | null;
  /** Takes the events of the last steps. `now` is the clock of the frames, ms. */
  read(events: readonly GameEvent[], now: number): void;
  /** Follows the state after a step. */
  refresh(): void;
  /** Puts the flame, the drops, and the stars of the enemy with this index of the list at its place, with its head at `top`. Returns whether they moved. */
  follow(index: number, x: number, y: number, top: number): boolean;
  /** Throws `count` sparks out of a place. */
  spray(x: number, y: number, count: number, colors: readonly number[], speed: number): void;
  /** Shakes the screen without the red. */
  rumble(now: number): void;
  /** The look of the last heavy hit now. */
  hit(now: number): HitLook;
  /** Adds one spot of the trail. */
  addSpot(x: number, y: number): void;
  /** Takes away everything that flies or lies. */
  clear(): void;
  counts(): EffectCounts;
  destroy(): void;
}

/** The effects of one run. With `calm`, for a phone that asks for reduced motion, nothing shakes, flickers, or circles. The flames, the drops, and the stars go into `bodies`, sorted with them. */
export function createEffects(state: GameState, bodies: Container, calm: boolean): Effects {
  const art = Object.fromEntries(
    Object.entries(EFFECT_ART).map(([name, sprite]) => [name, spriteContext(sprite)]),
  ) as Record<keyof typeof EFFECT_ART, GraphicsContext>;
  const flames = [art.flameA, art.flameB, art.flameC, art.flameD];
  const drips = [art.dripA, art.dripB, art.dripC];
  const stars = DIZZY.map((sprite) => spriteContext(sprite));
  const splats = [art.splatA, art.splatB, art.splatC];

  const ground = new Container();
  const air = new Graphics();
  const airContext = air.context;
  const flamePool: Graphics[] = [];
  const dripPool: Graphics[] = [];
  const starPool: Graphics[] = [];
  const spotPool: Graphics[] = [];
  /** The enemies that burn, that bleed, and that are dazed, and for each index of the list its slot in the pool, or -1. */
  let burning: Snowman[] = [];
  let bleeding: Snowman[] = [];
  let dazed: Snowman[] = [];
  let flameSlot: number[] = [];
  let dripSlot: number[] = [];
  let starSlot: number[] = [];

  /** The spots by their place in the pool. A new spot takes the place of the oldest, so the others stay as they are. */
  let spots: (Spot | undefined)[] = [];
  let spotCount = 0;
  /** Where each bleeding enemy left its last spot. */
  let lastSpot = new WeakMap<Snowman, { x: number; y: number }>();
  let sparks: Spark[] = [];
  let sparksShown = false;

  const heavy = new HeavyHits();
  let heavyHits = 0;
  let hitAt = -Infinity;
  let rumbleAt = -Infinity;

  function addSpot(x: number, y: number): void {
    const slot = spotCount % SPOT_MAX;
    const splat = splats[spotCount % splats.length]!;
    while (spotPool.length <= slot) spotPool.push(ground.addChild(new Graphics({ context: splat, visible: false })));
    const g = spotPool[slot]!;
    if (g.context !== splat) g.context = splat;
    place(g, x, y);
    spots[slot] = { at: state.time, n: spotCount++ };
  }

  /** Sparks fly out in a ring and rise a little before they fall. */
  function burst(count: number, colors: readonly number[], speed: number, { x, y }: { x: number; y: number } = state.player): void {
    for (let i = 0; i < count; i++) {
      const angle = ((i + Math.random() * 0.8) / count) * Math.PI * 2;
      const v = speed * (0.45 + 0.55 * Math.random());
      sparks.push({
        x,
        y: y - 4,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v * 0.8 - 22,
        at: state.time,
        life: SPARK_LIFE * (0.6 + 0.4 * Math.random()),
        color: colors[i % colors.length]!,
        star: i % 3 === 0,
      });
    }
  }

  function drawSparks(): void {
    sparks = sparks.filter((s) => state.time - s.at < s.life);
    if (sparks.length === 0 && !sparksShown) return;
    sparksShown = sparks.length > 0;
    air.clear();
    for (const s of sparks) {
      const t = Math.max(0, state.time - s.at);
      // Air slows a spark down.
      const way = (1 - Math.exp(-3 * t)) / 3;
      const x = Math.round(s.x + s.vx * way);
      const y = Math.round(s.y + s.vy * way + (SPARK_FALL * t * t) / 2);
      const left = 1 - t / s.life;
      const alpha = Math.min(1, left * 2);
      if (s.star && left > 0.4) {
        // A dark edge in the shape of the star, and a white heart.
        air.rect(x - 2, y - 1, 5, 3).rect(x - 1, y - 2, 3, 5).fill({ color: COLORS.outline, alpha });
        air.rect(x - 1, y, 3, 1).rect(x, y - 1, 1, 3).fill({ color: s.color, alpha });
        air.rect(x, y, 1, 1).fill({ color: COLORS.white, alpha });
      } else air.rect(x, y, 2, 2).fill({ color: s.color, alpha });
    }
  }

  function drawWounds(): void {
    burning = [];
    bleeding = [];
    dazed = [];
    flameSlot = [];
    dripSlot = [];
    starSlot = [];
    state.enemies.forEach((e, i) => {
      flameSlot[i] = e.burn ? burning.push(e) - 1 : -1;
      dripSlot[i] = e.bleed ? bleeding.push(e) - 1 : -1;
      starSlot[i] = e.stun ? dazed.push(e) - 1 : -1;
      if (!e.bleed) return;
      const last = lastSpot.get(e);
      if (last && Math.hypot(e.x - last.x, e.y - last.y) < SPOT_DISTANCE) return;
      lastSpot.set(e, { x: e.x, y: e.y });
      addSpot(e.x, e.y + e.radius);
    });
    // Enemies that burn side by side do not flicker together.
    fillKinds(flamePool, bodies, burning, (e) => flames[Math.floor(state.time * FLAME_RATE + e.id) % flames.length]!);
    fillKinds(dripPool, bodies, bleeding, (e) => drips[Math.floor(state.time * DRIP_RATE + e.id) % drips.length]!);
    // The drops fall in front of the flame, so that both show.
    burning.forEach((e, i) => (flamePool[i]!.zIndex = e.y + 0.1));
    bleeding.forEach((e, i) => (dripPool[i]!.zIndex = e.y + 0.2));
    fillKinds(starPool, bodies, dazed, (e) => stars[calm ? 0 : Math.floor(state.time * DIZZY_RATE + e.id) % stars.length]!);
    dazed.forEach((e, i) => (starPool[i]!.zIndex = e.y + DIZZY_FRONT));
  }

  function drawSpots(): void {
    spotPool.forEach((g, slot) => {
      const s = spots[slot];
      g.visible = s !== undefined;
      if (!s) return;
      const left = SPOT_LIFE - (state.time - s.at);
      if (left <= 0) {
        spots[slot] = undefined;
        g.visible = false;
        return;
      }
      g.alpha = Math.min(1, left / SPOT_FADE, (SPOT_MAX - (spotCount - 1 - s.n)) / SPOT_FADE_COUNT);
    });
  }

  return {
    ground,
    air,
    ballContext(id, time) {
      const { burn, bleed } = state.stats;
      // With both items, the snowballs take turns.
      if (burn > 0 && (bleed <= 0 || id % 2 === 0)) return Math.floor(time * FLAME_RATE + id) % 2 === 0 ? art.ballFireA : art.ballFireB;
      return bleed > 0 ? art.ballBlood : null;
    },
    read(events, now) {
      let lost = 0;
      for (const e of events) {
        if (e.type === 'itemFound') burst(ITEM_SPARKS, TIER_COLORS[ITEMS[e.item].tier], 95);
        else if (e.type === 'healed') burst(TREAT_SPARKS, TREAT_COLORS, 55);
        else if (e.type === 'hurt') lost += e.amount;
        // The level of the stage before is gone, and its trail with it.
        else if (e.type === 'stageStarted') spots = [];
      }
      if (lost > 0 && heavy.add(lost, state.time)) {
        heavyHits++;
        if (now - hitAt >= HEAVY_GAP_MS) hitAt = now;
      }
    },
    refresh() {
      drawWounds();
      drawSpots();
      drawSparks();
    },
    follow(index, x, y, top) {
      let moved = false;
      const flame = flameSlot[index] ?? -1;
      const drip = dripSlot[index] ?? -1;
      const star = starSlot[index] ?? -1;
      if (flame >= 0) moved = place(flamePool[flame]!, x, y);
      if (drip >= 0) moved = place(dripPool[drip]!, x, y) || moved;
      if (star >= 0) moved = place(starPool[star]!, x, top - 3) || moved;
      return moved;
    },
    // The frame of the end of a run stays on the screen, so it is a still one.
    hit(now) {
      const over = state.phase === 'over';
      const look = hitLook(over ? Infinity : now - hitAt, calm);
      if (over || now - hitAt < SHAKE_MS) return look;
      const { x, y } = hitLook(now - rumbleAt, calm);
      return { ...look, x, y };
    },
    spray: (x, y, count, colors, speed) => burst(count, colors, speed, { x, y }),
    rumble(now) {
      rumbleAt = now;
    },
    addSpot,
    clear() {
      spots = [];
      sparks = [];
      lastSpot = new WeakMap();
    },
    counts: () => ({
      burning: burning.length,
      bleeding: bleeding.length,
      dazed: dazed.length,
      spots: spots.filter((s) => s !== undefined).length,
      sparks: sparks.length,
      heavyHits,
    }),
    destroy() {
      for (const c of [...Object.values(art), ...stars]) c.destroy();
      airContext.destroy();
    },
  };
}
