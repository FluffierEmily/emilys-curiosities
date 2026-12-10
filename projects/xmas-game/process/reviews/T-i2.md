# Review report: T iteration 2

- **Loop version.** v13
- **Result.** Passed. T closes. No critical issue is open.

The review passes when no critical issue is open and every scored dimension is 7 or higher.

One new reviewer scored Mechanics, Balance, Controls, and Code from the diff of this iteration and eight screenshots. Gift fit keeps its score from iteration 1.

## Scores

| Dimension | Score, 1 to 10 | Last iteration | Evidence |
| --- | --- | --- | --- |
| Mechanics | 8 | 7 | Her protection lasts 0.15 seconds from the press, whatever stops the move, and a gap no longer holds an enemy. Damage over time is exact at every step size. |
| Controls | 8, provisional | 7 | The gust reads apart from snow, the trash bag apart from the battery, and the boulder has no face. On the lake the gust is a darker blue on blue ice, and its rim and its white stones carry it. Nobody has played on a real phone. |
| Balance | 7, provisional | 6 | A cell of the forest holds about 1.5 branches, was 2.65, so fewer throws stop in the first stage. Hail and ice did not change. Nothing was measured in play. |
| Art | Not scored | Not scored | |
| Sound | Not scored | Not scored | |
| Menus | Not scored | Not scored | No change. |
| Performance | Not scored | Not scored | The smoke test held 60 frames per second with 148 snowmen. |
| Code | 8 | 7 | The fixes are right, and their tests check the mechanics. One rounding error at a step of 0.1 second: N2, fixed after the review. |
| Gift fit | 8, from iteration 1 | 8 | Not scored again. |

## Issues

| Id | Severity | Dimension | Evidence | Instruction | Role | State |
| --- | --- | --- | --- | --- | --- | --- |
| R65 | Major | Code | `wearTouched` wears every branch that an enemy touches, on both paths. The test aims an enemy at a gap and expects it at her within 3 seconds. A second test: an enemy that passes at 3 units wears nothing. | | Game logic | Closed |
| R66 | Major | Mechanics | `player.safeTimer` runs 0.15 seconds from the press. The tests stop a dash and a slide at a solid and check her at 0.1 and 0.2 seconds. | | Game logic | Closed |
| R67 | Minor | Code | The safe share is counted inside the step. A test at a step of 4/60 second expects a loss of exactly 0.25. | | Game logic | Closed |
| R68 | Minor | Code | The test checks unhurt at 0.133 seconds and hurt at 0.167. | | Game logic | Closed |
| R70 | Minor | Code | The pool rejects when a worker exits. | | Project manager | Closed |
| R71 | Minor | Balance | See [iteration 1](T-i1.md). | | Game logic | Waits for Emily |
| R72 | Minor | Controls | The gust is storm blue with a dark rim. | | Project manager | Closed |
| R73 | Minor | Controls | The bag is dark green with a grey tie. | | Project manager | Closed |
| R74 | Minor | Controls | The boulder has one crack and a tuft of moss. | | Project manager | Closed |
| N2 | Minor | Code | At a step of 0.1 second, 0.15 - 0.1 gives 0.0499999 in floating point, so the half-safe second step did not dodge a single hit. The game runs at 1/60 second and the balance run at 4/60, so no player met it. | Round the safe share. One test at a step of 0.1 second. | Project manager | Closed: the test failed before the fix and passes after it |

## Emily's issue after the review

| Issue | Result | Evidence |
| --- | --- | --- |
| E9: "trees and boulders both block dashes" | Done | The project manager had read the design as: a dash passes over a low solid. `dashPlayer` now stops at every solid. The unit test dashes at a tall and at a low solid, and it failed for the low solid before the change. |

## For Emily's play

The seven questions of [iteration 1](T-i1.md) stay open. New ones:

- On the lake, does the storm-blue gust on the blue ice read as hail, and not as open water?
- Does the dark green trash bag read as a bag and not as a bush?
- With fewer branches, does the forest still feel like a forest?
- A dash into a tree keeps her safe for the rest of the 0.15 seconds. Does that feel fair?
