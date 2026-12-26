# Plan: T iteration 3

- **Loop version.** v13
- **Milestone.** T Terrain and weather, opened again for Emily's request E16.
- **State.** Stopped after task B1. Emily changed the concept: fixed, designed levels replace the endless maps. Tasks B2 and G4 did not start. The layout by district and by block of this plan is out. The part type, the sizes of the buildings, and the wall rules go into the plan of the levels.
- **Scope.** Buildings and roads: three landmarks on the Dresden map, and the suburb as a suburb, with roads, homes, gas stations, and grocery stores. The rules are in "Buildings and roads" in [GAME_DESIGN.md](../../GAME_DESIGN.md). Emily settled them in an interview.

This is iteration 3 of T, the last one inside the limit. The buildings are drawn as placeholder shapes. The art track draws their sprites afterwards.

## Task graph

```mermaid
flowchart TD
    S([Start]) --> B1[B1 Layouts of buildings and roads, Sonnet]
    B1 --> B2[B2 Walls that block and guide, Opus]
    B1 --> G4[G4 Drawing of buildings and roads, Opus]
    B2 --> E([Test])
    G4 --> E
```

## Tasks

| Id | Role | Model | Owned files | Done check |
| --- | --- | --- | --- | --- |
| B1 | Game logic | Sonnet 5.5 | `src/game/buildings.ts` (new), `src/game/types.ts`, `src/game/tuning.ts`, `src/game/attacks.ts`, `src/game/index.ts`, `src/tests/game/buildings.test.ts` (new) | The unit tests of the layout rules below pass. |
| B2 | Game logic | Opus 5.5 | `src/game/terrain.ts`, `src/game/game.ts`, `src/game/chests.ts`, `src/game/stages.ts`, `src/tests/integration/buildings.test.ts` (new), `src/tests/game/terrain.test.ts` | The integration tests of the wall rules below pass. |
| G4 | Engine | Opus 5.5 | `src/engine/`, `src/tests/engine/drawings.test.ts`, `process/tools/playtest-cdp.mjs` | The staged scenes of Dresden and of the suburb show a landmark, a home, a road, and a gas station. The tests of the engine pass. |

B2 and G4 run at the same time, after B1. They own different files.

## What B1 fixes for all tasks

A new file `src/game/buildings.ts`, with no import from the engine. A building is one or more parts. A part is a rectangle with its sides along the axes.

```ts
type PartKind =
  | 'frauenkirche' | 'semperoper' | 'zwingerGate' | 'zwingerWall'
  | 'colonial' | 'ranch' | 'grocery' | 'gasShop' | 'gasPump' | 'gasRoof';

interface Part {
  id: string;        // the same for the same part in every run
  kind: PartKind;
  x: number;         // the centre of the base
  y: number;
  halfW: number;     // half the width of the base
  halfH: number;     // half the depth of the base
  rise: number;      // how far the drawing reaches above the base, in units
  solid: boolean;    // false only for the roof of a gas station
}

partsNear(state, x, y, range): readonly Part[]   // every part whose base is within `range` of the point
roadAt(state, x, y): boolean                       // is the point on a road?
nearestRoad(state, x, y): { axis: 'x' | 'y'; at: number }   // the centre line of the nearest road
```

The layout is a pure function of the biome and the place, with its own hash, as in `terrain.ts`. It is placed from `state.clearX` and `state.clearY`, the spot where she arrived in the stage. It creates no array in a step: results are cached by district or block, with a limit.

## The numbers

The short side of the view is about 180 units, and she is 14 wide and walks 60 units a second. All of these go into `tuning.ts`.

### Dresden

| What | Number | What she should feel |
| --- | --- | --- |
| District | 640 by 640 units, the home district centred on her arrival | A landmark every 10 seconds of walking: she meets two or three in a stage. |
| Landmark place | Centred across the district. The lower edge of its base is 90 units above the centre of the district. | She arrives on an open square with the landmark in view above her. |
| Order | The home district has the Frauenkirche. The districts cycle through the three, so that no two neighbours left, right, above, or below are the same. | Each walk in a new direction shows another one. |
| Frauenkirche | Base 96 by 44, rise 110 | The largest thing on the map. |
| Semperoper | Base 120 by 40, rise 70 | Wide and low, with a rounded front in the drawing. |
| Zwinger | A yard of 170 by 120 inside walls 12 thick, rise 34. The crown gate is in the lower wall: two solid parts of 20 by 12 with a passage of 28 between them, rise 78. Each other wall has one opening of 36 in its middle. | A place to duck into, with four ways out. |

### The suburb

