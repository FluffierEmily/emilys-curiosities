import { giveItem } from './items';
import { LEVEL_SIZE } from './levels/level';
import { random, randomBetween } from './random';
import { levelOf } from './terrain';
import * as T from './tuning';
import type {
  AttackTimers,
  Biome,
  GameState,
  ItemId,
  Shot,
} from './types';

/** The biomes of a lap, in order. */
export const BIOMES: Biome[] = ['forest', 'lake', 'dresden', 'sandyHook', 'suburb'];

/** The legendary items that a portal can give. */
const PORTAL_GIFTS: ItemId[] = ['kaiserschmarrn', 'moro', 'necklace'];

/** The kind of shot that an elf throws in each biome. */
export const SHOT_KINDS: Record<Biome, Shot['kind']> = {
  forest: 'ornament',
  lake: 'clipboard',
  dresden: 'letter',
  // No elf throws there, but the table needs a kind.
  sandyHook: 'ornament',
  suburb: 'battery',
};

/** Attack timers at the start of a run: the shortest wait of each attack. */
export function newAttackTimers(): AttackTimers {
  return {
    clock: T.CLOCK_INTERVAL_MIN,
    forms: T.FORMS_INTERVAL_MIN,
    nails: T.NAILS_INTERVAL_MIN,
    puddle: T.PUDDLE_INTERVAL_MIN,
    car: T.CAR_INTERVAL_MIN,
    hail: T.HAIL_INTERVAL_START,
  };
}

/** A new stage starts the timers of its biome fresh. */
export function startAttackTimers(state: GameState): void {
  const t = state.attackTimers;
  const draw = (min: number, max: number) => randomBetween(state, min, max);
  if (state.biome === 'forest' || state.biome === 'lake') t.hail = T.HAIL_INTERVAL_START;
  if (state.biome === 'lake') {
    t.clock = draw(T.CLOCK_INTERVAL_MIN, T.CLOCK_INTERVAL_MAX);
  } else if (state.biome === 'dresden') {
    t.forms = draw(T.FORMS_INTERVAL_MIN, T.FORMS_INTERVAL_MAX);
  } else if (state.biome === 'suburb') {
    t.nails = draw(T.NAILS_INTERVAL_MIN, T.NAILS_INTERVAL_MAX);
    t.puddle = draw(T.PUDDLE_INTERVAL_MIN, T.PUDDLE_INTERVAL_MAX);
    t.car = draw(T.CAR_INTERVAL_MIN, T.CAR_INTERVAL_MAX);
  }
}

/** The difficulty clock: the stage time plus a head start for each finished stage. */
export function difficulty(state: GameState): number {
  return state.stageTime + T.STAGE_DIFFICULTY_STEP * state.stage;
}

/** Share that the health and the damage of enemies and attacks grow by in this lap. */
export function lapScale(state: GameState): number {
  return 1 + T.LAP_SCALING * (state.lap - 1);
}

/** Gives all enemies each power whose stage time has come. The second one also toughens the enemies alive. */
export function updateEnemyPower(state: GameState): void {
  const times: readonly number[] = T.ENEMY_POWER_TIMES;
  while (
    state.enemyPower < times.length &&
    state.stageTime >= times[state.enemyPower]!
  ) {
    const level = (state.enemyPower + 1) as 1 | 2 | 3;
    state.enemyPower = level;
    state.events.push({ type: 'enemiesPowered', level });
    if (level !== 2) continue;
    for (const e of state.enemies) {
      if (e.kind === 'form') continue;
      e.health *= T.ENEMY_POWER_HEALTH;
      e.maxHealth *= T.ENEMY_POWER_HEALTH;
    }
  }
}

/** Share that enemy damage grows by with the third power. */
export function powerDamage(state: GameState): number {
  return state.enemyPower >= 3 ? T.ENEMY_POWER_DAMAGE : 1;
}

/** Opens the portal, once the boss is beaten, at the designed spot of the level, at its copy nearest her. */
export function openPortal(state: GameState): void {
  if (state.portal) return;
  const spot = levelOf(state).portal;
  const size = LEVEL_SIZE;
  const x = spot.x + Math.round((state.player.x - spot.x) / size) * size;
  const y = spot.y + Math.round((state.player.y - spot.y) / size) * size;
  state.portal = {
    id: state.nextId++,
    x,
    y,
    radius: T.PORTAL_RADIUS,
  };
  state.events.push({
    type: 'portalOpened',
    x: state.portal.x,
    y: state.portal.y,
  });
}

/** She enters the portal by touching it: the next stage starts, with a gift. */
export function enterPortal(state: GameState): void {
  const { player, portal } = state;
  if (!portal) return;
  const reach = player.radius + portal.radius;
  if ((portal.x - player.x) ** 2 + (portal.y - player.y) ** 2 > reach * reach) {
    return;
  }
  if ((state.stage + 1) % BIOMES.length === 0) {
    state.events.push({ type: 'lapCompleted', lap: state.lap });
  }
  state.stage++;
  state.lap = Math.floor(state.stage / BIOMES.length) + 1;
  state.biome = BIOMES[state.stage % BIOMES.length]!;
  state.stageTime = 0;
  state.enemyPower = 0;
  state.hunterMarks = 0;
  state.hunterComing = null;
  // She leaves the ice: no speed carries over into the next stage.
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.slideTimer = 0;
  // Nor does a dash or her walking on.
  state.player.dashTimer = 0;
  state.player.coastX = 0;
  state.player.coastY = 0;
  startAttackTimers(state);
  state.portal = null;
  // The layout is whole again.
  // A new list, not an emptied one: see `brokenOf` in terrain.ts.
  state.broken = [];
  state.wear = {};
  // She arrives at the spot of the new level.
  const arrive = levelOf(state).arrive;
  state.player.x = arrive.x;
  state.player.y = arrive.y;
  state.clearX = arrive.x;
  state.clearY = arrive.y;
  state.enemies.length = 0;
  state.snowballs.length = 0;
  state.shots.length = 0;
  state.zones.length = 0;
  state.cars.length = 0;
  state.chests.length = 0;
  state.thawed = 0;
  state.boss = null;
  state.bullets.length = 0;
  state.hazards.length = 0;
  state.treats.length = 0;
  state.spawnBudget = 0;
  state.protectionTimer = Math.max(state.protectionTimer, T.PORTAL_PROTECTION);
  const item = PORTAL_GIFTS[Math.floor(random(state) * PORTAL_GIFTS.length)]!;
  giveItem(state, item);
  state.events.push({
    type: 'stageStarted',
    biome: state.biome,
    lap: state.lap,
    item,
  });
}
