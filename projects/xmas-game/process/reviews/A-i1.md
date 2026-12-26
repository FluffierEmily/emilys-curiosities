# Review report: A iteration 1

- **Loop version.** v13
- **Result.** Passed. No critical issue is open. The art track stays open: see "Left to plan" on the plan board.

The review passes when no critical issue is open and every scored dimension is 7 or higher.

The project manager, who did not draw, scored Art from [the sheet](../art/A-i1/sheet.png) and the four PNGs. The sheet shows every sprite at 3 times its size on the snow of the forest, which is what a phone shows. Emily's look at the sheet decides the style. This score does not.

## Scores

| Dimension | Score, 1 to 10 | Last iteration | Evidence |
| --- | --- | --- | --- |
| Art | 8 | Not scored | Each sprite reads as its object at game size. One palette of 23 colors, one dark outline of 1 pixel, light from the upper left on all four. |

The other dimensions are not scored. The engine does not draw the sprites yet.

| Sprite | Size | Grade of the artist | Grade of the review | What the review saw |
| --- | --- | --- | --- | --- |
| Her | 14 by 18 | 7.5 | 7.5 | The white suit reads on the snow because of the outline, and the red scarf is the first thing the eye finds. The face is 2 pixels of eyes: enough at this size. She is the smallest thing on the sheet, as the footprint demands. |
| Snowman | 17 by 18 | 8 | 8 | Top hat, carrot nose, twig arms, and a scarf. It reads at once, and five of them next to each other still read as five. |
| Christmas tree | 19 by 26 | 8 | 8.5 | Three tiers, a star, lights in three colors, and a mound of snow at the trunk. The best of the four. |
| Present | 15 by 14 | 8 | 8 | Red paper, a gold ribbon, and a bow. It reads as a present and not as a crate. |

## Issues

| Id | Severity | Dimension | Evidence | Instruction | Role | State |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | Minor | Art | The snowman wears a green scarf and she wears a red one. In a crowd the red scarf is what marks her, so no enemy of a later iteration may wear red at the neck. | Write the rule in the plan of the next art iteration. | Project manager | Open |

## Questions for Emily

The artist asked these. They change the look, so Emily decides.

1. Her hair is a dark bob to the jaw. Is that right for her?
2. The shadow on the ground is not in the sprite data. The engine draws it. Keep it so?
3. The snowman's scarf is green. Another color?
4. The twig arms are in the outline color. Brown reads worse at this size.
5. The tree stands in a mound of snow, which hides where the trunk meets the ground.

## Notes for later milestones

- The sprites have one frame. Walking and throwing frames come with the iteration that puts the sprites into the engine.
- The icons of the app are made from the present sprite by `process/tools/make-icons.mjs`. Run it again when the present changes.
