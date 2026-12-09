// The cabin cutscene: the ending of lap 1, and a page of the album. Placeholder shapes that
// the art track replaces. It runs its own Pixi application and its own real-time clock.
import { Application, Container, Graphics, GraphicsContext } from 'pixi.js';
import { COLORS, playerContext } from './draw';
import { fitView } from './view';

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
  fadeIn: 500,
  /** The two of them reach the cabin door. */
  walkEnd: 3600,
  /** The night fades to black from here until `inside`. */
  outFade: 3400,
  /** The room replaces the night, under black. */
  inside: 4000,
  /** The room fades in from black from here, for `fade` ms. */
  inFade: 4500,
  fade: 600,
  /** The room fades to black from here until `end`. */
  endFade: 13400,
  end: 14000,
} as const;

/** A tap in the first second is the thumb that was steering, so it does not skip. */
export const SKIP_AFTER_MS = 1000;
/** Keys that only change other keys, so alone they do not skip. */
const MODIFIER_KEYS: ReadonlySet<string> = new Set(['Shift', 'Control', 'Alt', 'Meta']);
/** A longer frame counts as this long, so a stall does not jump the scene. */
const MAX_FRAME_MS = 250;
/** The scene is drawn round its centre within a square this many units wide. */
const SCENE_BOX = 84;
/** The room from the mantel (x -42) to the arm of the couch (x 46), with 2 units to spare each side. */
const ROOM_WIDTH = 92;
const ROOM_CENTRE_X = 2;
/** Half the side of the backgrounds, far past any view. */
const FAR = 1000;

const PAL = {
  night: 0x101a33,
  star: 0xf3efd8,
  nightSnow: 0xb9c7dc,
  nightPine: 0x1b3328,
  log: 0x7a4a24,
  logDark: 0x4e2e15,
  roof: 0x3b2a20,
  lit: 0xffd27a,
  glow: 0xffb54a,
  door: 0x4a2c14,
  black: 0x000000,
  floor: 0x4a2f1a,
  floorEdge: 0x5e3c22,
  stone: 0x9a9389,
  stoneDark: 0x6f6a62,
  hearth: 0x1a0f0a,
  flame: 0xf28c28,
  flameCore: 0xffd25a,
  rug: 0x8e2a2a,
  rugInner: 0xb8433a,
  couch: 0x3f5d47,
  couchDark: 0x2f4636,
  blanket: 0xb8332e,
  blanketLine: 0xe8d9b5,
  ricky: 0xe07a22,
  rickyStripe: 0xa8551a,
  blue: 0xf0a552,
  blueStripe: 0xc77a30,
  // Emily.
  curls: 0x5b3421,
  curlsLight: 0x7a4a2e,
  fair: 0xf3d2bd,
  hazel: 0x7a6a3a,
} as const;

/** Emily, facing right, centred on her body like her: curls, a red dress, a white choker. */
function emilyContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.ellipse(0, 5, 4, 1.5).fill({ color: COLORS.outline, alpha: 0.15 });
  // A long fitted red dress, slim, flaring a little at the hem.
  c.rect(-3, -5, 6, 9).fill(COLORS.outline);
  c.rect(-2, -5, 4, 9).fill(COLORS.red);
  c.rect(-4, 3, 8, 2).fill(COLORS.outline);
  c.rect(-3, 3, 6, 2).fill(COLORS.red);
  // A long neck with a white choker.
  c.rect(-1, -7, 2, 2).fill(PAL.fair);
  c.rect(-1, -6, 2, 1).fill(COLORS.white);
  // Head: a fair face, a hazel eye, brunette curls falling long down her back.
  c.rect(-3, -12, 6, 2).fill(PAL.curls);
  c.rect(-2, -10, 4, 3).fill(PAL.fair);
  c.rect(1, -9, 1, 1).fill(PAL.hazel);
  c.rect(-4, -11, 2, 8).fill(PAL.curls);
  c.rect(-5, -10, 1, 2).fill(PAL.curls);
  c.rect(-5, -7, 1, 2).fill(PAL.curls);
  c.rect(-4, -3, 1, 1).fill(PAL.curls);
  c.rect(-4, -9, 1, 1).fill(PAL.curlsLight);
  c.rect(-3, -6, 1, 1).fill(PAL.curlsLight);
  c.rect(2, -11, 1, 2).fill(PAL.curls);
  return c;
}

