import { hurtByHazard } from './attacks';
import { wrapDelta, wrapDistance } from './levels/level';
import { ballStoppedBy, breakObstaclesIn, levelOf } from './terrain';
import * as T from './tuning';
import type { GameState, Pump } from './types';

/** Makes the pumps of a stage: one for each gas pump of the suburb, none elsewhere. All are whole again. */
export function startPumps(state: GameState): void {
  state.pumps = [];
  state.goneParts.clear();
  state.pumpHurtTimer = 0;
  if (state.biome !== 'suburb') return;
  for (const p of levelOf(state).parts) {
    if (p.kind !== 'gasPump') continue;
    state.pumps.push({
      id: p.id,
      x: p.x,
      y: p.y,
      halfW: p.halfW,
      halfH: p.halfH,
      hits: 0,
      gone: false,
      fuse: -1,
      blastX: p.x,
      blastY: p.y,
    });
  }
}

/** Lights a pump: it goes off after `delay` seconds, at the copy of the level nearest the point. */
function light(pump: Pump, nearX: number, nearY: number, delay: number): void {
  if (pump.gone || pump.fuse >= 0) return;
  pump.fuse = delay;
  pump.blastX = nearX + wrapDelta(nearX, pump.x);
  pump.blastY = nearY + wrapDelta(nearY, pump.y);
}

/** A snowball of hers ended at a part: a pump counts the hit, and the third sets it off. */
export function hitPump(state: GameState, ballX: number, ballY: number): void {
  const id = ballStoppedBy();
  if (id === '') return;
  for (const pump of state.pumps) {
    if (pump.id !== id || pump.gone) continue;
    pump.hits++;
    if (pump.hits >= T.PUMP_HITS) light(pump, ballX, ballY, 0);
  }
}

/** The pump goes off: it is gone, its blast kills the enemies in it, and it sets off the pumps near it. */
function explode(state: GameState, pump: Pump, dodging: boolean): void {
  pump.gone = true;
  state.goneParts.add(pump.id);
  const x = pump.blastX;
  const y = pump.blastY;
  const radius = T.PUMP_BLAST_RADIUS;
  state.events.push({ type: 'pumpBlast', x, y, radius });
  // A kill by her: the step removes a snowman at 0 health, counts it, and drops its treat.
  for (const e of state.enemies) {
    const reach = radius + e.radius;
    if ((e.x - x) ** 2 + (e.y - y) ** 2 <= reach * reach) e.health = e.boss ? e.health - T.BLAST_BOSS_HITS * state.stats.damage : 0;
  }
  breakObstaclesIn(state, x, y, radius);
  const { player } = state;
  const reach = radius + player.radius;
  if (state.pumpHurtTimer <= 0 && (player.x - x) ** 2 + (player.y - y) ** 2 <= reach * reach) {
    if (hurtByHazard(state, T.PUMP_BLAST_DAMAGE, dodging)) state.pumpHurtTimer = T.PUMP_HURT_GAP;
  }
  for (const other of state.pumps) {
    if (other.gone || wrapDistance(pump.x, pump.y, other.x, other.y) > T.PUMP_CHAIN) continue;
    light(other, x + wrapDelta(pump.x, other.x), y + wrapDelta(pump.y, other.y), T.PUMP_CHAIN_DELAY);
  }
}

/** Lights the pumps that a car touches, and sets off the pumps whose fuse has run out. */
export function updatePumps(state: GameState, dt: number, dodging: boolean): void {
  if (state.pumps.length === 0) return;
  state.pumpHurtTimer = Math.max(0, state.pumpHurtTimer - dt);
  for (const pump of state.pumps) {
    if (pump.gone) continue;
    for (const car of state.cars) {
      if (car.warn > 0) continue;
      const dx = -wrapDelta(car.x, pump.x);
      const dy = -wrapDelta(car.y, pump.y);
      const qx = Math.max(-pump.halfW, Math.min(pump.halfW, dx));
      const qy = Math.max(-pump.halfH, Math.min(pump.halfH, dy));
      if ((dx - qx) ** 2 + (dy - qy) ** 2 <= car.radius * car.radius) light(pump, car.x, car.y, 0);
    }
  }
  // A pump that goes off may light others with a delay, which the next pass counts down.
  for (const pump of state.pumps) {
    if (pump.gone || pump.fuse < 0) continue;
    pump.fuse -= dt;
    if (pump.fuse <= 0) explode(state, pump, dodging);
  }
}
