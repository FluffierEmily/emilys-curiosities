import { bossFalls, bossFight, stepBoss, updateBoss, updateBossField } from './bosses';
import { shrineBeaten, startShrines, updateShrines } from './shrines';
import {
  dropChest,
  ensureChest,
  maybeDropTreat,
  openChests,
  spawnChests,
  updateTreats,
} from './chests';
import { crossHoleAhead, iceWalk, slideStep } from './ice';
import { baseStats, dropRickyBlue, emptyItems, heal, tryRevive } from './items';
import { random } from './random';
import {
  formContacts,
  spawnCloud,
  hurtPlayer,
  updateAttacks,
  walkingShare,
} from './attacks';
import { newStab, stabsBusy, stepDaggerElf } from './dagger-elf';
import { startDeer, updateDeer } from './deer';
import { isHunter } from './hunter-kinds';
import { newHunt, stepHunter, updateHunters } from './hunters';
import { giveBackDash, snowballShare } from './map-hunters';
import { hitPump, startPumps, updatePumps } from './pumps';
import { separate } from './separation';
import { stepStunned, stunEnemy } from './stun';
import { updateIce } from './thin-ice';
import { newWolf, stepWolf, wolvesBusy } from './wolf';
import { updateWounds, woundEnemy } from './wounds';
import { holdTrams, startTrams, updateCars, updateTrams } from './traffic';
import {
  SHOT_KINDS,
  difficulty,
  enterPortal,
  lapScale,
  newAttackTimers,
  powerDamage,
  updateEnemyPower,
} from './stages';
import {
  clearThrow,
  dashPlayer,
  freeSpot,
  inWall,
  levelOf,
  onSnow,
  pushEnemy,
  snowballHits,
  solidAt,
  walkEnemy,
  walkPlayer,
} from './terrain';
import * as T from './tuning';
import type { EnemyKind, GameState, Input, Snowman } from './types';

/** An input with no movement, no dash and no curl. */
export function idleInput(): Input {
  return {
    moveX: 0,
    moveY: 0,
    dash: false,
    curl: false,
  };
}

export function createGame(seed: number): GameState {
  const state: GameState = {
    phase: 'playing',
    time: 0,
    defeated: 0,
    player: {
      id: 0,
      x: 0,
      y: 0,
      radius: T.PLAYER_RADIUS,
      health: T.PLAYER_MAX_HEALTH,
      maxHealth: T.PLAYER_MAX_HEALTH,
      facingX: 0,
      facingY: 1,
      hurtTimer: 0,
      dashCharges: T.DASH_MAX_CHARGES,
      maxDashCharges: T.DASH_MAX_CHARGES,
      dashRecharge: 0,
      dashTimer: 0,
      curled: false,
      curlCharge: 0,
      burstTimer: 0,
      burstRadius: 0,
      throwX: 0,
      throwY: 1,
      vx: 0,
      vy: 0,
      slideTimer: 0,
      safeTimer: 0,
      coastX: 0,
      coastY: 0,
    },
    enemies: [],
    snowballs: [],
    rng: seed | 0,
    fireTimer: 0,
    spawnBudget: 0,
    spawned: 0,
    enemySpeed: T.SNOWMAN_BASE_SPEED,
    nextId: 1,
    chests: [],
    treats: [],
    items: emptyItems(),
    stats: baseStats(),
    events: [],
    damageTaken: 0,
    chestTimer: 0,
    thawed: 0,
    shrines: [],
    keys: 0,
    boss: null,
    bullets: [],
    hazards: [],
    bossGrace: 0,
    nextRickyBlue: T.RICKY_BLUE_DAMAGE_STEP,
    protectionTimer: 0,
    biome: 'forest',
    lap: 1,
    stage: 0,
    stageTime: 0,
    enemyPower: 0,
    hunterMarks: 0,
    hunterComing: null,
    portal: null,
    shots: [],
    zones: [],
    cars: [],
    trams: [],
    pumps: [],
    deer: [],
    goneParts: new Set(),
    pumpHurtTimer: 0,
    attackTimers: newAttackTimers(),
    broken: [],
    wear: {},
    clearX: 0,
    clearY: 0,
    ice: null,
  };
  // She starts on the arrival spot of the forest level.
  const arrive = levelOf(state).arrive;
  state.player.x = arrive.x;
  state.player.y = arrive.y;
  state.clearX = arrive.x;
  state.clearY = arrive.y;
  startStageObjects(state);
  ensureChest(state);
  return state;
}

