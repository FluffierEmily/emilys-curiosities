# Plan: A iteration 2

- **Loop version.** v13
- **Milestone.** A Art track. It runs beside M4.
- **Scope.** Emily's request E13: the items get more pixels than the rest of the game. This iteration sets the size and draws four of the 13 items at that size. Emily looks at them before the other nine are drawn. Emily's request E15 joined after the start: the four sprites of iteration 1 show in the game and in the cutscene.

The items come from "Items" in [GAME_DESIGN.md](../../GAME_DESIGN.md). The style comes from [Plan A iteration 1](A-i1.md) and [its review](../reviews/A-i1.md).

## Task graph

```mermaid
flowchart TD
    S([Start]) --> A4[A4 Four items at 32 by 32, Fable at high effort]
    S --> A6[A6 The four sprites in the engine, Opus]
    A4 --> A5[A5 Art review, project manager]
    A6 --> A5
    A5 --> E([Test])
```

## Tasks

| Id | Role | Model | Owned files | Done check |
| --- | --- | --- | --- | --- |
| A4 | Pixel art | Fable 5.2 at high effort, a new agent | `src/art/palette.ts`, `src/art/items/`, `src/art/item-icons.ts`, `process/tools/render-sprite.mjs`, `process/art/A-i2/`, `src/tests/art/sprites.test.ts` | The script writes one PNG of each item and one sheet. Each item has a grade of 7 or more from the agent's own look at its PNG, after at most 3 redraws. The test with `spriteProblems` covers the items. |
| A6 | Engine | Opus 5.5 | `src/engine/draw.ts`, `src/engine/engine.ts`, `src/engine/cutscene.ts`, `src/tests/engine/drawings.test.ts` | The engine draws her, the snowman, the tree of the forest, and the present from the sprite data. The tests of `src/tests/engine/` and `src/tests/integration/` pass. The screenshots of the staged scene show the sprites. |
| A5 | Art review | Fable 5.2, the project manager, who did not draw | `process/reviews/A-i2.md` | A score for Art from the PNGs. |

## The size of an item

- An item sprite is 32 by 32 pixels. The stand-ins were 5 by 5.
- One pixel of an item is half a pixel of a character. An item that is as large on the screen as the present has 4 times the pixels of the present.
- The album shows an item at about 64 CSS pixels, so one item pixel is 2 CSS pixels. The menus task of [Plan M4 iteration 2](M4-i2.md) sets that size.
- In the HUD and in the banner, the engine will draw an item pixel as half a unit of the game. That belongs to the later iteration that puts the sprites into the engine. Until then the HUD keeps its placeholder icons.
- The sprite format does not change. A sprite has no size of its own: the reader decides how large a pixel is.

## The four items

One of each kind of shape, so that the size is tested on easy and on hard ones.

| Item | Tier | Why this one |
| --- | --- | --- |
| Mocha | Common | A cup: a simple shape with steam. |
| Kaiserschmarrn | Legendary | Food on a plate, the hardest kind to read. |
| Heart necklace | Legendary | A thin chain and a small heart: it shows what the finer pixels are for. |
| Ricky & Blue | Legendary | The two cats. The most personal item. |

## Rules

- The palette, the outline of 1 pixel in the outline color, and the light from the upper left of iteration 1. The palette may grow by at most 12 colors for the items, in its own block.
- No letters, no numbers, no brand logo, and nothing copied from another game or from a package.
- The other nine items keep their stand-ins in `src/art/item-icons.ts`.
- The sheet shows the four items twice: at the size of the album on the navy of the menus, and at the size of the HUD next to her sprite on the snow, so that Emily sees the two pixel sizes side by side.

## A6: the sprites in the game

A6 starts when task G3 of [Plan M4 iteration 2](M4-i2.md) has released the engine files.

- One helper builds a drawing from a sprite, once, as every drawing of `draw.ts` is built.
- Her, the snowman, the tree of the winter forest, and the present take their sprites. The collision circles do not change.
- She faces the way she moves. The flash of a hit, the curl, and the dash keep working.
- The crown of a tree stands above its base. She is drawn in front of a tree when she stands below its base, and behind its crown when she stands above it.
- In the cutscene, her sprite walks to the cabin. Emily's sprite, the cats, and the cabin are not drawn yet and keep their shapes.
- Gingerbread, elves, the other obstacles, and the other biomes keep their shapes until their sprites exist.

## Not in this iteration

The other nine items, the treat, the portal, and the items in the HUD of the engine.

## Risks and the test of each

| Risk | Test or check |
| --- | --- |
| Fine pixels next to coarse ones look like two games | The sheet shows both side by side. Emily decides. |
| Emily wants another size | Four items only. |
| A row of an item is too short, or a character has no color | The test with `spriteProblems`. |

## Test

The three gates. No smoke test for the art.

## Review

The project manager scores Art from the PNGs. Emily reviews the sheet.
