import { MAP_HUNTERS } from './hunter-kinds';
import { LEVEL_SIZE } from './levels/level';
import { random } from './random';
import { levelOf, pushOut } from './terrain';
import * as T from './tuning';
import type { GameState, Shrine } from './types';

// The shrines: two places of each map where she can ask for a fight. The survival shrine gives a
// golden key, and the hunter of the battle shrine leaves a locked present.

/** The shrines of the level, at their designed spots. */
export function startShrines(state: GameState): void {
  const spots = levelOf(state).shrines;
  state.shrines = spots ? (['survival', 'battle'] as const).map((kind) => ({ id: state.nextId++, kind, ...spots[kind], radius: T.SHRINE_RADIUS, state: 'idle', time: 0, owed: 0 })) : [];
}

/** The survival shrine that holds her in now, or null. */
export function barrierOf(state: GameState): Shrine | null {
  return state.shrines.find((s) => s.kind === 'survival' && s.state === 'active') ?? null;
}

/** Nothing new starts once the boss is on its way. */
function closed(state: GameState): boolean {
  return state.boss !== null || state.portal !== null || state.stageTime >= T.STAGE_DURATION;
}

/** She can't leave the barrier: it holds her at its edge, also in a dash or a slide. */
function holdIn(state: GameState, s: Shrine): void {
  const { player } = state;
  const dx = player.x - s.x;
  const dy = player.y - s.y;
  const d = Math.hypot(dx, dy);
  const most = T.BARRIER_RADIUS - player.radius;
  if (d <= most) return;
  player.x = s.x + (dx / d) * most;
  player.y = s.y + (dy / d) * most;
  player.slideTimer = 0;
  player.vx = 0;
  player.vy = 0;
  pushOut(state, player, player.radius);
}

/** `spawnAt` brings in an ordinary enemy at a place. */
export function updateShrines(state: GameState, dt: number, spawnAt: (x: number, y: number) => void): void {
  const { player } = state;
  for (const s of state.shrines) {
    if (s.state === 'done') continue;
    if (s.state === 'idle') {
      // The level repeats: the shrine is the copy nearest to her.
      s.x += Math.round((player.x - s.x) / LEVEL_SIZE) * LEVEL_SIZE;
      s.y += Math.round((player.y - s.y) / LEVEL_SIZE) * LEVEL_SIZE;
      const near = (player.x - s.x) ** 2 + (player.y - s.y) ** 2 <= s.radius ** 2;
      s.time = near && !closed(state) ? s.time + dt : Math.max(0, s.time - dt * 2);
      if (s.time < T.SHRINE_WAKE) continue;
      // One hunter is announced at a time.
      if (s.kind === 'battle' && state.hunterComing) continue;
      s.state = 'active';
      s.time = 0;
      state.events.push({ type: 'shrineWoke', kind: s.kind, x: s.x, y: s.y });
      if (s.kind === 'battle') {
        const kinds = MAP_HUNTERS[state.biome];
        const kind = kinds[Math.floor(random(state) * kinds.length)]!;
        state.hunterComing = { kind, time: T.HUNTER_WARN, angle: random(state) * Math.PI * 2, elite: true };
        state.events.push({ type: 'hunterComing', kind, elite: true });
      }
      continue;
    }
    s.time += dt;
    if (s.kind === 'battle') continue;
    holdIn(state, s);
    // The enemies come through the barrier, from all sides, faster and faster.
    s.owed += dt * (T.SHRINE_SPAWN_RATE + (T.SHRINE_SPAWN_GROWTH * s.time) / T.SHRINE_SECONDS);
    while (s.owed >= 1) {
      s.owed--;
      const a = random(state) * Math.PI * 2;
      spawnAt(s.x + Math.cos(a) * T.BARRIER_RADIUS, s.y + Math.sin(a) * T.BARRIER_RADIUS);
    }
    if (s.time < T.SHRINE_SECONDS) continue;
    s.state = 'done';
    state.keys++;
    state.events.push({ type: 'keyFound', x: s.x, y: s.y });
  }
}

/** The hunter of the battle shrine has fallen. */
export function shrineBeaten(state: GameState): void {
  for (const s of state.shrines) if (s.kind === 'battle' && s.state === 'active') s.state = 'done';
}
