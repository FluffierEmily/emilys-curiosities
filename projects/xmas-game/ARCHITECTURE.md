# Architecture decisions

The decisions here are the ones that the code does not explain by itself. Add a decision when a new developer would otherwise undo it by accident. Keep each one to a few lines.

## The game logic knows only the size of the view

`src/game/` has no import from PixiJS, React, or the browser. The whole game is `createGame(seed)` and `step(state, input, dt)`.

- The state is plain data. `structuredClone` can copy it, and a test can build any situation by hand.
- Every random roll comes from the seeded generator in the state (`random.ts`). A seed and the same inputs give the same run. Never call `Math.random` in `src/game/`.
- Every balance number is in `tuning.ts`. The plan of an iteration lists the numbers, and a review compares the two.

The engine in `src/engine/` reads the state and draws it. The engine never changes a rule.

The hail falls only inside the screen, so the input of each step carries half the width and height of the view. That is all that the logic knows of the screen.

## Time moves in fixed steps

The loop feeds real time into steps of 1/60 second (`clock.ts`) and draws between two steps. The rules therefore give the same result at every frame rate.

- `?speed=` multiplies the real time that the loop feeds in. No rule has its own speed setting.
- Touch timings, such as the flick of the dash, use the time of the touch event. They stay in real time at every speed.
- `step` takes `dt` and uses it everywhere. The balance run relies on that to play with a larger step.

## React owns the screens, PixiJS owns the canvas

React draws every menu in `src/screens/`. `GameView.tsx` mounts the engine. React does not render during a run, except when she finds an item for the first time.

- `store.ts` is the only bridge. The engine reports to it through callbacks: the end of a run, a pause, the end of lap 1, an item. The menus call it to resume or to end the run.
- The game view listens to the store with `subscribe`, not in a React effect. A pause therefore holds the engine in the same task as its cause, and no step runs in between.
- A menu over a run, such as the pause menu, is an overlay. The game view stays mounted under it, and the engine holds still.
- The cabin cutscene is its own small PixiJS application in `cutscene.ts`, because the album plays it without a run.

## Progress is saved at once

`save.ts` keeps the note flag, the found items, the hunters whose cards she has seen, the best run, and the cabin flag under one key of the local storage.

- Every change is written when it happens, not when the run ends. A closed tab loses nothing.
- A write first joins the save with what the storage holds, so a second tab never takes progress away.
- A read checks each field alone, and nothing throws. A browser that refuses storage plays without saved progress.

## Drawings are built once

Each drawing is one `GraphicsContext` in `draw.ts`, built at the start. The engine reuses `Graphics` objects from pools and creates none during a frame.

- Pixel art sits on whole units. A rectangle at a half unit renders unevenly.
- The lookup `pick` throws when a kind has no drawing, so a new enemy or zone can't stay invisible.
- The buildings of a level are drawn when its stage starts, so none is drawn first in the middle of play.
- A shape with no sprite yet is a simple drawing in `draw.ts`.
- **Water moves under the ground, not on it.** The picture of the ground is one still texture whose water is a little see-through (`sheer`). A small tile of waves plays under it in 12 frames: `src/art/ground/waves.ts` draws them with a style for each map, and `src/engine/water.ts` plays them and the fountains. With reduced motion they stand still.

## Sprites are data

A sprite is rows of characters with a palette (`src/art/sprite.ts`). It has no import, so the engine, the album in React, and the render script in Node all read the same file. `node process/tools/render-sprite.mjs` writes each sprite as a PNG.

A sprite has no size of its own: the reader picks the size of a pixel. An item (`src/art/items/`) is 32 by 32 and is shown with pixels half as large as those of a character, so the items have finer detail than the rest of the game.

The text of the HUD is finer than the game as well. The drawings of the game have one pixel to a world unit, so each block of text has a small canvas of its own over it, with two pixels to a unit (`src/engine/hud-text.ts`). The glyphs are in `src/engine/font.ts`. The layout counts in world units.

## A boss is a list of cues

