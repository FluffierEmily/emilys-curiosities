// The cabin cutscene: the ending of lap 1, and a page of the album. The pictures are the scenes of
// `src/art/cabin`; this file plays them. It runs its own Pixi application and its own real-time clock.
import { Application, BufferImageSource, Container, Graphics, GraphicsContext, Sprite, Texture } from 'pixi.js';
import { nightScene, roomScene } from '../art/cabin/index';
import type { CutsceneArt, CutsceneLight } from '../art/cabin/types';
import { CLEAR, type PixelArt } from '../art/canvas';

export interface CutsceneOptions {
  /** Aborted when the caller no longer wants the scene, for example on an unmount. */
  signal: AbortSignal;
  /** Called once: at the end of the scene, or on a tap, a click, or a key after the first second. */
  onDone(): void;
}

export interface Cutscene {
  /** Stops the scene, removes listeners and the canvas, and frees Pixi. Safe to call twice. */
  destroy(): void;
}

/** The beats, in ms of scene time. */
export const BEATS = {
  /** From black into the night. */
  fadeIn: 600,
  /** The two of them reach the cabin door. */
  walkEnd: 4600,
  /** The night fades to black from here until `inside`. */
  outFade: 4500,
  /** The room replaces the night, under black. */
  inside: 5200,
  /** The room fades in from black from here, for `fade` ms. */
  inFade: 5400,
  fade: 900,
  /** The camera sinks from the TV to the couch until here. */
  settle: 9000,
  /** On a screen with room for it, the picture grows toward the couch between these two. */
  nearFrom: 10500,
  nearTo: 17000,
  /** The room fades to black from here until `end`. */
  endFade: 21000,
  end: 22000,
} as const;

/** A tap in the first second is the thumb that was steering, so it does not skip. */
export const SKIP_AFTER_MS = 1000;
/** Keys that only change other keys, so alone they do not skip. */
const MODIFIER_KEYS: ReadonlySet<string> = new Set(['Shift', 'Control', 'Alt', 'Meta']);
/** A longer frame counts as this long, so a stall does not jump the scene. */
const MAX_FRAME_MS = 250;
/** What matters in a scene lies within this many pixels round its centre, so the short side shows at least as many. */
const CORE = 176;
/** What the closer look at the couch still has to show: the two of them, the cats, the fire, and the TV. */
const NEAR_WIDTH = 130;
const NEAR_HEIGHT = 190;
/** How far above its place the camera starts in the room, in scene pixels. Less on a screen as tall as the scene. */
const SETTLE_RISE = 12;
/** A flake for each of this many pixels of a box of snow, and the fewest and the most in one box. */
const FLAKE_AREA = 1100;
const FLAKES_MIN = 6;
const FLAKES_MAX = 180;
/** Milliseconds that a light keeps one strength. */
const FLICKER_MS = 110;
/** A light falls off in this many steps, so that it looks drawn. */
const LIGHT_STEPS = 9;

const BLACK = 0x000000;
const FLAKE_COLOR = 0xf6f9fc;

