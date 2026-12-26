# Plan: T iteration 1

- **Loop version.** v12
- **Milestone.** T Terrain and weather
- **Scope.** All four parts of the build order in [the roadmap](../roadmap.md): trees and boulders, branches, hail, and the ice of the lake. Placeholder shapes only. If a part fails its done check twice, it moves to iteration 2, and the ice goes first.

The rules come from "Terrain and weather" in [GAME_DESIGN.md](../../GAME_DESIGN.md). Where the design gives no number, the project manager chose a starting number below. Emily tunes them by play.

## Task graph

```mermaid
flowchart TD
    S([Start]) --> T0[T0 Shared types, project manager]
    T0 --> T1[T1 Layout, obstacles, and branches, Sonnet]
    T1 --> T2[T2 Hail and ice, Sonnet]
    T1 --> T3[T3 Drawings of the layout, the scene, Opus]
    T2 --> T4[T4 Drawings of hail and ice, integration tests, Opus]
    T3 --> T4
    T4 --> E([Test])
```

T2 and T3 run at the same time because they own different folders.

## Tasks

| Id | Role | Model | Owned files | Done check |
| --- | --- | --- | --- | --- |
| T0 | Project manager | Fable 5.2 | `src/game/types.ts`, the new fields in `createGame` | Typecheck passes. |
| T1 | Game logic | Sonnet 5.5, a new agent | `src/game/`, `src/tests/game/` | One unit test for each rule in "Layout", "Obstacles", and "Branches" below. The game tests pass. |
| T2 | Game logic | Sonnet 5.5, the agent of T1 if its history is under 100,000 tokens | `src/game/`, `src/tests/game/` | One unit test for each rule in "Hail" and "Ice" below. The game tests pass. |
| T3 | Engine | Opus 5.5, a new agent | `src/engine/`, `src/tests/engine/`, `src/tests/integration/` | The staged scene of each biome shows its three obstacle kinds, one of them broken away, and a tree that is half see-through. The tests pass. |
| T4 | Engine | Opus 5.5, the agent of T3 if its history is under 100,000 tokens | The same | The scene of the forest and the lake shows a shadow and a gust. The scene of the lake shows ice and a patch of snow. Four integration tests pass: a tree stops her walk, a dash breaks a branch, she slides on ice and not on snow, and a gust hurts her. |

## Shared types and functions

T0 wrote the types into `src/game/types.ts`: `Obstacle`, `ObstacleKind`, `SnowPatch`, `BranchWear`, the zone kind `hail`, the event `obstacleBroken`, the state fields `broken`, `wear`, `clearX`, and `clearY`, and the player fields `vx`, `vy`, and `slideTimer`.

T1 writes these functions in a new file `src/game/terrain.ts` and exports them from `src/game/index.ts`. T3 draws from them.

| Function | Returns |
| --- | --- |
| `obstaclesNear(state, x, y, range)` | Every obstacle of the stage's biome whose centre is within `range` units of the point on both axes, without the broken ones and the ones in the clear start. |
| `snowPatchesNear(biome, x, y, range)` | The snow patches of the lake that reach into that box. An empty list in every other biome. |
| `onSnow(state, x, y)` | True when the biome is not the lake, or when the point lies on a patch of snow. |

## Layout

| Rule | Value |
| --- | --- |
| How a layout is fixed | A pure function of the biome and the cell. It uses its own hash, not the random generator of the run, so every run and every lap gets the same layout. The field has no edge, and the layout does not repeat. |
| Cell | 160 by 160 units |
| Solids | 75% of the cells hold one solid, at least 20 units from the edge of its cell |
| Share of tall solids among the solids | Forest 65%, lake 25%, Dresden 50%, suburb 50% |
| Scattered branches | Forest, Dresden, suburb: 45% of the cells hold 2 to 4 branches. Lake: 30%. |
| A concentrated batch | Forest, Dresden, suburb: 20% of the cells hold 5 to 8 branches packed inside a circle of radius 14. Lake: 10%. A cell holds scattered branches or a batch, not both. |
| Overlap | A branch that would overlap a solid or another branch is left out. |
| Radius of the base | Tall solid 6, low solid 9, branch 4 |
| Clear start | Obstacles within 70 units of the place where she starts a stage are absent for that stage. |
| What is simulated | Obstacles within 320 units of her. Farther enemies walk through. |
| What breaks | Stays gone until the stage ends. A new stage and a new run bring the full layout back. |
| Snow patches of the lake | Each cell holds two round patches with a radius of 30 to 45 units. That is about a third of the ground. |

