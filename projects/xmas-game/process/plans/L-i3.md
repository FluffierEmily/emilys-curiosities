# Plan: L iteration 3

Closes R116 to R120 of [the review of iteration 2](../reviews/L-i2.md). No new scope. This is the last iteration within the limit.

```mermaid
flowchart TD
    S([Start]) --> Y1[Y1 Fixes of the review, Sonnet]
    Y1 --> E([Test])
```

| Task | Agent | Owned files | Done check |
| --- | --- | --- | --- |
| Y1 | `builder`, Sonnet 5.5, medium | `src/game/thin-ice.ts`, `terrain.ts`, `types.ts`, `src/engine/engine.ts`, the tests | A drain at the corner (2, 2) of the level paints under 3,000 pixels a step, and the gates pass |