/** A cat curled up asleep, facing right, its tail wrapped round the front. */
function catContext(fur: number, stripe: number): GraphicsContext {
  const c = new GraphicsContext();
  c.ellipse(0, 2, 5, 1).fill({ color: COLORS.outline, alpha: 0.25 });
  c.rect(-4, -1, 8, 3).fill(fur);
  c.rect(-3, -2, 6, 1).fill(fur);
  c.rect(-2, -2, 1, 2).fill(stripe);
  c.rect(0, -2, 1, 2).fill(stripe);
  c.rect(2, -3, 3, 3).fill(fur);
  c.rect(2, -4, 1, 1).fill(fur);
  c.rect(4, -4, 1, 1).fill(fur);
  c.rect(3, -2, 1, 1).fill(stripe);
  c.rect(-4, 1, 7, 1).fill(stripe);
  return c;
}

function pine(c: GraphicsContext, x: number, y: number, h: number): void {
  const w = Math.round(h / 3);
  c.poly([x, y - h, x + w, y, x - w, y]).fill(PAL.nightPine);
}

/** The night: sky, stars, a moon, snowy ground, pines, and the cabin with its lit window. */
function nightContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.rect(-FAR, -FAR, FAR * 2, FAR * 2).fill(PAL.night);
  const stars = [
    [-38, -34], [-20, -38], [-8, -28], [6, -36], [30, -32], [40, -22], [-30, -20], [16, -26],
    [-60, -30], [60, -36], [-80, -14], [76, -24], [-50, -60], [50, -58], [0, -56], [-90, -44],
  ];
  for (const [x, y] of stars) c.rect(x, y, 1, 1).fill(PAL.star);
  c.circle(-26, -26, 4).fill(PAL.star);
  c.circle(-24, -27, 3).fill(PAL.night);
  // Pines on the far side of the field.
  for (const [x, h] of [[-70, 20], [-56, 14], [-34, 12], [52, 16], [66, 22], [-100, 18], [90, 14]]) pine(c, x, 14, h);
  c.rect(-FAR, 14, FAR * 2, FAR).fill(PAL.nightSnow);
  // The cabin: log walls, a snowy roof, a chimney, a door, and a lit window.
  c.rect(30, -18, 4, 8).fill(PAL.stone);
  c.rect(10, -4, 28, 18).fill(PAL.log);
  for (let y = -1; y < 14; y += 3) c.rect(10, y, 28, 1).fill(PAL.logDark);
  c.poly([5, -3, 24, -17, 43, -3]).fill(COLORS.drift);
  c.poly([8, -3, 24, -14, 40, -3]).fill(PAL.roof);
  c.circle(18, 4, 9).fill({ color: PAL.glow, alpha: 0.18 });
  c.rect(14, 1, 8, 7).fill(PAL.logDark);
  c.rect(15, 2, 6, 5).fill(PAL.lit);
  c.rect(15, 4, 6, 1).fill(PAL.logDark);
  c.rect(17, 2, 1, 5).fill(PAL.logDark);
  c.rect(26, 4, 7, 10).fill(PAL.door);
  c.rect(31, 9, 1, 1).fill(COLORS.gold);
  c.ellipse(18, 16, 8, 2).fill({ color: PAL.lit, alpha: 0.3 });
  return c;
}

