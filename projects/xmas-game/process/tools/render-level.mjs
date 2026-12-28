// Renders the map of a level to a PNG picture, for Emily to judge before it is built.
//
//   node process/tools/render-level.mjs forest   writes process/levels/forest.png
//   node process/tools/render-level.mjs          writes every level of the index
//
// The picture is 1200 by 1200 pixels, one pixel a unit, with a legend strip below.
// It is a map, not game art: flat colors, each part as its base in a dark tone and
// its rise as a lighter block above the base, obstacles as small marks by kind.
// Open ground that she cannot reach from her arrival is tinted red.
//
// No dependency: the PNG is written with node:zlib.
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const ROOT = new URL('../../', import.meta.url);
const L = await import(new URL('src/game/levels/level.ts', ROOT).href);
const { LEVELS } = await import(new URL('src/game/levels/index.ts', ROOT).href);

const SIZE = L.LEVEL_SIZE;
/** The size of one phone screen, in units, and her radius. */
const SCREEN_W = 180;
const SCREEN_H = 390;
const HER_RADIUS = 5;

// ---- Colors -------------------------------------------------------------------

const TITLES = { forest: 'WINTER FOREST', lake: 'FROZEN LAKE', dresden: 'DRESDEN OLD TOWN', sandyHook: 'SANDY HOOK', suburb: 'NEW JERSEY SUBURB' };

const GROUND = {
  snow: 0xeef3f6,
  path: 0xd6cdbd,
  road: 0x5a5d63,
  square: 0xcfc6b8,
  ice: 0xcde6f6,
  wood: 0x9a6a3e,
  stone: 0x8e959c,
  grass: 0x9fbf7f,
  parking: 0x7a7d82,
  water: 0x5f9bd0,
  shallow: 0xa6d3dc,
  sand: 0xe6d3a3,
  cobble: 0xa8a092,
  sidewalk: 0xbcb9b3,
  tram: 0xe4e2dc,
  thinIce: 0x8aa6b8,
  lawn: 0x8fa68a,
  lushLawn: 0x7db36a,
  tiredLawn: 0xa8ab6c,
  patchyLawn: 0xa3a068,
  deadLawn: 0xb39c78,
  driveway: 0xb0aca3,
  garden: 0x6d5441,
  pavement: 0xb9b6af,
  field: 0xdcd8c8,
};

const COBBLE_DOT = 0x6f685d;
const CRACK = 0x4f6676;
const RAIL = 0x2c2f35;
const STALL_RED = 0xc8383a;
const STALL_WHITE = 0xf6f2ea;

/** The color of a ground kind at a pixel: a flat color, with the regular pattern of cobble and thin ice. */
function groundPixel(kind, x, y) {
  if (kind === 'cobble' && x % 6 === 2 && y % 6 === 2) return COBBLE_DOT;
  if (kind === 'cobble' && x % 6 === 5 && y % 6 === 5) return COBBLE_DOT;
  if (kind === 'thinIce') {
    const u = (x + (Math.floor(y / 40) % 2) * 20) % 40;
    const v = y % 40;
    if ((u >= 6 && u <= 18 && v === Math.round(10 + (u - 6) * 0.6)) || (u >= 18 && u <= 26 && v === Math.round(17 - (u - 18) * 0.8))) return CRACK;
  }
  return GROUND[kind];
}

