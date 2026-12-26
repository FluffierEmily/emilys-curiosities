# Plan: I iteration 1

- **Loop version.** v15
- **Milestone.** I Improvements
- **Scope.** Nine changes that Emily asked for after the release. The work is on the branch `feat/xmas-game-improvements`, because `feat/xmas-game` is merged.
- **Project manager.** This session runs on Opus 5.6, not on Fable 5.2. The agent types `builder` and `reviewer` are not on this computer, so the agents are `general-purpose` with the models of the routing table, as the loop says.

## Emily's changes

| Id | Change | Tasks |
| --- | --- | --- |
| E1 | The timer of a stage counts down, with a progress bar | G1 |
| E2 | The sprite of an item shows whenever she picks one up | G1 |
| E3 | Thin ice breaks very quickly, so she has to keep moving | T0, K2 |
| E4 | A dash does not stop her: she keeps walking the same way until she changes it | K2 |
| E5 | The items she holds show in the pause menu only | G1, M1 |
| E6 | A tram has 3 to 5 wagons. Its size so far is one wagon | K3, G2 |
| E7 | All enemies get stronger at several points of the countdown | K1, G1 |
| E8 | Sprites that look 3D for the buildings and the wolf | A0, A1, A2, A3, G2 |
| E9 | Hail comes often, and always lands inside the view | K1, G1 |

## Task graph

```mermaid
flowchart TD
    S([Start]) --> T0[T0 Numbers, types, and defaults, project manager]
    T0 --> K1[K1 Enemy powers and hail, Sonnet]
    T0 --> K3[K3 Tram wagons, Sonnet]
    T0 --> A0[A0 Shape canvas and render tool, Sonnet]
    T0 --> M1[M1 Items in the pause menu, Sonnet]
    T0 --> A3[A3 Wolf sprites, Fable]
    K1 --> K2[K2 Dash and thin ice, Sonnet]
    K1 --> G1[G1 Countdown, item sprites, and the view, Sonnet]
    A0 --> A1[A1 Dresden buildings, Fable]
    A0 --> A2[A2 Homes, shops, and huts, Fable]
    K2 --> G2[G2 Buildings, wolf, and tram in the engine, Sonnet]
    G1 --> G2
    K3 --> G2
    M1 --> G2
    A1 --> G2
    A2 --> G2
    A3 --> G2
    G2 --> E([Test])
```

## Tasks

| Id | Role | Model | Owned files | Done check |
| --- | --- | --- | --- | --- |
| T0 | Project manager | This session | `tuning.ts`, `types.ts`, the defaults in `game.ts` and `traffic.ts`, `src/audio/events.ts`, `sounds.ts`, `RunStatus` in `store.ts` | The type check passes |
| K1 | Game logic | Sonnet, medium | `src/game/attacks.ts`, `stages.ts`, `wolf.ts`, `game.ts`, `src/tests/game/attacks.test.ts`, `stages.test.ts`, `hail-ice.test.ts` (hail only), `src/tests/integration/weather.test.ts`, a new `enemy-power.test.ts` | Integration tests: each power arrives at its time and a new stage starts at 0; every gust lies inside a portrait view and inside a landscape view |
| K2 | Game logic | Sonnet, medium | `src/game/game.ts`, `ice.ts`, `thin-ice.ts`, `src/tests/game/controls.test.ts`, `hail-ice.test.ts` (ice only), `src/tests/integration/dash.test.ts`, `thin-ice.test.ts` | Integration tests: after a dash with no input she walks on, and a new input ends it; ice under her breaks in under 1 second when she stands, and holds when she walks over it once |
| K3 | Game logic | Sonnet, medium | `src/game/traffic.ts`, `terrain.ts`, `src/tests/integration/traffic.test.ts` | Integration test: a pass has 3 to 5 wagons, each lies on the rails and blocks her, and nobody ends up between two |
| M1 | Menus | Sonnet, medium | `src/screens/PauseMenu.tsx`, `src/store.ts`, `src/index.css`, `src/tests/store.test.ts`, `App.test.tsx`, a new `src/tests/screens/PauseMenu.test.tsx` | A test: the pause menu shows each item she holds with its count, and nothing when she holds none |
| G1 | Engine drawing | Sonnet, medium | `src/engine/engine.ts`, `debug.ts`, `draw.ts`, `input.ts`, `src/tests/integration/hud.test.ts`, `pause.test.ts`, `src/tests/engine/` | An integration test: the timer shows the time left and stays at 0:00 with an open portal; a pause reports the items; the input carries the size of the view |
| A0 | Engine drawing | Sonnet, medium | `src/art/canvas.ts`, `src/art/buildings/index.ts`, `src/art/buildings/types.ts`, `process/tools/render-buildings.mjs`, a test in `src/tests/art/` | The tool writes a sheet with one sample building |
| A1 | Pixel art | Fable, high | `src/art/buildings/dresden.ts`, `process/art/I-i1/dresden*.png` | Each building has a grade of 7 or more after at most 3 redraws |
| A2 | Pixel art | Fable, high | `src/art/buildings/homes.ts`, `process/art/I-i1/homes*.png` | The same |
| A3 | Pixel art | Fable, high | `src/art/sprites/wolf.ts`, `src/art/sprites/index.ts`, `src/art/palette.ts`, `process/art/I-i1/wolf*.png` | The same, for each pose |
| G2 | Engine drawing | Sonnet, medium | `src/engine/engine.ts`, `draw.ts`, `debug.ts`, `src/tests/integration/scene.test.ts`, `src/tests/engine/drawings.test.ts` | Each building, each pose of the wolf, and each wagon is drawn. The tests of the engine pass |

