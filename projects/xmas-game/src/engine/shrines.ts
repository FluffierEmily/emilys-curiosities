// Shows the shrines, the barrier of the survival shrine, and the ring under a hunter that a shrine called.
import { Graphics, Sprite, type Container, type Texture } from 'pixi.js';
import { BOSS_DETAIL, shrineArt } from '../art/bosses';
import { tuning, type GameEvent, type GameState, type Shrine } from '../game';
import { COLORS, drawLightRing } from './draw';
import { place } from './pool';
import { pictureTexture } from './texture';

/** The glow of each kind. */
export const SHRINE_COLORS = { survival: 0x58c4f5, battle: 0xf0443e } as const;
/** Bulbs of the barrier. They go out one after another until it opens. */
const BARRIER_BULBS = 40;
/** Seconds that the barrier takes to rise and to burst. */
const RISE_SECONDS = 0.35;
const OPEN_SECONDS = 0.6;
/** Size of the picture, in pixels, and the units from its foot to the place of the shrine. */
const WIDE = 52;
const TALL = 80;
const FOOT = 2;

export interface ShrineView {
  /** On the ground, under the bodies. */
  readonly ground: Graphics;
  /** The wall of the barrier, over the bodies. */
  readonly air: Graphics;
  read(events: readonly GameEvent[]): void;
  refresh(): void;
  destroy(): void;
}

export function createShrineView(state: GameState, bodies: Container, calm: boolean, spray: (x: number, y: number, count: number, colors: readonly number[], speed: number) => void): ShrineView {
  const ground = new Graphics();
  const air = new Graphics();
  const owned = [ground.context, air.context];
  const textures = new Map<string, Texture>();
  const pool: Sprite[] = [];
  let opened = { x: 0, y: 0, at: -Infinity };
  let on = false;

  function pictureOf(s: Shrine): Texture {
    const look = s.state === 'done' ? 2 : s.state === 'active' || s.time > 0 ? 1 : 0;
    const key = `${s.kind}${look}`;
    let t = textures.get(key);
    if (!t) textures.set(key, (t = pictureTexture(shrineArt(s.kind, look))));
    return t;
  }

  function drawIdle(s: Shrine): void {
    const color = SHRINE_COLORS[s.kind];
    const woken = Math.min(1, s.time / tuning.SHRINE_WAKE);
    const beat = calm ? 0.5 : 0.5 + 0.5 * Math.sin(state.time * 3);
    ground.circle(s.x, s.y, s.radius).fill({ color, alpha: 0.16 + 0.1 * beat }).stroke({ width: 1, color, alpha: 0.9 });
    // It fills while she stands on it.
    if (woken > 0) {
      ground.circle(s.x, s.y, s.radius * woken).fill({ color, alpha: 0.5 });
      ground.moveTo(s.x, s.y - s.radius - 3).arc(s.x, s.y, s.radius + 3, -Math.PI / 2, -Math.PI / 2 + woken * Math.PI * 2).stroke({ width: 3, color: COLORS.white });
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + (calm ? 0 : state.time * 0.5);
      const x = Math.round(s.x + Math.cos(a) * (s.radius - 4));
      const y = Math.round(s.y + Math.sin(a) * (s.radius - 4));
      ground.rect(x - 1, y - 1, 3, 3).fill({ color, alpha: 0.9 });
    }
  }

  function drawBarrier(s: Shrine): void {
    const r = tuning.BARRIER_RADIUS * Math.min(1, calm ? 1 : s.time / RISE_SECONDS);
    const left = Math.ceil(BARRIER_BULBS * (1 - s.time / tuning.SHRINE_SECONDS));
    drawLightRing(ground, s.x, s.y, r, BARRIER_BULBS, left, false, calm ? 0 : Math.floor(state.time / 0.4) % 2);
    // The wall: light that rises from the ring.
    const n = 48;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const tall = 9 + (calm ? 0 : 4 * Math.sin(state.time * 3 + i * 1.7));
      air.rect(s.x + Math.cos(a) * r - 5, s.y + Math.sin(a) * r - tall, 10, tall);
    }
    air.fill({ color: SHRINE_COLORS.survival, alpha: 0.22 });
    air.circle(s.x, s.y, r).stroke({ width: 2, color: SHRINE_COLORS.survival, alpha: 0.9 });
  }

  function drawElite(x: number, y: number, radius: number): void {
    const turn = calm ? 0 : state.time * 2.5;
    const r = radius + 7;
    ground.circle(x, y, r).fill({ color: COLORS.warn, alpha: 0.22 });
    for (let i = 0; i < 6; i++) {
      const a = turn + (i / 6) * Math.PI * 2;
      ground.poly([x + Math.cos(a - 0.22) * r, y + Math.sin(a - 0.22) * r, x + Math.cos(a + 0.22) * r, y + Math.sin(a + 0.22) * r, x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)]);
    }
    ground.fill(COLORS.gold).stroke({ width: 1, color: COLORS.warn });
  }

  return {
    ground,
    air,
    read(events) {
      for (const e of events) {
        if (e.type === 'shrineWoke' && !calm) spray(e.x, e.y - 14, 26, [SHRINE_COLORS[e.kind], COLORS.white], 110);
        else if (e.type === 'keyFound') {
          opened = { x: e.x, y: e.y, at: state.time };
          if (!calm) spray(e.x, e.y - 14, 34, [COLORS.gold, COLORS.white], 120);
        } else if (e.type === 'stageStarted') opened.at = -Infinity;
      }
    },
    refresh() {
      const { shrines, player } = state;
      while (pool.length < shrines.length) {
        const s = bodies.addChild(new Sprite());
        s.scale.x = s.scale.y = 1 / BOSS_DETAIL;
        pool.push(s);
      }
      const reach = tuning.MAX_VIEW_LONG;
      const near = shrines.filter((s) => Math.abs(s.x - player.x) < reach && Math.abs(s.y - player.y) < reach);
      pool.forEach((sprite, i) => {
        const s = shrines[i];
        sprite.visible = s !== undefined && near.includes(s);
        if (!s || !sprite.visible) return;
        const t = pictureOf(s);
        if (sprite.texture !== t) sprite.texture = t;
        place(sprite, s.x - WIDE / 2 / BOSS_DETAIL, s.y + FOOT - TALL / BOSS_DETAIL);
        sprite.zIndex = s.y;
        // She shows through it while she is behind it.
        sprite.alpha = player.y < s.y && player.y > s.y - 44 && Math.abs(player.x - s.x) < 18 ? 0.55 : 1;
      });
      const elites = state.enemies.filter((e) => e.elite);
      const since = state.time - opened.at;
      const now = near.some((s) => s.state !== 'done') || elites.length > 0 || since < OPEN_SECONDS;
      if (!now && !on) return;
      on = now;
      ground.clear();
      air.clear();
      for (const s of near) {
        if (s.state === 'idle' && !state.boss && !state.portal) drawIdle(s);
        else if (s.state === 'active' && s.kind === 'survival') drawBarrier(s);
      }
      for (const e of elites) drawElite(Math.round(e.x), Math.round(e.y + e.radius / 2), e.radius);
      if (since < OPEN_SECONDS) {
        const t = since / OPEN_SECONDS;
        air.circle(opened.x, opened.y, tuning.BARRIER_RADIUS * (1 + t * 0.6)).stroke({ width: 5 * (1 - t) + 1, color: COLORS.gold, alpha: 1 - t });
      }
    },
    destroy() {
      for (const t of textures.values()) t.destroy(true);
      for (const c of owned) c.destroy();
    },
  };
}
