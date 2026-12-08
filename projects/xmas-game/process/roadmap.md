# Roadmap

The scope of each milestone comes from [GAME_DESIGN.md](../GAME_DESIGN.md).

The first priority is a working MVP. Milestone M0 is the MVP, and it is closed. Milestone M1 is closed too.

## Milestone order

```mermaid
flowchart TD
    M0[M0 MVP] --> M1[M1 Full controls]
    M1 --> M2[M2 Chests and items]
    M2 --> M3[M3 Stages and enemies]
    M3 --> T[T Terrain and weather]
    T --> M4[M4 Menus and album]
    M4 --> M5[M5 Sound and tuning]
    M5 --> M6[M6 Release]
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
| M5 | Sound and tuning | Sound effects, the mute button, balance, and phone performance |
| M6 | Release | The full site build, the deploy, Emily's phone playtest, and Emily's rewrite of the intro note |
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
| `step` needs a stats object that items change, an enemy kind, and a list of events | [Review M0 iteration 1](reviews/M0-i1.md) | Note | M2 |
| R15: a snowman that moves back to the spawn ring keeps its first health | [Review M0 iteration 2](reviews/M0-i2.md) | Minor | M2 |
| R16: the push-apart search can miss a pair 12 to 20 units apart | [Review M0 iteration 2](reviews/M0-i2.md) | Minor | M2 |
| Fit the snowman health curve to the damage that items give | [Review M0 iteration 2](reviews/M0-i2.md) | Note | M2 |
| R14: no frame-rate measurement exists for a phone | [Review M0 iteration 2](reviews/M0-i2.md) | Minor | M5 |
| R17: `step` creates two new arrays each time | [Review M0 iteration 2](reviews/M0-i2.md) | Minor | M5 |
| Match snowmen to shapes by id when sprites with animation arrive | [Review M0 iteration 2](reviews/M0-i2.md) | Note | A |
| When a run ends in the middle of a frame, the last drawing jumps by one step | Opus review of the pull request | Minor | M5 |
| The page blocks zoom on the menu screens too | Opus review of the pull request | Minor | M4 |
| The home page's bundle still holds the title of the unlisted game | Opus review of the pull request | Minor | M6 |
| No scripted player aims or curls, so no balance check covers the curl | [Review M1 iteration 1](reviews/M1-i1.md) | Note | M2 |
| A press that arrives while she is curled or dashing is dropped with no sign | [Review M1 iteration 1](reviews/M1-i1.md) | Note | M5 |
| `separate` and `closeToPlayer` create new arrays in every step | [Review M1 iteration 1](reviews/M1-i1.md) | Note | M5 |
| On a real phone: the back swipe from the left edge, the home-bar swipe in landscape, and a dash by accident | [Review M1 iteration 1](reviews/M1-i1.md) | Note | M6 |
| Bring typical runs back to 10 to 15 minutes once items exist | [Review M1 iteration 1](reviews/M1-i1.md) | Note | M3 |
| The run must pause when the page is hidden | [Review M1 iteration 1](reviews/M1-i1.md) | Note | M4 |
| R20: in portrait the curl button sits far from both thumbs. Waits for Emily's decision. | [Review M1 iteration 2](reviews/M1-i2.md) | Major | Emily |
| R34: run the dash player to the cap and report how much the dash helps | [Review M1 iteration 2](reviews/M1-i2.md) | Minor | M2 |
| Check 6 reads nothing after 430 seconds | [Review M1 iteration 2](reviews/M1-i2.md) | Note | M3 |
| The frame in which `draw` calls `layout()` renders twice | [Review M1 iteration 2](reviews/M1-i2.md) | Note | M5 |
| The ring test finds the rings by their place in the stage | [Review M1 iteration 2](reviews/M1-i2.md) | Note | A |
| Nothing on the screen says that the dash is a double tap | [Review M1 iteration 3](reviews/M1-i3.md) | Note | M4 |
| A touch within 0.3 seconds after a short touch by accident dashes. Ask Emily after she plays on her phone. | [Review M1 iteration 3](reviews/M1-i3.md) | Note | Emily |
| Integration tests for the mechanics of M1, one for each: the move joystick, the aim joystick, two thumbs at the same time, the double-tap dash, the curl, the mouse aim, and a turn of the screen in the middle of a run | Emily's testing rule, loop v7 | Major | M2, first task |
