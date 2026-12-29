// Shows the open portal: the glow that pulses on the ground, the whirl, and the sparks that it pulls in.
import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { createWhirlPainter, GLOW_REACH, GLOW_SIDE, glowTexels, PORTAL_DETAIL, portalSpark, SPARK_COUNT, WHIRL_REACH, WHIRL_SIDE } from '../art/effects/portal';
import type { Portal } from '../game';
import { place } from './pool';
import { textureOf } from './texture';

/** Seconds of one pulse of the glow, and the pictures from its weakest to its strongest. */
const PULSE_SECONDS = 2.2;
const PULSE_STEPS = 8;
/** Pictures of the whirl a second. */
const WHIRL_RATE = 20;
/** The dark edge of a spark, so that it shows on snow. */
const SPARK_EDGE = 0x5b2fa6;

export interface PortalView {
  /** Lies on the ground, under the bodies. Its place is that of the portal, and it shows while one is open. */
  readonly layer: Container;
  /** Draws the portal at `time`, in seconds. `near` is false while no part of it is in the view. */
  update(portal: Portal | null, time: number, near: boolean): void;
  destroy(): void;
}

/** With `calm` the portal is a still picture. */
export function createPortalView(calm: boolean): PortalView {
  const layer = new Container();
  layer.visible = false;
  const glow = layer.addChild(new Sprite());
  const whirl = layer.addChild(new Sprite());
  const sparks = layer.addChild(new Graphics());
  const sparksContext = sparks.context;
  glow.scale.x = glow.scale.y = whirl.scale.x = whirl.scale.y = 1 / PORTAL_DETAIL;
  glow.position.set(-GLOW_REACH, -GLOW_REACH);
  whirl.position.set(-WHIRL_REACH, -WHIRL_REACH);
  const texels = new Uint8Array(WHIRL_SIDE * WHIRL_SIDE * 4);
  // Made when the first portal opens.
  let paint: ReturnType<typeof createWhirlPainter> | null = null;
  let whirlTexture: Texture | null = null;
  /** The pictures of the glow, each made when it first shows, so that no frame has to make them all. */
  const glows: (Texture | undefined)[] = [];
  let shown = -1;

  function drawSparks(time: number): void {
    const px = 1 / PORTAL_DETAIL;
    const snap = (v: number) => Math.round(v * PORTAL_DETAIL) / PORTAL_DETAIL;
    sparks.clear();
    for (let i = 0; i < SPARK_COUNT; i++) {
      const s = portalSpark(i, time);
      const x = snap(s.x);
      const y = snap(s.y);
      const { alpha } = s;
      /** A cross with arms of `arm` pixels, `wide` pixels wider on each side. */
      const cross = (arm: number, wide: number) => {
        const long = (2 * (arm + wide) + 1) * px;
        const thick = (2 * wide + 1) * px;
        return sparks.rect(x - (arm + wide) * px, y - wide * px, long, thick).rect(x - wide * px, y - (arm + wide) * px, thick, long);
      };
      const arm = s.size + 1;
      cross(arm, 1).fill({ color: SPARK_EDGE, alpha: alpha * 0.75 });
      cross(arm, 0).fill({ color: s.color, alpha });
      if (s.size > 0) cross(s.size - 1, 0).fill({ color: 0xffffff, alpha });
    }
  }

  return {
    layer,
    update(portal, time, near) {
      layer.visible = portal !== null;
      if (!portal) return;
      place(layer, portal.x, portal.y);
      if (!near) return;
      const step = calm ? 0 : Math.floor(time * WHIRL_RATE);
      if (paint && step === shown) return;
      shown = step;
      const t = step / WHIRL_RATE;
      const pulse = calm ? 1 : 0.5 - 0.5 * Math.cos((t / PULSE_SECONDS) * 2 * Math.PI);
      paint ??= createWhirlPainter();
      paint(texels, t, pulse);
      if (whirlTexture) whirlTexture.source.update();
      else whirl.texture = whirlTexture = textureOf(texels, WHIRL_SIDE, WHIRL_SIDE);
      const strength = Math.round(pulse * (PULSE_STEPS - 1));
      glow.texture = glows[strength] ??= textureOf(glowTexels(strength / (PULSE_STEPS - 1)), GLOW_SIDE, GLOW_SIDE);
      drawSparks(t);
    },
    destroy() {
      for (const g of glows) g?.destroy(true);
      whirlTexture?.destroy(true);
      sparksContext.destroy();
    },
  };
}
