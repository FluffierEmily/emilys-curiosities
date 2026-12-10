# Plan: L iteration 1

- **Loop version.** v13 for the first half. v14 for the build, which had not started when v14 came.
- **Milestone.** L Levels
- **Scope.** Fixed, designed levels in place of the endless maps. This plan has two halves. The first half designs the four maps as data and renders a picture of each. Emily approves the pictures. The second half builds what the maps need, and it gets its tasks after her approval.

The rules are in "Levels" and "Buildings and roads" in [GAME_DESIGN.md](../../GAME_DESIGN.md). Emily settled them in two interviews.

## Task graph

```mermaid
flowchart TD
    S([Start]) --> D1[D1 Level format, map picture, forest, Opus]
    D1 --> D2[D2 Map of the lake, Opus]
    D1 --> D3[D3 Map of Dresden, Opus]
    D1 --> D4[D4 Map of the suburb, Opus]
    D2 --> P3[P3 Check of the four maps, project manager]
    D3 --> P3
    D4 --> P3
    P3 --> EA[EA Emily approves the maps]
    EA --> B3[B3 Build tasks, planned after the approval]
    B3 --> E([Test])
```

## Tasks

| Id | Role | Model | Owned files | Done check |
| --- | --- | --- | --- | --- |
| D1 | Level design | Opus 5.5 | `src/game/levels/level.ts`, `src/game/levels/forest.ts`, `src/game/levels/index.ts`, `src/game/types.ts`, `process/tools/render-level.mjs`, `process/levels/forest.png`, `src/tests/game/levels.test.ts` | The level rules below pass as unit tests for the forest. The script writes `process/levels/forest.png`. |
| D2 | Level design | Opus 5.5 | `src/game/levels/lake.ts`, `process/levels/lake.png` | The same tests pass for the lake, and its picture exists. |
| D3 | Level design | Opus 5.5 | `src/game/levels/dresden.ts`, `process/levels/dresden.png` | The same for Dresden. |
| D4 | Level design | Opus 5.5 | `src/game/levels/suburb.ts`, `process/levels/suburb.png` | The same for the suburb. |
| P3 | Project manager | Fable 5.2 | `src/game/levels/index.ts`, this plan | The project manager looks at the four pictures against the briefs below and fixes what is off. |
| EA | Emily | | | Emily approves each map, or says what to change. |
| B3 | To be planned | | | The walls that block and guide, the wrap-around, the portal at its spot, the drawing, and the tests. Planned after EA, in this file. |

D2, D3, and D4 run at the same time. Each owns one level file and one picture. `levels.test.ts` runs its rules on every level in the index, and the project manager adds the three levels to the index in P3.

## The level format, for D1

A level is data with no import from the engine. The coordinates run from 0 to 1200 on both axes, and y grows downward as on the screen. The level wraps: 1200 is 0 again.

A level holds:

- **Its biome, the spot where she arrives, and the spot of the portal.**
- **Parts:** the rectangles of `Part` in `src/game/types.ts`: a centre, half sizes, a rise, and whether it is solid. A part with a rise of 0 is flat: it blocks walking and nothing else, so a snowball flies over water. New part kinds join the list as the levels need them.
- **Obstacles:** the three kinds that exist (tall, low, and what breaks), each at a fixed spot. A level may also name a region, a kind, a count, and a seed. The region is filled once, when the level is loaded, by the level's own generator, so the result is the same in every run.
- **Ground areas:** rectangles or circles of a ground kind, for the drawing and for the rules: road, path, square, ice, snow, wood, grass, parking lot. Ground does not block.
- **Roads for the cars:** the centre lines on which a reckless car may drive.

The level is expanded once into flat lists. No step of the game creates an array from it.

## Rules of every level, as unit tests

1. Everything lies inside 0 to 1200. No solid part and no obstacle is nearer than 14 units to an edge of the level, except a part that runs through the edge and meets itself on the other side, such as a river or a road.
2. No two solid parts overlap. A gap between two solid parts is 0 or at least 28 units, which is twice her width.
3. No obstacle stands inside a solid part, within 4 units of one, or on a road.
4. Nothing solid and no obstacle within 70 units of the spot where she arrives.
5. The spot of the portal is on free ground, at least 400 units from the spot where she arrives, by the shortest way round the wrap.
6. From the spot where she arrives, she can reach the spot of the portal and at least 80% of the free ground. The test floods a grid of 12-unit cells through gaps of at least 28 units.
7. Solid parts cover at most 25% of the level.

