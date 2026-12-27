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

/** Grows `pool` to at least `count` graphics in `parent`, and shows only the first `count`. */
export function fillPool(pool: Graphics[], parent: Container, context: GraphicsContext, count: number): void {
  while (pool.length < count) pool.push(parent.addChild(new Graphics(context)));
  for (let i = 0; i < pool.length; i++) pool[i].visible = i < count;
}