/** Each part kind: the dark tone of its base and the light tone of its rise. */
const PARTS = {
  kreuzkirche: [0x7e7466, 0xd8ccb2],
  pavilion: [0x5f6a5a, 0xb9c8b0],
  water: [0x5f9bd0, 0x5f9bd0],
  cabin: [0x5b3a22, 0x9a6a44],
  woodpile: [0x6b4a2a, 0xb3865a],
  log: [0x4f3a26, 0x8d7050],
  iceHut: [0x7a3b2e, 0xc06a55],
  boat: [0x5b4632, 0x9a7c5c],
  stall: [0x7a2f2f, 0xd06a5a],
  pyramid: [0x6a4a1f, 0xd4ab52],
  townHouse: [0x6c5f55, 0xc0b09e],
  shop: [0x555a6b, 0xa2a8c0],
  fence: [0x6d5a45, 0xa89275],
  gate: [0x6d5a45, 0xa89275],
  decor: [0x9a1b27, 0xd0262b],
  swingSet: [0x4f5f6f, 0x95a9bc],
  bench: [0x5a4632, 0x977a5c],
  frauenkirche: [0x8a7f6c, 0xe0d4b8],
  semperoper: [0x7a6f5f, 0xd0c2a8],
  zwingerGate: [0x7d6a4a, 0xd8c084],
  zwingerWall: [0x6f6455, 0xbcae94],
  colonial: [0x6a5a50, 0xbea994],
  ranch: [0x6e6654, 0xb8ae90],
  grocery: [0x4f5866, 0xa0acbc],
  gasShop: [0x5c5c5c, 0xa8a8a8],
  gasPump: [0x7a2e2e, 0xc85656],
  gasRoof: [0x8a8a8a, 0xcfcfcf],
  lighthouse: [0x8a8f96, 0xf2f0ea],
  officersHouse: [0x8a6f45, 0xd8bd86],
  battery: [0x6d6f6c, 0xb0b1aa],
};

/** What each obstacle kind is in each biome, and its color. */
const OBSTACLES = {
  forest: { tall: ['TREE', 0x2f6b3a], low: ['BOULDER', 0x80868d], branch: ['BRANCH', 0x8a5a2b] },
  lake: { tall: ['TREE', 0x2f6b3a], low: ['BOULDER', 0x80868d], branch: ['BRANCH', 0x8a5a2b] },
  dresden: { tall: ['LAMPPOST', 0x34343e], low: ['FOUNTAIN', 0x7f9bb0], branch: ['MARKET CRATE', 0xa07040] },
  sandyHook: { tall: ['NEEDLE TREE', 0x2b5a45], low: ['ROCK', 0x80868d], branch: ['DRIFTWOOD', 0x9a8a76] },
  suburb: { tall: ['PARKED CAR', 0x9a3030], low: ['MAILBOX', 0x3e5a8a], branch: ['TRASH BAG', 0x2b2b2b] },
};
/** Obstacles with a look of their own, in any biome. */
const LOOKS = {
  tree: ['TREE', 0x2f6b3a],
  trafficLight: ['TRAFFIC LIGHT', 0xd9a520],
};

const INK = 0x1e2328;
const ARRIVE = 0xe0337a;
const PORTAL = 0x7b2ff7;
const UNREACHED = 0xff2a2a;
const LEGEND_BG = 0xf7f4ee;
const CENTRE_LINE = 0xf2e7a0;

// ---- Drawing -------------------------------------------------------------------

function canvas(width, height, color) {
  const data = new Uint8Array(width * height * 3);
  for (let i = 0; i < data.length; i += 3) {
    data[i] = color >> 16;
    data[i + 1] = (color >> 8) & 0xff;
    data[i + 2] = color & 0xff;
  }
  return { width, height, data };
}

/** Paints one pixel, blended by `alpha`. A pixel outside the picture is left out. */
function paint(c, x, y, color, alpha = 1) {
  x = Math.floor(x);
  y = Math.floor(y);
  if (x < 0 || y < 0 || x >= c.width || y >= c.height) return;
  const i = (y * c.width + x) * 3;
  const rgb = [color >> 16, (color >> 8) & 0xff, color & 0xff];
  for (let k = 0; k < 3; k++) c.data[i + k] = Math.round(c.data[i + k] * (1 - alpha) + rgb[k] * alpha);
}

function fillRect(c, left, top, right, bottom, color, alpha = 1) {
  for (let y = Math.round(top); y < Math.round(bottom); y++) {
    for (let x = Math.round(left); x < Math.round(right); x++) paint(c, x, y, color, alpha);
  }
}

function strokeRect(c, left, top, right, bottom, color, t = 2) {
  fillRect(c, left, top, right, top + t, color);
  fillRect(c, left, bottom - t, right, bottom, color);
  fillRect(c, left, top, left + t, bottom, color);
  fillRect(c, right - t, top, right, bottom, color);
}

function disc(c, x, y, r, color, alpha = 1) {
  for (let py = Math.floor(y - r); py <= Math.ceil(y + r); py++) {
    for (let px = Math.floor(x - r); px <= Math.ceil(x + r); px++) {
      const dx = px + 0.5 - x;
      const dy = py + 0.5 - y;
      if (dx * dx + dy * dy <= r * r) paint(c, px, py, color, alpha);
    }
  }
}

