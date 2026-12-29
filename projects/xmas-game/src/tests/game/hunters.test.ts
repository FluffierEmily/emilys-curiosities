// @vitest-environment node
import { vi } from 'vitest';
import { HUNTERS, MAP_HUNTERS, announceHunter, createGame, giveItem, idleInput, step, tuning } from '../../game';
import type { Biome, GameState, HunterKind, Input, Snowman } from '../../game';
import { newHunt } from '../../game/hunters';
import { random } from '../../game/random';
import { LEVELS } from '../open-levels';

vi.mock('../../game/levels', () => import('../open-levels'));

const DT = 1 / 60;

// A wall, a boulder, and a tree in Dresden, each far from the others and from where most tests stand.
LEVELS.dresden.parts.push({ kind: 'townHouse', x: 0, y: 300, halfW: 100, halfH: 20, rise: 30, solid: true });
// A closed yard, 40 units wide inside.
for (const [x, y, halfW, halfH] of [[-780, -30, 40, 10], [-780, 30, 40, 10], [-810, 0, 10, 40], [-750, 0, 10, 40]] as const) {
  LEVELS.dresden.parts.push({ kind: 'townHouse', x: x + 1200, y: y + 900, halfW, halfH, rise: 30, solid: true });
}
LEVELS.dresden.obstacles.push({ kind: 'low', x: 330, y: 0 }, { kind: 'tall', x: 330, y: 600 });

const BIOMES = Object.keys(MAP_HUNTERS) as Biome[];
const ALL: HunterKind[] = [...HUNTERS, ...BIOMES.flatMap((b) => MAP_HUNTERS[b])];

function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = -1e9;
  s.chests.length = 0;
  s.chestTimer = Infinity;
  s.fireTimer = 1e9;
  for (const key of Object.keys(s.attackTimers) as (keyof GameState['attackTimers'])[]) s.attackTimers[key] = 1e9;
  return s;
}

function inDresden(x: number, y: number): GameState {
  const s = quiet();
  s.biome = 'dresden';
  s.stage = 2;
  s.player.x = x;
  s.player.y = y;
  return s;
}

function add(s: GameState, kind: HunterKind, x: number, y: number): Snowman {
  const e: Snowman = {
    id: s.nextId++, kind, x, y, radius: tuning.HUNTER_RADIUS[kind], health: 1000, maxHealth: 1000,
    facingX: 0, facingY: 0, hitTimer: 0, throwTimer: 0, hunt: newHunt(kind),
  };
  s.enemies.push(e);
  return e;
}

/** Runs the game and returns the types of all events. */
function run(s: GameState, seconds: number, input: Partial<Input> = {}): string[] {
  const seen: string[] = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    step(s, { ...idleInput(), ...input }, DT);
    seen.push(...s.events.map((e) => e.type));
  }
  return seen;
}

/** The kinds of the hunters alive after a mark, with or without the one that can follow the hunter of the map. */
function atMark(s: GameState, mark: number, follows = false): string[] {
  s.hunterMarks = mark;
  s.stageTime = tuning.HUNTER_TIMES[mark]! - DT / 2;
  // The first roll is the angle of the hunter of the map, the second one whether another follows.
  for (s.rng = 1; ; s.rng++) {
    const dice = { rng: s.rng } as GameState;
    random(dice);
    if (random(dice) < tuning.HUNTER_EXTRA_CHANCE === follows) break;
  }
  run(s, 2 * tuning.HUNTER_WARN + 4 * DT);
  return s.enemies.filter((e) => e.hunt).map((e) => e.kind);
}