/** Makes what a stage brings with it: the trams of Dresden, the pumps of the suburb, and the deer. */
function startStageObjects(state: GameState): void {
  startTrams(state);
  startPumps(state);
  startDeer(state);
  startShrines(state);
}

const DESPAWN_DISTANCE_SQ = T.DESPAWN_RADIUS ** 2;

/** Most live snowmen at this difficulty clock. */
function enemyCap(time: number): number {
  return Math.min(
    T.MAX_ENEMIES,
    Math.floor(
      T.ENEMY_CAP_BASE +
        T.ENEMY_CAP_PER_SECOND * time +
        T.ENEMY_CAP_PER_SECOND_SQUARED * time * time,
    ),
  );
}

/**
 * Puts a snowman on the spawn ring around the player at a random angle. It
 * draws again, a few times, if the spot is already taken by another snowman.
 */
function placeOnRing(state: GameState, e: Snowman): void {
  const gap = (e.radius * 2) ** 2;
  let angle = 0;
  let x = 0;
  let y = 0;
  for (let tries = 0; tries < T.SPAWN_RING_TRIES; tries++) {
    angle = random(state) * Math.PI * 2;
    x = state.player.x + Math.cos(angle) * T.SPAWN_RADIUS;
    y = state.player.y + Math.sin(angle) * T.SPAWN_RADIUS;
    const taken = state.enemies.some(
      (o) => o !== e && (o.x - x) ** 2 + (o.y - y) ** 2 < gap,
    );
    if (!taken) break;
  }
  // A point in a wall or in water moves to the nearest free spot.
  if (inWall(state, x, y, e.radius)) {
    const spot = freeSpot(state, x, y, e.radius);
    x = spot.x;
    y = spot.y;
  }
  e.x = x;
  e.y = y;
  e.facingX = -Math.cos(angle);
  e.facingY = -Math.sin(angle);
}

/** Health of an enemy of this kind that appears now. */
function newEnemyHealth(state: GameState, kind: EnemyKind): number {
  const clock = difficulty(state);
  const base = Math.floor(
    T.SNOWMAN_BASE_HEALTH +
      T.SNOWMAN_HEALTH_PER_SECOND * clock +
      T.SNOWMAN_HEALTH_PER_SECOND_SQUARED * clock * clock,
  );
  if (kind === 'form') return T.FORM_HEALTH;
  const share =
    kind === 'gingerbread'
      ? T.GINGERBREAD_HEALTH
      : kind === 'elf'
        ? T.ELF_HEALTH
        : kind === 'wolf'
          ? T.WOLF_HEALTH
          : kind === 'daggerElf'
            ? T.DAGGER_HEALTH
            : isHunter(kind)
              ? T.HUNTER_HEALTH[kind]
              : 1;
  const power = state.enemyPower >= 2 ? T.ENEMY_POWER_HEALTH : 1;
  return base * share * lapScale(state) * power;
}

/** How many enemies are of one kind. */
function countKind(state: GameState, kind: EnemyKind): number {
  let n = 0;
  for (const o of state.enemies) if (o.kind === kind) n++;
  return n;
}

/** The kind of the next enemy: the mix of the biome, with at most 6 elves. */
function pickKind(state: GameState): EnemyKind {
  const mix = T.BIOME_MIX[state.biome];
  const r = random(state);
  if (r < mix.elf) {
    const elves = countKind(state, 'elf');
    return elves < T.ELF_MAX ? 'elf' : 'snowman';
  }
  if (r < mix.elf + mix.gingerbread) return 'gingerbread';
  const special = mix.elf + mix.gingerbread + mix.daggerElf;
  if (r < special) return countKind(state, 'daggerElf') < T.DAGGER_MAX ? 'daggerElf' : 'snowman';
  // The wolves come out of the snowman share, and only after the first seconds of a run.
  if (r < special + T.WOLF_SHARE && state.time >= T.WOLF_FIRST_TIME) {
    const wolves = countKind(state, 'wolf');
    return wolves < T.WOLF_MAX ? 'wolf' : 'snowman';
  }
  return 'snowman';
}

