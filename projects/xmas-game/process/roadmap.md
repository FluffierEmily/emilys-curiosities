# Roadmap

The scope of each milestone comes from [GAME_DESIGN.md](../GAME_DESIGN.md).

The first priority is a working MVP. Milestone M0 is the MVP, and it is closed. Milestones M1, M2, M3, T, M4, L, and M5 are closed too. Milestone I holds the changes that Emily asked for after the release.

## Milestone order

```mermaid
flowchart TD
    M0[M0 MVP] --> M1[M1 Full controls]
    M1 --> M2[M2 Chests and items]
    M2 --> M3[M3 Stages and enemies]
    M3 --> T[T Terrain and weather]
    T --> M4[M4 Menus and album]
    M4 --> L[L Levels]
    L --> M5[M5 Sound and tuning]
    M5 --> M6[M6 Release]
    M6 --> I[I Improvements]
    M0 --> A[A Art track]
    A --> M5
```

## Milestones

| Id | Milestone | Scope |
| --- | --- | --- |
| M0 | MVP | One complete run on a phone and on a desktop, drawn with placeholder shapes. See "What the MVP contains" below. |
| M1 | Full controls | Play in landscape and in portrait, two thumbs at the same time, the aim joystick, mouse aim, the dash with charges, and the curl button with its charge |
| M2 | Chests and items | Chest spawns, the edge arrow, the three tiers, the effects of all 13 items, healing drops, the Ricky & Blue drop, and the necklace revive |
| M3 | Stages and enemies | 3-minute stages, portals with a legendary item, the four biomes, snowmen, gingerbread, and elves with their biome attacks, and lap scaling |
| T | Terrain and weather | Fixed obstacle layouts for each biome, trees, boulders, and branches that break, hail, the ice of the frozen lake, and the sliding dash. See "What the terrain milestone contains" below. |
| M4 | Menus and album | The intro note, pause, the album, local storage, the cabin cutscene, and the "Keep going?" prompt |
| L | Levels | Fixed, designed levels in place of the endless maps: one level of about 1200 by 1200 units for each biome that wraps around, buildings and roads, the three landmarks of Dresden, the suburb, and a portal at a designed spot. Emily approves a picture of each map before it is built. See "Levels" in [GAME_DESIGN.md](../GAME_DESIGN.md). |
| M5 | Sound and tuning | Sound effects, the mute button, balance, and phone performance |
| M6 | Release | The full site build, the deploy, Emily's phone playtest, and Emily's rewrite of the intro note |
| I | Improvements | Emily's nine changes after the release: the countdown, item sprites at a pickup, quick thin ice, the dash that keeps its momentum, items in the pause menu only, longer trams, enemy powers, 3D sprites for the buildings and the wolf, and frequent hail inside the view. See [the plan](plans/I-i1.md). |
| A | Art track | A script that renders a sprite to a PNG, her sprite, the enemies for each biome, the 13 items, the chest, the portal, the ground of each biome, Emily's sprite, and the cabin |

The art track runs beside M1 to M4 because sprite files and code files have different owners. Milestones use placeholder shapes until their sprites arrive.

Each milestone gets at most 3 iterations. A milestone that reaches the limit with no critical issue closes, and its open issues move to the backlog.

If time runs short, cut M5 first. The game is playable without it. Inside milestone T, cut from the end of its build order.

## What the MVP contains

- A title screen with a play button.
- A PixiJS canvas at a low base resolution, scaled up with nearest-neighbor filtering, in portrait.
- A fixed-step game loop, and a small store that tells React when a run starts and ends.
- Movement with the left joystick on a phone, and with WASD on a desktop.
- Snowballs that fire on their own at the nearest enemy.
- One enemy type that arrives in waves. The waves grow over time.
- A health bar and a survival timer on screen.
- The end of a run when her health reaches zero, with her survival time and a button to play again.
- An infinite field that scrolls with her.
- The simulated run in the tests.

The MVP leaves out the aim joystick, the dash, the curl, chests, items, biomes, the album, saved progress, sprites, and sound.