`src/game/bosses.ts` runs the course of a fight. `src/game/boss-moves.ts` has one script for each boss: how it moves, and its attacks as functions that run in each step until they return true. They place things at times with `cue` and `beats`, and use the tools of `boss-fight.ts`: bullets, and marks on the ground (circle, beam, wave, pool). `src/engine/boss.ts` draws any bullet and mark by its kind, so a new attack needs no new drawing. The pictures in `src/art/bosses` have 2 pixels to a unit, the most that the canvas shows.

## Effects read the game, and the game does not know them

`src/engine/effects.ts` draws what only pleases the eye: the flame and the blood of a wounded enemy, the sparks of a pickup, and the look of a heavy hit. `src/engine/celebrate.ts` draws the surge of a new item and the sparkle round its banner. `src/engine/portal.ts` draws the open portal from the texels of `src/art/effects/portal.ts`. `src/engine/warp.ts` draws the passage through a portal: the rules move her to the new level at once, and the engine keeps the last picture of the old one until the whirl covers it. The burn and the bleed themselves are rules in `src/game/wounds.ts`.

- The shake moves the corner of the view, never a body, so touch doesn't shift.
- The red has a limit of 3 flashes a second, which is a safety limit for people who react to flashing light. Don't raise it.
- The game shows her in the four cardinal directions only. `turnOf` in `draw.ts` snaps every way that she faces to the closest one.
- Her run is `PLAYER_RUNS`: eight frames for each of the four. Her head is drawn by hand, and her body is posed from joints (`src/art/sprites/player-rig.ts`). In profile, a foot on the ground moves back by just the way that she covers in a frame (`RUN_FRAME_UNITS`), so it does not slide. The way that she covers picks the frame, so her legs follow her speed, and they stand still in a slide or against a wall.

## The ending is data

`src/art/cabin/` gives each scene of the ending as pictures, animated layers, lights, and boxes of snow (`types.ts`). `cutscene.ts` plays any such scene and knows nothing of what it shows. `node process/tools/render-cabin.mjs` writes the scenes as PNG. What matters lies within 176 by 170 pixels round the centre, because both orientations show that part. On a tall phone the picture then grows slowly until 130 by 190 pixels fill it: the browser scales the finished canvas, and at the end each pixel is whole again. The room is drawn while the screen is black between the two scenes, because it takes a moment on a phone. On a low screen the camera stays a little higher, so that the greeting lies over the TV and not on it. The greeting and the buttons are HTML in `CutsceneView.tsx`, and the room plays until a button unmounts it.

## Buildings are pure functions

A building has many sizes, so it is a function and not rows of characters. `src/art/buildings/` gives for each kind a function from width, depth, and rise to a picture (`src/art/canvas.ts`), with no import from the browser. The engine turns the picture into rectangles, or into a texture on a map at night. `node process/tools/render-buildings.mjs` writes each building as a PNG. The engine adds a shadow on the ground. The camera sees the front and the roof, so a base in a level is wider than deep: a deep one shows only roof. The four styles of a home differ by their width.

- The front stands on the lower edge of the base, and the roof lies above it. The base, which blocks her, is the lowest part of the picture.
- A kind without a picture falls back to a plain box.
- `style` of a part chooses among the looks of its kind. The lights of a home follow from it (`homes-lights.ts`): the picture has the bulbs, and the engine lays halos over it that twinkle, or stay still with reduced motion.

## Boulders are solid shapes

`src/art/boulders.ts` gives each kind of boulder as a few many-sided blocks. It looks along one ray for each pixel and lights the face that the ray meets, so the light, the shadows, and the snow follow the shape. `node process/tools/render-boulders.mjs` writes all of them as one PNG.

- A boulder has two pixels to a world unit (`BOULDER_DETAIL`), and the canvas of the game has as many. She has two as well (`PLAYER_DETAIL`). Everything else stays on whole units.
- `BOULDERS` in `tuning.ts` has the base of each kind and the height of its drawing. Change it together with the blocks.
- The worker that draws the ground of the next stage draws its boulders too.
- Pixi draws a texture in a `GraphicsContext` with the alpha of the last fill, so `boulderContext` sets the fill back first.