/** The room: a log wall, a window on the snow, a stone fireplace, a rug, and a couch. */
function roomContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.rect(-FAR, -FAR, FAR * 2, FAR * 2).fill(PAL.log);
  for (let y = -250; y < 18; y += 5) c.rect(-250, y, 500, 1).fill(PAL.logDark);
  c.rect(-FAR, 18, FAR * 2, FAR).fill(PAL.floor);
  c.rect(-FAR, 18, FAR * 2, 1).fill(PAL.floorEdge);
  // A window on the snowy night, above the couch.
  c.rect(17, -27, 18, 14).fill(PAL.logDark);
  c.rect(18, -26, 16, 12).fill(PAL.night);
  c.rect(18, -16, 16, 2).fill(PAL.nightSnow);
  for (const [x, y] of [[20, -24], [25, -21], [30, -25], [22, -18], [32, -19]]) c.rect(x, y, 1, 1).fill(COLORS.white);
  c.rect(25, -26, 1, 12).fill(PAL.logDark);
  // The fireplace: a stone chimney breast, a mantel, and a dark hearth with logs.
  c.rect(-36, -FAR, 20, FAR + 18).fill(PAL.stone);
  c.rect(-40, -12, 28, 30).fill(PAL.stone);
  for (const [x, y] of [[-38, -8], [-30, -4], [-22, -9], [-16, -2], [-36, 6], [-30, -20], [-22, -30], [-28, -40]]) {
    c.rect(x, y, 3, 1).fill(PAL.stoneDark);
  }
  c.rect(-42, -14, 32, 3).fill(PAL.logDark);
  c.rect(-34, 1, 16, 17).fill(PAL.hearth);
  c.rect(-31, 15, 10, 2).fill(PAL.logDark);
  // The rug by the fire.
  c.ellipse(-20, 28, 18, 4).fill(PAL.rug);
  c.ellipse(-20, 28, 14, 2.5).fill(PAL.rugInner);
  // The couch.
  c.rect(8, 4, 34, 12).fill(PAL.couch);
  c.rect(6, 14, 38, 6).fill(PAL.couchDark);
  c.rect(4, 8, 5, 12).fill(PAL.couch);
  c.rect(41, 8, 5, 12).fill(PAL.couch);
  c.rect(6, 20, 2, 2).fill(PAL.logDark);
  c.rect(42, 20, 2, 2).fill(PAL.logDark);
  return c;
}

/** One frame of the fire: flames that lean `lean` units and stand `tall` units. */
function flameContext(lean: number, tall: number): GraphicsContext {
  const c = new GraphicsContext();
  c.poly([-32, 15, -26 + lean, 15 - tall, -20, 15]).fill(PAL.flame);
  c.poly([-30, 15, -29 - lean, 15 - tall + 4, -27, 15]).fill(PAL.flame);
  c.poly([-28, 15, -26 + lean, 15 - tall + 5, -24, 15]).fill(PAL.flameCore);
  return c;
}

/** The two of them under one blanket. */
function blanketContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.rect(11, 8, 28, 9).fill(PAL.blanket);
  for (let x = 13; x < 39; x += 5) c.rect(x, 8, 1, 9).fill(PAL.blanketLine);
  c.rect(11, 11, 28, 1).fill(PAL.blanketLine);
  c.rect(11, 15, 28, 1).fill(PAL.blanketLine);
  return c;
}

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

const FLAKES = 40;

