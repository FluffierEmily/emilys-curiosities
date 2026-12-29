// @vitest-environment node
import { vi } from 'vitest';
import { BIOMES, BOSSES, BOSS_SCRIPTS, createGame, idleInput, step, tuning } from '../../game';
import type { Biome, BossKind, GameEvent, GameState, Input, Snowman } from '../../game';
import { puddle, shoot, slam, wave } from '../../game/boss-fight';
import { newHunt } from '../../game/hunters';
import { tryRevive } from '../../game/items';
import { updatePumps } from '../../game/pumps';
import { ICE_BROKEN, icePixelAt, updateIce } from '../../game/thin-ice';

vi.mock('../../game/levels', () => import('../open-levels'));

const DT = 1 / 60;

function quiet(biome: Biome = 'forest', stage = 0): GameState {
  const s = createGame(1);
  s.biome = biome;
  s.stage = stage;
  s.spawnBudget = -1e9;
  s.chests.length = 0;
  s.chestTimer = Infinity;
  s.hunterMarks = 3;
  s.enemyPower = 3;
  return s;
}

function run(s: GameState, seconds: number, input: Partial<Input> = {}): GameEvent[] {
  const seen: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    step(s, { ...idleInput(), ...input }, DT);
    seen.push(...s.events);
  }
  return seen;
}

/** The boss of the biome on the field. She does not shoot, and can't die. */
function fight(biome: Biome): { s: GameState; e: Snowman } {
  const s = quiet(biome);
  s.player.health = s.player.maxHealth = 1e9;
  s.stageTime = tuning.STAGE_DURATION;
  run(s, tuning.BOSS_WARN + 3 * DT);
  // Its health follows her power, so she loses it only now.
  s.stats.damage = 0;
  s.snowballs.length = 0;
  const e = s.enemies.find((q) => q.boss)!;
  return { s, e };
}

/** Lets it do one attack from the start, on a field without anything else that hurts. */
function begin(s: GameState, e: Snowman, attack: string): void {
  s.bullets.length = s.hazards.length = 0;
  Object.assign(e.boss!, { state: 'attack', attack, time: 0, before: -1, hidden: false });
}

const KINDS = BIOMES.map((biome) => [BOSSES[biome], biome] as const);
const ATTACKS = KINDS.flatMap(([kind, biome]) => Object.keys(BOSS_SCRIPTS[kind].attacks).map((attack) => [kind, attack, biome] as const));

