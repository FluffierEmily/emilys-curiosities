# Xmas game

A survivor game for a phone, built with PixiJS inside a React shell.

- The rules of the game are in [GAME_DESIGN.md](GAME_DESIGN.md).
- The reasons behind the code structure are in [ARCHITECTURE.md](ARCHITECTURE.md).
- The way the work is planned and reviewed is in [process/README.md](process/README.md).

## Commands

Run these from the repo root.

| Goal | Command |
| --- | --- |
| Play locally at `http://localhost:5173/xmas-game/` | `pnpm --filter @curiosities/xmas-game dev` |
| See the task graph of the plan in progress | The same dev server, at `http://localhost:5173/xmas-game/process/board/` |
| Hear every sound | The same dev server, at `http://localhost:5173/xmas-game/process/sounds/` |
| Write every sound as a WAV file and print its figures | `node projects/xmas-game/process/tools/render-sound.mjs <output folder>` |
| Write every building at each of its sizes as a PNG | `node projects/xmas-game/process/tools/render-buildings.mjs <dresden\|homes\|sandyHook> <output folder>` |
| Write every boulder in the rock of each biome as one PNG | `node process/tools/render-boulders.mjs <output file> [scale]`, from `projects/xmas-game` |
| Write her 4 turns and her run, or the scenes of the ending, as PNG files | `node process/tools/render-player.mjs` and `node process/tools/render-cabin.mjs [room\|night\|all]`, from `projects/xmas-game` |
| Write a level with its buildings as a PNG, whole or a part of it | `node process/tools/render-scene.mjs <forest\|lake\|dresden\|sandyHook\|suburb> <output file> [left top width height scale] [bases]`, from `projects/xmas-game` |
| Check the types | `pnpm --filter @curiosities/xmas-game typecheck` |
| Run all tests, in about 7 seconds | `pnpm --filter @curiosities/xmas-game test` |
| Run one test file | `pnpm --filter @curiosities/xmas-game exec vitest run src/tests/game/terrain.test.ts` |
| Lint the whole repo | `pnpm lint` |
| Build the game | `pnpm --filter @curiosities/xmas-game bundle` |

Run typecheck, the tests, and lint before each commit. No formatter is set up, so don't run one.

## Play faster or slower

Add `?speed=4` to the game address. The value goes from 0.25 to 8, and it also works on a deployed build. A red tag next to the timer shows the factor.

Add `?fps=1` to the game address to see the frame rate and the longest frame of the last second. It works on every build.

## Look at the game from the browser console

The dev server puts a handle on `window.__xmasGame`. A built game does not have it.

| Call | Result |
| --- | --- |
| `__xmasGame.state()` | A summary of the run: health, items, biome, stage time, and counts |
| `__xmasGame.scene('lake')` | Freezes the game for 10 seconds on a staged picture with every drawing of that biome. The biomes are `forest`, `lake`, `dresden`, `sandyHook`, and `suburb`. |
| `__xmasGame.hunter('yuleCat')` | Brings a hunter in 2 seconds. The hunters are `tinselSnake`, `yuleCat`, `krampus`, and those of the maps, such as `icePike` (`MAP_HUNTERS` in `src/game/hunter-kinds.ts`). Any hunter comes on any map. |
| `__xmasGame.give('mocha')` | Gives her an item, with its banner and its power surge |
| `__xmasGame.portal()` | Opens the portal at her right, a short walk away |
| `__xmasGame.boss()` | Ends the countdown, so that the boss of the stage comes |
| `__xmasGame.shrine('survival')` | Puts her beside the survival or the `battle` shrine of the level |
| `__xmasGame.key()` | Gives her a golden key |
| `__xmasGame.stress(150)` | Adds 150 snowmen, to measure the frame rate |
| `__xmasGame.fps()` | The measured frame rate |

The full list is the `XmasGameDebug` interface in `src/engine/debug.ts`.

## Install the game on a phone

Open a deployed build in the browser of the phone and choose "Add to Home Screen" or "Install app". The installed game opens with no browser frame. The dev server does not offer the install: the service worker exists only in a build.

On an iPhone, the installed game has its own storage. Progress made in the browser does not move into it.

## Run the smoke test

The smoke test starts the game in headless Microsoft Edge, plays for a few seconds by touch, and takes a screenshot of the staged scene of each biome. It needs Edge at the path in the script.

1. Start the dev server.
2. From `projects/xmas-game`, run `node process/tools/playtest-cdp.mjs <absolute output folder>`.
3. Read the JSON that the script prints, and look at the screenshots in the output folder.

## Run the balance run

Ask Emily first: each run needs her consent. See "Testing" in [process/PREFERENCES.md](process/PREFERENCES.md).

The balance run plays 50 scripted runs and takes about 2 seconds.

```sh
XMAS_BALANCE=consented pnpm --filter @curiosities/xmas-game test
```

| Variable | Effect |
| --- | --- |
| `XMAS_BALANCE_STEP=1` | The step factor, from 1 to 6. The default is 4: one step covers 4/60 of a second. A factor of 1 is the exact game. |
| `XMAS_BALANCE_OUT=<file>` | Writes the survival times as JSON |

A change of the step factor changes every single run, as a new seed does. Compare medians, never one seed.