## The ground is one picture

`src/art/ground/` draws the whole ground of a level, 1200 by 1200 pixels, with no import from the browser. The engine shows it as one repeating texture. `render-scene.mjs` uses the same code, so it shows the ground of the game.

- A texture is a tile of 300 by 300 (`TILE`), which divides the level. So it has no seam, also where the level wraps. A new texture must repeat at that size.
- `areas.ts` says which ground lies at each pixel, and `index.ts` draws the edges where two grounds meet: the curb of a sidewalk, the snow at the side of a road. A kind of ground needs no drawing of its edge in the level.
- `areas.ts` fills the shapes with its own fast code, not with `groundAt`. A test compares the two.
- The four lawns of the suburb (`lawns.ts`) are kinds of ground. A letter for each home in `suburb.ts` chooses one.
- `suburb-yards.ts` fills the yards by code: each thing takes the first place that keeps the rules of a level, or is left out. So move a home, and its yard follows.
- `suburb-ground.ts` holds the open ground of the suburb: sidewalks, park, paths, rough fields, snow heaps, and the paint on the asphalt (`Level.paint`). It is only for the picture.
- On a map with yards, the edges of the lawns and fields reach 16 units instead of 6 (`SOFT_REACH`), so that snow and grass run into each other. The other maps keep their edges.
- Keep the contrast of a texture low, and draw no cracks on the ice: a crack on the lake is a warning.
- A path has no texture. `paths.ts` draws it along its line, over the finished ground below it, so its ragged sides are narrower than its area in the level.
- **The traces on the ground tell stories.** `details` of a level lists prints, grooves, litter, and small pictures, and `src/art/ground/details/` draws them into the finished ground. So they block nothing and cost nothing in a frame. The stories of each map are in a file of their own (`forest-story.ts`). Each one starts or ends at a thing of the level. A test fails when a trail runs through a boulder.
- A worker draws the ground of the next stage during the stage before it (`src/engine/ground.ts`), because a phone needs up to a second for one. With no worker, the engine draws it at the start of the stage. The worker also sends the lists of the level, and the engine draws the buildings of that stage ahead, one in a frame. All at once they held up her arrival.
- The engine tests get a stub of one pixel (`src/tests/setup.ts`), because the picture takes time.

## Night is baked, not laid over the screen

A level with `night: true` (Dresden) gets its light from its own windows, lamps, stalls, trees, candles, and garlands. `src/art/night/light.ts` works it out with no import from the browser.

- The ground and each building are drawn once in the light of their place. `lightGrid` gives the tint of a body for each 10 units, and `src/engine/night.ts` reads it.
- Nothing darkens the finished screen. Shots, warnings, chests, hearts, the portal, and the HUD keep their full color, so that she can read them.
- The light is worked out for each 4 units and blended between them, because one value for each pixel took twice as long.
- The glow of a lamp flickers a little. With reduced motion it holds still.
- A new lamp or building at night needs no light of its own: its kind has one.

## Icons

`node process/tools/make-icons.mjs` writes the icons of the app and the favicon from the present sprite. Run it again when that sprite changes.

## Sounds are data

A sound is a spec of a few numbers in `src/audio/sounds.ts`. `synth.ts` renders it with no browser import, so the game, the tests, and `process/tools/render-sound.mjs` use the same code.

- `audio.ts` is the one player. It renders every sound once at the first touch and plays the buffers.
- The game logic only reports events. `soundOf` in `events.ts` is a `switch` over every event type, so the type check fails when a new event has no sound.
- A hidden page suspends the sound. A pause does not, because the menus click.

## A level is a tile that repeats

Each biome has one designed level of 1200 by 1200 units, written as data in `src/game/levels/` (`level.ts` is the format, `forest.ts` is the example). The rules of a level are unit tests in `src/tests/game/levels.test.ts`.

