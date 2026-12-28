// Pixi needs WebGL, which happy-dom lacks, so a stand-in records what the engine asks of it.
// A test file uses it with `vi.mock('pixi.js', () => import('./pixi-stub'))`.

interface DestroyOptions {
  children?: boolean;
}

export class Container {
  x = 0;
  y = 0;
  visible = true;
  alpha = 1;
  rotation = 0;
  zIndex = 0;
  tint = 0xffffff;
  blendMode = 'normal';
  scale = { x: 1, y: 1 };
  children: Container[] = [];
  position = {
    set: (x: number, y: number) => {
      this.x = x;
      this.y = y;
    },
  };
  constructor(options?: { visible?: boolean }) {
    if (options?.visible !== undefined) this.visible = options.visible;
  }
  addChild<T extends Container>(...children: T[]): T {
    this.children.push(...children);
    return children[0];
  }
  destroy(options?: DestroyOptions) {
    if (options?.children) for (const child of this.children) child.destroy(options);
    this.children = [];
  }
}

export class Graphics extends Container {
  context: GraphicsContext;
  owned: boolean;
  constructor(arg?: GraphicsContext | { context?: GraphicsContext; visible?: boolean }) {
    const options = arg instanceof GraphicsContext ? { context: arg } : (arg ?? {});
    super(options);
    this.owned = !options.context;
    this.context = options.context ?? new GraphicsContext();
  }
  /** As in Pixi, a destroyed graphic lets go of its context, and with options it does not free one of its own. */
  override destroy(options?: DestroyOptions) {
    if (this.owned && !options) this.context.destroy();
    (this as { context: GraphicsContext | null }).context = null;
    super.destroy(options);
  }
  clear() {
    return this;
  }
  rect() {
    return this;
  }
  circle() {
    return this;
  }
  arc() {
    return this;
  }
  poly() {
    return this;
  }
  ellipse() {
    return this;
  }
  moveTo() {
    return this;
  }
  lineTo() {
    return this;
  }
  fill() {
    return this;
  }
  stroke() {
    return this;
  }
}

export class Rectangle {
  constructor(
    public x = 0,
    public y = 0,
    public width = 0,
    public height = 0,
  ) {}
}

/** Every texture made over a buffer since the last reset. */
export const textures: Texture[] = [];

export class Texture {
  static EMPTY = new Texture();
  source: { scaleMode: string } = { scaleMode: 'linear' };
  constructor(options?: { source?: { scaleMode: string } }) {
    if (!options?.source) return;
    this.source = options.source;
    textures.push(this);
  }
  destroyed = false;
  destroy() {
    this.destroyed = true;
  }
}

export class Sprite extends Container {
  constructor(public texture = new Texture()) {
    super();
  }
}

export class TilingSprite extends Container {
  texture = new Texture();
  width: number;
  height: number;
  tilePosition = { x: 0, y: 0 };
  tileScale = {
    x: 1,
    y: 1,
    set: (x: number, y = x) => {
      this.tileScale.x = x;
      this.tileScale.y = y;
    },
  };
  constructor(options: { width?: number; height?: number } = {}) {
    super();
    this.width = options.width ?? 0;
    this.height = options.height ?? 0;
  }
}

/** A texture source over a buffer of texels; `updates` counts the uploads asked for. */
export class BufferImageSource {
  scaleMode: string;
  updates = 0;
  constructor(options: { scaleMode?: string }) {
    this.scaleMode = options.scaleMode ?? 'linear';
  }
  update() {
    this.updates++;
  }
}

/** Every context made since the last reset. */
export const contexts: GraphicsContext[] = [];

export class GraphicsContext {
  constructor() {
    contexts.push(this);
  }
  texture() {
    return this;
  }
  setFillStyle() {
    return this;
  }
  rect() {
    return this;
  }
  circle() {
    return this;
  }
  ellipse() {
    return this;
  }
  roundRect() {
    return this;
  }
  poly() {
    return this;
  }
  moveTo() {
    return this;
  }
  lineTo() {
    return this;
  }
  fill() {
    return this;
  }
  stroke() {
    return this;
  }
  destroyed = false;
  destroy() {
    this.destroyed = true;
  }
}

/** Every application made since the last reset. */
export const apps: Application[] = [];

export class Application {
  canvas = document.createElement('canvas');
  stage = new Container();
  renders = 0;
  resizes: [number, number][] = [];
  renderer = {
    generateTexture: () => new Texture(),
    resize: (w: number, h: number) => {
      this.resizes.push([w, h]);
      this.canvas.width = w;
      this.canvas.height = h;
    },
  };
  constructor() {
    apps.push(this);
  }
  async init(options: { width: number; height: number }) {
    this.canvas.width = options.width;
    this.canvas.height = options.height;
  }
  render() {
    this.renders++;
  }
  destroy(_renderer?: unknown, options?: DestroyOptions) {
    this.stage.destroy(options);
    this.canvas.remove();
  }
}

/** Forgets the applications and contexts of earlier tests. */
export function resetPixi(): void {
  apps.length = 0;
  contexts.length = 0;
  textures.length = 0;
}