/** Brings in an enemy on the spawn ring, or at a place. */
function spawnEnemy(state: GameState, at?: { x: number; y: number }): void {
  const kind = pickKind(state);
  const health = newEnemyHealth(state, kind);
  state.spawned++;
  const e: Snowman = {
    id: state.nextId++,
    kind,
    x: 0,
    y: 0,
    radius: T.SNOWMAN_RADIUS,
    health,
    maxHealth: health,
    facingX: 0,
    facingY: 0,
    hitTimer: 0,
    throwTimer: kind === 'elf' ? T.ELF_THROW_INTERVAL : 0,
  };
  if (kind === 'wolf') e.wolf = newWolf();
  if (kind === 'daggerElf') e.stab = newStab();
  if (at) Object.assign(e, freeSpot(state, at.x, at.y, e.radius));
  else placeOnRing(state, e);
  state.enemies.push(e);
}

function nearestEnemyInRange(state: GameState): Snowman | null {
  const { player } = state;
  let best: Snowman | null = null;
  let bestSq = T.FIRE_RANGE * T.FIRE_RANGE;
  for (const e of state.enemies) {
    const dx = e.x - player.x;
    const dy = e.y - player.y;
    const sq = dx * dx + dy * dy;
    // A tall or low solid on the line blocks the throw; a branch does not. Nor is a hunter a target
    // that the throw can't hurt.
    if (
      sq <= bestSq &&
      snowballShare(e, dx, dy) &&
      clearThrow(state, player.x, player.y, e.x, e.y, T.SNOWBALL_RADIUS)
    ) {
      bestSq = sq;
      best = e;
    }
  }
  return best;
}

/** Ends the curl: pushes nearby snowmen away, by a reach and force that grow with the charge. */
function releaseCurl(state: GameState): void {
  const { player } = state;
  const c = player.curlCharge;
  const level = state.stats.blastLevel;
  // Ricky & Blue turn the push into a blast; each copy widens it, and the first adds force.
  const radius =
    (T.CURL_BURST_RADIUS_MIN +
      (T.CURL_BURST_RADIUS_MAX - T.CURL_BURST_RADIUS_MIN) * c) *
    (1 + T.BLAST_REACH_PER_COPY * level);
  const force =
    (T.CURL_BURST_FORCE_MIN +
      (T.CURL_BURST_FORCE_MAX - T.CURL_BURST_FORCE_MIN) * c) *
    (level > 0 ? 1 + T.BLAST_FORCE_BONUS : 1);
  // A strong push breaks what it moves an enemy into.
  const strong = c >= T.STRONG_PUSH_CHARGE || state.items.weights > 0;
  for (const e of state.enemies) {
    const dx = e.x - player.x;
    const dy = e.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d > radius) continue;
    // Push straight away from her; one with no direction goes to her right.
    const nx = d > 1e-6 ? dx / d : 1;
    const ny = d > 1e-6 ? dy / d : 0;
    if (e.kind === 'form') {
      e.x += nx * force;
      e.y += ny * force;
    } else {
      pushEnemy(
        state,
        e,
        nx * force,
        ny * force,
        strong,
        T.STRONG_PUSH_SNOWBALLS * state.stats.damage,
      );
    }
    if (level > 0) {
      // The square of the charge: a tap only pushes, and a longer hold pays more.
      // A share of its health would end a boss in two blasts.
      if (e.boss?.hidden) continue;
      e.health -= c * c * (e.boss ? T.BLAST_BOSS_HITS * state.stats.damage : T.BLAST_DAMAGE * e.maxHealth);
      e.hitTimer = T.HIT_FLASH;
    }
  }
  if (level > 0) state.events.push({ type: 'blast', radius });
  player.burstRadius = radius;
  player.burstTimer = T.CURL_BURST_DURATION;
  player.curled = false;
  player.curlCharge = 0;
}

