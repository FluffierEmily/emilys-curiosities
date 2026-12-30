// Helpers for the drawings that the engine reuses from frame to frame.
import { Graphics, type Container, type GraphicsContext } from 'pixi.js';

/** Moves `c` to the rounded position. Returns whether it moved. */
export function place(c: Container, x: number, y: number): boolean {
  const nx = Math.round(x);
  const ny = Math.round(y);
  if (c.x === nx && c.y === ny) return false;
  c.position.set(nx, ny);
  return true;
}

/**
 * Grows `pool` to at least one graphic for each of `items` in `parent`, gives each the drawing
 * of its item, and shows only the first `items.length`.
 */
export function fillKinds<T>(pool: Graphics[], parent: Container, items: T[], contextOf: (item: T) => GraphicsContext): void {
  items.forEach((item, i) => {
    const c = contextOf(item);
    if (i === pool.length) pool.push(parent.addChild(new Graphics(c)));
    else if (pool[i].context !== c) pool[i].context = c;
  });
  for (let i = 0; i < pool.length; i++) pool[i].visible = i < items.length;
}

/**
 * Sorts `pool` so that each of `items` keeps the graphic it had. `owners` holds the ids of the last
 * call. When one leaves the front of the list, all after it move up, and a graphic is slow to give
 * another drawing.
 */
export function keepGraphics(pool: Graphics[], owners: number[], items: readonly { id: number }[]): void {
  let same = true;
  for (let i = 0; same && i < items.length && i < owners.length; i++) same = owners[i] === items[i]!.id;
  if (!same) {
    const held = new Map<number, Graphics>();
    for (let i = 0; i < owners.length; i++) held.set(owners[i]!, pool[i]!);
    const kept = items.map(({ id }) => {
      const g = held.get(id);
      held.delete(id);
      return g;
    });
    const free = [...held.values(), ...pool.slice(owners.length)];
    const sorted: Graphics[] = [];
    for (const g of kept) {
      const next = g ?? free.shift();
      // None is left for the rest: the caller makes more, at the end of the pool.
      if (!next) break;
      sorted.push(next);
    }
    const used = new Set(sorted);
    for (const g of pool) if (!used.has(g)) sorted.push(g);
    pool.splice(0, pool.length, ...sorted);
  }
  owners.length = items.length;
  for (let i = 0; i < items.length; i++) owners[i] = items[i]!.id;
}

/** Grows `pool` to at least `count` graphics in `parent`, and shows only the first `count`. */
export function fillPool(pool: Graphics[], parent: Container, context: GraphicsContext, count: number): void {
  while (pool.length < count) pool.push(parent.addChild(new Graphics(context)));
  for (let i = 0; i < pool.length; i++) pool[i].visible = i < count;
}
