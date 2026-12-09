# Review report: A iteration 2

- **Loop version.** v13
- **Result.** Passed. No critical issue is open. The art track stays open: see "Left to plan" on the plan board.

The review passes when no critical issue is open and every scored dimension is 7 or higher.

The project manager, who did not draw, scored Art from [the sheet of the items](../art/A-i2/sheet.png), the four PNGs, and the screenshots of the smoke test with the sprites in the game. Emily's look decides the style and the size of an item pixel. This score does not.

## Scores

| Dimension | Score, 1 to 10 | Last iteration | Evidence |
| --- | --- | --- | --- |
| Art | 8 | 8 | The four items read at once at the size of the album and at half that size on the snow. The finer pixels sit next to her coarse pixels without looking like another game, because the outline, the light, and the palette are the same. In the game, the four sprites are sharp, stand where the shapes stood, and are drawn in the right order. |

The other dimensions are not scored. The smoke test held 60 frames per second with 147 snowmen drawn as sprites.

| Item | Grade of the artist | Grade of the review | What the review saw |
| --- | --- | --- | --- |
| Mocha | 8 | 8 | A red cup with a white lid, a sleeve, and steam. No logo. The steam is faint on the snow. |
| Kaiserschmarrn | 7 | 7 | A sugared heap on a plate with plum compote. Someone who does not know the dish may see popcorn. The weakest of the four. |
| Heart necklace | 7, after Emily's correction | 7.5 | Emily corrected the first draw, a filled pink heart. It is now an open heart of two gold strands that cross at the dip and at the point. It reads as a necklace with an open heart. "Woven" rests on the two crossings. |
| Ricky & Blue | 8 | 8.5 | Two orange cats asleep in a curl. The best of the four. |

## Issues

| Id | Severity | Dimension | Evidence | Instruction | Role | State |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | Minor | Art | No enemy of a later iteration may wear red at the neck: the red scarf marks her. | A rule for the next art plan. | Project manager | Open |
| A2 | Minor | Art | `cutscene-walk-portrait.png`: on the night sky, the dark outline of her sprite shows as a faint edge that her placeholder did not have. | Decide with the sprites of the cabin scene: a lighter ground behind her, or no change. | Pixel art | Open |
| A3 | Minor | Art | `album.png`: the nine stand-ins are flat shapes of 5 by 5 next to four detailed items. | Closed by the other nine items, after Emily's look. | Pixel art | Open |
| A4 | Minor | Art | The lake keeps the old tree shape, because it used the forest tree with no change. | The lake gets its own tree with the obstacles of the biomes. | Pixel art | Open |

## Questions for Emily

1. Do the fine pixels of the items next to her coarse pixels look like one game? The lower band of the sheet shows both.
2. The necklace: is it one metal or two, and is the weave a braided rim round an open middle, or strands that cross through the middle?
3. Which cat is Ricky and which is Blue? Is one lighter, and do they have markings?
4. The compote of the Kaiserschmarrn: plum, apple sauce, or none?
5. The cup of the Mocha is red with a white lid. Another cup?
6. She turns to the side when the thumb is more than about a third to that side. Right?

## Notes for later milestones

- The HUD and the banner still draw the placeholder icons of the items. They take the item sprites when the engine draws an item pixel as half a unit.
- The other nine items cost about 35,000 tokens each on Fable 5.2. One correction by Emily cost 136,000 tokens, because the artist had to learn the real object from one sentence. Before the next items are drawn, ask Emily for a line on each personal item.