/** Walking speed of a kind, given the snowman speed and the share of the first enemy power. */
function kindSpeed(kind: EnemyKind, speed: number, faster: number): number {
  if (kind === 'form') return T.FORM_SPEED * faster;
  if (kind === 'gingerbread') {
    return Math.min(T.GINGERBREAD_MAX_SPEED, speed * T.GINGERBREAD_SPEED);
  }
  return kind === 'elf' ? speed * T.ELF_SPEED : speed;
}

/** Share of the snowman touch damage that a kind does. */
function contactShare(kind: EnemyKind): number {
  if (kind === 'krampus') return T.KRAMPUS_CONTACT;
  if (kind === 'gingerbread') return T.GINGERBREAD_CONTACT;
  return kind === 'snowman' ? 1 : 0;
}

/** Share of the snowman touch damage that this enemy does now: 0 when it does not touch her, or is dazed. */
function touchShare({ player }: GameState, e: Snowman): number {
  const reach = player.radius + e.radius + 0.001;
  if (e.stun || (player.x - e.x) ** 2 + (player.y - e.y) ** 2 > reach * reach) return 0;
  return contactShare(e.kind) * (e.elite ? T.ELITE_SHARE : 1);
}

/** She throws along the unit vector: one snowball there, and each extra one by turns on either side of it. */
function throwSnowballs(state: GameState, dirX: number, dirY: number): void {
  const { player, stats } = state;
  for (let i = 0; i <= stats.extraBalls; i++) {
    const side = i % 2 === 1 ? 1 : -1;
    const turn = (Math.ceil(i / 2) * side * T.LINT_ROLLER_ANGLE * Math.PI) / 180;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    state.snowballs.push({
      id: state.nextId++,
      x: player.x,
      y: player.y,
      radius: T.SNOWBALL_RADIUS,
      vx: (dirX * cos - dirY * sin) * T.SNOWBALL_SPEED,
      vy: (dirX * sin + dirY * cos) * T.SNOWBALL_SPEED,
      damage: stats.damage,
      pierce: stats.pierce,
      hitIds: [],
      life: T.SNOWBALL_LIFETIME,
    });
  }
}

/** An elf throws one shot at the place where she is now. */
function throwShot(state: GameState, e: Snowman): void {
  const dx = state.player.x - e.x;
  const dy = state.player.y - e.y;
  const d = Math.hypot(dx, dy) || 1;
  state.shots.push({
    id: state.nextId++,
    kind: SHOT_KINDS[state.biome],
    from: e.id,
    x: e.x,
    y: e.y,
    radius: T.SHOT_RADIUS,
    vx: (dx / d) * T.SHOT_SPEED,
    vy: (dy / d) * T.SHOT_SPEED,
    damage: T.SHOT_DAMAGE * lapScale(state) * powerDamage(state),
    life: T.SHOT_LIFETIME,
  });
}

/** She ends the run by her own choice, at the pause menu or at the cabin. Her time counts. */
export function retire(state: GameState): void {
  state.phase = 'over';
}

/** The largest touch shares of one step, largest first. */
const topShares = new Float64Array(T.CONTACT_LIMIT);

