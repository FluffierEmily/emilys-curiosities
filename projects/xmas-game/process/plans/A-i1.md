# Plan: A iteration 1

- **Loop version.** v13
- **Milestone.** A Art track. It runs beside M4, as [the roadmap](../roadmap.md) says.
- **Scope.** The sprite format, the script that renders a sprite to a PNG, and four sprites: her, a snowman, the Christmas tree, and the present. Emily looks at these four before the other sprites are drawn, so that a style she does not want costs four sprites and not forty.

The rules come from "Player character", "Art and audio", and "Terrain and weather" in [GAME_DESIGN.md](../../GAME_DESIGN.md).

## Task graph

```mermaid
flowchart TD
    S([Start]) --> A0[A0 The sprite format, project manager]
    A0 --> A1[A1 The render script and four sprites, Fable at high effort]
    A1 --> A2[A2 Art review, project manager]
    A2 --> E([Test])
```

## Tasks

| Id | Role | Model | Owned files | Done check |
| --- | --- | --- | --- | --- |
| A0 | Project manager | Fable 5.2 | `src/art/sprite.ts` | Typecheck passes. |
| A1 | Pixel art | Fable 5.2 at high effort, a new agent | `src/art/palette.ts`, `src/art/sprites/`, `process/tools/render-sprite.mjs`, `process/art/A-i1/`, `src/tests/art/sprites.test.ts` | The script writes one PNG of each sprite and one sheet of all four on the snow of the forest. Each sprite has a grade of 7 or more from the agent's own look at its PNG, after at most 3 redraws. One test: `spriteProblems` finds nothing in any sprite. |
| A2 | Art review | Fable 5.2, the project manager, who did not draw | `process/reviews/A-i1.md` | A score for Art from the PNGs. |

## The format

A sprite is data: rows of characters, a color for each character, and the pixel that sits on the body's place. See `Sprite` in `src/art/sprite.ts`. The engine, the album, and the render script all read the same data.

## Rules for the four sprites

- One pixel of a sprite is one unit of the game. A sprite keeps the footprint of the placeholder shape that it replaces in `src/engine/draw.ts`, so that the collision circle still fits.
- One shared palette in `src/art/palette.ts`, with at most 24 colors for the forest set.
- One outline style: a dark outline of 1 pixel round every sprite, in the outline color of the HUD.
- Light comes from the upper left.
- Her white suit must read on the snow of the forest, and her red scarf must read at game size.
- The tree is a Christmas tree. Only its base blocks, so its crown may stand high above the base.
- The present is a box in wrapping paper with a ribbon and a bow.
- No brand logo, and nothing copied from another game.

## Not in this iteration

- The engine still draws the placeholder shapes. A later iteration of the art track puts the sprites into the engine, after M4 has released the engine files.
- Animation frames, the other enemies, the items, the other biomes, Emily's sprite, and the cabin.

## Risks and the test of each

| Risk | Test or check |
| --- | --- |
| A row of a sprite is too short, or a character has no color, and the sprite draws wrong | The test with `spriteProblems`. |
| A sprite reads well at 8 times its size and not at game size | The sheet shows every sprite at 3 times its size, which is what a phone shows. The grade is for that picture. |
| Emily does not want the style | Four sprites only. Emily looks at the sheet before more are drawn. |

## Test

The three gates of the loop. No smoke test for the art track: the engine does not draw the sprites yet.

## Review

The project manager scores Art from the PNGs. Emily reviews the sheet.
