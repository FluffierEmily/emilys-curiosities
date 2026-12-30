import { isHunter } from './hunter-kinds';
import { pushOut } from './terrain';
import * as T from './tuning';
import type { GameState, Snowman } from './types';

const GRID_BUCKETS = 1024;
const gridHead = new Int32Array(GRID_BUCKETS);
let gridNext = new Int32Array(256);
// Buffers that every step reuses: emptied with `length = 0`, never replaced.
const pairsBuf: number[] = [];
const seen: number[] = [];
const closeToPlayer: Snowman[] = [];
const crowd: Snowman[] = [];

function bucket(cx: number, cy: number): number {
  return (
    (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663)) & (GRID_BUCKETS - 1)
  );
}

/**
 * Finds the snowman pairs closer than the pair distance, as a flat list of
 * indices. A hashed grid finds each pair once. The list is a buffer: it is valid until the next call.
 */
export function closePairs(enemies: Snowman[]): number[] {
  const near = T.SNOWMAN_RADIUS * 2 + T.SEPARATION_PAIR_MARGIN;
  // A cell as wide as the pair distance, so the nine nearest cells hold every pair.
  const cell = near;
  if (gridNext.length < enemies.length) {
    gridNext = new Int32Array(enemies.length * 2);
  }
  gridHead.fill(-1);
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i]!;
    const k = bucket(Math.floor(e.x / cell), Math.floor(e.y / cell));
    gridNext[i] = gridHead[k]!;
    gridHead[k] = i;
  }
  const pairs = pairsBuf;
  pairs.length = 0;
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i]!;
    const cx = Math.floor(a.x / cell);
    const cy = Math.floor(a.y / cell);
    seen.length = 0;
    for (let gx = cx - 1; gx <= cx + 1; gx++) {
      for (let gy = cy - 1; gy <= cy + 1; gy++) {
        const k = bucket(gx, gy);
        // Two of the nine cells can share a bucket; walk it once.
        if (seen.includes(k)) continue;
        seen.push(k);
        for (let j = gridHead[k]!; j >= 0; j = gridNext[j]!) {
          if (j <= i) continue;
          const b = enemies[j]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          if (dx * dx + dy * dy < near * near) pairs.push(i, j);
        }
      }
    }
  }
  return pairs;
}

/** A hunter and a boss go through the crowd. */
function passes(e: Snowman): boolean {
  return isHunter(e.kind) || e.kind === 'boss';
}

/** Pushes overlapping snowmen apart, and out of the player. A hunter goes through the crowd. */
export function separate(state: GameState): void {
  const { player, enemies } = state;
  const pairs = closePairs(enemies);
  // The kinds do not change in the passes, so they are asked once: the pairs that push each other
  // move to the front of the list, in their order, and `crowd` is who the bases hold back.
  let used = 0;
  for (let k = 0; k < pairs.length; k += 2) {
    if (passes(enemies[pairs[k]!]!) || passes(enemies[pairs[k + 1]!]!)) continue;
    pairs[used++] = pairs[k]!;
    pairs[used++] = pairs[k + 1]!;
  }
  pairs.length = used;
  crowd.length = 0;
  for (const e of enemies) if (e.kind !== 'form' && !isHunter(e.kind)) crowd.push(e);

  closeToPlayer.length = 0;
  for (const e of enemies) {
    if (
      !passes(e) &&
      (e.x - player.x) ** 2 + (e.y - player.y) ** 2 <
      (player.radius + e.radius + T.SEPARATION_PAIR_MARGIN * 2) ** 2
    ) {
      closeToPlayer.push(e);
    }
  }

  for (let pass = 0; pass < T.SEPARATION_PASSES; pass++) {
    let moved = false;
    for (let k = 0; k < pairs.length; k += 2) {
      const a = enemies[pairs[k]!]!;
      const b = enemies[pairs[k + 1]!]!;
      const min = a.radius + b.radius;
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let d = Math.sqrt(dx * dx + dy * dy);
      if (d >= min - T.SEPARATION_TOLERANCE) continue;
      if (d < 1e-6) {
        dx = Math.cos(pairs[k]! * 2.4);
        dy = Math.sin(pairs[k]! * 2.4);
        d = 1;
      }
      moved = true;
      const push = ((min - d) / 2 / d) * T.SEPARATION_STIFFNESS;
      a.x -= dx * push;
      a.y -= dy * push;
      b.x += dx * push;
      b.y += dy * push;
    }
    for (const e of closeToPlayer) {
      const dx = e.x - player.x;
      const dy = e.y - player.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      const reach = player.radius + e.radius;
      if (d < reach - T.SEPARATION_TOLERANCE && d > 1e-6) {
        e.x = player.x + (dx / d) * reach;
        e.y = player.y + (dy / d) * reach;
        moved = true;
      }
    }
    // Last, so that no pass ends with an enemy inside a base. Forms and far enemies walk through.
    for (const e of crowd) {
      const dx = e.x - player.x;
      const dy = e.y - player.y;
      if (dx * dx + dy * dy > T.OBSTACLE_SIM_RANGE ** 2) continue;
      if (pushOut(state, e, e.radius)) moved = true;
    }
    if (!moved) break;
  }
}
