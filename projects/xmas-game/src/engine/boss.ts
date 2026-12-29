// Shows the boss of a stage: its body, what it throws, its marks on the ground, and its health bar.
// The rules are in src/game/bosses.ts; nothing here changes them.
import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { BOSS_DETAIL, bulletArt, clockArt, dragonBodyArt, dragonHeadArt, glowBytes, krakenArt, stagArt, truckArt } from '../art/bosses';
import type { PixelArt } from '../art/canvas';
import { tuning, type BossKind, type BossPhase, type Bullet, type BulletKind, type GameEvent, type GameState, type Hazard, type HazardLook, type Snowman } from '../game';
import { COLORS } from './draw';
import { GLYPH_DETAIL, GLYPH_HEIGHT, textPixels } from './font';
import { createHudText, type HudText } from './hud-text';
import { mod } from './math';
import { place } from './pool';
import { pictureTexture, textureOf } from './texture';

export const BOSS_NAMES: Record<BossKind, { title: string; tag: string }> = {
  stag: { title: 'FROSTHORN', tag: 'STAG OF THE LONG NIGHT' },
  clock: { title: 'THE WAITING ROOM', tag: 'YOUR CALL IS IMPORTANT' },
  dragon: { title: 'THE FINE PRINT', tag: 'DRAGON OF PAPER' },
  kraken: { title: 'OLD BARNACLE', tag: 'TERROR OF THE BAY' },
  truck: { title: 'ROAD RAGE', tag: 'IT NEVER BRAKES' },
};

/** The full color, the light, and the dark edge of each kind of mark. */
const LOOKS: Record<HazardLook, { main: number; light: number; dark: number }> = {
  ice: { main: 0x55b1e6, light: 0xe6fbff, dark: 0x1d5b96 },
  light: { main: 0xffc93c, light: 0xffffff, dark: 0xb3650b },
  stamp: { main: 0xe0302a, light: 0xffc2b8, dark: 0x7d1524 },
  tentacle: { main: 0x7a48a3, light: 0xd79be0, dark: 0x33204f },
  ink: { main: 0x3a1a6e, light: 0x9b5de5, dark: 0x12062b },
  fire: { main: 0xff7a1f, light: 0xffe066, dark: 0x8c1c0c },
  run: { main: 0xf4f8ff, light: 0xffffff, dark: 0x50688a },
};
/** The halo of each thing it throws, so that it stands out on snow and in the dark. */
const HALOS: Record<BulletKind, number> = {
  icicle: 0x1f8fe0, ornament: 0xe0302a, tick: 0xf29a1f, numeral: 0xf29a1f, letter: 0xe0302a,
  ink: 0x7a2fe0, drop: 0x0fa3b8, bubble: 0xe046b0, spark: 0xff5a1f, tire: 0xff5a1f,
};
const POINTS: ReadonlySet<BulletKind> = new Set(['icicle', 'drop', 'spark']);
/** Pixels of the halo, and its width as a share of the body that it is round. */
const HALO_SIDE = 32;
const HALO_SIZE = 5.2;

/** Seconds of its fall from the sky, and how far it falls. */
const FALL_SECONDS = 0.45;
const FALL_HEIGHT = 220;
/** Seconds that the picture of a strike, and that of a roar, stay. */
const STRIKE_SECONDS = 0.5;
const ROAR_SECONDS = 0.6;
/** Units that the stag runs in one picture of its gallop. */
const GALLOP = 9;
/** The pieces of the dragon behind its head, and the units between two of them. */
const PIECES = [16, 16, 15, 14, 13, 12, 11, 10, 9, 8, 6];
const PIECE_GAP = 13;
/** The health bar: its height with the edge, and the share of the lost health that drains each second. */
export const BOSS_BAR_H = 8;
const DRAIN = 0.5;

/** The units from its place to the top of its head. */
const TOPS: Record<BossKind, number> = { stag: 58, clock: 70, dragon: 26, kraken: 54, truck: 36 };
/** The dragon flies over the houses. */
const HIGH = 600;

/** Where the middle of its body is in its picture, in pixels, and how high over its place it is drawn, in units. */
const ANCHORS: Record<BossKind, { x: number; y: number; up: number }> = {
  stag: { x: 78, y: 171, up: -14 },
  clock: { x: 63, y: 166, up: -16 },
  dragon: { x: 52, y: 56, up: 8 },
  kraken: { x: 69, y: 141, up: -18 },
  truck: { x: 80, y: 58, up: 2 },
};

interface Strike {
  look: HazardLook;
  x: number;
  y: number;
  radius: number;
  at: number;
}

