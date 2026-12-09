import { hurtPlayer } from './attacks';
import { ICE_CELL, LEVEL_SIZE, iceMap } from './levels/level';
import { levelOf, spotFree } from './terrain';
import * as T from './tuning';
import type { GameState, IceLayer } from './types';

// ---------------------------------------------------------------------------
// The thin ice of the frozen lake, as a layer of color codes. One code for each cell of 8
// units over one tile of the level (the level repeats, so a cell has one state in all its
// copies). The drawing gives each code a color and redraws the cells in `changed`.
// ---------------------------------------------------------------------------

/** Not ice: snow, wood, or water. */
export const ICE_CODE_NONE = 0;
/** Thick ice. It never breaks. */
export const ICE_CODE_THICK = 1;
/** Thin ice with its full health. */
export const ICE_CODE_THIN = 2;
/** Thin ice under 75% of its health: the first cracks. */
export const ICE_CODE_CRACK_1 = 3;
/** Under 50%. */
export const ICE_CODE_CRACK_2 = 4;
/** Under 25%. */
export const ICE_CODE_CRACK_3 = 5;
/** At 0 health: it falls apart `ICE_BREAK_SECONDS` later. */
export const ICE_CODE_FALLING = 6;
/** Broken: open water for the rest of the stage. */
export const ICE_CODE_BROKEN = 7;

/** Cells along one side of the layer. */
export const ICE_COLS = LEVEL_SIZE / ICE_CELL;
const CELLS = ICE_COLS * ICE_COLS;
/** How far past her radius a thin cell's centre may be and still drain. */
const DRAIN_REACH = 4;