## What the terrain milestone contains

The rules are in "Terrain and weather" in [GAME_DESIGN.md](../GAME_DESIGN.md). Emily settled them in a design interview.

The milestone uses placeholder shapes and builds in this order. If time runs short, it cuts from the end, so the ice goes first.

1. Trees and boulders: one fixed layout for each biome, permanent in the data, drawn and simulated only near the screen. Snowmen slide around them, snowballs break on them, and she throws at the nearest snowman that she has a clear throw at.
2. Branches in scattered and concentrated batches, with every way that they break.
3. Hail in the winter forest and the frozen lake, with the hunting phase at the end of a stage.
4. The ice of the frozen lake, its patches of snow, and the sliding dash.

The art track draws the forest set first. The other biomes use the forest shapes in other colors until their own sprites exist.

## Backlog

Open major and minor issues from closed milestones go here, with a link to the review report that raised them.

| Issue | From | Severity | Planned for |
| --- | --- | --- | --- |
| R14: no frame-rate measurement exists for a phone | [Review M0 iteration 2](reviews/M0-i2.md) | Minor | Closed: `?fps=1` shows it on every build |
| R17: `step` creates two new arrays each time | [Review M0 iteration 2](reviews/M0-i2.md) | Minor | Closed |
| Match snowmen to shapes by id when sprites with animation arrive | [Review M0 iteration 2](reviews/M0-i2.md) | Note | A |
| When a run ends in the middle of a frame, the last drawing jumps by one step | Opus review of the pull request | Minor | M6 |
| The page blocks zoom on the menu screens too | Opus review of the pull request | Minor | M6 |
| The home page's bundle still holds the title of the unlisted game | Opus review of the pull request | Minor | M6 |
| A press that arrives while she is curled or dashing is dropped with no sign | [Review M1 iteration 1](reviews/M1-i1.md) | Note | Not planned |
| `separate` and `closeToPlayer` create new arrays in every step | [Review M1 iteration 1](reviews/M1-i1.md) | Note | Closed |
| On a real phone: the back swipe from the left edge, the home-bar swipe in landscape, and a dash by accident | [Review M1 iteration 1](reviews/M1-i1.md) | Note | M6 |
| Bring typical runs back to 10 to 15 minutes once items exist | [Review M1 iteration 1](reviews/M1-i1.md) | Note | Emily, by play |
| The run must pause when the page is hidden. It does, with a test. | [Review M1 iteration 1](reviews/M1-i1.md) | Note | Closed |
| Check 6 of the balance run reads nothing after 430 seconds | [Review M1 iteration 2](reviews/M1-i2.md) | Note | When a balance run has Emily's consent |
| The frame in which `draw` calls `layout()` renders twice | [Review M1 iteration 2](reviews/M1-i2.md) | Note | Closed |
| The ring test finds the rings by their place in the stage | [Review M1 iteration 2](reviews/M1-i2.md) | Note | A |
| Nothing on the screen says that the dash is a double tap. The first run shows a hint, and the pause menu says it. | [Review M1 iteration 3](reviews/M1-i3.md) | Note | Closed |
| A touch within 0.3 seconds after a short touch by accident dashes. Ask Emily after she plays on her phone. | [Review M1 iteration 3](reviews/M1-i3.md) | Note | Emily |
| Check the odds of a legendary and of the necklace again when portals give a legendary | [Review M2 iteration 1](reviews/M2-i1.md) | Note | Emily: about 4 of 5 runs that reach stage 4 hold the necklace. See [the plan of M5 iteration 1](plans/M5-i1.md) |
| Bring the dash player and the collector back to runs of 10 to 15 minutes with enemy attacks and stage timing | [Review M2 iteration 1](reviews/M2-i1.md) | Note | When a balance run has Emily's consent |
| One copy of the PJs almost cancels one touching snowman | [Review M2 iteration 1](reviews/M2-i1.md) | Note | Emily, by play |
| Treats drop inside the crowd. They now stay clear of solid things. | [Review M2 iteration 1](reviews/M2-i1.md) | Note | Closed |
| The banner queue has no limit, and many dash pips or a wide health bar may reach the timer in portrait. The queue holds 4, and the pips turn into a number. | [Review M2 iteration 1](reviews/M2-i1.md) | Note | Closed |
| In portrait, check whether a high left thumb curls by accident | [Review M2 iteration 1](reviews/M2-i1.md) | Note | Emily |
| R40: Ricky & Blue needs 100 damage taken, and she has 100 health. Emily decided: the limit stays at 100. A game that does not deal 100 damage in a run would need no healing and no health items. Closed. | [Review M2 iteration 1](reviews/M2-i1.md) | Major | Closed |
| Check the odds of a legendary again when portals give a sure one, and the run length against the stronger speed items | [Review M2 iteration 2](reviews/M2-i2.md) | Note | Emily, by play |
| The item icons, the treat, the chest, and the curl button need real sprites | [Review M2 iteration 2](reviews/M2-i2.md) | Note | A |
| `rigRandom` in the integration tests assumes that the next random roll is the one the test needs | [Review M2 iteration 2](reviews/M2-i2.md) | Note | Not planned |
| Eight questions about how the items feel, in "For Emily's play". No balance run measured the final code of M2. | [Review M2 iteration 2](reviews/M2-i2.md) | Note | Emily |
| R54: in landscape the banner covers a band of the field 34 to 60 units above her. Closed by R60: the banner is at half opacity and the normal size. | [Review M2 iteration 3](reviews/M2-i3.md) | Minor | Closed |
| Four more questions about the curl blast, the curl icon, and the banner, in "For Emily's play" | [Review M2 iteration 3](reviews/M2-i3.md) | Note | Emily |
| Twelve questions about the stages, the enemies, and the attacks, in "For Emily's play" of both reviews of M3 | [Review M3 iteration 2](reviews/M3-i2.md) | Note | Emily |
| Lap 2 is much harder than "about 25%", because the difficulty clock keeps rising on top of the lap. Ask Emily after she has played lap 1. | [Review M3 iteration 1](reviews/M3-i1.md) | Note | Emily |
| The frame rate needs a measure with clouds, nails, forms, and shots on the field | [Review M3 iteration 1](reviews/M3-i1.md) | Note | Closed: the crowded scene of the smoke test |
| The biome does not change the color of an enemy yet. A car on a diagonal line is turned pixel art. The shots and the nails must stay readable as sprites. | [Review M3 iteration 2](reviews/M3-i2.md) | Note | A |
| The chest is drawn as a wrapped Christmas present, on Emily's request. Its sprite keeps that design. | [Review M3 iteration 2](reviews/M3-i2.md) | Note | A |
| R71: with no aim input she throws at the nearest enemy also when a branch is on the line. To prefer a clear line changes a rule of the design. | [Review T iteration 1](reviews/T-i1.md) | Minor | Emily |
| On the code of M3, 4 of the 17 checks of the balance run fail: the casual scripted player lasts a median of 118 seconds, and the first stage lasts 180. | [Review T iteration 1](reviews/T-i1.md) | Note | Emily, by play |
| The balance run has not played the terrain, and its scripted players don't know about obstacles. 30 seeds in place of 10 would make its medians less noisy. | [Review T iteration 1](reviews/T-i1.md) | Note | When a balance run has Emily's consent |
| Eleven questions about the terrain, the hail, and the ice, in "For Emily's play" of both reviews of T | [Review T iteration 2](reviews/T-i2.md) | Note | Emily |
| The densities of the layout are starting numbers of the project manager. Emily decided that trees and boulders both stop a dash. | [Plan T iteration 1](plans/T-i1.md) | Note | Emily, by play |
| The cutscene has no last line and no sound. It may want a line such as "Merry Christmas" when the art arrives. | [Review M4 iteration 1](reviews/M4-i1.md) | Note | Emily |
| The art track replaces the 5 by 5 pictures of the album, the drawing of the pause button, and the shapes of the cutscene | [Review M4 iteration 1](reviews/M4-i1.md) | Note | A |
| The mute button needs a place in the HUD that does not crowd the pause button and the timer | [Review M4 iteration 1](reviews/M4-i1.md) | Note | Closed: it is in the pause menu and on the title screen |
| The installed app on an iPhone has its own storage, so she installs before her first run. The first launch needs the network. | [Review M4 iteration 1](reviews/M4-i1.md) | Note | M6 |
| R91: the item name "Merci chocolates" is a brand name on the screen. Emily decided: the name stays, because she likes the brand. The picture has no logo. | [Review M4 iteration 1](reviews/M4-i1.md) | Major | Closed |
| R98: the app and the title screen say "Xmas Game", the working name. Emily decides the name at the end. Set it in `vite.config.ts`, `index.html`, and the title screen. | [Review M4 iteration 1](reviews/M4-i1.md) | Minor | M6 |
| Eight questions about the damage, the treats, and the pause, in "For Emily's play" | [Review M4 iteration 1](reviews/M4-i1.md) | Note | Emily |
| Five questions about the look of the first four sprites, in "Questions for Emily" | [Review A iteration 1](reviews/A-i1.md) | Note | Emily |
| The app icons come from the present sprite. Run `process/tools/make-icons.mjs` again when the present changes. | [Review A iteration 1](reviews/A-i1.md) | Note | A |
| Three more questions about the treats and the ring, in "For Emily's play" | [Review M4 iteration 2](reviews/M4-i2.md) | Note | Emily |
| When Emily's own note is longer than the draft, check that it fits next to Play at 844 by 390. On a wide desktop window Play sits far from the note. | [Review M4 iteration 2](reviews/M4-i2.md) | Note | M6 |
| The smoke test could end one run at the prompt and take a screenshot of the end screen with the cabin | [Review M4 iteration 2](reviews/M4-i2.md) | Note | M6 |
| The width of the cabin room for the portrait fit is a number in `cutscene.ts`. It changes with the sprites of the cabin. | [Review M4 iteration 2](reviews/M4-i2.md) | Note | A |
| The safe area can't be seen in a headless browser. Check every screen on her phone in both orientations. | [Feedback M4 iteration 2](feedback/M4-i2.md) | Note | M6 |
| Before a personal item or person is drawn, ask Emily for one line on how it looks, and write it into `GAME_DESIGN.md` | [Feedback A iteration 2](feedback/A-i2.md) | Note | A |
| Six questions about the items and the sprites in the game, in "Questions for Emily" | [Review A iteration 2](reviews/A-i2.md) | Note | Emily |
| The HUD and the banner still draw the placeholder icons of the items | [Review A iteration 2](reviews/A-i2.md) | Note | A |
| The Kaiserschmarrn in its paper tray has a grade of 6 after 3 redraws on Opus 5.5: the pieces look a little like bread rolls. It goes to Emily as it is. The trial of Opus 5.5 for a plain item did not reach the grade of Fable 5.2: the other items stay on Fable 5.2. | Emily's correction after [Review A iteration 2](reviews/A-i2.md) | Note | Emily |
| The necklace: the real one is two-tone. Emily stopped the redraw: the sprite stays one open heart of gold. | [Review A iteration 2](reviews/A-i2.md) | Note | Closed |
| `src/game/buildings.ts` holds the part type, the sizes of the buildings, and a layout by district and block from the stopped plan. The layout is replaced by level data. No code of the game calls it yet. | [Plan T iteration 3](plans/T-i3.md) | Note | L |
| The next art plan: a rough first version of each sprite at once, a tool that builds rows from shapes, and artists at the same time on their own files | [Feedback A iteration 3](feedback/A-i3.md) | Note | A |
| The HUD needs the items at the size of the lower band of the item sheet or larger: finer details are lost below it | [Review A iteration 3](reviews/A-i3.md) | Note | A |
| The deadline is 20 December. Milestone L is new work of several days. If time runs short, the roadmap cuts M5 first. | Project manager | Note | Emily |
| R121: the corner test of the ice checks the number and the area of the boxes, not that each changed pixel lies in one | [Review L iteration 3](reviews/L-i3.md) | Minor | Closed |
| R122: the staged ice of the debug handle clamps its box at the edge of the tile | [Review L iteration 3](reviews/L-i3.md) | Minor | Closed |
| For Emily's play on the levels: the drain of the ice, the fall (15), the blast (20), the tram at 70, whether she walls herself in with holes, the frame rate on her phone, and whether Dresden reads as Dresden | [Review L iteration 1](reviews/L-i1.md) | Note | Emily |
| Sprites of the buildings, the tram, the pumps, and the level objects. Sound for the tram, the car, the pump, the cracks, and the fall. Cues that say New Jersey | [Review L iteration 1](reviews/L-i1.md) | Note | A. The sounds exist |
| The ice uses 7 MB in the game logic and two textures of 5.76 MB. Check on a phone, and make the damage 16 bits or sparse if it stalls | [Review L iteration 2](reviews/L-i2.md) | Note | M6, with `?fps=1` on Emily's phone |
| R132: a write from another tab, or a browser that blocks storage, can leave the mute button and the sound out of step | [Review M5 iteration 2](reviews/M5-i2.md) | Minor | M6 |
| R133: after a call or a locked phone, the sound may stay off until she presses Mute twice. Attach the gesture listeners again when the context stops. Check: lock the phone during a run, unlock it, and listen | [Review M5 iteration 2](reviews/M5-i2.md) | Minor | M6, on Emily's phone |
| R128, R134, R135: `leapReady` is close to `curlCharge`, `hail` and `bell` are the quietest warnings, and `creak` is close to `hurt`. The review gives new numbers for each | [Review M5 iteration 2](reviews/M5-i2.md) | Minor | Emily, by ear on the sound board |
| The limiter makes every sound about 1.5 times louder than the volumes in `sounds.ts` say. Lower the game volume if she finds the game loud | [Review M5 iteration 2](reviews/M5-i2.md) | Note | Emily, by ear |
| The first touch renders all 29 sounds at once. Render in idle time if her phone stutters there | [Review M5 iteration 1](reviews/M5-i1.md) | Note | M6 |
| For Emily's play on the wolf: whether 1 second is enough, 12 health a leap, one wolf every 30 seconds, and whether the red line should show earlier than 0.3 seconds before the leap | [Review M5 iteration 1](reviews/M5-i1.md) | Note | Emily |
| The wolf is a placeholder shape | [Review M5 iteration 1](reviews/M5-i1.md) | Note | Closed in I |
| The tests take 8.7 seconds of their 10. Let test files share a worker when the time passes 9.5 | [Feedback M5 iteration 1](feedback/M5-i1.md) | Note | M6 |
| R147: after a dash on a phone, only a drag or a curl stops her. A tap could stop her too | [Review I iteration 1](reviews/I-i1.md) | Minor | Emily |
| R148: the trams and the bridge don't look 3D | [Review I iteration 1](reviews/I-i1.md) | Minor | A |
| R149: in landscape the item banner covers part of the field above her | [Review I iteration 1](reviews/I-i1.md) | Minor | Emily |
| R159: a curl right after a dash holds for 3.2 to 3.5 seconds on thin ice | [Review I iteration 2](reviews/I-i2.md) | Minor | Emily |
| R160: snowmen get stuck behind water, at rows of parked cars, and at mailboxes | [Review I iteration 2](reviews/I-i2.md) | Minor | Next iteration |
| Whether the last 15 seconds in Dresden are too hard | [Review I iteration 1](reviews/I-i1.md) | Note | Emily |
| `agent-cost.mjs` has no prices for Sonnet 5.6 and Opus 5.6 | [Feedback I iteration 1](feedback/I-i1.md) | Note | Next iteration |
