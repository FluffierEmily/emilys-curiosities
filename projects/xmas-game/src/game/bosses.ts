import { BOSS_SCRIPTS } from './boss-moves';
import { bossHits, updateBullets, updateHazards, wave } from './boss-fight';
import { isHunter } from './hunter-kinds';
import { random } from './random';
import { openPortal } from './stages';
import { breakObstaclesIn, freeSpot, walkBody } from './terrain';
import * as T from './tuning';
import type { Biome, BossKind, BossPhase, GameState, Input, Snowman } from './types';

// The boss at the end of each stage. The portal opens when it falls.

export const BOSSES: Record<Biome, BossKind> = { forest: 'stag', lake: 'clock', dresden: 'dragon', sandyHook: 'kraken', suburb: 'truck' };

/** True from the moment at which the boss is announced until it falls. */
export function bossFight(state: GameState): boolean {
  return state.boss !== null && state.boss.state !== 'beaten';
}

export function newBossPhase(kind: BossKind): BossPhase {
  return {
    kind, state: 'move', attack: '', last: '', time: 0, before: -1, level: 1, side: 1, dirX: 0, dirY: 1, angle: Math.PI / 2,
    toX: 0, toY: 0, hidden: false, pull: 0, pullBy: 0, dodged: false, herX: NaN, herY: NaN, herVX: 0, herVY: 0,
  };
}

/** The damage a second that her snowballs do when all of them hit. */
function herPower(state: GameState): number {
  const { stats } = state;
  return (stats.damage * (1 + stats.extraBalls)) / stats.fireInterval;
}

/**
 * The health of a boss lies halfway between a fixed value for the stage and one that follows her
 * power, so that a strong build wins faster but no build ends the fight at once or never.
 */
export function bossHealth(state: GameState): number {
  const fixed = T.BOSS_HEALTH * (state.stage + 1) ** T.BOSS_HEALTH_GROWTH;
  return Math.round(Math.sqrt(fixed * herPower(state) * T.BOSS_SECONDS));
}

/** The boss is announced: the field empties, and the ground shows where it lands. */
export function announceBoss(state: GameState, input: Input): void {
  const { player } = state;
  const kind = BOSSES[state.biome];
  // Along the longer side of the view, so that she sees it land: above her, or beside her in landscape.
  const wide = (input.viewHalfW ?? 0) > (input.viewHalfH ?? 0);
  const side = player.facingX < 0 ? -1 : 1;
  const spot = freeSpot(state, player.x + (wide ? side * T.BOSS_DISTANCE : 0), player.y - (wide ? 0 : T.BOSS_DISTANCE), T.BOSS_RADIUS[kind]);
  state.boss = { kind, state: 'coming', time: T.BOSS_WARN, x: spot.x, y: spot.y };
  state.events.push({ type: 'bossComing', kind });
  state.hunterComing = null;
  state.shots.length = 0;
  state.zones.length = 0;
  let kept = 0;
  for (const e of state.enemies) {
    // A hunter of a shrine stays: her present depends on it.
    if (e.elite) state.enemies[kept++] = e;
    else if (isHunter(e.kind) || (e.x - player.x) ** 2 + (e.y - player.y) ** 2 < T.SPAWN_RADIUS ** 2) state.events.push({ type: 'hunterLeft', x: e.x, y: e.y });
  }
  state.enemies.length = kept;
}

function arrive(state: GameState): void {
  const boss = state.boss!;
  const { player } = state;
  boss.state = 'fight';
  boss.time = 0;
  const health = bossHealth(state);
  const d = Math.hypot(player.x - boss.x, player.y - boss.y) || 1;
  breakObstaclesIn(state, boss.x, boss.y, T.BOSS_CLEARS, true);
  state.enemies.push({
    id: state.nextId++, kind: 'boss', x: boss.x, y: boss.y, radius: T.BOSS_RADIUS[boss.kind], health, maxHealth: health,
    facingX: (player.x - boss.x) / d, facingY: (player.y - boss.y) / d, hitTimer: 0, throwTimer: 0, boss: newBossPhase(boss.kind),
  });
  wave(state, 'run', boss.x, boss.y, 150);
  state.events.push({ type: 'bossArrived', kind: boss.kind, x: boss.x, y: boss.y });
}

/** The boss is announced at the end of the countdown, and lands. After its fall the portal opens. */
export function updateBoss(state: GameState, dt: number, input: Input): void {
  state.bossGrace = Math.max(0, state.bossGrace - dt);
  const boss = state.boss;
  if (!boss) {
    // A survival shrine finishes first, and the hunter of a battle shrine arrives first.
    const busy = state.hunterComing?.elite || state.shrines.some((s) => s.kind === 'survival' && s.state === 'active');
    if (!state.portal && state.stageTime >= T.STAGE_DURATION && !busy) announceBoss(state, input);
    return;
  }
  if (boss.state === 'fight') return;
  boss.time -= dt;
  if (boss.time > 1e-9) return;
  if (boss.state === 'coming') arrive(state);
  else openPortal(state);
}

