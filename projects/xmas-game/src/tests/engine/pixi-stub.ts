// Pixi needs WebGL, which happy-dom lacks, so a stand-in records what the engine asks of it.
// A test file uses it with `vi.mock('pixi.js', () => import('./pixi-stub'))`.

export class Container {
  x = 0;
  y = 0;
  visible = true;
  alpha = 1;
  rotation = 0;
  zIndex = 0;
  tint = 0xffffff;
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
  fill() {
    return this;
  }
  stroke() {
    return this;
  }
}

/** Every context made since the last reset. */
export const contexts: GraphicsContext[] = [];

export class GraphicsContext {
  constructor() {
    contexts.push(this);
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
  poly() {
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
  destroy() {
    this.canvas.remove();
  }
}

/** Forgets the applications and contexts of earlier tests. */
export function resetPixi(): void {
  apps.length = 0;
  contexts.length = 0;
}
