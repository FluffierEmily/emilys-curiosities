# Review report: L iteration 3

- **Loop version.** v14
- **Result.** Passed

## Scores

| Dimension | Score, 1 to 10 | Last iteration | Evidence |
| --- | --- | --- | --- |
| Code | 8 | 7 | R116 to R120 are closed. The boxes of changed ice stay small at an edge and at a corner, and no changed pixel is left out. |

The scores of iteration 1 stand for the other dimensions: Mechanics 8, Balance 7 (provisional), Performance 8, Gift fit 7.

## Issues

| Id | Severity | Dimension | Evidence | Instruction | Role | State |
| --- | --- | --- | --- | --- | --- | --- |
| R121 | Minor | Code | `thin-ice.test.ts`, the corner test: it checks the number and the area of the boxes, so a `mark` that drops pixels would pass. No test fills the 8 boxes | Check that each changed pixel lies in a box, and fill the boxes once | Game logic | Open, in the backlog |
| R122 | Minor | Code | `engine.ts:1589`: the staged ice of the debug handle clamps its box at the edge of the tile | Mark the staged pixels through `mark` | Engine | Open, in the backlog |

## Notes for later milestones

- `onSnow` could read the ice layer: one lookup, and snow and ice agree by design.
- Each texture upload has a fixed cost on some phones. A corner gives 4 calls. Check on a phone.