/** A small hash in [0, 1), for the flicker and the snow. */
function noise(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** How dark the black veil is at scene time `t` ms. */
function veilAt(t: number): number {
  const { fadeIn, outFade, inside, inFade, fade, endFade, end } = BEATS;
  if (t < fadeIn) return 1 - t / fadeIn;
  if (t < outFade) return 0;
  if (t < inside) return (t - outFade) / (inside - outFade);
  if (t < inFade) return 1;
  if (t < inFade + fade) return 1 - (t - inFade) / fade;
  if (t < endFade) return 0;
  return Math.min(1, (t - endFade) / (end - endFade));
}

/** From 0 to 1 with a soft start and a soft end, while `t` goes from `from` to `to`. */
function ease(t: number, from: number, to: number): number {
  const k = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return k * k * (3 - 2 * k);
}

/** Where a side of `size` scene pixels starts on a view of `view`, so that the view stays inside the scene. */
function corner(view: number, size: number, centre: number): number {
  return Math.min(0, Math.max(view - size, Math.floor(view / 2) - centre));
}

/** A texture of premultiplied texels, shown with hard pixels. */
function textureOf(resource: Uint8Array, width: number, height: number): Texture {
  return new Texture({
    source: new BufferImageSource({
      resource,
      width,
      height,
      format: 'rgba8unorm',
      alphaMode: 'premultiplied-alpha',
      scaleMode: 'nearest',
    }),
  });
}

function pictureTexture(art: PixelArt): Texture {
  const texels = new Uint8Array(art.width * art.height * 4);
  art.pixels.forEach((color, i) => {
    if (color === CLEAR) return;
    texels[i * 4] = color >> 16;
    texels[i * 4 + 1] = (color >> 8) & 255;
    texels[i * 4 + 2] = color & 255;
    texels[i * 4 + 3] = 255;
  });
  return textureOf(texels, art.width, art.height);
}

/** The light at its full strength: brightest in the middle, and nothing at the edge. */
function lightTexture(light: CutsceneLight): Texture {
  const w = Math.round(light.halfW * 2);
  const h = Math.round(light.halfH * 2);
  const texels = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = Math.hypot((x + 0.5 - w / 2) / light.halfW, (y + 0.5 - h / 2) / light.halfH);
      if (d >= 1) continue;
      const a = Math.round(LIGHT_STEPS * (1 - d) ** 2) / LIGHT_STEPS * light.alpha;
      const o = (y * w + x) * 4;
      texels[o] = Math.round((light.color >> 16) * a);
      texels[o + 1] = Math.round(((light.color >> 8) & 255) * a);
      texels[o + 2] = Math.round((light.color & 255) * a);
      texels[o + 3] = Math.round(255 * a);
    }
  }
  return textureOf(texels, w, h);
}

/** One scene on the stage, in its own pixels. */
interface PlayedScene {
  readonly root: Container;
  /** Shows the scene at `t` ms, with the walk `walked` of the way through, 0 to 1. */
  show(t: number, walked: number): void;
  destroy(): void;
}

function playScene(art: CutsceneArt): PlayedScene {
  const root = new Container();
  const textures: Texture[] = [];
  const keep = (t: Texture) => {
    textures.push(t);
    return t;
  };
  const sprite = (texture: Texture, x: number, y: number) => {
    const s = root.addChild(new Sprite(texture));
    s.position.set(x, y);
    return s;
  };

  const layers = art.layers.map((layer) => {
    const frames = layer.frames.map((f) => keep(pictureTexture(f)));
    return { layer, frames, sprite: sprite(frames[0], layer.x, layer.y) };
  });
  const walkers = art.walkers.map((walker) => {
    const frames = walker.frames.map((f) => keep(pictureTexture(f)));
    return { walker, frames, sprite: sprite(frames[0], walker.from.x, walker.from.y) };
  });
  const lights = art.lights.map((light) => ({
    light,
    sprite: sprite(keep(lightTexture(light)), Math.round(light.x - light.halfW), Math.round(light.y - light.halfH)),
  }));

  // One drawing for the far flakes and one for the near ones, shared by all of them.
  const flakeContexts = [1, 2].map((side) => new GraphicsContext().rect(0, 0, side, side).fill(FLAKE_COLOR));
  const flakes: { g: Graphics; box: CutsceneArt['snow'][number]; seed: number }[] = [];
  art.snow.forEach((box, b) => {
    const count = Math.max(FLAKES_MIN, Math.min(FLAKES_MAX, Math.round((box.width * box.height) / FLAKE_AREA)));
    for (let i = 0; i < count; i++) {
      // In a large box, one flake in five is near the eye.
      const near = count > 40 && i % 5 === 0;
      const g = root.addChild(new Graphics(flakeContexts[near ? 1 : 0]));
      flakes.push({ g, box, seed: b * 1000 + i });
    }
  });

  return {
    root,
    show(t, walked) {
      for (const { layer, frames, sprite: s } of layers) {
        const beat = Math.floor(t / (layer.beat ?? FLICKER_MS));
        const at = layer.order ? layer.order[beat % layer.order.length] : beat % frames.length;
        s.texture = frames[at];
      }
      for (const { walker, frames, sprite: s } of walkers) {
        const { from, to } = walker;
        s.texture = frames[walked < 1 ? Math.floor(t / walker.beat) % frames.length : 0];
        s.position.set(Math.round(from.x + (to.x - from.x) * walked), Math.round(from.y + (to.y - from.y) * walked));
      }
      const beat = Math.floor(t / FLICKER_MS);
      lights.forEach(({ light, sprite: s }, i) => {
        s.alpha = 1 - light.flicker * noise(beat + i * 17 + 0.5);
      });
      for (const { g, box, seed } of flakes) {
        const fall = 9 + noise(seed + 0.5) * 12;
        const x = (noise(seed) * box.width + Math.sin(t / 900 + seed) * 2 + box.width) % box.width;
        const y = (noise(seed + 0.25) * box.height + (t / 1000) * fall) % box.height;
        g.position.set(box.x + Math.floor(x), box.y + Math.floor(y));
      }
    },
    destroy() {
      for (const t of textures) t.destroy(true);
      for (const c of flakeContexts) c.destroy();
    },
  };
}