/** Starts the cabin cutscene in a new canvas inside `host`. */
export async function startCutscene(host: HTMLElement, options: CutsceneOptions): Promise<Cutscene | null> {
  const { signal, onDone } = options;
  const app = new Application();
  let viewW = SCENE_BOX * 2;
  let viewH = SCENE_BOX * 4;
  await app.init({
    width: viewW,
    height: viewH,
    resolution: 1,
    autoDensity: false,
    antialias: false,
    roundPixels: true,
    background: PAL.black,
    autoStart: false,
    preference: 'webgl',
  });
  if (signal.aborted) {
    app.destroy({ removeView: true }, { children: true });
    return null;
  }

  // Drawings, built once.
  const ctx = {
    night: nightContext(),
    room: roomContext(),
    her: playerContext(),
    emily: emilyContext(),
    ricky: catContext(PAL.ricky, PAL.rickyStripe),
    blue: catContext(PAL.blue, PAL.blueStripe),
    blanket: blanketContext(),
    flames: [flameContext(0, 12), flameContext(-1, 14), flameContext(1, 11)],
    glow: new GraphicsContext().circle(-26, 10, 30).fill({ color: PAL.glow, alpha: 0.14 }),
    flake: new GraphicsContext().rect(0, 0, 1, 1).fill(COLORS.white),
    veil: new GraphicsContext().rect(-FAR, -FAR, FAR * 2, FAR * 2).fill(PAL.black),
  };

  const root = new Container();
  app.stage.addChild(root);

  // Outside: the night, the two of them walking, and the snow.
  const outside = root.addChild(new Container());
  outside.addChild(new Graphics(ctx.night));
  const walkEmily = outside.addChild(new Graphics(ctx.emily));
  const walkHer = outside.addChild(new Graphics(ctx.her));
  const flakes: Graphics[] = [];
  for (let i = 0; i < FLAKES; i++) flakes.push(outside.addChild(new Graphics(ctx.flake)));

  // Inside: the room, the fire, the cats on the rug, and the two of them on the couch.
  const inside = root.addChild(new Container({ visible: false }));
  inside.addChild(new Graphics(ctx.room));
  const fire = inside.addChild(new Graphics(ctx.flames[0]));
  const glow = inside.addChild(new Graphics(ctx.glow));
  const ricky = inside.addChild(new Graphics(ctx.ricky));
  ricky.position.set(-27, 27);
  const blue = inside.addChild(new Graphics(ctx.blue));
  blue.position.set(-14, 29);
  blue.scale.x = -1;
  const sitEmily = inside.addChild(new Graphics(ctx.emily));
  sitEmily.position.set(21, 5);
  const sitHer = inside.addChild(new Graphics(ctx.her));
  sitHer.position.set(29, 5);
  sitHer.scale.x = -1;
  inside.addChild(new Graphics(ctx.blanket));

  const veil = root.addChild(new Graphics(ctx.veil));

  const canvas = app.canvas;
  canvas.classList.add('game-canvas');
  host.appendChild(canvas);

  // Half the view in scene units, for the snow.
  let halfW = SCENE_BOX / 2;
  let halfH = SCENE_BOX / 2;
  let elapsed = 0;

  function draw(): void {
    const t = elapsed;
    const out = t < BEATS.inside;
    outside.visible = out;
    inside.visible = !out;
    if (out) {
      const p = Math.min(1, t / BEATS.walkEnd);
      const x = Math.round(-52 + 67 * p);
      const step = p < 1 ? Math.floor(t / 180) % 2 : 0;
      walkEmily.position.set(x, 9 - step);
      walkHer.position.set(x + 9, 9 - (p < 1 ? 1 - step : 0));
      const w = halfW * 2;
      const h = halfH * 2;
      for (let i = 0; i < FLAKES; i++) {
        const fall = 6 + noise(i + 0.5) * 8;
        const fx = Math.round(-halfW + noise(i) * w + Math.sin(t / 700 + i) * 1.5);
        const fy = Math.round(-halfH + ((noise(i + 0.25) * h + (t / 1000) * fall) % h));
        flakes[i].position.set(fx, fy);
      }
    } else {
      const n = Math.floor(t / 110);
      fire.context = ctx.flames[Math.floor(noise(n) * ctx.flames.length)];
      glow.alpha = 0.7 + 0.3 * noise(n + 0.5);
    }
    veil.alpha = veilAt(t);
    app.render();
  }

  let fitted = '';
  function layout(): void {
    const cssW = host.clientWidth;
    const cssH = host.clientHeight;
    const fit = fitView(cssW, cssH, window.devicePixelRatio);
    if (fit.width === 0 || fit.height === 0) return;
    let { width, height, pixels, scale, left, top } = fit;
    // A whole-number zoom keeps every scene unit on whole view pixels.
    let zoom = Math.max(1, Math.floor(Math.min(width, height) / SCENE_BOX));
    let centreX = 0;
    if (height > width && width < zoom * ROOM_WIDTH) {
      // Portrait: the whole width of the room, from the mantel to the arm of the couch, on
      // whole device pixels per scene unit. Floor fills the screen below.
      const ratio = pixels / scale;
      const devW = Math.round(cssW * ratio);
      const devH = Math.round(cssH * ratio);
      const unit = Math.max(1, Math.floor(devW / ROOM_WIDTH));
      pixels = Math.min(pixels, unit);
      while (unit % pixels !== 0) pixels--;
      zoom = unit / pixels;
      width = Math.ceil(devW / pixels);
      height = Math.ceil(devH / pixels);
      scale = pixels / ratio;
      left = Math.floor((devW - width * pixels) / 2) / ratio;
      top = Math.floor((devH - height * pixels) / 2) / ratio;
      centreX = ROOM_CENTRE_X;
    }
    const key = [width, height, scale, left, top].join();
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
    root.scale.x = zoom;
    root.scale.y = zoom;
    root.position.set(Math.floor(viewW / 2) - centreX * zoom, Math.floor(viewH / 2));
    halfW = Math.ceil(viewW / 2 / zoom) + 1 + centreX;
    halfH = Math.ceil(viewH / 2 / zoom) + 1;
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
      for (const c of Object.values(ctx)) {
        if (Array.isArray(c)) for (const f of c) f.destroy();
        else c.destroy();
      }
    },
  };
}