/** Advances the run by `dt` seconds. Mutates `state`. */
export function step(state: GameState, input: Input, dt: number): void {
  state.events.length = 0;
  if (state.phase !== 'playing' || !(dt > 0)) return;
  dt = Math.min(dt, T.MAX_STEP);
  const { player, stats } = state;
  const healthAtStart = player.health;
  state.time += dt;
  state.stageTime += dt;
  updateEnemyPower(state);

  // Dash charges return over time.
  if (player.dashCharges < stats.dashCharges) {
    player.dashRecharge -= dt;
    if (player.dashRecharge <= 0) {
      player.dashCharges++;
      player.dashRecharge =
        player.dashCharges < stats.dashCharges ? T.DASH_RECHARGE : 0;
    }
  }

  // Curl: charge while held, push snowmen away on release.
  const wantCurl = input.curl === true && player.dashTimer <= 0;
  if (wantCurl) {
    if (!player.curled) state.events.push({ type: 'curlStarted' });
    player.curled = true;
    player.curlCharge = Math.min(
      1,
      player.curlCharge + dt / T.CURL_CHARGE_TIME,
    );
  } else if (player.curled) {
    state.events.push({ type: 'curlReleased' });
    releaseCurl(state);
  }
  if (player.burstTimer > 0) {
    player.burstTimer = Math.max(0, player.burstTimer - dt);
    if (player.burstTimer === 0) player.burstRadius = 0;
  }

  // Dash: spends a charge, turns her the way of the dash if it has one, and moves her along her facing.
  if (
    input.dash === true &&
    !player.curled &&
    player.dashTimer <= 0 &&
    player.dashCharges > 0
  ) {
    if (player.dashCharges >= stats.dashCharges) {
      player.dashRecharge = T.DASH_RECHARGE;
    }
    player.dashCharges--;
    const way = Math.hypot(input.dashX ?? 0, input.dashY ?? 0);
    if (way > 1e-6) {
      player.facingX = input.dashX! / way;
      player.facingY = input.dashY! / way;
    }
    state.events.push({ type: 'dashed' });
    player.coastX = 0;
    player.coastY = 0;
    if (state.biome === 'lake' && !onSnow(state, player.x, player.y)) {
      // A dash on ice replaces her speed with a slide along her facing. It crosses a hole first, if it lands on whole ground.
      crossHoleAhead(state);
      player.vx = player.facingX * T.SLIDE_SPEED;
      player.vy = player.facingY * T.SLIDE_SPEED;
      player.slideTimer = T.SLIDE_TIME;
      player.safeTimer = T.SLIDE_SAFE_TIME;
    } else {
      player.dashTimer = T.DASH_DURATION;
      player.safeTimer = T.DASH_DURATION;
      player.slideTimer = 0;
    }
  }
  const dashing = player.dashTimer > 0;
  // The first 0.15 seconds of a dash or a slide dodge damage, whatever stops the move.
  // The share of this step that is safe lets damage count for the rest of it.
  // Rounded, so that an error of the subtraction does not turn a half step of safety into less.
  const safeShare = Math.round((Math.min(dt, player.safeTimer) / dt) * 1e9) / 1e9;
  player.safeTimer = Math.max(0, player.safeTimer - dt);
  const dodging = safeShare >= 0.5;

  // The ice: it drains under her, breaks, and she may fall in before she moves.
  updateIce(state, dt);
  updateTrams(state, dt);

  // Player movement.
  let mx = Number.isFinite(input.moveX) ? input.moveX : 0;
  let my = Number.isFinite(input.moveY) ? input.moveY : 0;
  const len = Math.hypot(mx, my);
  if (len > 1) {
    mx /= len;
    my /= len;
  }
  if (player.curled) {
    mx = 0;
    my = 0;
  }
  // With no input she walks on after a dash or a slide. An input or a curl ends that.
  const steering = len > 1e-6;
  if (steering || player.curled) {
    player.coastX = 0;
    player.coastY = 0;
  }
  // The time of this step for her walk.
  let walkTime = dt;
  if (dashing) {
    const dashDt = Math.min(dt, player.dashTimer);
    const dashSpeed = T.DASH_DISTANCE / T.DASH_DURATION;
    const stopped = dashPlayer(
      state,
      player.facingX * dashSpeed * dashDt,
      player.facingY * dashSpeed * dashDt,
      dashSpeed * player.dashTimer,
    );
    // What is left of the last step of a dash goes to her walk. Rounding must not leave a still step.
    walkTime = stopped ? 0 : dt - dashDt;
    player.dashTimer = stopped || player.dashTimer - dt < 1e-9 ? 0 : player.dashTimer - dt;
    if (player.dashTimer === 0 && state.biome === 'lake') {
      // On the ice her walk starts from her speed, so the end of a dash gives her that of her walk.
      const speed = stopped ? 0 : stats.moveSpeed * walkingShare(state);
      player.vx = player.facingX * speed;
      player.vy = player.facingY * speed;
    }
    if (player.dashTimer === 0 && !steering && !player.curled) {
      player.coastX = player.facingX;
      player.coastY = player.facingY;
    }
  } else if (player.slideTimer > 0) {
    walkTime = slideStep(state, mx, my, stats.moveSpeed * walkingShare(state), dt);
    if (steering || player.curled) {
      player.coastX = 0;
      player.coastY = 0;
    }
  }
  // Her walk goes by the input, or else the way she walks on.
  const wx = steering ? mx : player.coastX;
  const wy = steering ? my : player.coastY;
  if (walkTime > 1e-9) {
    if (state.biome === 'lake' && !onSnow(state, player.x, player.y)) {
      iceWalk(state, wx, wy, stats.moveSpeed * walkingShare(state), walkTime);
    } else {
      const walk = stats.moveSpeed * walkingShare(state) * walkTime;
      walkPlayer(state, wx * walk, wy * walk);
      // On snow in the lake she keeps her speed for the ice ahead.
      if (state.biome === 'lake') {
        player.vx = (wx * walk) / walkTime;
        player.vy = (wy * walk) / walkTime;
      }
    }
  }
  const moving = Math.hypot(wx, wy);
  if (moving > 1e-6 && !dashing && !player.curled) {
    player.facingX = wx / Math.min(moving, 1);
    player.facingY = wy / Math.min(moving, 1);
    const f = Math.hypot(player.facingX, player.facingY);
    player.facingX /= f;
    player.facingY /= f;
  }

  // Chests appear, and she opens the ones that she touches.
  spawnChests(state, dt);
  openChests(state, dt);
  updateShrines(state, dt, (x, y) => spawnEnemy(state, { x, y }));
  updateBoss(state, dt, input);
  const stageBefore = state.stage;
  enterPortal(state);
  if (state.stage !== stageBefore) {
    // The ice layer belongs to the stage that ended.
    state.ice = null;
    startStageObjects(state);
  }
  // She opened the last chest, or a new stage has none yet.
  ensureChest(state);
  if (stats.regen > 0) heal(state, stats.regen * dt, false);

  // Spawning.
  const clock = difficulty(state);
  const rate =
    T.SPAWN_RATE_BASE +
    T.SPAWN_RATE_PER_SECOND * clock +
    T.SPAWN_RATE_PER_SECOND_SQUARED * clock * clock;
  // The fight with the boss is between the two of them, with a few others.
  const fight = bossFight(state);
  const cap = fight ? T.BOSS_ENEMY_CAP : enemyCap(clock);
  state.spawnBudget += rate * dt * (fight ? T.BOSS_SPAWN_SHARE : 1);
  // Forms are not part of the mix, so they do not count against the cap.
  let live = state.enemies.length - countKind(state, 'form');
  while (state.spawnBudget >= 1) {
    state.spawnBudget -= 1;
    if (live < cap) {
      spawnEnemy(state);
      live++;
    }
  }

  updateHunters(state, dt, (kind) => newEnemyHealth(state, kind));

  for (const e of state.enemies) {
    if (e.hitTimer > 0) e.hitTimer = Math.max(0, e.hitTimer - dt);
  }

  // Snowballs fly and hit.
  let knocked = false;
  const balls = state.snowballs;
  let keep = 0;
  for (const b of balls) {
    const fromX = b.x;
    const fromY = b.y;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    let hit = false;
    // An obstacle on the way stops the ball before it reaches an enemy.
    if (b.life > 0 && snowballHits(state, b, fromX, fromY)) {
      b.life = 0;
      hitPump(state, b.x, b.y);
    }
    if (b.life > 0) {
      for (const e of state.enemies) {
        const r = b.radius + e.radius;
        const dx = e.x - b.x;
        const dy = e.y - b.y;
        if (
          e.health > 0 &&
          dx * dx + dy * dy <= r * r &&
          !b.hitIds.includes(e.id)
        ) {
          const share = snowballShare(e, b.vx, b.vy);
          // A pike under the ice is out of its way, and a plow stops it.
          if (share === null) continue;
          if (share === 0) {
            hit = true;
            break;
          }
          e.health -= b.damage * share;
          e.hitTimer = T.HIT_FLASH;
          b.hitIds.push(e.id);
          woundEnemy(state, e, b.damage);
          // Weights push a target that is still standing along the flight of the ball.
          if (stats.knockback > 0 && e.health > 0) {
            const speed = Math.hypot(b.vx, b.vy) || 1;
            pushEnemy(
              state,
              e,
              (b.vx / speed) * stats.knockback,
              (b.vy / speed) * stats.knockback,
              // With the weights the knockback is a strong push, as with the curl.
              state.items.weights > 0,
              T.STRONG_PUSH_SNOWBALLS * stats.damage,
            );
            knocked = true;
          }
          if (b.pierce > 0) {
            b.pierce--;
          } else {
            hit = true;
            break;
          }
        }
      }
    }
    if (b.life > 0 && !hit) balls[keep++] = b;
  }
  balls.length = keep;

  updateAttacks(state, dt, safeShare, input);
  updateBossField(state, dt, dodging);
  updateCars(state, dt, dodging);
  updatePumps(state, dt, dodging);
  updateWounds(state, dt);

  // Remove defeated enemies.
  let alive = 0;
  for (const e of state.enemies) {
    if (e.health > 0) {
      state.enemies[alive++] = e;
    } else {
      state.defeated++;
      if (e.kind !== 'form') state.events.push({ type: 'enemyDefeated', kind: e.kind });
      if (e.kind !== 'form' && !e.boss) maybeDropTreat(state, e.x, e.y, e.maxHealth);
      if (isHunter(e.kind)) dropChest(state, e.x, e.y, e.elite);
      if (e.elite) shrineBeaten(state);
      if (e.boss) bossFalls(state, e);
      giveBackDash(state, e);
    }
  }
  state.enemies.length = alive;
  updateTreats(state, dt);

  // Enemies walk toward the player.
  const faster = state.enemyPower >= 1 ? T.ENEMY_POWER_SPEED : 1;
  const speed = Math.min(
    T.SNOWMAN_MAX_SPEED,
    (T.SNOWMAN_BASE_SPEED + T.SNOWMAN_SPEED_PER_SECOND * clock) * faster,
  );
  state.enemySpeed = speed;
  let wolfBusy = wolvesBusy(state);
  let stabBusy = stabsBusy(state);
  for (const e of state.enemies) {
    const fx = e.x - player.x;
    const fy = e.y - player.y;
    if (e.boss) {
      stepBoss(state, e, Math.sqrt(fx * fx + fy * fy), dt, dodging);
      continue;
    }
    if (fx * fx + fy * fy > DESPAWN_DISTANCE_SQ) {
      // An enemy that returns to the ring is a new one: it gets today's health. A hunter stays the same one.
      if (e.hunt) e.hunt = newHunt(e.kind, e.elite);
      else e.health = e.maxHealth = newEnemyHealth(state, e.kind);
      e.burn = e.bleed = e.stun = undefined;
      if (e.wolf) {
        if (e.wolf.state === 'ready' || e.wolf.state === 'leap') wolfBusy--;
        e.wolf = newWolf();
      }
      if (e.stab) {
        if (e.stab.state === 'ready' || e.stab.state === 'stab') stabBusy--;
        e.stab = newStab();
      }
      placeOnRing(state, e);
    }
    const dx = player.x - e.x;
    const dy = player.y - e.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (e.stun) {
      stepStunned(state, e, d, dt, dodging);
      continue;
    }
    if (d > 1e-6) {
      e.facingX = dx / d;
      e.facingY = dy / d;
    }
    if (e.hunt) {
      if (stepHunter(state, e, d, dt, dodging)) {
        e.hunt = newHunt(e.kind, e.elite);
        placeOnRing(state, e);
      }
      continue;
    }
    if (e.wolf) {
      wolfBusy = stepWolf(state, e, d, dt, wolfBusy, dodging, d <= T.OBSTACLE_SIM_RANGE);
      continue;
    }
    if (e.stab) {
      stabBusy = stepDaggerElf(state, e, d, dt, stabBusy, dodging);
      continue;
    }
    // An elf stops at its distance; the others walk up to her.
    const stop =
      e.kind === 'elf'
        ? T.ELF_STAND_DISTANCE
        : player.radius + e.radius;
    if (d > stop) {
      const move = Math.min(kindSpeed(e.kind, speed, faster) * dt, d - stop);
      if (e.kind !== 'form' && d <= T.OBSTACLE_SIM_RANGE) {
        walkEnemy(state, e, e.facingX * move, e.facingY * move, dt);
      } else {
        e.x += e.facingX * move;
        e.y += e.facingY * move;
      }
    }
    if (e.kind === 'elf' && d <= T.ELF_THROW_RANGE) {
      e.throwTimer -= dt;
      if (e.throwTimer <= 0) {
        e.throwTimer += T.ELF_THROW_INTERVAL;
        throwShot(state, e);
      }
    }
  }
  separate(state);
  // A push can land a snowman deep in a crowd, which one search may not clear.
  if (knocked) separate(state);
  holdTrams(state);
  updateDeer(state, dt);

  formContacts(state, safeShare >= 0.5);

  // Each enemy that touches her adds its share of the contact damage.
  const lap = lapScale(state);
  // Only the CONTACT_LIMIT largest shares among the touching enemies count; the lap scale applies
  // after the limit and after CONTACT_MAX_DPS. `topShares` is made once, so the step makes no array.
  topShares.fill(0);
  for (const e of state.enemies) {
    const share = touchShare(state, e);
    if (share > 0) {
      // Insert the share at its place, largest first; the smallest falls off the end.
      let held = share;
      for (let i = 0; i < topShares.length; i++) {
        const at = topShares[i] ?? 0;
        if (held > at) {
          topShares[i] = held;
          held = at;
        }
      }
    }
  }
  let touching = 0;
  for (const share of topShares) touching += share;
  const touchDps = Math.min(T.CONTACT_MAX_DPS, touching * T.SNOWMAN_CONTACT_DPS * powerDamage(state));

  // Contact damage. The dash dodges it and the curl cuts it.
  state.protectionTimer = Math.max(0, state.protectionTimer - dt);
  if (touching > 0 && safeShare < 1 && state.protectionTimer <= 0) {
    const taken = player.curled ? T.CURL_DAMAGE_TAKEN : 1;
    const lost = Math.min(
      player.health,
      touchDps * lap * taken * dt * (1 - safeShare),
    );
    player.health -= lost;
    state.damageTaken += lost;
    player.hurtTimer = 0.15;
    // A touch is a hit too: it dazes every enemy that touches her curled up.
    if (player.curled) for (const e of state.enemies) if (touchShare(state, e) > 0) stunEnemy(state, e);
  } else if (player.hurtTimer > 0) {
    player.hurtTimer = Math.max(0, player.hurtTimer - dt);
  }

  // Shots fly. She takes no damage from one while she dashes or is protected.
  let keepShots = 0;
  for (const sh of state.shots) {
    sh.x += sh.vx * dt;
    sh.y += sh.vy * dt;
    sh.life -= dt;
    // A tall or low solid stops a shot: she can take cover.
    if (sh.life > 0 && solidAt(state, sh.x, sh.y, sh.radius)) continue;
    // A battery that runs out leaves a cloud, and so does one that hits her.
    if (sh.life <= 0) {
      if (sh.kind === 'battery') spawnCloud(state, sh.x, sh.y);
      continue;
    }
    const reach = player.radius + sh.radius;
    const hits =
      (sh.x - player.x) ** 2 + (sh.y - player.y) ** 2 <= reach * reach;
    if (hits && hurtPlayer(state, sh.damage, dodging, state.enemies.find((e) => e.id === sh.from))) {
      if (sh.kind === 'battery') spawnCloud(state, sh.x, sh.y);
      continue;
    }
    state.shots[keepShots++] = sh;
  }
  state.shots.length = keepShots;

  // Firing.
  state.fireTimer = Math.max(0, state.fireTimer - dt);
  if (state.fireTimer <= 0 && !player.curled) {
    // She throws at the nearest snowman.
    const target = nearestEnemyInRange(state);
    if (target) {
      const dx = target.x - player.x;
      const dy = target.y - player.y;
      const d = Math.hypot(dx, dy) || 1;
      player.throwX = dx / d;
      player.throwY = dy / d;
      throwSnowballs(state, player.throwX, player.throwY);
      state.fireTimer = stats.fireInterval;
      state.events.push({ type: 'threw' });
    }
  }

  // One report of her loss in the step, counted before a revive can refill her.
  if (player.health < healthAtStart) {
    state.events.push({ type: 'hurt', amount: healthAtStart - player.health });
  }

  if (player.health <= 0) {
    if (tryRevive(state)) {
      separate(state);
    } else {
      player.health = 0;
      state.phase = 'over';
    }
  }
  // A step that ends the run gives no drop.
  if (state.phase === 'playing') dropRickyBlue(state);
}
