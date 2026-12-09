# Plan: A iteration 3

- **Loop version.** v13
- **Milestone.** A Art track.
- **Scope.** The other nine items, at 32 by 32 pixels. Emily said how each one looks in an interview before this plan. Her answers are the notes of the item table in "Items" in [GAME_DESIGN.md](../../GAME_DESIGN.md).

The size and the style come from [Plan A iteration 2](A-i2.md). Emily found that size fine.

## Task graph

```mermaid
flowchart TD
    S([Start]) --> A7[A7 Five items, Fable at high effort]
    A7 --> A8[A8 Four items, Fable at high effort]
    A8 --> A9[A9 Art review, project manager]
    A9 --> E([Test])
```

The two artists run one after the other, because both add colors to the one palette and entries to the one index.

## Tasks

| Id | Role | Model | Owned files | Done check |
| --- | --- | --- | --- | --- |
| A7 | Pixel art | Fable 5.2 at high effort, a new agent | `src/art/palette.ts`, `src/art/items/`, `src/art/item-icons.ts`, `process/tools/render-sprite.mjs`, `process/art/A-i3/`, `src/tests/art/sprites.test.ts` | Mate, Matcha latte, Sprouts, Merci chocolates, and Weights each have a grade of 7 or more from the agent's own look, after at most 3 redraws. The art test passes. |
| A8 | Pixel art | Fable 5.2 at high effort, a new agent | The same files, after A7 | Potato-carrot salad, Moro de guandules, Tostones, and Christmas PJs, with the same check. The sheet shows all 13 items. |
| A9 | Art review | Fable 5.2, the project manager, who did not draw | `process/reviews/A-i3.md` | A score for Art from the sheet. |

## The nine items

| Item | Emily's words |
| --- | --- |
| Mate | A clear glass mug with a handle, yellow-green tea, and the string and tag of the tea bag over the rim. |
| Matcha latte | Iced, in a tall clear glass: layers of green matcha and white milk, ice cubes, and a straw. |
| Sprouts | The jar leans upside down at an angle on a small stand to drain. A mesh lid. |
| Merci chocolates | A closed, flat box. The picture on the box shows chocolate sticks, fanned out. No logo and no letters. |
| Weights | One dumbbell of dark metal. |
| Potato-carrot salad | A bowl of creamy white salad with cubes of potato and of orange carrot. |
| Moro de guandules | An open silver caldero with yellow rice, pigeon peas, and 2 olives. |
| Tostones | A sealed snack bag, like a bag of chips, with a picture of tostones on it. No logo and no letters. |
| Christmas PJs | A top and pants, laid out, in red with white patterns of snowflakes. |

## Rules

- The rules of iteration 2: 32 by 32, one dark outline of 1 pixel, light from the upper left, the one palette.
- The palette may grow by at most 14 colors in this iteration: clear glass, the greens of the drinks and the sprouts, and the silver of the pot are new.
- No letters, no numbers, no brand logo, and nothing copied from a package. The box of chocolates and the snack bag show a drawing of their food, not the design of a real package.
- Clear glass on a dark and on a light ground: the outline and one highlight carry the glass, and the drink shows through.
- The four items of iteration 2 do not change.

## Not in this iteration

The items in the HUD and the banner of the engine, the treat, the portal, the other enemies, and the biomes.

## Risks and the test of each

| Risk | Test or check |
| --- | --- |
| Three drinks in glasses look the same at the size of the album | The sheet shows all 13 items in one row of each size. The review compares the mug, the tall glass, and the cup. |
| The second artist changes a color that the first one used | The second artist only adds colors. The art test and the sheet show every item again. |
| A row of an item is too short, or a character has no color | The test with `spriteProblems`. |

## Test

The three gates. The smoke test once, for the screenshot of the album.

## Review

The project manager scores Art from the sheet. Emily reviews the sheet.