Names by biome, for the drawings: forest and lake have the tree, the boulder, and the branch. Dresden has the lamppost, the fountain, and the market crate. The suburb has the parked car, the mailbox, and the trash bag.

## Obstacles

- A tall or low solid blocks her walk, every enemy except a claim form, and her snowballs. A snowball that hits one is gone.
- A tall or low solid also stops what an elf throws. She can take cover. This is a choice of the project manager: the design does not say.
- A claim form flies over every obstacle. A car, a clock, a puddle, a cloud, and a nail ignore obstacles.
- A dash stops at a tall solid. A dash carries her over a low solid, and if it would end inside one, she lands at its far edge. This is the project manager's reading of "Her (also during a dash)" in the design, which stands only at the tall solid.
- An enemy slides round the base. An enemy that walks straight at the centre of a base still gets round it within 2 seconds. No pathfinding.
- With no aim input, she throws at the nearest enemy in range that she has a clear throw at. A tall or low solid on the line blocks the throw, and a branch does not. With no clear throw she holds the snowball.
- A strong push is a curl push with a charge of 0.8 or more, or any push once she holds the weights. An enemy that a strong push moves into a tall solid or a branch breaks it and takes the damage of two snowballs. A low solid only stops the enemy. A push that is not strong stops at every obstacle and breaks nothing.
- A chest, a portal, and a treat keep at least 2 units between their edge and the edge of any obstacle. They also stay out of the area that the drawing of a tall solid covers: a box 16 units wide, from the base up to 26 units above it.

## Branches

- A branch blocks her walk and every enemy except a claim form.
- A snowball that can't pierce stops at a branch. The third such hit breaks the branch.
- A snowball that can pierce breaks the branch at once, flies on, and keeps its pierce count.
- A dash into a branch breaks it, and the dash goes on.
- A gust of hail breaks every branch inside it when the gust starts.
- A branch breaks after enemies have touched it for 2 seconds in all.

## Hail

Only in the forest and the lake.

| Rule | Value |
| --- | --- |
| Damage | 5 health a second to her and to every enemy inside. The curl cuts it as it cuts contact damage. An enemy that hail defeats counts for her. |
| Gusts that overlap | She takes the damage of one gust. |
| Warning | A shadow for 3 seconds. It does nothing. |
| Life after the warning | 5 to 7 seconds |
| Radius | 10 to 30 units |
| Place | A random point within 160 units of her |
| Time between gusts | From 20 seconds at the start of a stage down to 8 seconds at stage time 153, in a straight line |
| The hunt | From stage time 153, 85% of the stage, no random gust starts. One shadow lands where she stands, with a radius of 20. When its gust is gone, the next shadow lands where she stands then. |
| The end | When the portal opens, every shadow and gust is removed, and none starts. |

## Ice

Only in the lake.

| Rule | Value |
| --- | --- |
| On ice | Her speed moves toward the input. From a stop she reaches full speed in 0.6 seconds. With no input she stops in 0.9 seconds. |
| On a patch of snow, and in every other biome | She moves as she does now. |
| Enemies | They walk as they do now. |
| A dash on ice | It replaces her speed with a slide in the direction of the dash. The slide starts at 216 units a second and fades to 0 in a straight line over 1 second, so it covers 108 units: three dashes. |
| Steering | The input turns the slide by at most 60 degrees a second. |
| Safe time | She takes no damage in the first 0.15 seconds of the slide. |
| What stops a slide | A patch of snow, a tall solid, or a low solid. A branch breaks, and the slide goes on. |

## The most damage a second against a player who stands still

| Source | Most damage a second | Limit |
| --- | --- | --- |
| Hail | 5 | One gust's damage at a time |

In the hunt a gust lies on her for up to 7 of every 10 seconds. A player who walks out of each shadow takes nothing.

## Risks

- A batch of branches can close a gap between two solids. Enemies break through in 2 seconds, and she breaks through with three snowballs or a dash.
- Obstacles make her throws miss more. Runs get harder by an amount that only play shows. It goes on the list for Emily's play.
- With up to 200 enemies, each step tests every enemy against the obstacles near it. The layout of a cell is worked out once and kept. The smoke test measures the frame rate.

## Balance

No balance run and no sweep. Emily tests the balance by playing.

## Test

The three gates at the same time, then the bundle and the smoke test with the screenshots of the staged scenes.

## Review

Two new reviewers, because the diff is large and new: one for the code, and one for the experience from the diff and the screenshots.