describe('the marks of the countdown', () => {
  it('every map brings its three hunters at their marks before the portal opens, also while the earlier ones live', () => {
    for (const [stage, biome] of BIOMES.entries()) {
      const s = quiet();
      s.stage = stage;
      s.biome = biome;
      // She outlives them all, and nobody defeats them.
      s.stats.damage = 0;
      const came: string[] = [];
      while (!s.portal) {
        s.player.health = s.stats.maxHealth;
        const before = new Set(s.enemies.map((e) => e.id));
        step(s, idleInput(), DT);
        for (const e of s.enemies) if (e.hunt && !before.has(e.id)) came.push(e.kind);
      }
      expect(came.filter((kind) => !HUNTERS.includes(kind as HunterKind))).toEqual(MAP_HUNTERS[biome]);
    }
    expect(new Set(ALL).size).toBe(18);
  });

  it('a hunter arrives after the warning, on the spawn ring', () => {
    const s = quiet();
    s.stageTime = tuning.HUNTER_TIMES[0];
    run(s, tuning.HUNTER_WARN - 2 * DT);
    expect(s.enemies).toHaveLength(0);
    run(s, 3 * DT);
    const e = s.enemies[0]!;
    expect(Math.hypot(e.x - s.player.x, e.y - s.player.y)).toBeGreaterThan(tuning.SPAWN_RADIUS - 10);
  });

  it('one of those that come everywhere can follow, but not Krampus in the first stage', () => {
    for (const [mark, kind] of HUNTERS.entries()) {
      const s = quiet();
      s.stage = 5;
      expect(atMark(s, mark, true)).toEqual([MAP_HUNTERS.forest[mark], kind]);
    }
    expect(atMark(quiet(), 0)).toEqual(['rollingWreath']);
    expect(atMark(quiet(), 2, true)).toEqual(['oldFir']);
  });

  it('a new stage starts with every mark ahead and no hunter on its way', () => {
    const s = quiet();
    s.hunterMarks = 3;
    announceHunter(s, 'krampus');
    s.portal = { id: s.nextId++, x: 0, y: 0, radius: tuning.PORTAL_RADIUS };
    step(s, idleInput(), DT);
    expect(s.stage).toBe(1);
    expect([s.hunterMarks, s.hunterComing]).toEqual([0, null]);
  });
});

describe('the chase', () => {
  const cases = ALL.flatMap((kind) => [0, 5].map((mochas) => [kind, mochas] as const));
  it.each(cases)('%s catches and hurts her when she walks straight away with %i mochas', (kind, mochas) => {
    const s = quiet();
    for (let i = 0; i < mochas; i++) giveItem(s, 'mocha');
    add(s, kind, -tuning.SPAWN_RADIUS, 0);
    run(s, 20, { moveX: 1 });
    expect(s.damageTaken).toBeGreaterThan(0);
  });

  it('a hunter that walls hold back starts again on the ring with the health it had', () => {
    const s = inDresden(-600, 900);
    // Inside the closed yard of the level.
    const e = add(s, 'krampus', -780, 900);
    e.health = 7;
    run(s, 4);
    expect(e.x).toBeLessThan(-740);
    let farthest = 0;
    for (let i = 0; i < 120; i++) {
      run(s, DT);
      farthest = Math.max(farthest, Math.hypot(e.x - s.player.x, e.y - s.player.y));
    }
    expect(farthest).toBeGreaterThan(tuning.SPAWN_RADIUS - 10);
    expect(e.health).toBe(7);
  });

  it('a defeated hunter leaves a chest, also when the field holds the most', () => {
    const s = quiet();
    for (let i = 0; i < tuning.CHEST_LIMIT; i++) s.chests.push({ id: s.nextId++, x: 300, y: 50 * i, radius: tuning.CHEST_RADIUS });
    add(s, 'yuleCat', 100, 0).health = 0;
    step(s, idleInput(), DT);
    expect(s.chests).toHaveLength(tuning.CHEST_LIMIT + 1);
    expect(s.chests.at(-1)).toMatchObject({ x: 100, y: 0 });
    // It is not frozen.
    expect(s.chests.at(-1)!.ice).toBeUndefined();
  });
});

describe('the tinsel snake', () => {
  it('wraps round her and slows her until the wrap ends', () => {
    const s = quiet();
    const e = add(s, 'tinselSnake', 14, 0);
    expect(run(s, 0.5)).toContain('wrapped');
    expect(s.player.health).toBeCloseTo(100 - tuning.SNAKE_DAMAGE, 5);
    const from = s.player.x;
    run(s, 1, { moveX: 1 });
    expect(s.player.x - from).toBeCloseTo(tuning.PLAYER_SPEED * tuning.SNAKE_SLOW, 0);
    run(s, 1);
    expect(e.hunt!.state).toBe('rest');
  });

  it('a dash breaks the wrap at once', () => {
    const s = quiet();
    const e = add(s, 'tinselSnake', 14, 0);
    run(s, 0.5);
    expect(e.hunt!.state).toBe('wrap');
    run(s, DT, { dash: true });
    expect(e.hunt!.state).toBe('rest');
  });
});