function ring(c, x, y, r, t, color, dashed = false) {
  for (let py = Math.floor(y - r - t); py <= Math.ceil(y + r + t); py++) {
    for (let px = Math.floor(x - r - t); px <= Math.ceil(x + r + t); px++) {
      const dx = px + 0.5 - x;
      const dy = py + 0.5 - y;
      const d = Math.hypot(dx, dy);
      if (Math.abs(d - r) > t / 2) continue;
      if (dashed && Math.floor(((Math.atan2(dy, dx) + Math.PI) * r) / 8) % 2 === 1) continue;
      paint(c, px, py, color);
    }
  }
}

/** Paints a shape of the level, round the wrap: a shape never runs through an edge, so its box is enough. */
function fillShape(c, shape, kind) {
  const [l, t, r, b] = L.shapeBounds(shape);
  for (let y = Math.max(0, Math.floor(t)); y < Math.min(SIZE, Math.ceil(b)); y++) {
    for (let x = Math.max(0, Math.floor(l)); x < Math.min(SIZE, Math.ceil(r)); x++) {
      if (L.inShape(shape, x + 0.5, y + 0.5)) paint(c, x, y, groundPixel(kind, x, y));
    }
  }
}

/** Blue edge of snow on the ice, as in the game. */
const SNOW_EDGE = 0x88adce;

/** The snow of a lake as one union: every shape grown by 1 in the edge color, then every shape in snow on top, so one edge runs round the union. */
function snowUnion(c, shapes) {
  for (const shape of shapes) {
    const [l, t, r, b] = L.shapeBounds(shape);
    for (let y = Math.max(0, Math.floor(t) - 1); y < Math.min(SIZE, Math.ceil(b) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x < Math.min(SIZE, Math.ceil(r) + 1); x++) {
        if (L.shapeDistance(shape, x + 0.5, y + 0.5) <= 1) paint(c, x, y, SNOW_EDGE);
      }
    }
  }
  for (const shape of shapes) fillShape(c, shape, 'snow');
}

/** A part: its rise as a light block above its base, then its base in the dark tone. A roof is half see-through. */
function drawPart(c, p) {
  const [dark, light] = PARTS[p.kind] ?? [0x444444, 0x999999];
  const alpha = p.solid ? 1 : 0.5;
  const left = p.x - p.halfW;
  const right = p.x + p.halfW;
  const top = p.y - p.halfH;
  const bottom = p.y + p.halfH;
  if (p.rise > 0) {
    fillRect(c, left, top - p.rise, right, top, light, alpha);
    if (p.kind === 'stall') {
      for (let x = Math.round(left); x < Math.round(right); x += 4) {
        const white = ((x - Math.round(left)) / 4) % 2 === 1;
        fillRect(c, x, top - p.rise, Math.min(x + 4, right), top, white ? STALL_WHITE : STALL_RED, alpha);
      }
    }
    strokeRect(c, left, top - p.rise, right, top, dark, 1);
  }
  fillRect(c, left, top, right, bottom, dark, alpha);
}

/** The mark of an obstacle: a tall solid is a disc with a spike above, a low solid a ringed disc, a branch a small disc. */
function drawObstacle(c, kind, x, y, r, color) {
  if (kind === 'tall') {
    for (let k = 0; k < 9; k++) fillRect(c, x - (k * r) / 9, y - r - 9 + k, x + (k * r) / 9 + 1, y - r - 8 + k, color);
    disc(c, x, y, r, color);
  } else if (kind === 'low') {
    disc(c, x, y, r, INK);
    disc(c, x, y, r - 1.5, color);
  } else {
    disc(c, x, y, r, color);
  }
}

function drawArrive(c, x, y) {
  ring(c, x, y, L.ARRIVAL_CLEAR, 2, ARRIVE, true);
  disc(c, x, y, 11, INK);
  disc(c, x, y, 9, ARRIVE);
  disc(c, x, y, 4, 0xffffff);
}

