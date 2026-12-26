// @vitest-environment node
import { vi } from 'vitest';
import { createGame, idleInput, step, tuning } from '../../game';
import type { GameState, Snowman } from '../../game';

vi.mock('../../game/levels', () => import('../open-levels'));

const DT = 1 / 60;

function snowman(s: GameState, x: number, y: number, health: number): Snowman {
  return {
    id: s.nextId++, kind: 'snowman', x, y, radius: tuning.SNOWMAN_RADIUS, health, maxHealth: 1000,
    facingX: 0, facingY: 0, hitTimer: 0, throwTimer: 0,
  };
}

describe('the lists of the step', () => {
  it('stay the same array objects when an enemy, a zone, a treat, and a chest go', () => {
    const s = createGame(1);
    s.spawnBudget = -1e9;
    s.chestTimer = 1e9;
    s.fireTimer = 1e9;
    s.attackTimers.hail = 1e9;
    s.attackTimers.clock = 1e9;
    const { enemies, zones, treats, chests } = s;
    const { x, y } = s.player;
    // The first of each pair goes in this step, the second stays.
    const gone = snowman(s, x + 300, y, 0);
    const stays = snowman(s, x + 300, y + 100, 1000);
    enemies.push(gone, stays);
    zones.push(
      { id: s.nextId++, kind: 'puddle', x: x + 200, y, radius: 10, warn: 0, life: 0.001 },
      { id: s.nextId++, kind: 'puddle', x: x + 200, y: y + 100, radius: 10, warn: 0, life: 100 },
    );
    const goneTreat = { id: s.nextId++, x: x + 200, y: y - 100, radius: 4, heal: 5, life: 0.001 };
    const staysTreat = { id: s.nextId++, x: x + 200, y: y - 150, radius: 4, heal: 5, life: 100 };
    treats.push(goneTreat, staysTreat);
    chests.push(
      { id: s.nextId++, x, y, radius: tuning.CHEST_RADIUS },
      { id: s.nextId++, x: x - 300, y, radius: tuning.CHEST_RADIUS },
    );
    step(s, idleInput(), DT);
    expect(s.enemies).toBe(enemies);
    expect(s.zones).toBe(zones);
    expect(s.treats).toBe(treats);
    expect(s.chests).toBe(chests);
    expect(s.enemies).toContain(stays);
    expect(s.enemies).not.toContain(gone);
    expect(s.zones.map((z) => z.life > 1)).toEqual([true]);
    // The defeated snowman may drop a treat of its own: look for the two that were put there.
    expect(s.treats).toContain(staysTreat);
    expect(s.treats).not.toContain(goneTreat);
    expect(s.chests).toHaveLength(1);
  });
});
