# Plan: I iteration 3

- **Loop version.** v15
- **Milestone.** I Improvements
- **Scope.** Emily's second list of improvements after the release. The work is on the branch `feat/xmas-game-effects`, because `feat/xmas-game-improvements` is merged.
- **Project manager.** Opus 5.6. It holds the context of the engine, so it writes the logic and the engine itself. The pixel art goes to Fable 5.2, as the routing table says.

## Emily's changes

| Id | Change | Tasks |
| --- | --- | --- |
| E12 | The item banner has more contrast. The sprite is larger, and the name is centred under it | G1 |
| E13 | The progress bar of the countdown gets a better place | G1 |
| E14 | The screen shakes and flickers red when she takes more than 15 damage in under 2 seconds | G2 |
| E15 | Particles when she picks up an item | G2 |
| E16 | An animated flame on what burns. Drops and a trail of blood on what bleeds | A1, G2 |
| E17 | 12 sprites of her, one for each 30 degrees | A2, G2 |
| E18 | The ending gets new pixel art: a cabin room that looks 3D. The two of them sit with their backs to the camera, her head on Emily's lap, and look at the TV above the fireplace. Ricky and Blue lie curled up next to them. Small animations | A3, G3 |
| E19 | New rare items: the air fryer (burn), the women's razor (bleed), and the lint roller (1 more snowball for each throw) | K1, A1 |

## Numbers

| Number | Value | What she should feel |
| --- | --- | --- |
| Burn | 3 seconds, 60% of a snowball's damage a second for each copy | One hit is worth almost three. A hit starts the 3 seconds again |
| Bleed | 5 seconds, 40% of a snowball's damage a second for each copy | Slower than the burn and a little more in all. Both work together |
| Lint roller | 1 more snowball for each copy, 10 degrees apart, by turns on each side of the aim | Close up both hit one enemy, far off they spread |
| Heavy damage | More than 15 health in under 2 seconds. Then the count starts again | A warning, not a constant shake |
| Shake | 0.45 seconds, at most 4 units, fading | |
| Red flicker | 2 flashes in 0.7 seconds | Never more than 3 flashes in a second, which is the safe limit for people who react to flashing light |

No number here damages her.

The razor has no tier in Emily's list. It is rare, because she described it as "like the air fryer".

## Interfaces

Fixed before the art starts, so that the art and the engine can be written at the same time.

- `src/art/items/`: `ITEM_ART` gets `airFryer`, `razor`, and `lintRoller`.
- `src/art/effects/index.ts`: `EFFECT_ART`, sprites by name. `flameA` to `flameD`, `dripA` to `dripC`, `splatA` to `splatC`, `ballFireA`, `ballFireB`, `ballBlood`.
- `src/art/sprites/player.ts`: `PLAYER_TURNS`, 12 sprites. Entry `k` faces `k` times 30 degrees, clockwise on the screen from the right: 0 right, 3 down to the viewer, 6 left, 9 up and away.
- `src/art/cabin/index.ts`: `nightScene()` and `roomScene()`, each a `CutsceneArt` from `src/art/cabin/types.ts`.

## Changed after the review

An item's banner leaves after 1.2 seconds when another one waits. On a tall phone the ending moves closer to the couch at the end. In portrait the plate of the countdown is 50 units wide, in the middle of its free room.

## Tasks

| Id | Role | Model | Owned files | Done check |
| --- | --- | --- | --- | --- |
| T0 | Project manager | This session | Item ids and numbers, `src/art/cabin/types.ts` | The type check passes after A1 |
| K1 | Game logic | This session | `src/game/` | Integration tests: a burn, a bleed, and the second snowball, each from the pickup to the changed play |
| G1 | Engine drawing | This session | `src/engine/engine.ts`, `src/engine/draw.ts` | The banner tests in both orientations, and the screenshots |
| G2 | Engine drawing | This session | `src/engine/effects.ts`, `src/engine/engine.ts` | A test: 16 damage in 2 seconds shakes, 14 does not, and 16 spread over 4 seconds does not |
| G3 | Engine drawing | This session | `src/engine/cutscene.ts` | The cutscene tests, and the screenshots |
| A1 | Pixel art | Fable, high | `src/art/items/`, `src/art/effects/`, `src/art/palette.ts`, `render-sprite.mjs` | Each sprite has a grade of 7 or more after at most 3 redraws |
| A2 | Pixel art | Fable, high | `src/art/sprites/player.ts`, `render-player.mjs` | The same, for each turn |
| A3 | Pixel art | Fable, high | `src/art/cabin/`, `render-cabin.mjs` | The same, for each scene |

## Task graph

```mermaid
flowchart TD
    S([Start]) --> T0[T0 Interfaces and numbers, project manager]
    T0 --> A1[A1 Items and effects, Fable]
    T0 --> A2[A2 Her 12 turns, Fable]
    T0 --> A3[A3 The night and the cabin room, Fable]
    T0 --> K1[K1 Burn, bleed, and the second snowball, project manager]
    K1 --> G1[G1 Banner and countdown, project manager]
    G1 --> G2[G2 Effects and turns in the engine, project manager]
    A1 --> G2
    A2 --> G2
    G2 --> G3[G3 The cutscene, project manager]
    A3 --> G3
    G3 --> E([Test])
```