function drawPortal(c, x, y) {
  ring(c, x, y, 16, 3, PORTAL);
  for (let dy = -10; dy <= 10; dy++) {
    const w = 10 - Math.abs(dy);
    fillRect(c, x - w, y + dy, x + w + 1, y + dy + 1, PORTAL);
  }
  disc(c, x, y, 3, 0xffffff);
}

// ---- A bitmap font of 3 by 5 -------------------------------------------------------

const GLYPHS = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
  Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111',
  2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110',
  6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
  ' ': '000000000000000', ':': '000010000010000', '-': '000000111000000', '(': '001010010010001',
  ')': '100010010010100', ',': '000000000010100', '.': '000000000000010', '/': '001001010100100',
  '%': '101001010100101', '=': '000111000111000',
};

/** Writes text in capitals, each font pixel `scale` picture pixels. Returns the x after the text. */
function text(c, x, y, s, color = INK, scale = 3) {
  for (const ch of s.toUpperCase()) {
    const g = GLYPHS[ch] ?? GLYPHS[' '];
    for (let k = 0; k < 15; k++) {
      if (g[k] === '1') fillRect(c, x + (k % 3) * scale, y + Math.floor(k / 3) * scale, x + (k % 3) * scale + scale, y + Math.floor(k / 3) * scale + scale, color);
    }
    x += 4 * scale;
  }
  return x;
}

/** 'zwingerGate' as 'ZWINGER GATE'. */
function label(kind) {
  return kind.replace(/([A-Z])/g, ' $1').toUpperCase();
}

/** The name written beside each group of parts of these kinds. */
const NAMES = {
  frauenkirche: 'FRAUENKIRCHE',
  kreuzkirche: 'KREUZKIRCHE',
  semperoper: 'SEMPEROPER',
  zwingerGate: 'CROWN GATE',
  grocery: 'GROCERY',
  gasShop: 'GAS STATION',
  cabin: 'CABIN',
  boat: 'BOAT',
  lighthouse: 'LIGHTHOUSE',
  officersHouse: 'OFFICERS ROW',
  battery: 'BATTERY',
};

/** Writes each name on a light plate above a connected group of parts of its kind (parts that touch). */
function drawNames(c, parts) {
  for (const [kind, name] of Object.entries(NAMES)) {
    const rest = parts.filter((p) => p.kind === kind);
    while (rest.length > 0) {
      const group = [rest.pop()];
      for (let k = 0; k < group.length; k++) {
        for (let i = rest.length - 1; i >= 0; i--) {
          // The two parts of a gate stand a passage apart, so near counts as one group.
          if (L.partGap(group[k], rest[i]) <= 40) group.push(...rest.splice(i, 1));
        }
      }
      const left = Math.min(...group.map((p) => p.x - p.halfW));
      const right = Math.max(...group.map((p) => p.x + p.halfW));
      const top = Math.min(...group.map((p) => p.y - p.halfH - p.rise));
      const w = name.length * 8 + 6;
      const x = Math.max(2, Math.min(SIZE - w - 2, (left + right) / 2 - w / 2));
      const y = Math.max(2, top - 16);
      fillRect(c, x, y, x + w, y + 14, 0xf7f4ee, 0.92);
      strokeRect(c, x, y, x + w, y + 14, INK, 1);
      text(c, x + 3, y + 2, name, INK, 2);
    }
  }
}

/** Calls fn(x, y, nx, ny, d) every step units along a path, at each of its copies round the wrap: d is the distance along it, (nx, ny) the unit normal. */
function walk(points, step, fn) {
  let d = 0;
  for (let i = 0; i + 1 < points.length; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    if (len === 0) continue;
    for (let t = 0; t < len; t += step, d += step) {
      for (const ox of [-SIZE, 0, SIZE]) {
        for (const oy of [-SIZE, 0, SIZE]) {
          fn(ax + ((bx - ax) * t) / len + ox, ay + ((by - ay) * t) / len + oy, -(by - ay) / len, (bx - ax) / len, d);
        }
      }
    }
  }
}

// ---- The map -------------------------------------------------------------------------

const LEGEND_ROW = 30;
const LEGEND_COLS = 4;