describe('the Yule Cat', () => {
  it('pounces for its damage when she stands', () => {
    const s = quiet();
    add(s, 'yuleCat', tuning.CAT_STAND_DISTANCE, 0);
    run(s, tuning.CAT_READY_TIME + tuning.CAT_POUNCE_TIME + 0.1);
    expect(s.player.health).toBeCloseTo(100 - tuning.CAT_DAMAGE, 5);
  });

  it('takes her for a cat when she is curled up, and wanders off', () => {
    const s = quiet();
    const e = add(s, 'yuleCat', tuning.CAT_STAND_DISTANCE, 0);
    const seen = run(s, tuning.CAT_READY_TIME + tuning.CAT_POUNCE_TIME + 0.1, { curl: true });
    expect(seen).toContain('catFooled');
    run(s, 3, { curl: true });
    expect(s.player.health).toBe(100);
    expect(e.hunt!.state).toBe('wander');
    expect(Math.hypot(e.x, e.y)).toBeGreaterThan(40);
  });

  it('jumps over a wall that stands between them', () => {
    const s = inDresden(0, 220);
    const e = add(s, 'yuleCat', 0, 420);
    let highest = 0;
    for (let i = 0; i < 180; i++) {
      step(s, idleInput(), DT);
      if (Math.abs(e.y - 300) < 20) highest = Math.max(highest, e.hunt!.lift);
      expect(Math.abs(e.x)).toBeLessThan(1);
    }
    expect(highest).toBe(1);
    expect(e.y).toBeLessThan(280);
  });
});

describe('Krampus', () => {
  /** He throws his chain at her in the first step. */
  function thrower(s: GameState, x: number, y: number): Snowman {
    const e = add(s, 'krampus', x, y);
    e.hunt!.wait = 0;
    return e;
  }

  it('his chain pulls her to him', () => {
    const s = quiet();
    const e = thrower(s, 75, 0);
    const seen = run(s, 1.6);
    expect(seen).toContain('chainThrown');
    expect(s.player.health).toBeLessThan(100);
    expect(e.x - s.player.x).toBeLessThan(20);
  });

  it('a step to the side dodges the chain, and a boulder stops it', () => {
    const s = quiet();
    thrower(s, 75, 0);
    run(s, 1.2, { moveY: 1 });
    expect(s.player.health).toBe(100);
    const behind = inDresden(290, 0);
    thrower(behind, 366, 0);
    const seen = run(behind, 1.2);
    expect(seen).toContain('chainThrown');
    expect(behind.player.health).toBe(100);
  });

  it('a dash breaks the pull', () => {
    const s = quiet();
    const e = thrower(s, 78, 0);
    for (let i = 0; i < 120 && e.hunt!.state !== 'pull'; i++) step(s, idleInput(), DT);
    expect(e.hunt!.state).toBe('pull');
    run(s, DT, { dash: true });
    expect(e.hunt!.state).toBe('rest');
  });

  it('smashes the tree on his way', () => {
    const s = inDresden(280, 600);
    const e = add(s, 'krampus', 380, 600);
    e.hunt!.wait = 1e9;
    expect(run(s, 1.2)).toContain('obstacleBroken');
    expect(e.y).toBeCloseTo(600, 5);
  });

  it('leaves when the portal opens, and counts as no defeat', () => {
    const s = quiet();
    add(s, 'krampus', 200, 0);
    s.stageTime = tuning.STAGE_DURATION;
    s.hunterMarks = 3;
    expect(run(s, 2 * DT)).toContain('hunterLeft');
    expect(s.enemies).toHaveLength(0);
    expect([s.defeated, s.chests.length]).toEqual([0, 0]);
  });
});