/** What flies and burns moves on, whatever the boss does. */
export function updateBossField(state: GameState, dt: number, dodging: boolean): void {
  updateHazards(state, dt, dodging);
  updateBullets(state, dt, dodging);
}

function start(state: GameState, b: BossPhase, next: BossPhase['state'], attack = ''): void {
  b.state = next;
  b.attack = attack;
  b.time = 0;
  b.before = -1;
  b.hidden = false;
  b.pull = 0;
  b.side = random(state) < 0.5 ? -1 : 1;
}

/** Its next attack: a random one of its phase, and never the same one twice in a row. */
function pickAttack(state: GameState, b: BossPhase): string {
  const all = Object.entries(BOSS_SCRIPTS[b.kind].attacks);
  // The new attack of the second phase opens it.
  if (b.level === 2 && b.last === '') return all.find(([, a]) => a.phase === 2)![0];
  const pool = all.filter(([id, a]) => a.phase <= b.level && id !== b.last);
  return pool[Math.floor(random(state) * pool.length)]![0];
}

/** One step of the boss at distance `d` from her. */
export function stepBoss(state: GameState, e: Snowman, d: number, dt: number, dodging: boolean): void {
  const b = e.boss!;
  const { player } = state;
  if (!Number.isNaN(b.herX) && dt > 0) {
    // A dash counts as a walk.
    const vx = (player.x - b.herX) / dt;
    const vy = (player.y - b.herY) / dt;
    const k = Math.min(1, state.stats.moveSpeed / (Math.hypot(vx, vy) || 1));
    b.herVX = vx * k;
    b.herVY = vy * k;
  }
  b.herX = player.x;
  b.herY = player.y;
  b.dodged = dodging;
  b.pullBy = 0;
  // `before` starts under 0, so that a cue at 0 comes in the first step.
  b.before = b.time === 0 && b.before < 0 ? -1 : b.time;
  b.time += dt;
  if (b.level === 1 && e.health <= e.maxHealth / 2) {
    // Half of its health is gone: it is open for a moment, and then it knows more.
    b.level = 2;
    b.last = '';
    start(state, b, 'stagger');
    state.hazards.length = 0;
    state.bullets.length = 0;
    state.events.push({ type: 'bossStaggered', x: e.x, y: e.y });
    return;
  }
  const turn = { state, e, b, d, dt };
  if (b.state === 'stagger') {
    if (b.time < T.BOSS_STAGGER) return;
    wave(state, 'run', e.x, e.y, 170);
    state.events.push({ type: 'bossRoar' });
    start(state, b, 'move');
    return;
  }
  const script = BOSS_SCRIPTS[b.kind];
  if (b.state === 'move') {
    script.move(turn);
    if (b.time >= T.BOSS_PAUSE[b.kind] * (b.level === 2 ? T.BOSS_HURRY : 1)) {
      const next = pickAttack(state, b);
      b.last = next;
      start(state, b, 'attack', next);
    }
    return;
  }
  if (script.attacks[b.attack]!.run(turn)) start(state, b, 'move');
  if (b.pullBy > 0 && !dodging && d > 1) walkBody(state, player, ((e.x - player.x) / d) * b.pullBy * dt, ((e.y - player.y) / d) * b.pullBy * dt);
  // Its body hurts a little, also while it does something else.
  if (d <= e.radius + player.radius && !b.hidden) bossHits(state, T.BOSS_TOUCH_DAMAGE, dodging);
}

/** The boss falls: its attacks end, hearts drop, and the portal opens a moment later. */
export function bossFalls(state: GameState, e: Snowman): void {
  if (!state.boss) return;
  state.boss.state = 'beaten';
  state.boss.time = T.BOSS_FALL;
  state.hazards.length = 0;
  state.bullets.length = 0;
  for (let i = 0; i < T.BOSS_TREATS; i++) {
    const a = (i / T.BOSS_TREATS) * Math.PI * 2;
    const spot = freeSpot(state, e.x + Math.cos(a) * 20, e.y + Math.sin(a) * 20, T.TREAT_RADIUS);
    state.treats.push({ id: state.nextId++, x: spot.x, y: spot.y, radius: T.TREAT_RADIUS, heal: T.TREAT_HEAL, life: T.TREAT_LIFE });
  }
  state.events.push({ type: 'bossBeaten', kind: state.boss.kind, x: e.x, y: e.y });
}