function render(level) {
  const e = L.expandLevel(level);
  const reach = L.floodReach(e);
  const names = OBSTACLES[e.biome];

  // Legend entries: [draw(c, x, y), label], only for what the map uses.
  const entries = [];
  const groundKinds = [e.base, ...new Set(e.ground.map((g) => g.kind))].filter((k, i, a) => a.indexOf(k) === i);
  for (const k of groundKinds) {
    entries.push([
      (c, x, y) => {
        for (let py = 0; py < 18; py++) for (let px = 0; px < 22; px++) paint(c, x + px, y + py, groundPixel(k, px, py));
        if (k === 'tram') for (const ry of [5, 12]) fillRect(c, x, y + ry, x + 22, y + ry + 1, RAIL);
        strokeRect(c, x, y, x + 22, y + 18, INK, 1);
      },
      label(k) + ' (GROUND)',
    ]);
  }
  const partKinds = [...new Set(e.parts.map((p) => p.kind))];
  for (const k of partKinds) {
    const [dark, light] = PARTS[k] ?? [0x444444, 0x999999];
    const flat = e.parts.find((p) => p.kind === k).rise === 0;
    entries.push([
      (c, x, y) => {
        if (!flat) fillRect(c, x, y, x + 22, y + 8, light);
        fillRect(c, x, flat ? y : y + 8, x + 22, y + 18, dark);
      },
      label(k) + (flat ? ' (FLAT, BLOCKS)' : ''),
    ]);
  }
  for (const k of ['tall', 'low', 'branch']) {
    if (!e.obstacles.some((o) => o.kind === k && !o.look)) continue;
    entries.push([(c, x, y) => drawObstacle(c, k, x + 11, y + 12, L.OBSTACLE_RADIUS[k], names[k][1]), `${names[k][0]} (${k.toUpperCase()})`]);
  }
  for (const [look, [name, color]] of Object.entries(LOOKS)) {
    const one = e.obstacles.find((o) => o.look === look);
    if (one) entries.push([(c, x, y) => drawObstacle(c, one.kind, x + 11, y + 12, one.radius, color), `${name} (${one.kind.toUpperCase()})`]);
  }
  const thin = L.thinIceShare(e);
  if (e.roads.length > 0) entries.push([(c, x, y) => (fillRect(c, x, y + 4, x + 22, y + 14, GROUND.road), fillRect(c, x + 2, y + 8, x + 20, y + 10, CENTRE_LINE)), 'ROAD FOR CARS']);
  entries.push([(c, x, y) => (disc(c, x + 11, y + 9, 11, INK), disc(c, x + 11, y + 9, 9, ARRIVE), disc(c, x + 11, y + 9, 4, 0xffffff)), 'ARRIVAL (RING: 70 CLEAR)']);
  entries.push([(c, x, y) => drawPortal(c, x + 13, y + 9), 'PORTAL']);
  entries.push([(c, x, y) => strokeRect(c, x, y, x + 12, y + 20, INK, 2), 'ONE SCREEN 180 X 390']);
  entries.push([(c, x, y) => fillRect(c, x, y, x + 22, y + 18, UNREACHED, 0.4), 'OPEN BUT UNREACHED']);

  const rows = Math.ceil(entries.length / LEGEND_COLS);
  const legendTop = SIZE;
  const height = SIZE + 56 + rows * LEGEND_ROW + 12;
  const c = canvas(SIZE, height, GROUND[e.base]);

  // Ground, in order. Tram ground is two thin rails along the line, not a band.
  let snowDone = false;
  for (const g of e.ground) {
    if (g.kind === 'snow' && e.base === 'thinIce') {
      if (!snowDone) snowUnion(c, e.ground.filter((a) => a.kind === 'snow').map((a) => a.shape));
      snowDone = true;
    } else if (g.kind === 'tram') {
      if (g.shape.type !== 'line') continue;
      const off = Math.min(g.shape.width / 2, 4);
      walk(g.shape.points, 1, (x, y, nx, ny) => {
        for (const side of [-1, 1]) disc(c, x + nx * side * off, y + ny * side * off, 0.9, RAIL);
      });
    } else fillShape(c, g.shape, g.kind);
  }
  // Centre lines of the roads, dashed.
  for (const r of e.roads) {
    walk(r.points, 1, (x, y, nx, ny, d) => {
      if (d % 24 < 12) fillRect(c, x - 1, y - 1, x + 1, y + 1, CENTRE_LINE);
    });
  }
  // Open cells that she cannot reach.
  let open = 0;
  let reached = 0;
  for (let k = 0; k < reach.open.length; k++) {
    if (!reach.open[k]) continue;
    open++;
    if (reach.reached[k]) {
      reached++;
      continue;
    }
    const i = k % reach.cols;
    const j = (k - i) / reach.cols;
    fillRect(c, i * L.FLOOD_CELL, j * L.FLOOD_CELL, (i + 1) * L.FLOOD_CELL, (j + 1) * L.FLOOD_CELL, UNREACHED, 0.4);
  }
  // Parts and obstacles, from the top of the map down, so that a lower one stands in front.
  const things = [
    ...e.parts.map((p) => ({ y: p.y + p.halfH, draw: () => drawPart(c, p) })),
    ...e.obstacles.map((o) => ({ y: o.y + o.radius, draw: () => drawObstacle(c, o.kind, o.x, o.y, o.radius, o.look ? LOOKS[o.look][1] : names[o.kind][1]) })),
  ].sort((a, b) => a.y - b.y);
  for (const t of things) t.draw();

  drawNames(c, e.parts);
  drawPortal(c, e.portal.x, e.portal.y);
  drawArrive(c, e.arrive.x, e.arrive.y);

  // One phone screen in the lower left corner, and her size beside it.
  const sl = 16;
  const st = SIZE - 16 - SCREEN_H;
  strokeRect(c, sl, st, sl + SCREEN_W, st + SCREEN_H, INK, 2);
  text(c, sl + 8, st + 8, 'ONE SCREEN', INK, 2);
  disc(c, sl + SCREEN_W + 14, st + 10, HER_RADIUS, ARRIVE);
  text(c, sl + SCREEN_W + 24, st + 5, 'HER', INK, 2);

  // The legend strip.
  fillRect(c, 0, legendTop, SIZE, height, LEGEND_BG);
  fillRect(c, 0, legendTop, SIZE, legendTop + 2, INK);
  const solid = e.parts.filter((p) => p.solid).reduce((a, p) => a + 4 * p.halfW * p.halfH, 0) / (SIZE * SIZE);
  const head = `${TITLES[e.biome] ?? e.biome}  -  1200 X 1200, 1 PIXEL = 1 UNIT  -  SOLID ${Math.round(solid * 100)}%  -  REACHED ${Math.round((100 * reached) / Math.max(open, 1))}% OF OPEN GROUND${thin > 0 ? `  -  THIN ICE ${Math.round(thin * 100)}% OF ICE` : ''}`;
  text(c, 14, legendTop + 16, head, INK, 2);
  entries.forEach(([draw, name], k) => {
    const x = 14 + (k % LEGEND_COLS) * (SIZE / LEGEND_COLS);
    const y = legendTop + 50 + Math.floor(k / LEGEND_COLS) * LEGEND_ROW;
    draw(c, x, y);
    text(c, x + 32, y + 2, name, INK, 2);
  });
  if (e.shortfalls.length > 0) console.warn(`${e.biome}: regions short of their count:`, e.shortfalls);
  return c;
}

// ---- PNG ---------------------------------------------------------------------------

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, sum]);
}

function png(c) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(c.width, 0);
  header.writeUInt32BE(c.height, 4);
  // 8 bits for each of red, green, and blue. No compression choice, no filter choice, no interlace.
  header.set([8, 2, 0, 0, 0], 8);
  const lines = Buffer.alloc((c.width * 3 + 1) * c.height);
  for (let y = 0; y < c.height; y++) lines.set(c.data.subarray(y * c.width * 3, (y + 1) * c.width * 3), y * (c.width * 3 + 1) + 1);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(lines)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const wanted = process.argv[2] ? [process.argv[2]] : Object.keys(LEVELS);
const out = new URL('process/levels/', ROOT);
mkdirSync(out, { recursive: true });
for (const biome of wanted) {
  const level = LEVELS[biome];
  if (!level) {
    console.error(`No level "${biome}" in src/game/levels/index.ts. Levels: ${Object.keys(LEVELS).join(', ')}`);
    process.exit(1);
  }
  const file = new URL(`${biome}.png`, out);
  writeFileSync(file, png(render(level)));
  console.log(`Wrote process/levels/${biome}.png`);
}
