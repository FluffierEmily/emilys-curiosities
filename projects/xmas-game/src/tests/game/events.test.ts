// @vitest-environment node
import { vi } from 'vitest';
import { createGame, giveItem, icePixelAt, idleInput, step, tuning } from '../../game';
import type { GameEvent, GameState, Input } from '../../game';
import { ICE_THIN_MAX, ICE_THIN_MIN } from '../../game/thin-ice';

vi.mock('../../game/levels', () => import('../open-levels'));

const DT = 1 / 60;

/** A run with no spawns, no chests, no random attacks, and no throwing. */
function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = -1e9;
  s.chestTimer = 1e9;
  s.fireTimer = 1e9;
  s.attackTimers.hail = 1e9;
  s.attackTimers.clock = 1e9;
  return s;
}

function go(s: GameState, input: Partial<Input> = {}): GameEvent[] {
  step(s, { ...idleInput(), ...input }, DT);
  return s.events;
}

function count(events: GameEvent[], type: GameEvent['type']): number {
  return events.filter((e) => e.type === type).length;
}

function addEnemy(s: GameState, x: number, y: number, health = 1000, kind: 'snowman' | 'form' = 'snowman') {
  s.enemies.push({
    id: s.nextId++, kind, x, y, radius: tuning.SNOWMAN_RADIUS, health, maxHealth: health,
    facingX: 0, facingY: 0, hitTimer: 0, throwTimer: 0,
  });
}

describe('the events of the sounds', () => {
  it('threw: one event when a snowball leaves, none while she waits', () => {
    const s = quiet();
    s.fireTimer = 0;
    expect(count(go(s, { aimX: 1, aimY: 0 }), 'threw')).toBe(1);
    expect(count(go(s, { aimX: 1, aimY: 0 }), 'threw')).toBe(0);
  });

  it('enemyDefeated: reports the kind of an enemy that dies, and none for a form', () => {
    const s = quiet();
    addEnemy(s, 300, 0, 0);
    expect(go(s)).toContainEqual({ type: 'enemyDefeated', kind: 'snowman' });
    const f = quiet();
    addEnemy(f, 300, 0, 0, 'form');
    expect(count(go(f), 'enemyDefeated')).toBe(0);
    expect(f.defeated).toBe(1);
  });

  it('hurt: reports the health she lost, once in a step', () => {
    const s = quiet();
    s.player.x = 0;
    s.player.y = 0;
    addEnemy(s, 11, 0);
    addEnemy(s, -11, 0);
    const events = go(s);
    expect(count(events, 'hurt')).toBe(1);
    const hurt = events.find((e) => e.type === 'hurt');
    expect(hurt?.type === 'hurt' && hurt.amount).toBeCloseTo(s.player.maxHealth - s.player.health, 9);
    expect(count(go(quiet()), 'hurt')).toBe(0);
  });

  it('hurt: a revive in the step does not hide the loss', () => {
    const s = quiet();
    giveItem(s, 'necklace');
    s.player.x = 0;
    s.player.y = 0;
    s.player.health = 0.001;
    addEnemy(s, 11, 0);
    const events = go(s);
    expect(count(events, 'revived')).toBe(1);
    expect(count(events, 'hurt')).toBe(1);
  });

  it('dashed: one event when a dash starts', () => {
    const s = quiet();
    expect(count(go(s, { dash: true }), 'dashed')).toBe(1);
    expect(count(go(s, { dash: true }), 'dashed')).toBe(0);
  });

  it('curlStarted and curlReleased: one each, and none while she holds', () => {
    const s = quiet();
    expect(count(go(s, { curl: true }), 'curlStarted')).toBe(1);
    const held = go(s, { curl: true });
    expect(count(held, 'curlStarted') + count(held, 'curlReleased')).toBe(0);
    const let_go = go(s);
    expect(count(let_go, 'curlReleased')).toBe(1);
    expect(count(let_go, 'curlStarted')).toBe(0);
  });

  it('gustStarted: when the shadow ends, not before', () => {
    const s = quiet();
    s.player.x = 0;
    s.zones.push({ id: s.nextId++, kind: 'hail', x: 500, y: 0, radius: 20, warn: 1.5 * DT, life: 6 });
    expect(count(go(s), 'gustStarted')).toBe(0);
    expect(count(go(s), 'gustStarted')).toBe(1);
    expect(count(go(s), 'gustStarted')).toBe(0);
  });

  it('iceGivingWay: when the thin ice under her reaches 0, once', () => {
    const s = quiet();
    s.biome = 'lake';
    go(s);
    const ice = s.ice!;
    const index = icePixelAt(s.player.x, s.player.y);
    ice.codes[index] = ICE_THIN_MAX;
    ice.damage[index] = ICE_THIN_MAX - ICE_THIN_MIN - 1e-6;
    expect(count(go(s), 'iceGivingWay')).toBe(1);
    expect(count(go(s), 'iceGivingWay')).toBe(0);
  });

  it('healed: the slow healing of the PJs reports nothing', () => {
    const s = quiet();
    s.stats.regen = 5;
    s.player.health = 10;
    expect(count(go(s), 'healed')).toBe(0);
    expect(s.player.health).toBeGreaterThan(10);
  });
});
