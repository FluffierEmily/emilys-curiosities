# Plan: L iteration 2

Closes the open issues of [the review of iteration 1](../reviews/L-i1.md). No new scope.

```mermaid
flowchart TD
    S([Start]) --> X1[X1 Fixes of the review, Sonnet]
    X1 --> E([Test])
```

| Task | Agent | Owned files | Done check |
| --- | --- | --- | --- |
| X1 | `builder`, Sonnet 5.5, medium | `src/game/terrain.ts`, `thin-ice.ts`, `ice.ts`, `game.ts`, `traffic.ts`, `pumps.ts`, `types.ts`, `src/engine/draw.ts`, the tests | R103 to R110, R112, R113 are closed, the three gates pass, and the tests take under 9.5 seconds |

Rules that this plan adds to the table of iteration 1:

- A dash dodges a pump blast, as it dodges every hit (R111). No code change.
- A dash that starts on ice crosses a hole of broken ice when it lands on whole ground. If it would not, she slides as before and the hole stops her.
- With no free spot near a hole, a fall puts her at the arrival spot of the level.