| What | Number | What she should feel |
| --- | --- | --- |
| Block | Roads every 360 units in both directions. She arrives in the centre of a block. | Open back yards at the start, and a road within 3 seconds in any direction. |
| Road | 40 wide | Two lanes: wide enough to see a car coming. |
| Lots | Homes along the upper and the lower side of a block, 3 on a side, in lots 100 wide, each home 22 units back from the road edge and centred in its lot. The middle of the block is open, and the roads that run down have no homes. | A row of houses on both sides of each street, and room to fight behind them. |
| Colonial | Base 48 by 30, rise 40 | Tall and narrow. |
| Ranch | Base 68 by 26, rise 22 | Low and wide. About half of the homes each, by the hash of the lot. |
| Gas station | In 1 block of 4, in place of one corner lot. Roof over the pumps 64 by 40 at the road edge, rise 30, not solid. Two pumps under it, each 6 by 10, solid. Shop 40 by 26 behind the roof, rise 24. B1 places the three inside the lot so that the gap rule below holds. | She can cut the corner under the roof, between the pumps. |
| Grocery store | In 1 block of 6, in place of the 3 lots of the upper side. Base 150 by 48, rise 36. The ground below it down to the middle of the block is its parking lot. | The one large building of the suburb. |
| Cars | A reckless car drives along the centre line of a road: the nearest road across or the nearest road down, each half of the time. The warning, the speed, and the damage do not change. | Roads are dangerous, yards are not. |

A block is never both. Where the hash gives both, the block gets the grocery store.

### Both biomes

- No obstacle of `terrain.ts` stands inside the base of a solid part, within 4 units of it, or on a road.
- A gap between two solid parts is 0 or at least 28 units, twice her width, so that nobody gets stuck in a slit.

## B1: layouts

1. The types and the three functions above, and the numbers.
2. The Dresden layout and the suburb layout. The forest and the lake have no parts and no roads.
3. `attacks.ts`: the reckless car follows `nearestRoad`.

Unit tests, and no others:

- The same biome and the same arrival spot give the same parts. Another arrival spot moves the layout with it.
- No solid part and no road within 70 units of the arrival spot, in both biomes.
- In a sample of 9 districts and 9 blocks: no two solid parts overlap, and every gap is 0 or at least 28.
- Neighbouring districts have different landmarks.
- A car's line lies on the centre line of a road.

## B2: walls that block and guide

1. She can't walk into a solid part. A dash stops at a wall, as at a tree.
2. A snowman can't walk into a solid part. It slides along the wall to the corner that is nearer to her. A push from the curl stops at a wall. A strong push into a wall hurts the snowman as much as two snowballs, as at a boulder, and breaks nothing.
3. A snowball and a thrown shot stop at a solid part. With no aim input, she does not throw at a snowman behind a wall.
4. Snowmen do not appear inside a solid part. Chests, portals, and treats do not land inside one or behind one.
5. `obstaclesNear` leaves out what the rule "Both biomes" forbids.
6. The roof of a gas station blocks nothing.

Integration tests, and no others. Each sets up the smallest state:

- She walks at a wall and stops at it. She dashes at a wall and stops at it.
- A snowman on the far side of a home reaches her within 8 seconds.
- She stands in the middle of the yard of the Zwinger. A snowman that starts outside the wall with no opening in front of it reaches her within 12 seconds.
- A snowball that is thrown at a wall is gone, and the snowman behind the wall has its health.
- She walks under the roof of a gas station from one side to the other.

## G4: drawing

1. Roads on the ground, under everything: grey, with a dashed centre line. The parking lot of the grocery store as ground with a few lines.
2. Each part kind as a placeholder shape that says what it is: a dome for the Frauenkirche, a rounded front for the Semperoper, a crown on the gate, a pitched roof and a porch for the colonial, a low roof and a garage door for the ranch, a flat roof and wide windows for the grocery store. No letters and no logo.
3. A part is sorted by the lower edge of its base, as the bodies are. It turns half see-through while she or a snowman stands behind it. The roof of a gas station is drawn above her and turns see-through while she is under it.
4. Parts come from pools. Nothing is created in a frame.
5. The staged scenes of the debug handle for Dresden and for the suburb show a landmark, a home, a road, and a gas station, and the smoke test takes its screenshots of them.

## Risks and the test of each

| Risk | Test or check |
| --- | --- |
| A wall holds a crowd back, so a spot behind it is safe for ever | The two tests of B2 with a snowman on the far side of a home and of the Zwinger wall. |
| She arrives inside a building | The unit test of B1: nothing solid within 70 units of the arrival spot. |
| A slit between two buildings traps her or a snowman | The unit test of B1 on the gaps. |
| The buildings cost frames | The frame time of the smoke test, with the suburb scene on screen. |
| The test gate passes its limit of 10 seconds | The project manager times it. Tests that need no browser get the Node environment. |
| A long wall with the car on the road behind it: the warning line is hidden | The screenshot of the suburb scene. On the list for Emily's play. |

## Test

The three gates, the bundle, and the smoke test with the scenes of Dresden and the suburb.

## Review

One code reviewer and one experience reviewer on Opus 5.5, from the diff, the screenshots, and the numbers above.

## For Emily's checkpoint

- Do the landmarks stand at the right distance: one every 10 seconds of walking?
- Is the yard of the Zwinger fun to duck into, or a trap?
- Do the homes leave enough room to fight in the back yards?
- Are the roads worth the risk?
