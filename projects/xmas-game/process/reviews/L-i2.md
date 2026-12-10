# Review report: L iteration 2

- **Loop version.** v14
- **Result.** Not passed: Code is 7, and R116 is critical at the corners of the level.

## Scores

| Dimension | Score, 1 to 10 | Last iteration | Evidence |
| --- | --- | --- | --- |
| Code | 7 | 6 | Every fix of the first review is in, and the dash test starts on thick ice. Near the edges of the tile the box of changed pixels grows to the whole tile. |

The other dimensions were not scored again.

## Issues

R103 to R110, R112, and R113 are closed. R111 is closed by the rule in the plan. R114 (ice per pixel) and R115 (snow outlines and shapes) from Emily are built.

| Id | Severity | Dimension | Evidence | Instruction | Role | State |
| --- | --- | --- | --- | --- | --- | --- |
| R116 | Critical at a corner, major elsewhere | Code | `engine.ts:455`, `thin-ice.ts:76`: the changed box is one box in wrapped coordinates. A change on both sides of an edge makes it the whole tile: 73 ms a step on a desktop. A change on row 0 or 1199 uploads both textures whole | Keep the box unwrapped, or split it at the edges. Upload one or two bands of rows | Engine, game logic | Open |
| R117 | Minor | Code | `terrain.ts:934`: a snowball that pierces a branch and then hits a pump gives the pump no hit | Clear the wall id only where the obstacle ends the flight | Game logic | Open |
| R118 | Minor | Code | `engine.ts:786`: the blink layer is drawn in half of all frames on the lake, with nothing to blink | Show it only while pixels count down | Engine | Open |
| R119 | Minor | Code | `terrain.ts:474`: `onSnow` reads cells of 8 units and the ice reads pixels, so they differ in a band of 4 units at a snow edge | Read the pixel of the ice layer on the lake | Game logic | Open |
| R120 | Minor | Code | The staged countdown disc is not in the list of pixels that count down, so it blinks for ever. `engine.ts:2117`: a comment of removed code | Add the pixels to the list. Delete the comment | Engine | Open |

## For Emily's play

- A fall can put her on a stepping stone with holes round it that are wider than a dash.

## Notes for later milestones

- Memory on a phone: 7 MB for the ice layer and 11.5 MB twice for its textures. The damage could be 16 bits or sparse.