## What a designer keeps in mind

- Snowmen have no pathfinding. A snowman that meets a wall slides along it to the corner nearer to her. So no pocket that is closed on three sides and deeper than 60 units, and every yard has openings on at least three sides.
- She must never be closed in. Every place has at least two ways out, each at least 40 units wide, except a lane that is meant to be narrow, which is at least 28 wide and at most 120 long.
- Water that blocks needs at least three crossings in the level, because the level wraps and a river with one bridge is a trap.
- A screen shows about 180 by 390 units. Each screen-sized piece of the level should hold one thing to look at and at least one open route.
- The four levels rise from calm to hectic: the forest is the most open, the suburb the most crowded with solids and roads.
- Sizes of the buildings come from `tuning.ts`, from `FRAUENKIRCHE_` to `GAS_`. New kinds get their sizes in the level file's own notes for now.

## The four briefs

### Winter forest: the calm start

- She arrives in a round clearing of about 110 units radius in the middle. Dense Christmas trees stand round it, with four paths out, each about 50 wide.
- A frozen stream of about 24 units width runs from the left edge to the right edge in the upper third, with bends. It blocks. It has a wooden bridge on the path that leads up from the clearing, and two rows of stepping stones, one toward each side.
- A thicket in the lower right: a dense part of about 350 by 350 where only narrow paths are free.
- A log cabin with a woodpile stands above the stream, in a small clearing of its own. The portal opens next to the cabin.
- Branches lie in batches along the paths. Boulders mark the bends of the stream.

### Frozen lake: she slides

- The whole level is ice, except what is listed here.
- An island of snow of about 260 by 200 in the middle, with a few trees and boulders. She arrives on its lower shore.
- A wooden pier of about 30 by 200 reaches onto the ice from the island. A rowing boat is frozen into the ice next to its end, as a solid.
- Five or six ice-fishing huts stand on the ice in a loose group, each a small solid of about 26 by 22, with a fishing hole next to it. The portal opens among the huts.
- Patches of snow of 30 to 45 units radius give grip on about a fifth of the ice, placed as stepping stones between the island, the pier, and the huts.
- A few boulders and trees stand on the ice as before. No shore: the lake wraps.

### Dresden old town: lanes and landmarks

- She arrives on the lower half of a large square. The Frauenkirche stands at the upper side of the square. A Christmas market fills the middle of the square: three rows of stalls with lanes of at least 40 between the rows, and a Christmas pyramid.
- The Zwinger stands toward the left: the walled yard with the crown gate and an opening in each other wall, and a fountain in the middle of the yard. The portal opens in the yard.
- The Semperoper stands on its own square, above the Zwinger.
- Blocks of town houses fill the space between, with lanes of 40 to 60 between the blocks. A few lanes are narrow, at 28 to 32.
- The frozen Elbe runs along the top edge as a band of about 100. It blocks. Three stone bridges cross it. Because the level wraps, a bridge leads to the lower edge of the old town.
- Lampposts stand along the lanes and round the squares. Market crates stand in batches near the stalls.

### New Jersey suburb: the hectic finale

- A main road of about 56 units width runs from the left edge to the right edge through the middle. A side street of about 40 runs from the top edge to the bottom edge. They cross in the middle of the level, with traffic lights at the four corners. The reckless cars drive on both, and more often on the main road.
- A gas station stands at one corner of the crossing: the shop, the roof over two pumps, and room to walk under the roof.
- A strip mall fills the upper right: the grocery store and two smaller shops in a row, with one large parking lot between the shops and the main road, and parked cars in the lot.
- A cul-de-sac in the lower left: a dead-end street of about 40 that leaves the side street and ends in a turning circle, with five homes round the circle and back yards behind them. The portal opens in the turning circle.
- A small park in the lower right with a playground: a swing set, benches, and a few trees. She arrives in the park.
- Homes line the upper left: colonials and ranches along a residential street, with mailboxes at the curb and trash bags in batches.
- Every road ends at an edge at the same place as on the other side.

## Risks and the test of each