/** The index of the cell that holds the point, read at the point modulo the level. */
export function iceCellAt(x: number, y: number): number {
  const wx = ((x % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE;
  const wy = ((y % LEVEL_SIZE) + LEVEL_SIZE) % LEVEL_SIZE;
  return Math.floor(wy / ICE_CELL) * ICE_COLS + Math.floor(wx / ICE_CELL);
}

/** The code of the cell at a point. 0 when the state has no ice layer. */
export function iceCodeAt(state: Pick<GameState, 'ice'>, x: number, y: number): number {
  const ice = state.ice;
  return ice === null ? ICE_CODE_NONE : ice.codes[iceCellAt(x, y)]!;
}

/** The ice map of the lake level, made once. */
let lakeMap: Uint8Array | null = null;

function makeLayer(state: GameState): IceLayer {
  lakeMap ??= iceMap(levelOf(state));
  // The codes 0, 1, and 2 of the map are the codes of the layer.
  return {
    codes: lakeMap.slice(),
    health: new Float32Array(CELLS).fill(T.ICE_HEALTH),
    breakCells: new Int32Array(CELLS),
    breakTimers: new Float32Array(CELLS),
    breaking: 0,
    changed: [],
  };
}

/** Sets the code of a cell and notes the change. */
function setCode(ice: IceLayer, cell: number, code: number): void {
  if (ice.codes[cell] === code) return;
  ice.codes[cell] = code;
  ice.changed.push(cell);
}

/** A thin cell at 0 health: it counts down, and falls apart when the time is out. */
function startBreak(ice: IceLayer, cell: number): void {
  ice.health[cell] = 0;
  setCode(ice, cell, ICE_CODE_FALLING);
  ice.breakCells[ice.breaking] = cell;
  ice.breakTimers[ice.breaking] = T.ICE_BREAK_SECONDS;
  ice.breaking++;
}

/** The code of a thin cell with this health. */
function crackCode(health: number): number {
  const share = health / T.ICE_HEALTH;
  if (share < 0.25) return ICE_CODE_CRACK_3;
  if (share < 0.5) return ICE_CODE_CRACK_2;
  if (share < 0.75) return ICE_CODE_CRACK_1;
  return ICE_CODE_THIN;
}

/** Every thin cell near her centre loses health. A cell at 0 starts to fall apart. */
function drain(state: GameState, ice: IceLayer, dt: number): void {
  const p = state.player;
  const reach = p.radius + DRAIN_REACH;
  const i0 = Math.floor((p.x - reach) / ICE_CELL);
  const i1 = Math.floor((p.x + reach) / ICE_CELL);
  const j0 = Math.floor((p.y - reach) / ICE_CELL);
  const j1 = Math.floor((p.y + reach) / ICE_CELL);
  for (let j = j0; j <= j1; j++) {
    const cy = (j + 0.5) * ICE_CELL - p.y;
    const row = (((j % ICE_COLS) + ICE_COLS) % ICE_COLS) * ICE_COLS;
    for (let i = i0; i <= i1; i++) {
      const cx = (i + 0.5) * ICE_CELL - p.x;
      if (cx * cx + cy * cy > reach * reach) continue;
      const cell = row + ((i % ICE_COLS) + ICE_COLS) % ICE_COLS;
      const code = ice.codes[cell]!;
      if (code < ICE_CODE_THIN || code > ICE_CODE_CRACK_3) continue;
      const health = ice.health[cell]! - T.ICE_DRAIN * dt;
      if (health <= 0) {
        startBreak(ice, cell);
      } else {
        ice.health[cell] = health;
        setCode(ice, cell, crackCode(health));
      }
    }
  }
}

/** The cells at 0 count down, and the ones whose time is out break. */
function countDown(ice: IceLayer, dt: number): void {
  let i = 0;
  while (i < ice.breaking) {
    const left = ice.breakTimers[i]! - dt;
    if (left > 0) {
      ice.breakTimers[i] = left;
      i++;
      continue;
    }
    setCode(ice, ice.breakCells[i]!, ICE_CODE_BROKEN);
    // Fill the gap with the last entry.
    ice.breaking--;
    ice.breakCells[i] = ice.breakCells[ice.breaking]!;
    ice.breakTimers[i] = ice.breakTimers[ice.breaking]!;
  }
}

/** She is in a hole: she loses health, and goes to the nearest free thick ice or snow. */
function fallIn(state: GameState, ice: IceLayer): void {
  const p = state.player;
  state.events.push({ type: 'fellThroughIce', x: p.x, y: p.y });
  hurtPlayer(state, T.ICE_FALL_DAMAGE, false);
  p.vx = 0;
  p.vy = 0;
  p.slideTimer = 0;
  state.protectionTimer = Math.max(state.protectionTimer, T.ICE_FALL_SAFE);
  const ox = p.x;
  const oy = p.y;
  for (let ring = 1; ring <= 80; ring++) {
    const d = ring * 4;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const x = ox + Math.cos(a) * d;
      const y = oy + Math.sin(a) * d;
      const code = ice.codes[iceCellAt(x, y)]!;
      if ((code === ICE_CODE_NONE || code === ICE_CODE_THICK) && spotFree(state, x, y, p.radius)) {
        p.x = x;
        p.y = y;
        return;
      }
    }
  }
  // No free spot near: the arrival spot of the level, at the copy nearest her.
  const arrive = levelOf(state).arrive;
  p.x = arrive.x + Math.round((ox - arrive.x) / LEVEL_SIZE) * LEVEL_SIZE;
  p.y = arrive.y + Math.round((oy - arrive.y) / LEVEL_SIZE) * LEVEL_SIZE;
}

/**
 * One step of the ice. It makes the layer when a stage on the lake starts and drops it when
 * the stage is over. On the lake the thin cells under her drain, the cells at 0 count down,
 * a snowman on a broken cell sinks, and she falls through a broken cell under her centre.
 * It allocates nothing, and reads only the cells near her.
 */
export function updateIce(state: GameState, dt: number): void {
  if (state.biome !== 'lake') {
    state.ice = null;
    return;
  }
  const ice = (state.ice ??= makeLayer(state));
  ice.changed.length = 0;
  const p = state.player;
  if (state.protectionTimer <= 0) drain(state, ice, dt);
  countDown(ice, dt);
  // A snowman does not drain the ice, and it sinks with the cell that breaks under it.
  const enemies = state.enemies;
  let alive = 0;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i]!;
    if (ice.codes[iceCellAt(e.x, e.y)] === ICE_CODE_BROKEN) {
      state.events.push({ type: 'enemySank', x: e.x, y: e.y });
    } else {
      enemies[alive++] = e;
    }
  }
  enemies.length = alive;
  // A dash flies over a hole, and ends on whole ground.
  if (p.dashTimer <= 0 && ice.codes[iceCellAt(p.x, p.y)] === ICE_CODE_BROKEN) fallIn(state, ice);
}
