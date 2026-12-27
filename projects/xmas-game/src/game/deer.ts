// The deer of a level. They are company, not a rule: they use no random number, so they change no
// run, and nothing hurts them.
import { LEVEL_SIZE } from './levels/level';
import { levelOf, walkBody } from './terrain';
import * as T from './tuning';
import type { Deer, GameState } from './types';

/** Puts the deer of the level on their spots. */
export function startDeer(state: GameState): void {
  state.deer = levelOf(state).deer.map((spot, i): Deer => ({
    id: state.nextId++,
    x: spot.x,
    y: spot.y,
    radius: T.DEER_RADIUS,
    runTimer: 0,
    dirX: i % 2 === 0 ? 1 : -1,
    dirY: 0,
  }));
}

/** Turns a deer straight away from the nearest of her and the enemies, if one is near. */
function takeFright(state: GameState, deer: Deer): void {
  let best = T.DEER_FLEE_RANGE;
  for (const list of [[state.player], state.enemies]) {
    for (const o of list) {
      const dx = deer.x - o.x;
      const dy = deer.y - o.y;
      const d = Math.hypot(dx, dy);
      if (d >= best) continue;
      best = d;
      deer.runTimer = T.DEER_RUN_TIME;
      if (d > 1e-6) {
        deer.dirX = dx / d;
        deer.dirY = dy / d;
      }
    }
  }
}

/** Every deer runs from what is near it, and otherwise grazes. */
export function updateDeer(state: GameState, dt: number): void {
  const { player } = state;
  for (const deer of state.deer) {
    // The level repeats: the deer stand in the copy that is nearest her.
    deer.x += Math.round((player.x - deer.x) / LEVEL_SIZE) * LEVEL_SIZE;
    deer.y += Math.round((player.y - deer.y) / LEVEL_SIZE) * LEVEL_SIZE;
    // One that runs along a wall or a shore keeps its way until it can go on.
    if (deer.runTimer <= T.DEER_RUN_TIME / 2) takeFright(state, deer);
    if (deer.runTimer <= 0) continue;
    deer.runTimer = Math.max(0, deer.runTimer - dt);
    const move = T.DEER_SPEED * dt;
    const { x, y } = deer;
    walkBody(state, deer, deer.dirX * move, deer.dirY * move);
    if ((deer.x - x) ** 2 + (deer.y - y) ** 2 < (move / 2) ** 2) {
      // Something solid or deep water stops it: it turns by a quarter.
      [deer.dirX, deer.dirY] = [-deer.dirY, deer.dirX];
    }
  }
}