| Risk | Test or check |
| --- | --- |
| A map looks good and plays badly: pockets, traps, one crossing | Rules 2, 6, and 7 as tests, and the project manager's check of the pictures against "What a designer keeps in mind". |
| Three designers give three styles of map | D1 writes the format, the picture script, and the first map. The others read the forest map first. |
| Emily asks for changes after the build | The build starts only after her approval of the pictures. |
| The deadline of 20 December | The roadmap cuts M5 first. The project manager tells Emily how many days the build takes when the maps go to her. |

## Test

For the first half: the three gates. No smoke test: the game does not load the levels yet.

## Review

The first half has no reviewer: Emily's approval of the maps is its review. The second half gets a code reviewer and an experience reviewer.

## Result of the first half

- The four maps are drawn. Each passes the seven rules. Solids: forest 3%, lake under 1%, Dresden 24%, suburb 6%. She reaches 99% to 100% of the open ground.
- P3 added `look` to obstacles (`tree`, `trafficLight`): an obstacle that is not the usual thing of its kind in the biome. The suburb uses it for the trees of the park and the traffic lights.
- Open points for the build: no part kind for a round fishing hole or bridge railings. A turned home is a box with width and depth swapped, so its sprite needs a side view. Sizes of shop, fence, swing set, and bench are set in `suburb.ts`, not in `tuning.ts`.
- Open points of design, for Emily's look: Dresden has wide lanes (60 to 90) because the Elbe uses a third of the solid limit. The suburb is light at 6%. The lower left of the lake is empty ice for long slides.

## Build tasks, a draft until Emily approves the maps

Graph: W1, then W2 and W4 at the same time, then W3, then Test, Review, Feedback.

| Task | Model | What | Tests |
| --- | --- | --- | --- |
| W1 | Opus 5.5 | The world reads the expanded level in place of the endless terrain. Positions of her, enemies, shots, and pickups wrap at 1200. Distances and the camera use the short way round. `buildings.ts` goes. | Wrap of a position and of a distance; the ground kind at a point; a run starts at the arrival spot. |
| W2 | Sonnet 5.5 | Walls: solid parts block her and her dash. A snowman slides along a wall to the corner nearer her. Snowballs and shots end at a solid. Spawns, chests, and treats land on free ground only. | One test for each mechanic on a level of two parts, built in the test. |
| W4 | Sonnet 5.5 | Drawing: ground areas, parts with their rise, a part that hides her goes see-through, the gas roof, and everything drawn across the seam of the wrap. | Staged scenes in the smoke test, one for each level. |
| W3 | Sonnet 5.5 | The portal opens at the designed spot after 3 minutes. Cars drive on the roads of the level by their weight. The snow circles of the lake give grip. | The portal spot; a car stays on a road; grip on a snow circle. |

After the build: `ARCHITECTURE.md` gets the levels in place of "The terrain is a function, not data". The sprites of the buildings follow in the art track.

## Round 2 of the maps, after Emily's look

Emily did not approve the maps. Her findings outrank the open points above. This round runs under loop v14.

```mermaid
flowchart TD
    S([Start]) --> F1[F1 Format round 2, Sonnet]
    F1 --> D5[D5 Forest, Sonnet]
    F1 --> D6[D6 Lake, Sonnet]
    F1 --> D7[D7 Dresden, Sonnet]
    F1 --> D8[D8 Suburb, Sonnet]
    D5 --> P4[P4 Check of the four pictures, project manager]
    D6 --> P4
    D7 --> P4
    D8 --> P4
    P4 --> EA([Emily approves the maps])
```

| Task | Agent | Owned files | Done check |
| --- | --- | --- | --- |
| F1 | `builder`, Sonnet 5.5, medium | `src/game/levels/level.ts`, `src/game/types.ts`, `process/tools/render-level.mjs`, `src/tests/game/levels.test.ts` | The level tests and the type check pass, and the four pictures render |
| D5 to D8 | `builder`, Sonnet 5.5, medium | One level file and its picture each | The tests of that level pass |

### F1: what the format gets