export interface BossView {
  /** The marks on the ground, under the bodies. */
  readonly ground: Container;
  /** What flies and strikes, over the bodies. */
  readonly air: Container;
  /** The health bar. */
  readonly bar: Graphics;
  readonly name: HudText;
  /** True while the bar shows. */
  barOn(): boolean;
  read(events: readonly GameEvent[], now: number): void;
  /** Follows the state after a step. */
  refresh(): void;
  /** Puts the body and what flies at their places between two steps. */
  follow(at: (body: { id: number; x: number; y: number }) => { x: number; y: number }): boolean;
  drawBar(x: number, y: number, width: number, fit: { left: number; top: number; scale: number }, visible: boolean): void;
  destroy(): void;
}

interface Tools {
  spray(x: number, y: number, count: number, colors: readonly number[], speed: number): void;
  rumble(now: number): void;
}

/** With `calm`, nothing sways, shakes, or throws sparks. Every warning stays. */
export function createBossView(state: GameState, bodies: Container, calm: boolean, tools: Tools): BossView {
  const ground = new Container();
  const air = new Container();
  const marks = ground.addChild(new Graphics());
  const strikesOn = air.addChild(new Graphics());
  const halos = air.addChild(new Container());
  const shotsOn = air.addChild(new Container());
  const bar = new Graphics();
  const name = createHudText();
  // The body: its shadow, its limbs or pieces, its picture, and what is in front of it.
  const rig = bodies.addChild(new Container({ visible: false }));
  const back = rig.addChild(new Graphics());
  const pieces = rig.addChild(new Container());
  const turned = rig.addChild(new Container());
  const picture = turned.addChild(new Sprite());
  const front = rig.addChild(new Graphics());
  const owned = [marks, strikesOn, bar, back, front].map((g) => g.context);

  const textures = new Map<string, Texture>();
  function texture(key: string, make: () => PixelArt): Texture {
    let t = textures.get(key);
    if (!t) textures.set(key, (t = pictureTexture(make())));
    return t;
  }
  const halo = textureOf(haloTexels(), HALO_SIDE, HALO_SIDE);
  const bullet = (kind: BulletKind, n: number) => texture(`${kind}${n}`, () => bulletArt(kind, n));
  const ART: Record<BossKind, ((pose: number) => Texture)> = {
    stag: (i) => texture(`stag${i}`, () => stagArt(i)),
    clock: (i) => texture(`clock${i}`, () => clockArt(i)),
    dragon: (i) => texture(`dragon${i}`, () => dragonHeadArt(i === 1)),
    kraken: (i) => texture(`kraken${i}`, () => krakenArt(i)),
    truck: (i) => texture(`truck${i}`, () => truckArt(i === 1)),
  };
  const POSES: Record<BossKind, number> = { stag: 5, clock: 2, dragon: 2, kraken: 2, truck: 2 };
  const piece = (size: number, i: number) => texture(`piece${size}${i % 3}`, () => dragonBodyArt(size, i % 3));
  /** Pictures that are still to be drawn. One a step, so that no frame waits for all of them. */
  let waiting: (() => void)[] = [];

  const haloPool: Sprite[] = [];
  const shotPool: Sprite[] = [];
  const piecePool: Sprite[] = [];
  let strikes: Strike[] = [];
  let roarAt = -Infinity;
  let struckOn = false;
  let marksOn = false;
  /** The way that it went, newest first, for the pieces of the dragon and the gallop of the stag. */
  let trail: { x: number; y: number }[] = [];
  let ran = 0;
  /** Where it was last, for its end. */
  let last = { x: 0, y: 0 };
  let lift = 0;
  let sparkAt = 0;
  /** The part of the bar that drains after a hit. */
  let drained = 1;
  let drainedAt = 0;
  let shownBar = '';
  let shownName = '';

  const bossOf = (): Snowman | undefined => state.enemies.find((e) => e.boss);

  function spray(x: number, y: number, count: number, look: HazardLook, speed: number): void {
    if (!calm) tools.spray(x, y, count, [LOOKS[look].light, LOOKS[look].main, LOOKS[look].dark], speed);
  }

  // ---- What it marks on the ground, and its strikes ----

  /** The four corners of a line of `half` its width. */
  function band(h: Hazard, half: number): number[] {
    const ux = Math.cos(h.angle);
    const uy = Math.sin(h.angle);
    const x1 = h.x + ux * h.length;
    const y1 = h.y + uy * h.length;
    return [h.x - uy * half, h.y + ux * half, x1 - uy * half, y1 + ux * half, x1 + uy * half, y1 - ux * half, h.x + uy * half, h.y - ux * half];
  }

  function drawWarning(h: Hazard): void {
    const done = 1 - h.warn / h.full;
    // The last moment is white, so that the time to dodge is clear.
    const now = h.warn < 0.14;
    const color = now ? COLORS.white : COLORS.warn;
    if (h.kind === 'beam') {
      marks.poly(band(h, h.radius)).fill({ color, alpha: now ? 0.55 : 0.2 }).stroke({ width: 1, color: COLORS.warn, alpha: 0.9 });
      marks.poly(band(h, h.radius * done)).fill({ color: COLORS.warn, alpha: 0.3 });
      return;
    }
    const x = Math.round(h.x);
    const y = Math.round(h.y);
    marks.circle(x, y, h.radius).fill({ color, alpha: now ? 0.55 : 0.18 }).stroke({ width: 1.5, color: COLORS.warn, alpha: 0.95 });
    marks.circle(x, y, h.radius * done).fill({ color: LOOKS[h.look].main, alpha: 0.45 });
  }

  function drawPool(h: Hazard): void {
    const { main, light, dark } = LOOKS[h.look];
    const alpha = Math.min(1, h.life * 2);
    const x = Math.round(h.x);
    const y = Math.round(h.y);
    marks.circle(x, y, h.radius).fill({ color: dark, alpha: 0.75 * alpha });
    marks.circle(x, y, h.radius - 2).fill({ color: main, alpha: 0.85 * alpha });
    const beat = calm ? 0 : state.time;
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4 + h.id;
      const r = h.radius * 0.55;
      const px = Math.round(x + Math.cos(a) * r);
      const py = Math.round(y + Math.sin(a) * r * 0.8);
      if (h.look === 'fire') {
        const tall = 5 + 3 * Math.sin(beat * 11 + i * 2 + h.id);
        strikesOn.poly([px - 3, py, px + 3, py, px, py - tall - 3]).fill({ color: main, alpha });
        strikesOn.poly([px - 1.5, py, px + 1.5, py, px, py - tall]).fill({ color: light, alpha });
      } else marks.circle(px, py, 1.5 + Math.abs(Math.sin(beat * 2 + i)) * 1.5).fill({ color: light, alpha: 0.7 * alpha });
    }
  }

  /** An arm of the kraken from (x, y), as thick as `half` at its root, over `length`. */
  function drawArm(g: Graphics, x: number, y: number, angle: number, length: number, half: number, sway: number): void {
    const n = Math.max(6, Math.round(length / 6));
    const at = (i: number): [number, number, number] => {
      const t = i / n;
      const side = Math.sin(t * 5 + sway) * half * 0.8 * t;
      return [x + Math.cos(angle) * length * t - Math.sin(angle) * side, y + Math.sin(angle) * length * t + Math.cos(angle) * side, half * (1 - 0.7 * t)];
    };
    for (let i = 0; i <= n; i++) {
      const [px, py, r] = at(i);
      g.circle(px, py, r + 1);
    }
    g.fill(LOOKS.tentacle.dark);
    for (let i = 0; i <= n; i++) {
      const [px, py, r] = at(i);
      g.circle(px, py - r * 0.15, r * 0.85);
    }
    g.fill(LOOKS.tentacle.main);
    for (let i = 1; i <= n; i += 2) {
      const [px, py, r] = at(i);
      g.circle(px, py + r * 0.3, r * 0.35);
    }
    g.fill(LOOKS.tentacle.light);
  }

  function drawBeam(h: Hazard): void {
    if (h.damage <= 0) return;
    const { main, light, dark } = LOOKS[h.look];
    if (h.look === 'tentacle') return drawArm(strikesOn, h.x, h.y, h.angle, h.length, h.radius, h.id);
    const wide = calm ? 1 : 1 + 0.12 * Math.sin(state.time * 40);
    strikesOn.poly(band(h, h.radius * 1.7 * wide)).fill({ color: main, alpha: 0.3 });
    strikesOn.poly(band(h, h.radius)).fill({ color: dark, alpha: 0.9 });
    strikesOn.poly(band(h, h.radius * 0.8)).fill(main);
    strikesOn.poly(band(h, h.radius * 0.4 * wide)).fill(light);
  }

  function drawWave(h: Hazard): void {
    const { main, light, dark } = LOOKS[h.look];
    const alpha = Math.min(1, h.life * 3);
    const x = Math.round(h.x);
    const y = Math.round(h.y);
    marks.circle(x, y, h.radius).stroke({ width: tuning.WAVE_BAND * 2 + 2, color: dark, alpha: 0.55 * alpha });
    marks.circle(x, y, h.radius).stroke({ width: tuning.WAVE_BAND * 2 - 1, color: main, alpha: 0.9 * alpha });
    marks.circle(x, y, h.radius + 1).stroke({ width: 2, color: light, alpha });
    // Bits that it throws up on its way.
    const n = Math.round(h.radius / 5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = h.radius + ((i * 7) % 5) - 2;
      strikesOn.poly([x + Math.cos(a) * r - 2, y + Math.sin(a) * r, x + Math.cos(a) * r + 2, y + Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r - 4 - ((i * 5) % 6)]);
    }
    if (n > 0) strikesOn.fill({ color: light, alpha }).stroke({ width: 0.5, color: dark, alpha });
  }

  function drawStrike(s: Strike): void {
    const t = (state.time - s.at) / STRIKE_SECONDS;
    const { main, light, dark } = LOOKS[s.look];
    const x = Math.round(s.x);
    const y = Math.round(s.y);
    const fade = 1 - t;
    const g = strikesOn;
    // A ring of light at first, whatever strikes.
    marks.circle(x, y, s.radius * (0.7 + 0.5 * t)).stroke({ width: 3 * fade + 0.5, color: light, alpha: fade }).fill({ color: main, alpha: 0.5 * fade });
    if (s.look === 'ice') {
      // Spikes shoot up, and sink again.
      const up = Math.min(1, t * 6) * Math.min(1, fade * 2.5);
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4;
        const r = i === 0 ? 0 : s.radius * 0.62;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r * 0.7;
        const tall = s.radius * (i === 0 ? 1.7 : 1.05) * up;
        const half = s.radius * 0.2;
        g.poly([px - half - 0.5, py + 1, px + half + 0.5, py + 1, px + Math.cos(a) * 3, py - tall - 1.5]).fill(dark);
        g.poly([px - half, py, px + half, py, px + Math.cos(a) * 3, py - tall]).fill(main);
        g.poly([px - half, py, px, py, px + Math.cos(a) * 3, py - tall]).fill(light);
      }
    } else if (s.look === 'stamp') {
      const text = textPixels('DENIED');
      const size = Math.max(0.5, Math.round((s.radius * 3.6) / text.width) / 2);
      const w = text.width * size + 5;
      const h = GLYPH_HEIGHT * size + 6;
      const drop = calm ? 0 : Math.max(0, 1 - t * 9) * 30;
      marks.rect(x - w / 2, y - h / 2 - drop, w, h).fill({ color: COLORS.white, alpha: 0.85 * fade }).stroke({ width: 2, color: main, alpha: Math.min(1, fade * 2) });
      drawText(marks, 'DENIED', x, y - drop, size, main, Math.min(1, fade * 2));
    } else if (s.look === 'light') {
      const w = s.radius * 0.7 * fade;
      g.rect(x - w, y - 150, w * 2, 150).fill({ color: main, alpha: 0.4 * fade });
      g.rect(x - w / 2, y - 150, w, 150).fill({ color: light, alpha: 0.85 * fade });
    } else if (s.look === 'tentacle') {
      const up = Math.sin(Math.min(1, t * 1.4) * Math.PI);
      if (up > 0) for (let i = 0; i < 4; i++) drawArm(g, x + (i - 1.5) * s.radius * 0.5, y + 3, -Math.PI / 2 + (i - 1.5) * 0.35, s.radius * 1.5 * up + 1, 5, i + t * 3);
    } else if (s.look === 'ink' || s.look === 'fire') {
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785;
        const r = s.radius * (0.4 + t);
        g.circle(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 - 14 * t * fade * 4 * 0.6, 3.5 * fade + 0.5).fill({ color: i % 2 ? main : light, alpha: fade });
      }
    }
  }

  function drawText(g: Graphics, words: string, x: number, y: number, size: number, color: number, alpha: number): void {
    const text = textPixels(words);
    // The letters have several pixels to a unit of the font.
    const px = size / GLYPH_DETAIL;
    for (const [tx, ty] of text.pixels) g.rect(x - (text.width * size) / 2 + tx * px, y - (GLYPH_HEIGHT * size) / 2 + ty * px, px, px);
    g.fill({ color, alpha });
  }

  function drawField(): void {
    strikes = strikes.filter((s) => state.time - s.at < STRIKE_SECONDS);
    const boss = state.boss;
    const coming = boss?.state === 'coming' ? boss : null;
    const roars = state.time - roarAt < ROAR_SECONDS;
    const on = state.hazards.length > 0 || strikes.length > 0 || coming !== null || roars;
    if (!on && !marksOn && !struckOn) return;
    marksOn = struckOn = on;
    marks.clear();
    strikesOn.clear();
    if (coming) {
      // Where it lands: the mark fills until then.
      const t = 1 - coming.time / tuning.BOSS_WARN;
      const r = tuning.BOSS_RADIUS[coming.kind] * 2;
      marks.circle(coming.x, coming.y, r).fill({ color: COLORS.warn, alpha: 0.18 }).stroke({ width: 2, color: COLORS.warn, alpha: 0.95 });
      marks.circle(coming.x, coming.y, r * t).fill({ color: COLORS.warn, alpha: 0.35 });
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2) + (calm ? 0 : t * 3);
        marks.poly([coming.x + Math.cos(a) * (r + 4), coming.y + Math.sin(a) * (r + 4), coming.x + Math.cos(a - 0.12) * (r + 13), coming.y + Math.sin(a - 0.12) * (r + 13), coming.x + Math.cos(a + 0.12) * (r + 13), coming.y + Math.sin(a + 0.12) * (r + 13)]);
      }
      marks.fill({ color: COLORS.warn, alpha: 0.95 });
    }
    for (const h of state.hazards) {
      if (h.warn > 0) drawWarning(h);
      else if (h.kind === 'pool') drawPool(h);
      else if (h.kind === 'beam') drawBeam(h);
      else if (h.kind === 'wave') drawWave(h);
    }
    for (const s of strikes) drawStrike(s);
    if (roars) {
      const t = (state.time - roarAt) / ROAR_SECONDS;
      for (const lag of [0, 0.25]) {
        const k = t - lag;
        if (k > 0) strikesOn.circle(last.x, last.y - 14, 14 + k * 90).stroke({ width: 3, color: COLORS.white, alpha: (1 - t) * 0.9 });
      }
    }
  }

  // ---- What it throws ----

  function drawBullets(): void {
    const list = state.bullets;
    while (shotPool.length < list.length) {
      const h = halos.addChild(new Sprite(halo));
      haloPool.push(h);
      shotPool.push(shotsOn.addChild(new Sprite()));
    }
    for (let i = 0; i < shotPool.length; i++) {
      const b = list[i];
      const sprite = shotPool[i]!;
      const glow = haloPool[i]!;
      sprite.visible = glow.visible = b !== undefined;
      if (!b) continue;
      const t = bullet(b.kind, b.kind === 'numeral' ? numeralOf(b) : 0);
      if (sprite.texture !== t) sprite.texture = t;
      glow.tint = HALOS[b.kind];
      // One that hangs still pulses, faster just before it flies.
      glow.alpha = b.wait > 0 && !calm ? 0.45 + 0.35 * Math.sin(state.time * (b.wait < 0.3 ? 50 : 14)) : 0.6;
    }
  }

  /** The hour of a numeral, by its place round her when it came. */
  const numeralOf = (b: Bullet) => mod(b.id, 12);

  /** Turns a sprite of `side` pixels round its middle, which lies at (x, y). The pictures have no anchor of their own. */
  function putTurned(s: Sprite, x: number, y: number, side: number, angle: number, scale: number): void {
    const half = (side * scale) / 2;
    s.rotation = angle;
    s.scale.x = s.scale.y = scale;
    s.position.set(x - Math.cos(angle) * half + Math.sin(angle) * half, y - Math.sin(angle) * half - Math.cos(angle) * half);
  }

  const SIDES: Partial<Record<BulletKind, number>> = { tire: 28, bubble: 26, numeral: 26 };

  function putBullet(b: Bullet, i: number, x: number, y: number): void {
    const grown = b.wait > 0 ? Math.min(1, b.age * 5 + 0.2) : 1;
    const angle = POINTS.has(b.kind) ? Math.atan2(b.vy, b.vx) : b.kind === 'tire' && !calm ? b.age * 12 : b.kind === 'letter' && !calm ? Math.sin(b.age * 6 + b.id) * 0.5 : 0;
    putTurned(shotPool[i]!, x, y, SIDES[b.kind] ?? 20, angle, grown / BOSS_DETAIL);
    putTurned(haloPool[i]!, x, y, HALO_SIDE, 0, (b.radius * HALO_SIZE * grown) / HALO_SIDE);
  }

  // ---- Its body ----

  /** The picture for what it does now. */
  function poseOf(e: Snowman, b: BossPhase): number {
    if (b.kind === 'stag') {
      if (b.attack === 'charge' && b.time % 1.45 < 0.65) return 4;
      if (b.attack === 'aurora') return b.time < 0.7 ? 4 : 0;
      return b.attack === 'antlers' ? 0 : Math.floor(ran / GALLOP) % 4;
    }
    if (b.kind === 'dragon') return b.attack === 'spray' || b.attack === 'coil' ? 1 : 0;
    if (b.kind === 'truck') return b.attack === 'highBeams' || (b.attack === 'ram' && Math.floor(b.time * 12) % 2 === 0) ? 1 : 0;
    return b.level === 2 || (b.attack !== '' && e.health > 0) ? 1 : 0;
  }

  /** How much of the kraken is out of the sand, and how clear the clock is: 0 to 1. */
  function shownShare(b: BossPhase): number {
    if (b.state !== 'move') return 1;
    if (b.kind === 'kraken') return b.time < 0.1 ? 1 - b.time / 0.1 : b.hidden ? 0 : Math.min(1, (b.time - 1.1) / 0.2);
    if (b.kind === 'clock') return b.time < 0.15 ? 1 - b.time / 0.15 : b.time < 0.45 ? 0 : Math.min(1, (b.time - 0.45) / 0.25);
    return 1;
  }

  function drawBody(kind: BossKind, pose: number, b: BossPhase | null, share: number): void {
    const a = ANCHORS[kind];
    const t = ART[kind](pose);
    if (picture.texture !== t) picture.texture = t;
    picture.scale.x = picture.scale.y = 1 / BOSS_DETAIL;
    picture.position.set(-a.x / BOSS_DETAIL, -a.y / BOSS_DETAIL);
    const e = bossOf();
    const faceX = e?.facingX ?? 1;
    const faceY = e?.facingY ?? 0;
    const left = faceX < 0;
    const aims = kind === 'dragon' || kind === 'truck';
    turned.rotation = aims ? Math.atan2(faceY, faceX) : 0;
    turned.scale.x = left && !aims && kind === 'stag' ? -1 : 1;
    turned.scale.y = (left && aims ? -1 : 1) * (kind === 'kraken' ? Math.max(0.02, share) : 1);
    turned.alpha = kind === 'clock' ? share : 1;
    const sway = calm ? 0 : state.time;
    // The clock hovers, the truck shakes with its motor, and the dragon flies.
    const bob = kind === 'clock' ? Math.sin(sway * 2.4) * 2 - 3 : kind === 'truck' && !calm ? Math.floor(state.time * 24) % 2 : 0;
    const wobble = b?.state === 'stagger' && !calm ? Math.round(Math.sin(state.time * 34) * 1.5) : 0;
    lift = -a.up + bob;
    turned.position.set(wobble, lift);
    back.clear();
    front.clear();
    const r = tuning.BOSS_RADIUS[kind];
    if (kind !== 'kraken') back.ellipse(0, kind === 'dragon' ? 22 : kind === 'truck' ? 6 : 14, r * 1.5, r * (kind === 'truck' ? 1.3 : 0.55)).fill({ color: COLORS.shadow, alpha: 0.28 * share });
    else {
      // Wet sand where it is, and its arms round it.
      back.ellipse(0, 14, r * 1.7, r * 0.8).fill({ color: 0x3a4a63, alpha: 0.4 });
      if (share > 0) {
        for (let i = 0; i < 8; i++) {
          const out = Math.PI * (0.02 + (i / 7) * 0.96);
          const reach = (34 + (i % 3) * 8) * share;
          drawArm(i % 2 === 0 ? back : front, Math.cos(out) * r * 0.8, 10 + Math.sin(out) * 6, out + Math.sin(sway * 2 + i) * 0.25, reach * 0.8, 6 * share, sway * 3 + i);
        }
      }
    }
    if (b?.state === 'stagger') {
      // Open: stars turn over its head.
      for (let i = 0; i < 5; i++) {
        const s = (i / 5) * Math.PI * 2 + sway * 4;
        const x = Math.cos(s) * r;
        const y = -TOPS[kind] - 4 + Math.sin(s) * 5;
        front.rect(x - 3, y - 1, 6, 2).rect(x - 1, y - 3, 2, 6);
      }
      front.fill(COLORS.gold).stroke({ width: 0.5, color: COLORS.outline });
    }
    if (kind === 'dragon') drawPieces();
    else for (const p of piecePool) p.visible = false;
  }

  /** The pieces of the dragon follow the way that its head flew. */
  function drawPieces(): void {
    while (piecePool.length < PIECES.length) piecePool.push(pieces.addChild(new Sprite()));
    let i = 0;
    let left = PIECE_GAP + 5;
    let from = last;
    const spots: { x: number; y: number; angle: number }[] = [];
    for (const to of trail) {
      let d = Math.hypot(to.x - from.x, to.y - from.y);
      while (d >= left && i < PIECES.length) {
        const k = left / d;
        from = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
        spots.push({ ...from, angle: Math.atan2(to.y - from.y, to.x - from.x) });
        d -= left;
        left = PIECE_GAP;
        i++;
      }
      left -= d;
      from = to;
      if (i >= PIECES.length) break;
    }
    piecePool.forEach((s, k) => {
      const at = spots[k];
      s.visible = at !== undefined;
      if (!at) return;
      const size = PIECES[k]!;
      const t = piece(size, k);
      if (s.texture !== t) s.texture = t;
      const wave = calm ? 0 : Math.sin(state.time * 6 - k * 0.7) * 2.5;
      const side = Math.round((size * 2 + 6) * 1.6);
      s.scale.x = s.scale.y = 1 / BOSS_DETAIL;
      s.position.set(Math.round((at.x - last.x) * 2) / 2 - side / 4, Math.round((at.y - last.y + lift + wave) * 2) / 2 - side / 4);
      s.tint = turned.tint;
    });
    // The tail lies under the neck.
    for (let k = 0; k < piecePool.length; k++) piecePool[k]!.zIndex = -k;
    pieces.sortableChildren = true;
  }

  function drawBoss(): void {
    const boss = state.boss;
    const make = waiting.shift();
    make?.();
    if (!boss) {
      rig.visible = false;
      trail = [];
      return;
    }
    rig.scale.x = rig.scale.y = 1;
    rig.alpha = 1;
    if (boss.state === 'coming') {
      last = { x: boss.x, y: boss.y };
      rig.visible = boss.time < FALL_SECONDS;
      if (!rig.visible) return;
      turned.tint = COLORS.white;
      drawBody(boss.kind, 0, null, 1);
      const t = boss.time / FALL_SECONDS;
      turned.position.set(0, lift - FALL_HEIGHT * t);
      rig.zIndex = boss.y + 60;
      place(rig, boss.x, boss.y);
      return;
    }
    const e = bossOf();
    if (!e?.boss) {
      // It falls apart: it shakes, and then it is gone in a flash.
      const t = 1 - boss.time / tuning.BOSS_FALL;
      rig.visible = boss.state === 'beaten' && t < 0.85;
      if (!rig.visible) return;
      turned.tint = !calm && Math.floor(state.time * 14) % 2 === 0 ? 0xff8a70 : COLORS.white;
      const shake = calm ? 0 : Math.round(Math.sin(state.time * 50) * 2);
      place(rig, last.x + shake, last.y);
      rig.alpha = Math.min(1, (0.85 - t) * 5);
      if (state.time < sparkAt) return;
      sparkAt = state.time + 0.14;
      const r = tuning.BOSS_RADIUS[boss.kind];
      const x = last.x + (Math.random() * 2 - 1) * r;
      const y = last.y - 10 + (Math.random() * 2 - 1) * r;
      strikes.push({ look: 'fire', x, y, radius: 14, at: state.time });
      spray(x, y, 8, 'light', 90);
      return;
    }
    const b = e.boss;
    const head = trail[0];
    const way = head ? Math.hypot(e.x - head.x, e.y - head.y) : 0;
    ran += way;
    if (!head || way > 0.5) trail.unshift({ x: e.x, y: e.y });
    if (trail.length > 400) trail.length = 400;
    last = { x: e.x, y: e.y };
    const share = Math.max(0, shownShare(b));
    rig.visible = share > 0;
    turned.tint = e.hitTimer > 0 ? COLORS.hit : b.state === 'stagger' ? 0xcfd6ff : b.level === 2 ? 0xffd9cc : COLORS.white;
    drawBody(b.kind, poseOf(e, b), b, share);
    rig.zIndex = e.y + (b.kind === 'dragon' ? HIGH : 0);
    // Sparks where it runs, and embers once it is angry.
    if (calm || !rig.visible || state.time < sparkAt) return;
    sparkAt = state.time + 0.12;
    if (way > 3) spray(e.x, e.y + 8, 3, b.kind === 'truck' ? 'fire' : 'run', 40);
    else if (b.level === 2) tools.spray(e.x + (Math.random() * 2 - 1) * e.radius, e.y - 20, 1, [0xff7a1f, 0xffe066], 30);
  }

  return {
    ground,
    air,
    bar,
    name,
    barOn: () => state.boss?.state === 'fight',
    read(events, now) {
      for (const e of events) {
        if (e.type === 'bossComing') {
          drained = 1;
          trail = [];
          waiting = Array.from({ length: POSES[e.kind] }, (_, i) => () => void ART[e.kind](i));
          if (e.kind === 'dragon') waiting.push(...PIECES.map((size, i) => () => void piece(size, i)));
        } else if (e.type === 'bossArrived') {
          tools.rumble(now);
          spray(e.x, e.y, 40, 'run', 170);
        } else if (e.type === 'bossRoar') {
          roarAt = state.time;
          tools.rumble(now);
        } else if (e.type === 'bossBlink') {
          const look = state.boss?.kind === 'clock' ? 'light' : 'tentacle';
          spray(e.x, e.y - 12, 16, look, 90);
        } else if (e.type === 'bossStrike') {
          strikes.push({ look: e.look, x: e.x, y: e.y, radius: e.radius, at: state.time });
          spray(e.x, e.y, e.big ? 12 : 5, e.look, e.big ? 110 : 70);
          if (e.big && e.look !== 'light') tools.rumble(now);
        } else if (e.type === 'bossStaggered') {
          spray(e.x, e.y - 10, 36, 'light', 150);
          tools.rumble(now);
        } else if (e.type === 'bossBeaten') {
          last = { x: e.x, y: e.y };
          sparkAt = 0;
          tools.rumble(now);
        } else if (e.type === 'portalOpened') {
          if (state.boss) spray(last.x, last.y - 10, 50, 'light', 190);
        } else if (e.type === 'stageStarted') {
          strikes = [];
          roarAt = -Infinity;
        }
      }
    },
    refresh() {
      drawBoss();
      drawField();
      drawBullets();
      const e = bossOf();
      const share = e ? Math.max(0, e.health / e.maxHealth) : 0;
      drained = Math.max(share, drained - DRAIN * (state.time - drainedAt));
      drainedAt = state.time;
    },
    follow(at) {
      let moved = false;
      const e = bossOf();
      if (e) {
        const p = at(e);
        moved = place(rig, p.x, p.y);
      }
      state.bullets.forEach((b, i) => {
        if (!shotPool[i]) return;
        const p = at(b);
        putBullet(b, i, p.x, p.y);
        moved = true;
      });
      return moved;
    },
    drawBar(x, y, width, fit, visible) {
      const e = bossOf();
      const on = visible && e !== undefined && state.boss !== null;
      bar.visible = on;
      name.show(on);
      if (!on || !state.boss) return;
      bar.position.set(x, y + GLYPH_HEIGHT + 2);
      const w = width - 2;
      const left = Math.ceil(w * Math.max(0, e.health / e.maxHealth));
      const drain = Math.ceil(w * drained);
      const key = `${w},${left},${drain}`;
      if (key !== shownBar) {
        shownBar = key;
        bar.clear();
        bar.rect(-1, -1, width + 2, BOSS_BAR_H + 1).fill(COLORS.gold);
        bar.rect(0, 0, width, BOSS_BAR_H - 1).fill(COLORS.bannerDark);
        if (drain > left) bar.rect(1 + left, 1, drain - left, BOSS_BAR_H - 3).fill(COLORS.gold);
        if (left > 0) bar.rect(1, 1, left, BOSS_BAR_H - 3).fill(COLORS.red).rect(1, 1, left, 1).fill(COLORS.hurt);
        // Half: it staggers there.
        bar.rect(Math.round(width / 2), 0, 1, BOSS_BAR_H - 1).fill({ color: COLORS.white, alpha: 0.8 });
      }
      const text = textPixels(BOSS_NAMES[state.boss.kind].title);
      if (shownName !== state.boss.kind) {
        shownName = state.boss.kind;
        name.draw(text.width + 2, GLYPH_HEIGHT + 2, [{ text, x: 1, y: 1, scale: 1, color: COLORS.white, outline: COLORS.bannerDark }]);
      }
      name.place(Math.round(x + (width - text.width) / 2) - 1, y - 1, fit);
    },
    destroy() {
      for (const t of textures.values()) t.destroy(true);
      halo.destroy(true);
      for (const c of owned) c.destroy();
    },
  };
}

/** White light with its alpha, premultiplied: the sprite gives it its color. */
function haloTexels(): Uint8Array {
  return glowBytes(HALO_SIDE);
}