describe('the hunters of the maps', () => {
  /** Runs until the hunter is in the state. */
  function until(s: GameState, e: Snowman, state: string, input: Partial<Input> = {}): void {
    for (let i = 0; i < 1800 && e.hunt!.state !== state; i++) step(s, { ...idleInput(), ...input }, DT);
    expect(e.hunt!.state).toBe(state);
  }
  /** A snowball that flies at it from her side. */
  function shoot(s: GameState, e: Snowman, fromX: number, fromY: number): number {
    const before = e.health;
    const d = Math.hypot(e.x - fromX, e.y - fromY);
    const [ux, uy] = [(e.x - fromX) / d, (e.y - fromY) / d];
    const at = e.radius + 1;
    s.snowballs.push({ id: s.nextId++, x: e.x - ux * at, y: e.y - uy * at, vx: ux * 200, vy: uy * 200, radius: 2, damage: 10, pierce: 0, life: 1, hitIds: [] } as never);
    step(s, idleInput(), DT);
    s.snowballs.length = 0;
    return before - e.health;
  }

  it('the wreath rolls by when she steps aside, and a boulder stops it', () => {
    const s = quiet();
    const e = add(s, 'rollingWreath', 64, 0);
    until(s, e, 'ready');
    run(s, tuning.WREATH.ready + 1, { moveY: 1 });
    expect(s.player.health).toBe(100);
    expect(e.x).toBeLessThan(-10);
    const behind = inDresden(300, 0);
    const b = add(behind, 'rollingWreath', 362, 0);
    until(behind, b, 'act');
    run(behind, 0.6);
    expect(b.hunt!.state).toBe('rest');
    expect(behind.player.health).toBe(100);
  });

  it('the nutcracker runs down, stops, and is weak', () => {
    const s = quiet();
    s.player.health = s.player.maxHealth = 1e4;
    const e = add(s, 'nutcracker', 40, 0);
    expect(shoot(s, e, 0, 0)).toBe(10);
    until(s, e, 'rest');
    expect(shoot(s, e, 0, 0)).toBe(10 * tuning.NUTCRACKER.weak);
    const at = e.x;
    run(s, 1, { moveX: -1 });
    expect(e.x).toBe(at);
  });

  it('the old fir stands still while she faces it, and runs when she turns her back', () => {
    const s = quiet();
    s.player.facingX = 1;
    s.player.facingY = 0;
    const e = add(s, 'oldFir', 100, 0);
    run(s, 3);
    expect(e.x).toBe(100);
    s.player.facingX = -1;
    run(s, 3);
    expect(s.player.health).toBeCloseTo(100 - tuning.FIR.damage, 5);
  });

  it('no wall holds the old fir', () => {
    const s = inDresden(0, 220);
    s.player.facingY = -1;
    s.player.facingX = 0;
    const e = add(s, 'oldFir', 0, 420);
    run(s, 4);
    expect(s.player.health).toBeLessThan(100);
    expect(Math.abs(e.x)).toBeLessThan(1);
  });

  it('no snowball hits the pike under the ice, and it bursts out where she would be', () => {
    const s = quiet();
    const e = add(s, 'icePike', 60, 0);
    expect(shoot(s, e, 0, 0)).toBe(0);
    until(s, e, 'ready');
    run(s, tuning.PIKE.ready + 0.1, { moveY: 1 });
    expect(s.player.health).toBe(100);
    expect(shoot(s, e, s.player.x, s.player.y)).toBe(10 * tuning.PIKE.weak);
  });

  it('the syringe jabs three times and sticks in the ground', () => {
    const s = quiet();
    const e = add(s, 'fluShot', 60, 0);
    const seen = run(s, 3 * (tuning.FLU_SHOT.ready + tuning.FLU_SHOT.time) + 0.1);
    expect(seen.filter((t) => t === 'leaped')).toHaveLength(tuning.FLU_SHOT.jabs);
    expect(e.hunt!.state).toBe('rest');
    expect(s.player.health).toBeCloseTo(100 - 3 * tuning.FLU_SHOT.damage, 5);
  });

  it('the plow of the ice machine stops snowballs from the front, and not from behind', () => {
    const s = quiet();
    const e = add(s, 'iceResurfacer', 100, 0);
    run(s, 0.2);
    expect(shoot(s, e, 0, 0)).toBe(0);
    expect(shoot(s, e, 200, 0)).toBe(10);
    // Her own aim does not waste throws at the plow.
    s.fireTimer = 0;
    run(s, 0.5);
    expect(s.snowballs).toHaveLength(0);
  });

  it.each([0, 5])('the ice machine does not circle her for ever with %i mochas', (mochas) => {
    for (let k = 0; k < 8; k++) {
      const s = quiet();
      for (let i = 0; i < mochas; i++) giveItem(s, 'mocha');
      const e = add(s, 'iceResurfacer', 30, 0);
      e.hunt!.dirX = Math.cos((k * Math.PI) / 4);
      e.hunt!.dirY = Math.sin((k * Math.PI) / 4);
      run(s, 5);
      expect(s.damageTaken).toBeGreaterThan(0);
    }
  });

  it.each(['moravianStar', 'lightKeeper'] as const)('%s does not stop inside a wall', (kind) => {
    // The wall lies where it would stand.
    const s = inDresden(0, 235);
    s.player.health = s.player.maxHealth = 1e4;
    add(s, kind, 0, 235 + tuning.SPAWN_RADIUS);
    run(s, 15);
    expect(s.damageTaken).toBeGreaterThan(0);
  });

  it('a snowball slows the letter down again', () => {
    const chase = (hits: boolean): number => {
      const s = quiet();
      const e = add(s, 'finalNotice', 70, 0);
      for (let i = 0; i < 120; i++) {
        if (hits && i % 20 === 0) e.hitTimer = tuning.HIT_FLASH;
        step(s, { ...idleInput(), moveX: -1 }, DT);
      }
      return Math.hypot(e.x - s.player.x, e.y - s.player.y);
    };
    expect(chase(true)).toBeGreaterThan(chase(false) + 15);
  });

  it('the stamp hits three growing circles, and a turn leaves the first', () => {
    const s = quiet();
    const e = add(s, 'rubberStamp', 60, 0);
    until(s, e, 'ready');
    run(s, tuning.STAMP.ready + 0.05, { moveY: 1 });
    expect(s.player.health).toBe(100);
    const still = quiet();
    add(still, 'rubberStamp', 60, 0);
    expect(run(still, 3 * tuning.STAMP.ready + 0.2).filter((t) => t === 'hunterStrike')).toHaveLength(3);
    expect(still.player.health).toBeCloseTo(100 - 3 * tuning.STAMP.damage, 5);
  });

  it('one ray of the star hits her, and a boulder stops it', () => {
    const s = quiet();
    add(s, 'moravianStar', 75, 0);
    run(s, 3);
    expect(s.player.health).toBeCloseTo(100 - tuning.STAR.damage, 5);
    const behind = inDresden(300, 0);
    add(behind, 'moravianStar', 375, 0);
    run(behind, 3);
    expect(behind.player.health).toBe(100);
  });

  it('the gull steals a dash, and gives it back when it falls', () => {
    const s = quiet();
    const e = add(s, 'gullThief', 55, 0);
    expect(run(s, 1.2)).toContain('dashStolen');
    expect(s.player.dashCharges).toBe(0);
    run(s, 4);
    expect(s.player.dashCharges).toBe(0);
    e.health = 0;
    expect(run(s, DT)).toContain('dashReturned');
    expect(s.player.dashCharges).toBe(1);
  });

  it('the gull stays within her range while she walks away', () => {
    const s = quiet();
    const e = add(s, 'gullThief', 55, 0);
    until(s, e, 'wander');
    for (let i = 0; i < 6; i++) {
      run(s, 1, { moveX: -1 });
      expect(Math.hypot(e.x - s.player.x, e.y - s.player.y)).toBeLessThan(tuning.FIRE_RANGE + 10);
    }
  });

  it('she gets a dash back when the gull keeps away for long enough', () => {
    const s = quiet();
    const e = add(s, 'gullThief', 55, 0);
    until(s, e, 'wander');
    until(s, e, 'stalk');
    e.x = 1e5;
    s.enemies.length = 0;
    run(s, tuning.DASH_RECHARGE + 0.1);
    expect(s.player.dashCharges).toBe(1);
  });

  it('the cannon balls miss her when she changes her way', () => {
    const s = quiet();
    add(s, 'captainKidd', 90, 0);
    for (let i = 0; i < 12; i++) run(s, 0.25, i % 4 < 2 ? { moveX: 1 } : { moveX: -1 });
    const zigzag = s.damageTaken;
    const straight = quiet();
    add(straight, 'captainKidd', 90, 0);
    run(straight, 3, { moveY: 1 });
    expect(straight.damageTaken).toBeGreaterThan(zigzag);
  });

  it('the beam of the keeper hits her at a distance, and a wall stops it', () => {
    const s = quiet();
    const e = add(s, 'lightKeeper', 88, 0);
    run(s, 4);
    expect(s.player.health).toBeLessThan(100);
    until(s, e, 'rest');
    expect(e.hunt!.reach).toBe(0);
    const behind = inDresden(0, 270);
    add(behind, 'lightKeeper', 0, 350);
    run(behind, 4);
    expect(behind.player.health).toBe(100);
  });

  it('near the keeper she is faster than his beam', () => {
    const circle = (r: number): number => {
      const s = quiet();
      const e = add(s, 'lightKeeper', r, 0);
      until(s, e, 'act');
      // The beam turns toward her, and she walks the same way round.
      const cross = e.hunt!.dirX * (s.player.y - e.y) - e.hunt!.dirY * (s.player.x - e.x);
      const way = Math.sign(cross);
      while (e.hunt!.state === 'act') {
        const dx = s.player.x - e.x;
        const dy = s.player.y - e.y;
        const d = Math.hypot(dx, dy);
        step(s, { ...idleInput(), moveX: (-dy / d) * way, moveY: (dx / d) * way }, DT);
      }
      return s.damageTaken;
    };
    expect(circle(25)).toBe(0);
    expect(circle(88)).toBeGreaterThan(0);
  });

  it('a dash gets her out of the jumper cables, and standing still does not', () => {
    const s = quiet();
    // From the ring, as it comes in play: it clamps on from much nearer.
    const e = add(s, 'jumperCables', tuning.SPAWN_RADIUS, 0);
    until(s, e, 'act', { moveX: -1 });
    run(s, DT, { dash: true, moveX: -1 });
    expect(e.hunt!.state).toBe('rest');
    expect(run(s, 1.5, { moveX: -1 })).not.toContain('shocked');
    expect(s.player.health).toBe(100);
    const still = quiet();
    add(still, 'jumperCables', 44, 0);
    expect(run(still, 1.5)).toContain('shocked');
  });

  it('the wrench comes back, and can hit her on both ways', () => {
    const s = quiet();
    const e = add(s, 'mechanic', 60, 0);
    until(s, e, 'act');
    run(s, 2.5);
    expect(s.player.health).toBeCloseTo(100 - 2 * tuning.WRENCH.damage, 5);
    expect(e.hunt!.bolts).toHaveLength(0);
  });

  it('the lemon drives through a tree and leaves puddles', () => {
    const s = inDresden(280, 600);
    const e = add(s, 'lemon', 355, 600);
    const seen = run(s, 1.6);
    expect(seen).toContain('obstacleBroken');
    expect(s.zones.filter((z) => z.kind === 'puddle').length).toBeGreaterThan(2);
    expect(s.player.health).toBeCloseTo(100 - tuning.LEMON.damage, 5);
    expect(e.x).toBeLessThan(280);
  });

  it('all heavy hunters leave when the portal opens, and a light one stays', () => {
    const s = quiet();
    add(s, 'krampus', -200, 0);
    add(s, 'moravianStar', 200, 0);
    add(s, 'icePike', 0, 200);
    s.hunterMarks = 3;
    s.stageTime = tuning.STAGE_DURATION;
    run(s, 2 * DT);
    expect(s.enemies.map((e) => e.kind)).toEqual(['icePike']);
  });
});
