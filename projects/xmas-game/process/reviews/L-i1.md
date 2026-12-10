# Review report: L iteration 1

- **Loop version.** v14 for the build and the review. The first maps ran under v13.
- **Result.** Not passed: Code is 6, and one critical issue is open.

## Scores

| Dimension | Score, 1 to 10 | Last iteration | Evidence |
| --- | --- | --- | --- |
| Mechanics | 8 | none | Every rule that the reviewer read matches the plan table. Three small gaps: R109, R111, R112. |
| Controls | not scored | | |
| Balance | 7, provisional | 7 | A crossing of thin ice costs each cell about 8 of 100. A fall is 15 of her 100. The tram does no damage. A pump helps once. |
| Art | not scored | | Buildings are boxes until the art track. |
| Sound | not scored | | |
| Menus | not scored | | |
| Performance | 8 | none | 59.95 frames a second with 147 snowmen, 1.7 ms a frame, in a headless desktop browser. No allocation in the ice step. |
| Code | 6 | 8 | The split follows "Technical approach" and the numbers match the plan. The test time is over its limit, and the dash across a hole works only from snow. |
| Gift fit | 7 | none | Dresden has its landmarks, the market, the Elbe, and the yellow tram. No brand, surname, address, or date in the levels. |

## Issues

| Id | Severity | Dimension | Evidence | Instruction | Role | State |
| --- | --- | --- | --- | --- | --- | --- |
| R103 | Critical | Code | The tests take 10.3 to 10.7 seconds. The limit is 10 | Find the set-up that costs the time and share or trim it | Game logic | Open |
| R104 | Major | Code | `game.ts:392`, `terrain.ts:699`, `ice.ts:39`: a dash on ice is a slide, and a slide treats broken ice as a wall. On a stepping stone of thick ice with broken ice round it she can't leave | Let a dash that starts on ice cross a hole when it lands on whole ground | Game logic | Open |
| R105 | Major | Code | `thin-ice.test.ts:171`: the test of the dash across a hole starts on snow, so it passes while R104 is broken | Start it on thick ice | Game logic | Open |
| R106 | Minor | Code | `terrain.ts:654`: the landing check of the dash ignores obstacles, so a boulder stops her above the hole | Count obstacles at the landing point | Game logic | Open |
| R107 | Minor | Code | `terrain.ts:910`, `pumps.ts:40`: a snowball that an obstacle stops in front of a pump counts as a hit on the pump | Clear the wall id when the obstacle comes first | Game logic | Open |
| R108 | Minor | Code | `game.ts:413`: the ice layer lives until the next ice update, so the step that leaves the lake reads its holes in the new level | Drop the layer when the stage ends | Game logic | Open |
| R109 | Minor | Mechanics | `terrain.ts:382`: with both sides of the tram blocked, the push puts the body into a wall | Leave the body in place, or push it along the tram | Game logic | Open |
| R110 | Minor | Code | `level.ts:281` through `terrain.ts:470`: `onSnow` scans about 100 ground areas of the lake in each step and slide step | Read snow from a map of cells | Game logic | Open |
| R111 | Minor | Mechanics | `pumps.ts:47`: a dash makes her safe from a blast, and the plan does not say so | Write the rule in the plan: a dash dodges a blast, as it dodges every hit | Project manager | Open |
| R112 | Minor | Mechanics | `thin-ice.ts`, `fallIn`: with no free spot within 320 units she stays in the hole and falls again each second | Fall back to the arrival spot of the level | Game logic | Open |
| R113 | Minor | Code | `traffic.ts:177` `carPath` is unused by the engine. `traffic.ts:229` `hitIds ??= []` hides a gap in the type. `draw.ts:131` `shapeBox` copies `shapeBounds` | Remove, make required, reuse | Game logic, engine | Open |

The car damage that grows with the lap (`traffic.ts:232`) is the rule from before this milestone. It is not an issue.

## For Emily's play

- The drain of the ice (60 a second), the fall (15), and the blast (20 of her 100).
- Whether a fight on thin ice is fair when she can't stand still.
- The tram at 70, faster than her 60: a wall that moves through the fight, or an unfair one?
- Whether she walls herself in with her own holes on the lake.
- The frame rate on her phone in a crowded wave.
- Whether Dresden reads as Dresden to her wife: the crown gate faces the Semperoper, and the Altmarkt lies below the Neumarkt.

## Notes for later milestones

- Sprites of the buildings, the dome of the Frauenkirche, the crown of the gate.
- Sound for the tram, the car, the pump, the cracks, and the fall.
- Cues that say New Jersey in the suburb, with no brand and no letters.
- The two trams of Dresden cross near (540, 930): a body pushed out of one can land in the other.
- `broken.includes` in each scan of obstacles grows with the breaks of a long stage.
