# Architecture decisions

The decisions here are the ones that the code does not explain by itself. Add a decision when a new developer would otherwise undo it by accident. Keep each one to a few lines.

## The game logic knows nothing about the screen

`src/game/` has no import from PixiJS, React, or the browser. The whole game is `createGame(seed)` and `step(state, input, dt)`.

- The state is plain data. `structuredClone` can copy it, and a test can build any situation by hand.
- Every random roll comes from the seeded generator in the state (`random.ts`). A seed and the same inputs give the same run. Never call `Math.random` in `src/game/`.
- Every balance number is in `tuning.ts`. The plan of an iteration lists the numbers, and a review compares the two.

The engine in `src/engine/` reads the state and draws it. The engine never changes a rule.

## Time moves in fixed steps

The loop feeds real time into steps of 1/60 second (`clock.ts`) and draws between two steps. The rules therefore give the same result at every frame rate.

- `?speed=` multiplies the real time that the loop feeds in. No rule has its own speed setting.
- Touch timings, such as the double tap of the dash, use the time of the touch event. They stay in real time at every speed.
- `step` takes `dt` and uses it everywhere. The balance run relies on that to play with a larger step.

## React owns the screens, PixiJS owns the canvas

React draws the title and the end screen. `GameView.tsx` mounts the engine, and `store.ts` tells React when a run starts and ends. React does not render during a run.

## Drawings are built once

Each drawing is one `GraphicsContext` in `draw.ts`, built at the start. The engine reuses `Graphics` objects from pools and creates none during a frame.

- Pixel art sits on whole units. A rectangle at a half unit renders unevenly.
- The lookup `pick` throws when a kind has no drawing, so a new enemy or zone can't stay invisible.
- Every shape is a placeholder until the art track delivers sprites.

## The terrain is a function, not data

The layout of a biome is a pure function of the biome and the cell (`terrain.ts`), with its own hash. It does not use the generator of the run, so every run gets the same layout. The state stores only what broke in the stage (`broken`, `wear`).

## Names that differ from what you see

- `Snowman` is the type of every enemy. The name is from the time when the snowman was the only kind.
- A `chest` is drawn as a wrapped present.

## Tests

- Unit tests of the rules are in `src/tests/game/`.
- Integration tests in `src/tests/integration/` run the real engine with real input events. A stub replaces PixiJS (`src/tests/engine/pixi-stub.ts`), and `harness.ts` starts a run.
- No test checks the place, the size, or the color of a drawing. The staged scene and its screenshot show them.
- A test for a bug must fail without the fix.
- Full coverage is not a goal. "What gets a test" in the loop file in use says what to test: see [process/status.md](process/status.md).

## The balance run is fenced off

`src/tests/balance/` plays whole runs with scripted players. It is not part of the test command: `vite.config.ts` leaves it out unless `XMAS_BALANCE=consented` is set, and each run needs Emily's consent.

The runs play on worker threads, one for each processor core (`pool.ts`). `worker.mjs` loads the TypeScript files of the game directly in Node, so `play.ts` and the files that it imports must hold only TypeScript that Node can erase: no enums.

## The game is unlisted

`"unlisted": true` in `package.json` keeps the game off the index board of the site. The site still builds and serves it at `/xmas-game/`.
