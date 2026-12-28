import { ITEM_SPRITES } from '../art/item-icons';
import { spriteRuns, type Sprite } from '../art/sprite';
import type { ItemId } from '../game/types';

const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

/** The pixels of a sprite, for inside an SVG. */
export function SpritePixels({ sprite }: { sprite: Sprite }) {
  return spriteRuns(sprite).map((run) => (
    <rect key={`${run.x},${run.y}`} x={run.x} y={run.y} width={run.width} height={1} fill={hex(run.color)} />
  ));
}

/** An item's sprite as crisp rectangles, scaled up by a whole number to about 64 pixels. */
export function ItemPicture({ id }: { id: ItemId }) {
  const sprite = ITEM_SPRITES[id];
  const width = sprite.rows[0]?.length ?? 0;
  const height = sprite.rows.length;
  const scale = Math.max(1, Math.floor(64 / Math.max(width, height, 1)));
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width * scale}
      height={height * scale}
      shapeRendering="crispEdges"
      className="shrink-0"
      aria-hidden="true"
    >
      <SpritePixels sprite={sprite} />
    </svg>
  );
}