1. **Water as ground.** A ground area of the kind `water` blocks walking, in any shape. A river is `line(width, ...points)` with many points. Bridges and stepping stones are ground areas that lie on it, later in the list: the last ground area at a point decides. The free-point check, the flood fill, and the placing of obstacles follow it. Water parts stay allowed.
2. **Roads as paths.** A road is `{ points, width, weight }`: a path of points that cars follow. A road that leaves the level at an edge comes in at the opposite edge at the same place. A test checks it. `expandLevel` adds the road ground as a line shape.
3. **Ground kinds:** `cobble` (cobblestone), `tram` (a line of tram rails, drawn as two thin rails), `thinIce`, `lawn`.
4. **Part kinds:** `kreuzkirche`, `pavilion` (the pavilions of the Zwinger).
5. **Thin ice.** `iceMap(level)` gives one code for each cell of 8 units: not ice, thick ice, thin ice. It is the start of the layer that holds the state of the ice in the game. A test for the lake: thin ice is 65% to 75% of all ice.
6. **The limit for solids** counts parts that rise. Flat water does not count.
7. **The picture:** the name of each landmark next to it (churches, opera, crown gate, grocery, gas station, cabin, boat), stalls with striped roofs, cobblestone as a dotted ground, thin ice in its own color, and the share of thin ice in the legend.

### The four briefs of round 2

- **Forest.** Many more branches: batches along every path and loose ones across the open snow, about 5 times as many as now. The stream becomes a river of water ground that winds in real curves, with the bridge and the two stone crossings kept.
- **Lake.** Thin ice on 70% of all ice. Thick ice lies round the island, under the pier, round the huts, and under each snow drift, so that the drifts and the island are the safe places and thin ice lies between them. A few thick lanes connect the safe places.
- **Dresden.** The Altmarkt: a cobblestone plaza with the Christmas market, 20 or more stalls in rows round the pyramid, and the Kreuzkirche at its lower right corner. The Neumarkt: its own cobblestone plaza with the Frauenkirche in its middle, larger than now so that it reads at once. The Zwinger: an area as large as the market plaza, with the crown gate, pavilions at the corners and in the middle of the sides, four fountains of water ground, and lawns. The Semperoper on the Theaterplatz next to the Zwinger. Cobblestone lanes between town houses. Tram rails along two streets that cross the old town. The Elbe curves along the top with its bridges.
- **Suburb.** Roads with curves: the main road swings in a wide S, the residential street is a crescent, and the cul-de-sac bends. A larger gas station: a roof of about 130 by 60 over six pumps on three islands, a shop of about 80 by 36, and a forecourt. The pumps explode in the game, so open ground of 60 lies round the pump islands, and no home stands within 100 of a pump.

### Result of round 2

- F1 and the four redesigns passed their done checks at the first attempt, all on Sonnet 5.5. The gates pass with 391 tests.
- Forest: one river of water ground with 41 points, and 338 branches (before: about 60). Lake: thin ice on 68% of the ice. Dresden: 30 stalls, solids 15%. Suburb: three curved roads, a gas station with six pumps, solids 6%.
- P4 fixed the name of the crown gate, which the picture wrote twice.
- The format lets two stalls touch, not three: the rule for gaps counts the first and the third stall of a row as 24 apart. The market uses runs of two.

### Questions for Emily before the build

Each has a default that the build uses when she does not answer.

1. Ice that breaks under her. Default: she falls in, loses 15 health, and comes up on the nearest whole ice, safe for 1 second.
2. Broken ice. Default: it is open water that blocks her and the snowmen, and it freezes again as thin ice after 20 seconds.
3. Snowmen on thin ice. Default: they do not crack it, and a snowman on ice that breaks falls in and is gone.
4. What sets off a pump. Default: three of her snowballs, a car, or the blast of the pump next to it. The blast has a radius of 70, removes weak enemies, and takes 20 of her health.
5. The tram. Default: rails only. A tram that drives as a hazard would be a new attack of the biome.

## The build, after Emily's approval

Emily approved the four maps of round 2. Her answers: thin ice never freezes again. A pump blast kills every enemy that it hits. The tram drives, as a moving object that blocks and does no damage. The other defaults stand. This section replaces the draft of the build tasks above.

**The level repeats.** The game keeps positions as they are, with no wrap of a coordinate. The terrain reads the level at the position modulo 1200, so the level is a tile that repeats in every direction. Her, the snowmen, the camera, and every distance stay as they are. A thing of the level (an obstacle, a part, a cell of ice, the portal) has one state for all its copies.

