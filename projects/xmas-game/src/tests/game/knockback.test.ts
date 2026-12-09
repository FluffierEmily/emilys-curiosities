// @vitest-environment node
import { createGame, idleInput, obstaclesNear, step, tuning } from '../../game';
import type { Obstacle } from '../../game';

function setup(weights: number) {
  const s = createGame(1);
  s.spawnBudget = -1e9;
  s.chestTimer = 1e9;
  s.clearX = 1e7;
  s.clearY = 1e7;
  s.fireTimer = 1e9;
  s.items.weights = weights;
  s.stats.knockback = weights > 0 ? tuning.WEIGHTS_KNOCKBACK : 0;
  const all = obstaclesNear(s, 0, 0, 3000);
  const tree = all.find(
    (c: Obstacle) =>
      c.kind === 'tall' &&
      !all.some((d) => d !== c && Math.hypot(d.x - c.x, d.y - c.y) < 120),
  )!;
  const reach = tree.radius + tuning.SNOWMAN_RADIUS;
  s.player.x = tree.x - 150;
  s.player.y = tree.y;
  const e = {
    id: s.nextId++,
    kind: 'snowman' as const,
    x: tree.x - reach - 1,
    y: tree.y,
    radius: tuning.SNOWMAN_RADIUS,
    health: 1000,
    maxHealth: 1000,
    facingX: 0,
    facingY: 0,
    hitTimer: 0,
    throwTimer: 0,
  };
  s.enemies.push(e);
  s.snowballs.push({
    id: s.nextId++,
    x: e.x - 3,
    y: e.y,
    radius: tuning.SNOWBALL_RADIUS,
    vx: tuning.SNOWBALL_SPEED,
    vy: 0,
    damage: s.stats.damage,
    pierce: 0,
    hitIds: [],
    life: 1,
  });
  return { s, e, tree };
}

describe('the knockback of a snowball', () => {
  it('breaks a tall solid, and costs the enemy two snowballs, once she holds the weights', () => {
    const { s, e, tree } = setup(1);
    step(s, idleInput(), 1 / 60);
    expect(s.broken).toContain(tree.id);
    expect(e.health).toBe(1000 - 3 * s.stats.damage);
  });

  it('stops at the tall solid and breaks nothing without the weights', () => {
    const { s, e } = setup(0);
    step(s, idleInput(), 1 / 60);
    expect(s.broken).toHaveLength(0);
    expect(e.health).toBe(1000 - s.stats.damage);
  });
});
