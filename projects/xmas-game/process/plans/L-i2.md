# Plan: L iteration 2

Closes the open issues of [the review of iteration 1](../reviews/L-i1.md). No new scope.

```mermaid
flowchart TD
    S([Start]) --> X1[X1 Fixes of the review, Sonnet]
    X1 --> W6[W6 Ice per pixel, Sonnet]
    W6 --> W7[W7 Draw the ice per pixel, Sonnet]
    W7 --> E([Test])
```

| Task | Agent | Owned files | Done check |
| --- | --- | --- | --- |
| X1 | `builder`, Sonnet 5.5, medium | `src/game/terrain.ts`, `thin-ice.ts`, `ice.ts`, `game.ts`, `traffic.ts`, `pumps.ts`, `types.ts`, `src/engine/draw.ts`, the tests | R103 to R110, R112, R113 are closed, the three gates pass, and the tests take under 9.5 seconds |

Rules that this plan adds to the table of iteration 1:

- A dash dodges a pump blast, as it dodges every hit (R111). No code change.
- A dash that starts on ice crosses a hole of broken ice when it lands on whole ground. If it would not, she slides as before and the hole stops her.
- With no free spot near a hole, a fall puts her at the arrival spot of the level.

## Emily's finding during the iteration

Her words: "ice state needs to be revealed pixel by pixel with a map layer instead of square grid batches". An issue from Emily outranks the reviewers, so it joins this iteration as R114.

| Task | Agent | Owned files | Done check |
| --- | --- | --- | --- |
| W6 | `builder`, Sonnet 5.5, medium | `src/game/thin-ice.ts`, `terrain.ts`, `types.ts`, `tuning.ts`, `index.ts`, `src/tests/integration/thin-ice.test.ts` | The thin ice tests pass on the layer of pixels |
| W7 | `builder`, Sonnet 5.5, medium | `src/engine/engine.ts`, `draw.ts`, `debug.ts`, `process/tools/playtest-cdp.mjs` | The staged ice shows cracks that grow pixel by pixel and a round hole |

The layer has one byte for each unit of the level, 1200 by 1200:

| Code | Meaning |
| --- | --- |
| 0 | Not looked at yet. The first touch reads the ground of the level |
| 1 | Never breaks: thick ice, snow, wood, a building |
| 2 to 201 | Thin ice. 2 is whole, 201 is at 0 |
| 202 to 254 | At 0 and counting down the 2 seconds |
| 255 | Broken: open water |

| Rule | Number | What she should feel |
| --- | --- | --- |
| The drain falls off from her feet | Full under her centre, none at 9 units | The ice gives way under her feet first, and the hole is round |
| Cracks | A fixed pattern gives each pixel of a crack line the damage at which it shows | Cracks start under her and grow outward as she stays |
| A hole | Every pixel breaks on its own time | The edge of a hole crumbles |

The numbers of iteration 1 stay: 100 health, 60 a second at her centre, 2 seconds, 15 for a fall.

## Emily's second finding during the iteration

Her words: "make sure that snow batches that overlap only have one combined outline/ edge. Also make batches of different shapes, not just circles as the base". It joins this iteration as R115, after W8.

| Task | Agent | Owned files | Done check |
| --- | --- | --- | --- |
| W9 | `builder`, Sonnet 5.5, medium | `src/game/levels/level.ts`, `lake.ts`, `terrain.ts`, `process/tools/render-level.mjs`, `src/engine/engine.ts`, `draw.ts`, the level tests | Snow that overlaps has one outline in the game and in the map picture, and the drifts of the lake have at least four different base shapes |