/** Starts the cabin cutscene in a new canvas inside `host`. */
export async function startCutscene(host: HTMLElement, options: CutsceneOptions): Promise<Cutscene | null> {
  const { signal, onDone } = options;
  const app = new Application();
  let viewW = CORE;
  let viewH = CORE;
  await app.init({
    width: viewW,
    height: viewH,
    resolution: 1,
    autoDensity: false,
    antialias: false,
    roundPixels: true,
    background: BLACK,
    autoStart: false,
    preference: 'webgl',
  });
  if (signal.aborted) {
    app.destroy({ removeView: true }, { children: true });
    return null;
  }

  const nightArt = nightScene();
  const night = app.stage.addChild(new Container());
  const room = app.stage.addChild(new Container({ visible: false }));
  const nightPlay = playScene(nightArt);
  night.addChild(nightPlay.root);
  // The room takes a moment to draw, so that waits until the screen is black between the two scenes.
  let roomPlayed: { art: CutsceneArt; play: PlayedScene } | null = null;
  function theRoom(): { art: CutsceneArt; play: PlayedScene } {
    if (!roomPlayed) {
      const art = roomScene();
      roomPlayed = { art, play: playScene(art) };
      room.addChild(roomPlayed.play.root);
    }
    return roomPlayed;
  }
  const veil = app.stage.addChild(new Graphics());
  // Both scenes have one size.
  const veilSide = Math.max(nightArt.width, nightArt.height);
  veil.rect(0, 0, veilSide, veilSide).fill(BLACK);
  const veilContext = veil.context;

  const canvas = app.canvas;
  canvas.classList.add('game-canvas');
  host.appendChild(canvas);

  let elapsed = 0;
  /** How many times larger the closer look is. */
  let near = 1;
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  function draw(): void {
    const t = elapsed;
    const out = t < BEATS.inside;
    night.visible = out;
    room.visible = !out;
    const { art, play } = out ? { art: nightArt, play: nightPlay } : theRoom();
    // In the room the camera starts at the TV and sinks slowly to the couch.
    const rise = out ? 0 : Math.round(SETTLE_RISE * (1 - ease(t, BEATS.inFade, BEATS.settle)));
    (out ? night : room).position.set(corner(viewW, art.width, art.centreX), corner(viewH, art.height, art.centreY - rise));
    // The browser scales the finished picture, which costs nothing here. At the end its pixels are whole again.
    const zoom = calm ? 1 : 1 + (near - 1) * ease(t, BEATS.nearFrom, BEATS.nearTo);
    canvas.style.transform = zoom === 1 ? '' : `scale(${zoom})`;
    play.show(out ? t : t - BEATS.inside, Math.min(1, t / BEATS.walkEnd));
    veil.alpha = veilAt(t);
    app.render();
  }

  let fitted = '';
  function layout(): void {
    const ratio = window.devicePixelRatio > 0 ? window.devicePixelRatio : 1;
    const devW = Math.round(host.clientWidth * ratio);
    const devH = Math.round(host.clientHeight * ratio);
    if (!(devW > 0 && devH > 0)) return;
    // As many whole device pixels for a scene pixel as leave the core on the screen.
    const pixels = Math.max(1, Math.floor(Math.min(devW, devH) / CORE));
    const width = Math.min(Math.ceil(devW / pixels), nightArt.width);
    const height = Math.min(Math.ceil(devH / pixels), nightArt.height);
    const scale = pixels / ratio;
    near = Math.max(1, Math.floor(Math.min(devW / NEAR_WIDTH, devH / NEAR_HEIGHT)) / pixels);
    const left = Math.floor((devW - width * pixels) / 2) / ratio;
    const top = Math.floor((devH - height * pixels) / 2) / ratio;
    const key = [width, height, scale, left, top, near].join();
    if (key === fitted) return;
    fitted = key;
    if (width !== viewW || height !== viewH) {
      viewW = width;
      viewH = height;
      app.renderer.resize(viewW, viewH);
    }
    canvas.style.width = `${viewW * scale}px`;
    canvas.style.height = `${viewH * scale}px`;
    canvas.style.left = `${left}px`;
    canvas.style.top = `${top}px`;
    draw();
  }

  let done = false;
  let destroyed = false;
  let raf = 0;
  let last: number | null = null;

  function finish(): void {
    if (done) return;
    done = true;
    stopFrames();
    onDone();
  }

  function frame(now: number): void {
    raf = 0;
    if (destroyed || done) return;
    elapsed += last === null ? 0 : Math.min(MAX_FRAME_MS, Math.max(0, now - last));
    last = now;
    if (elapsed >= BEATS.end) {
      elapsed = BEATS.end;
      draw();
      finish();
      return;
    }
    draw();
    raf = requestAnimationFrame(frame);
  }

  function resume(): void {
    if (destroyed || done || raf || document.hidden) return;
    last = null;
    raf = requestAnimationFrame(frame);
  }

  function stopFrames(): void {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function onVisibility(): void {
    if (document.hidden) stopFrames();
    else resume();
  }

  function onInput(): void {
    if (elapsed >= SKIP_AFTER_MS) finish();
  }

  /** A held key that repeats, or a lone modifier, is not a wish to skip. */
  function onKey(e: KeyboardEvent): void {
    if (e.repeat || MODIFIER_KEYS.has(e.key)) return;
    onInput();
  }

  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(layout);
  observer?.observe(host);
  const viewport = window.visualViewport;
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);
  viewport?.addEventListener('resize', layout);
  document.addEventListener('visibilitychange', onVisibility);
  // The click, not the finger going down: a tap is over before the prompt shows its buttons.
  host.addEventListener('click', onInput);
  window.addEventListener('keydown', onKey);
  layout();
  draw();
  resume();

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      done = true;
      stopFrames();
      observer?.disconnect();
      window.removeEventListener('resize', layout);
      window.removeEventListener('orientationchange', layout);
      viewport?.removeEventListener('resize', layout);
      document.removeEventListener('visibilitychange', onVisibility);
      host.removeEventListener('click', onInput);
      window.removeEventListener('keydown', onKey);
      app.destroy({ removeView: true }, { children: true });
      nightPlay.destroy();
      roomPlayed?.play.destroy();
      veilContext.destroy();
    },
  };
}
