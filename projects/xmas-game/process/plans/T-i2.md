# Plan: T iteration 2

- **Loop version.** v13
- **Milestone.** T Terrain and weather
- **Scope.** The open issues in [the review of iteration 1](../reviews/T-i1.md), and one change of numbers for the Balance score. No other scope.

## Task graph

```mermaid
flowchart TD
    S([Start]) --> T1[T1 The gap, the protection, the safe time, and the forest's branches, Sonnet]
    S --> T2[T2 Three drawings and the worker pool, project manager]
    T1 --> E([Test])
    T2 --> E
```

T1 and T2 run at the same time because they own different folders.

## Tasks

| Id | Role | Model | Closes | Owned files | Done check |
| --- | --- | --- | --- | --- | --- |
| T1 | Game logic | Sonnet 5.5, a new agent | R65, R66, R67, R68, and the numbers below | `src/game/`, `src/tests/game/` | The unit tests of R65 and R66 fail before their fix and pass after it. The test of R68 checks 0.14 and 0.17 seconds. The game tests pass. |
| T2 | Engine, and the balance run's pool | Fable 5.2, the project manager: each change is under 10 lines | R70, R72, R73, R74 | `src/engine/draw.ts`, `src/tests/balance/pool.ts` | The gates pass, and the screenshots of the lake, the suburb, and the forest show the changes. |

R69 is closed by this note: a branch that would overlap gets up to 8 new places, and is left out only when none is free. A batch needs the new places to reach 5 branches.

R71 waits for Emily, because it changes a rule of the design.

## Numbers that this iteration changes

| Number | Value | What she should feel |
| --- | --- | --- |
| Scattered branches in the forest | 30% of the cells hold 2 or 3 branches, was 45% with 2 to 4 | The first stage has open ground, and few throws stop at a branch |
| Batches in the forest | 12% of the cells, was 20% | A batch is a landmark, not a wall every few steps |

The forest is the first stage, and the balance runs of iteration 1 showed that it is already the hardest part of a run. With these numbers a cell of the forest holds about 1.5 branches, was 2.65, and about 6% of her throws stop at a branch, was about 11%. The lake, Dresden, and the suburb keep their numbers.

## Risks and the test of each

| Risk | Test or check |
| --- | --- |
| The fix of R65 lets an enemy wear a branch that it only passes | The unit test of the 2 seconds of touch still passes, and a new assertion: an enemy that walks past a branch at 3 units does not wear it. |
| The protection of R66 outlasts the dash and makes her safe while she stands | The unit test of R66 checks that she is hurt again 0.2 seconds after the press. |
| Fewer branches change the staged scene of the forest, which needs two branches in view | The scene test and the screenshot of the forest. |

## Balance

No balance run and no sweep. Emily tests the balance by playing.

## Test

The three gates at the same time, then the bundle and the smoke test with the screenshots of the staged scenes.

## Review

One new experience reviewer scores Mechanics, Balance, and Controls from the diff of this iteration and the screenshots, and checks the fixes of R65 to R68 in the code.
