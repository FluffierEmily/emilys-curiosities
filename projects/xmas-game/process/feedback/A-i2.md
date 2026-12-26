# Feedback report: A iteration 2

- **Loop version.** v13
- **Review result.** Passed with 0 critical issues open. Art scored 8.

## Numbers

| Measure | Count |
| --- | --- |
| Agents started on Haiku 5.5 | 0 |
| Agents started on Sonnet 5.5 | 0 |
| Agents started on Opus 5.5 | 1: the sprites in the engine |
| Agents started on Fable 5.2 | 2 at high effort: the four items, and the redraw of the necklace |
| Tasks that needed a follow-up message | 0 |
| Tasks that moved one model up | 0 |
| Fix attempts in Test | 0 |
| Review issues that Test should have caught | 0 |
| Agent tokens in Develop | 409,000: the items 145,000, the engine 128,000, the necklace 136,000 |
| Agent tokens in Test | 0 |
| Agent tokens in Review | 0. The project manager reviewed. |
| Redraws of one sprite | At most 3, inside the limit |

## Fixes from the last report

- **Wait for Emily's look before more sprites are drawn.** Emily asked for the items herself, so four were drawn. The other nine wait.
- **Try one item on Opus 5.5.** Not done. The size of an item was new, and the first four set the style for the other nine.

## Problems

### A personal item was drawn from its name

- **What went wrong.** The necklace was a filled pink heart. The real one is an open, woven heart of white and gold metal. Emily corrected it, and the redraw cost 136,000 tokens.
- **Why.** `GAME_DESIGN.md` said "the heart-shaped necklace Emily gave her" and nothing else. The first sprite of her already had a pink heart, the palette named the pink after the necklace, and nobody had asked Emily.
- **How to fix it.** Before a personal item or person is drawn, the project manager asks Emily for one line on how it looks, and writes it into `GAME_DESIGN.md`. That holds for the two cats, the PJs, the food, Emily's sprite, and the cabin.
- **Loop change.** None. It is a rule for the plans of the art track.

### The redraw of one sprite cost as much as four sprites

- **What went wrong.** The second artist used 136,000 tokens and 24 tool calls for one item and three pixels of her sprite.
- **Why.** A new agent read the format, the palette, and the sheets again, and a high effort setting makes each draw long. The first artist had 145,000 tokens of history, so the token rule said to start a new one.
- **How to fix it.** Collect Emily's corrections of a sheet and give them to one artist in one task. One correction alone waits for the next art task, unless Emily wants it at once.
- **Loop change.** None.

## What worked

- The engine task needed one helper: a drawing from a sprite, built once. The four drawings took their sprites with no change to the engine loop, and the frame rate held.
- The sheet with both pixel sizes side by side gives Emily the picture that her question about the resolution needs.

## Model fit

| Role | Model used | Verdict | Reason |
| --- | --- | --- | --- |
| Pixel art | Fable 5.2 at high effort | Keep for personal items. Try Opus 5.5 on one plain item of the next nine. | Four items at grade 7 or more. The cats and the necklace need the best model. A cup may not. |
| Engine | Opus 5.5 | Keep | The sprites, the facing rule, and the cutscene in 53 tool calls, with screenshots as its own check. |
| Art review | Fable 5.2, the project manager | Keep | Two sheets and three screenshots. |