```mermaid
flowchart TD
    S([Start]) --> W1[W1 World from the level, Sonnet]
    W1 --> W2[W2 Thin ice, Sonnet]
    W1 --> W4[W4 Draw ground and buildings, Sonnet]
    W2 --> W3[W3 Cars, tram, and pumps, Sonnet]
    W3 --> W5[W5 Draw ice, tram, and blasts, Opus]
    W4 --> W5
    W5 --> E([Test])
```

| Task | Agent | Owned files | Done check |
| --- | --- | --- | --- |
| W1 | `builder`, Sonnet 5.5, medium | `src/game/terrain.ts`, `game.ts`, `stages.ts`, `ice.ts`, `chests.ts`, `types.ts`, `tuning.ts`, `buildings.ts` and its test (removed), `src/tests/game/terrain.test.ts`, `src/tests/integration/terrain.test.ts`, `portal.test.ts`, new `walls.test.ts` | The tests of the terrain, the walls, and the portal pass |
| W2 | `builder`, Sonnet 5.5, medium | New `src/game/thin-ice.ts`, `ice.ts`, `game.ts`, `types.ts`, `tuning.ts`, new `src/tests/integration/thin-ice.test.ts` | The thin ice tests pass |
| W4 | `builder`, Sonnet 5.5, medium | `src/engine/engine.ts`, `draw.ts`, `debug.ts`, `process/tools/playtest-cdp.mjs` | The type check passes, and a staged scene of each level renders in the smoke test |
| W3 | `builder`, Sonnet 5.5, medium | `src/game/attacks.ts`, new `src/game/traffic.ts`, new `src/game/pumps.ts`, `game.ts`, `types.ts`, `tuning.ts`, new integration tests `car.test.ts`, `tram.test.ts`, `pump.test.ts` | The three tests pass |
| W5 | `builder`, Opus 5.5, medium | `src/engine/engine.ts`, `draw.ts`, `debug.ts` | The type check passes, and the staged scenes show the ice layer, the tram, and a blast |

### Rules and numbers

| Rule | Number | What she should feel |
| --- | --- | --- |
| A wall blocks her, her dash, snowmen, snowballs, and shots | Solid parts and water ground | A building is cover and a corner is a way to shake a crowd off |
| A snowman at a wall slides to the corner nearer her | No pathfinding | Snowmen come round a house, not through it |
| The portal opens at the designed spot, at its copy nearest her | After 3 minutes, as today | She knows where to go on her second visit |
| Thin ice drains while a cell is under her | 100 health, 60 a second, cells of 8 units | Standing still on thin ice is a risk after 1.7 seconds. Sliding across is safe the first times |
| Damage to ice stays | No healing, no freezing again | The lake wears out where she goes often |
| Ice at 0 falls apart | 2 seconds later, with the last stage of cracks shown | She sees it coming and gets off |
| Ice breaks under her | 15 of her health, then she stands on the nearest thick ice or snow, safe for 1 second | A scare, not the end of the run |
| Broken ice | Open water for the rest of the stage. It blocks her walk and the snowmen. Her dash crosses it when it lands on whole ground | A hole is a wall that she made |
| A snowman on ice that breaks | Gone, with no drop | She can lure a crowd onto cracked ice |
| Cars | On the roads of the level, chosen by weight, along the path | The roads are fast and dangerous |
| The tram | One on each line of Dresden, 70 units a second, 60 by 14, pushes her and snowmen aside, no damage, 20 seconds between passes | A wall that moves through the fight |
| A pump goes off | After 3 of her snowballs, a car, or the blast of a pump within 50 | She can set a trap |
| A blast | Radius 70. It kills every enemy in it and takes 20 of her health. The pump is gone | The strongest thing on the map, and she must not stand in it |

Most damage a second to a player who stands still: the ice takes 15 once and then moves her to thick ice, so under 5 a second. The six pumps can go off in one chain, which would be 120 at once. The limit: blasts hurt her at most once in 1 second, so one chain takes 20.

Risk: she breaks the ice all round a stepping stone and can't leave. The dash crosses a hole of up to 36 units, and thick ice never breaks. The thin ice test covers the dash across a hole.

For Emily's play: the drain of the ice, the 15 and the 20 of her health, and the speed of the tram.