- **No position wraps.** `terrain.ts` reads the level at the position modulo 1200, so the level repeats in every direction and her, the snowmen, and the camera need no special case at an edge.
- **One state for all copies.** A broken branch, a pump that is gone, and the ice are stored once (`broken`, `goneParts`, `ice`).
- **The last ground area at a point decides.** A bridge is a ground area that lies on the river, later in the list. Water ground and solid parts block.
- **The look of a bridge is separate.** `bridges` of a level says where one is and which look it has, and `src/art/ground/bridges.ts` draws it over the ground. It changes nothing for the rules.
- **A coast is a `poly`**, a polygon of straight edges. `sandy-hook.ts` makes one from a table of rows.
- **Deer use no random number** (`deer.ts`), so they never change a run.
- **The hunters go by her speed** (`hunters.ts`). Items make her faster, and an enemy with a speed of its own falls behind late in a run. They also skip the push-apart, or the crowd would hold them back. `hunter-kinds.ts` says which one comes where, and `map-hunters.ts` has one step function for each hunter of a map. What such a hunter throws or marks lies in its own `hunt`, so it is gone when the hunter is.
- **Maps of cells are built once** for each level (water, snow, what is `near`), because a point query scans every ground area. Don't call `groundAt` in the step. `near` lets `pushOut` skip the search for a body in the open: a crowd asks that thousands of times in a step.
- **`state.broken` only grows, and a new stage starts a new list.** `terrain.ts` keeps a set beside each list, so don't empty one or take an id out.
- `node process/tools/render-level.mjs <name>` writes the map picture `process/levels/<name>.png`. With no name it writes all five. Emily approves a level from this picture.
- `node process/tools/render-scene.mjs <name> <output file>` draws the level as it looks, with the drawings of its buildings. Use it to place them.

## Names that differ from what you see

- `Snowman` is the type of every enemy. The name is from the time when the snowman was the only kind.
- A `chest` is drawn as a wrapped present.

## Tests

- Unit tests of the rules are in `src/tests/game/`. Their first line picks the Node environment: they need no browser, and a browser environment for each file costs time. The test gate has a limit of 10 seconds.
- Integration tests in `src/tests/integration/` run the real engine with real input events. A stub replaces PixiJS (`src/tests/engine/pixi-stub.ts`), and `harness.ts` starts a run. Put a new test in the file of its subject: each file starts its own browser environment, and that takes longer than the tests.
- No test checks the place, the size, or the color of a drawing. The staged scene and its screenshot show them.
- A test for a bug must fail without the fix.
- Full coverage is not a goal. "What gets a test" in the loop file in use says what to test: see [process/status.md](process/status.md).

## The balance run is fenced off

`src/tests/balance/` plays whole runs with scripted players. It is not part of the test command: `vite.config.ts` leaves it out unless `XMAS_BALANCE=consented` is set, and each run needs Emily's consent.

The runs play on worker threads, one for each processor core (`pool.ts`). `worker.mjs` loads the TypeScript files of the game directly in Node, so `play.ts` and the files that it imports must hold only TypeScript that Node can erase: no enums.

## The game installs as an app

`vite-plugin-pwa` in `vite.config.ts` writes the manifest and the service worker, as in the measurement tracker of this repo.

- The scope is `/xmas-game` with no slash, because Firebase Hosting strips the slash. With a slash, the installed app would show a browser frame. `firebase.json` sends the header that allows this scope.
- The page is not precached. It comes from the network first, so a deploy shows at the next launch. The stored copy is for offline play.
- A deploy deletes the old chunks while an old page may still be open. So the game view loads the cutscene chunk when it mounts, and it reloads the page once when the engine chunk fails to load. A mark in session storage stops a second reload.

## The plan board is a page of the dev server

`process/board/` draws the task graph of the plan in progress from the plan files and `state.json`. Only `index.html` is an input of the build, so the board is never deployed.

## The game is unlisted

`"unlisted": true` in `package.json` keeps the game off the index board of the site. The site still builds and serves it at `/xmas-game/`.