describe('the course of a fight', () => {
  it.each(KINDS)('%s comes at the end of the countdown, and only its fall opens the portal', (kind, biome) => {
    const s = quiet(biome);
    s.player.health = s.player.maxHealth = 1e9;
    s.stageTime = tuning.STAGE_DURATION - 0.05;
    expect(run(s, 0.1)).toContainEqual({ type: 'bossComing', kind });
    expect(run(s, tuning.BOSS_WARN).map((e) => e.type)).toContain('bossArrived');
    run(s, 3);
    expect(s.portal).toBeNull();
    const e = s.enemies.find((q) => q.boss)!;
    e.health = 0;
    const seen = run(s, 0.1);
    expect(seen.map((q) => q.type)).toContain('bossBeaten');
    expect([s.bullets.length, s.hazards.length]).toEqual([0, 0]);
    expect(s.treats).toHaveLength(tuning.BOSS_TREATS);
    expect(s.portal).toBeNull();
    expect(run(s, tuning.BOSS_FALL).map((q) => q.type)).toContain('portalOpened');
    s.player.x = s.portal!.x;
    s.player.y = s.portal!.y;
    run(s, 2 * DT);
    expect([s.stage, s.boss]).toEqual([1, null]);
  });

  it('clears the field when it is announced, but not the hunter of a shrine', () => {
    const s = quiet();
    const add = (kind: Snowman['kind'], more: Partial<Snowman> = {}) =>
      s.enemies.push({ id: s.nextId++, kind, x: 60, y: 0, radius: 6, health: 9, maxHealth: 9, facingX: 1, facingY: 0, hitTimer: 0, throwTimer: 0, ...more });
    add('snowman');
    add('gingerbread');
    add('snowman', { elite: true });
    s.stageTime = tuning.STAGE_DURATION;
    run(s, DT);
    expect(s.enemies.map((e) => e.elite)).toEqual([true]);
  });

  it('staggers once at half of its health, takes more damage then, and knows a new attack after it', () => {
    const { s, e } = fight('forest');
    e.health = e.maxHealth / 2;
    expect(run(s, 2 * DT).map((q) => q.type)).toContain('bossStaggered');
    expect(e.boss!.state).toBe('stagger');
    const { health } = e;
    s.snowballs = [{ id: s.nextId++, x: e.x, y: e.y, radius: 2, vx: 1, vy: 0, life: 1, damage: 2, pierce: 0, hitIds: [] }];
    s.fireTimer = 1e9;
    run(s, DT);
    expect(health - e.health).toBeCloseTo(2 * tuning.BOSS_OPEN, 5);
    run(s, tuning.BOSS_STAGGER + 2 * tuning.BOSS_PAUSE.stag);
    expect(e.boss!.level).toBe(2);
    expect(BOSS_SCRIPTS.stag.attacks[e.boss!.attack]!.phase).toBe(2);
  });

  it('has more health in a later stage and against a stronger build, but not in full proportion', () => {
    const healthOf = (stage: number, power: number) => {
      const s = quiet('forest', stage);
      s.stats.damage *= power;
      s.stageTime = tuning.STAGE_DURATION;
      s.player.health = 1e9;
      run(s, tuning.BOSS_WARN + 3 * DT);
      return s.enemies.find((e) => e.boss)!.maxHealth;
    };
    const [first, later, strong] = [healthOf(0, 1), healthOf(4, 1), healthOf(0, 9)];
    expect(later).toBeGreaterThan(first * 2);
    expect(strong / first).toBeCloseTo(3, 0);
  });

  it('is larger than every hunter, also than one of a shrine', () => {
    const largest = Math.max(...Object.values(tuning.HUNTER_RADIUS)) * tuning.ELITE_SIZE;
    for (const r of Object.values(tuning.BOSS_RADIUS)) expect(r).toBeGreaterThan(largest);
  });

  it('is not dazed or pushed by her curl, and a full blast is not a share of its health', () => {
    const { s, e } = fight('forest');
    s.stats.damage = 1;
    s.stats.blastLevel = 3;
    expect(e.stun).toBeUndefined();
    const before = e.health;
    Object.assign(e, { x: s.player.x + 20, y: s.player.y });
    run(s, 2, { curl: true });
    run(s, DT);
    expect(e.stun).toBeUndefined();
    expect(before - e.health).toBeLessThan(e.maxHealth / 4);
  });
});

describe('what must not end a fight', () => {
  it('neither the boss nor the hunter of a shrine sinks through a hole in the ice', () => {
    const { s, e } = fight('lake');
    const at = { x: s.player.x + 60, y: s.player.y };
    s.enemies.push({ id: s.nextId++, kind: 'iceResurfacer', ...at, radius: 10, health: 9, maxHealth: 9, facingX: 1, facingY: 0, hitTimer: 0, throwTimer: 0, hunt: newHunt('iceResurfacer', true), elite: true });
    for (const q of s.enemies) s.ice!.codes[icePixelAt(q.x, q.y)] = ICE_BROKEN;
    updateIce(s, DT);
    expect(s.enemies.map((q) => q.kind)).toEqual(['boss', 'iceResurfacer']);
    expect(s.enemies).toContain(e);
  });

  it('the blast of a pump hurts it, and does not beat it', () => {
    const { s, e } = fight('suburb');
    s.stats.damage = 1;
    s.fireTimer = 1e9;
    s.pumps = [{ id: 'p', x: e.x, y: e.y, halfW: 4, halfH: 4, blastX: e.x, blastY: e.y, hits: 3, fuse: DT / 2, gone: false }];
    const { health } = e;
    updatePumps(s, DT, false);
    expect(s.pumps[0]!.gone).toBe(true);
    expect(health - e.health).toBe(tuning.BLAST_BOSS_HITS);
  });

  it('a revive does not push it', () => {
    const { s, e } = fight('forest');
    Object.assign(e, { x: s.player.x + 20, y: s.player.y });
    s.stats.revivesLeft = 1;
    s.player.health = 0;
    expect(tryRevive(s)).toBe(true);
    expect(e.x).toBe(s.player.x + 20);
  });
});

