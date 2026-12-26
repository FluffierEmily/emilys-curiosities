# Plan: I iteration 2

- **Loop version.** v15
- **Milestone.** I Improvements
- **Scope.** Emily's feedback on the open pull request of iteration 1.
- **Project manager.** Opus 5.6.

## Emily's changes

| Id | Change | Tasks |
| --- | --- | --- |
| E10 | Thin ice does not hold for a full curl, only for 2 to 3 seconds | K1 |
| E11 | The bases of the buildings may change in shape, direction, and place, for a better picture | L1, A1 |

The project manager reads E10 so: a curl that she holds on whole thin ice breaks it after 2 to 3 seconds. Standing still stays at 0.9 seconds.

## Tasks

| Id | Task | Files | Check | Who |
| --- | --- | --- | --- | --- |
| K1 | `ICE_CURL_DRAIN` 0.17 | `tuning.ts`, `thin-ice.ts` | A test: she does not fall in the first 2 seconds, and falls by 3 seconds, from a stand and after a walk | Project manager |
| L1 | New bases in Dresden, the suburb, and the forest: wider than deep, with the fronts of the rows in view | `dresden.ts`, `suburb.ts`, `forest.ts`, `render-scene.mjs` | The level rules pass. A picture of each whole level | Project manager |
| A1 | Four styles for each home, drawings for the new sizes, and no code for sizes that are gone | `src/art/buildings/` | The art tests pass. The art review scores 7 or more | Pixel art, Fable 5.2 |

## Task graph

```mermaid
flowchart TD
    S([Start]) --> K1[K1 Thin ice under a held curl, project manager]
    S --> L1[L1 New bases, project manager]
    L1 --> A1[A1 Styles and drawings, Fable]
    K1 --> E([End])
    A1 --> E
```