## Numbers

| Number | Was | Now | What she should feel |
| --- | --- | --- | --- |
| `ICE_DRAIN` | 60 | 400 | Ice under her is at 0 after 0.25 seconds when she stands. One walk across costs it about 60 of 100, so a path holds once and not twice |
| `ICE_BREAK_SECONDS` | 2, plus up to 0.3 | 0.6, plus up to 0.1 | She sees it give way and has just time to leave |
| `HAIL_INTERVAL_START`, `HAIL_INTERVAL_END` | 20 and 8 | 4 and 2 | There is always hail on the screen in the forest and on the lake |
| `HAIL_DPS` | 5 | 3, after the review | With so many gusts, one mistake must not cost the run |
| `ICE_CURL_DRAIN` | None | 0.25, after the review | She can charge one whole curl blast on thin ice, and not two |
| `HAIL_VIEW_HALF` | None (`HAIL_RANGE` 160) | 90 | Only for a game with no screen. The engine sends the real view |
| `ENEMY_POWER_TIMES` | None | 60, 120, 150 | With 2:00, 1:00, and 0:30 left, the stage gets harder at once |
| `ENEMY_POWER_SPEED` | None | 1.25 (1.15 before the review) | "Faster". The speed ceilings stay, so she can still outrun a crowd |
| `ENEMY_POWER_HEALTH` | None | 1.25 | "Tougher". Enemies alive get the same share |
| `ENEMY_POWER_DAMAGE` | None | 1.2 | "Stronger", for the last 30 seconds and while the portal is open |
| `CONTACT_MAX_DPS` | None | 10 | A crowd does not kill her at once |
| `TRAM_WAGONS_MIN`, `TRAM_WAGONS_MAX`, `TRAM_GAP` | One wagon | 3, 5, 3 | A tram is a long wall: she goes round it, waits, or uses it as cover |

### The most damage a second to a player who stands still

| Source | Damage a second | Limit |
| --- | --- | --- |
| Touch with the third power | 3 enemies at 3, times 1.2: 10.8 | `CONTACT_MAX_DPS`: 10 |
| Hail | 3 (5 before the review) | Gusts that overlap hurt once |
| Ice | One fall of 15. She comes up on ground that never breaks | She can't fall again while she stands |
| Leap with the third power | 14.4 a leap, and at most 2 wolves are ready at a time | `WOLF_BUSY_MAX`, and a dash dodges it |

## Rules

- **Countdown.** The HUD shows `STAGE_DURATION` minus the stage time, rounded up, as `m:ss`. It stays at 0:00 while the portal is open. The bar fills with the stage time and has a mark at each time of `ENEMY_POWER_TIMES`. The survival time stays the score: the pause menu and the end screen show it.
- **Walking on.** When a dash or a slide ends and there is no movement input, she walks on at her walking speed in the direction of the dash. Any movement input takes over, and when it ends she stops as usual. A curl, a fall through the ice, a revive, and a new stage end it too. A slide on the ice ends when it is as slow as her walk, so its speed never dips.
- **Hail.** The whole circle of a gust lies inside the view at the moment its shadow appears. Random gusts go on during the hunt.
- **Wagons.** `x`, `y`, `dx`, and `dy` of a tram stay those of the first wagon. Each wagon follows the curve of the rails.
- **3D look.** A building shows its front at the lower edge of its base, `rise` tall, and its roof above that, as deep as its base. It fills exactly its base width and `2 * halfH + rise`, so the rule that makes it see-through does not change. Light comes from the upper left.

## Risks and the test of each

| Risk | Test or check |
| --- | --- |
| She walks on into a hole that the slide opened | The integration test of the ice: a hole blocks her while she walks on |
| The quick ice breaks the stepping stones or the arrival spot | The tests of the levels and of the ice: snow, wood, and thick ice never break |
| The long tram traps her against a wall | K3: with both sides blocked a body stays where it is, as before |
| A sprite of 150 by 84 pixels makes a pause when it first comes into view | G2 builds the drawings of a level at the start of its stage. The smoke test measures the longest frame |
| Two agents change `game.ts` | K2 starts after K1 |

## For Emily's checkpoint

- Is the ice fair, or does she fall too often?
- Hail hurts enemies too, at the same rate. Does it now defeat too many of them?
- Are the three enemy powers at the right times, and can she tell that they came?
- Is a tram of 5 wagons too long a wait?

## Test

The three gates at the same time, then the bundle and the smoke test. Before any change, the tests take 25 seconds on this computer, over the limit of 10. The iteration does not raise that.

## Review

The code reviewer on Opus scores Code. The experience reviewer on Sonnet scores Mechanics, Controls, Balance, and Menus. The art reviewer on Fable scores Art.

## Changes after the plan

- The project manager did G2, and finished K2 and G1 after their agents stopped.
- After the review, three more art tasks ran: A4 homes and yards, A5 Dresden, and A6 the wolf.
- Three homes of the suburb got a squarer base.