describe('the attacks', () => {
  it('every boss has four, one of them only in its second half', () => {
    for (const [kind] of KINDS) {
      const phases = Object.values(BOSS_SCRIPTS[kind].attacks).map((a) => a.phase);
      expect(phases.filter((p) => p === 1)).toHaveLength(3);
      expect(phases.filter((p) => p === 2)).toHaveLength(1);
    }
  });

  it.each(ATTACKS)('%s: %s ends, stays in bounds, and puts something on the field', (_kind, attack, biome) => {
    const { s, e } = fight(biome);
    for (const level of [1, 2] as const) {
      e.boss!.level = level;
      e.health = level === 1 ? e.maxHealth : e.maxHealth / 3;
      begin(s, e, attack);
      let made = 0;
      let steps = 0;
      for (; steps < 60 * 9 && e.boss!.attack === attack; steps++) {
        step(s, idleInput(), DT);
        made = Math.max(made, s.bullets.length + s.hazards.length);
        for (const b of [e, ...s.bullets, ...s.hazards]) expect(Number.isFinite(b.x + b.y)).toBe(true);
      }
      expect(e.boss!.state).toBe('move');
      expect(steps * DT).toBeGreaterThan(2);
      expect(made).toBeGreaterThan(0);
      expect(Math.hypot(e.x - s.player.x, e.y - s.player.y)).toBeLessThan(400);
    }
  });

  it.each(ATTACKS)('%s: %s gives her at least 0.6 seconds before the first hit', (_kind, attack, biome) => {
    const { s, e } = fight(biome);
    e.boss!.level = 2;
    e.health = e.maxHealth / 3;
    // Far enough that its body does not touch her, and near enough for the attack.
    Object.assign(e, { x: s.player.x, y: s.player.y - 88 });
    begin(s, e, attack);
    const { health } = s.player;
    run(s, 0.6);
    expect(s.player.health).toBe(health);
  });

  it('a different one follows each time', () => {
    const { s, e } = fight('suburb');
    const order: string[] = [];
    for (let i = 0; i < 60 * 40; i++) {
      const before = e.boss!.attack;
      step(s, idleInput(), DT);
      if (e.boss!.attack !== '' && e.boss!.attack !== before) order.push(e.boss!.attack);
    }
    expect(order.length).toBeGreaterThan(4);
    order.slice(1).forEach((attack, i) => expect(attack).not.toBe(order[i]));
  });

  it('keeps up with her when she walks away', () => {
    for (const [, biome] of KINDS) {
      const { s, e } = fight(biome);
      run(s, 20, { moveX: 1 });
      expect(Math.hypot(e.x - s.player.x, e.y - s.player.y), biome).toBeLessThan(tuning.BOSS_FAR + 80);
    }
  });
});

describe('what hurts', () => {
  function alone(): GameState {
    const s = quiet();
    s.player.health = s.player.maxHealth = 1e6;
    return s;
  }
  const lost = (s: GameState) => 1e6 - s.player.health;

  it('a circle hurts only when its warning is over, and only inside', () => {
    const s = alone();
    slam(s, 'ice', 0, 0, 20, 0.5);
    run(s, 0.45);
    expect(lost(s)).toBe(0);
    run(s, 0.1);
    expect(lost(s)).toBeGreaterThan(0);
    const t = alone();
    slam(t, 'ice', 60, 0, 20, 0.5);
    run(t, 1);
    expect(lost(t)).toBe(0);
  });

  it('a dash goes through a wave and a bullet', () => {
    const waveOn = (dash: boolean) => {
      const s = alone();
      // She faces down, so she dashes toward its middle.
      wave(s, 'ice', 0, 30, 170);
      while (s.hazards[0]!.radius < 19) step(s, idleInput(), DT);
      step(s, { ...idleInput(), dash }, DT);
      run(s, 0.6);
      return lost(s);
    };
    expect(waveOn(false)).toBeGreaterThan(0);
    expect(waveOn(true)).toBe(0);
  });

  it('two hits at once count as one', () => {
    const s = alone();
    for (let i = 0; i < 5; i++) shoot(s, 'spark', 1, 0, 0, 0);
    run(s, 0.1);
    const one = lost(s);
    expect(one).toBeGreaterThan(0);
    run(s, 0.1);
    expect(lost(s)).toBe(one);
  });

  it('a pool hurts again and again, and dries up', () => {
    const s = alone();
    puddle(s, 'fire', 0, 0, 12, 2);
    run(s, 3);
    const total = lost(s);
    expect(total).toBeGreaterThan(tuning.POOL_DAMAGE * 2);
    expect(s.hazards).toHaveLength(0);
    run(s, 1);
    expect(lost(s)).toBe(total);
  });
});

it('a fight repeats exactly from the same seed', () => {
  const end = (kind: BossKind) => {
    const { s, e } = fight(BIOMES.find((b) => BOSSES[b] === kind)!);
    run(s, 10);
    return [e.x, e.y, s.bullets.length, s.player.health];
  };
  for (const [kind] of KINDS) expect(end(kind)).toEqual(end(kind));
});
