# Review report: T iteration 1

- **Loop version.** v12
- **Result.** Not passed: Balance scored 6. No critical issue is open.

The review passes when no critical issue is open and every scored dimension is 7 or higher.

## Scores

| Dimension | Score, 1 to 10 | Last milestone | Evidence |
| --- | --- | --- | --- |
| Mechanics | 7 | 9 | Almost every rule matches the plan and the design. One trap: a dash or a slide that something stops early also ends her protection at once. |
| Controls | 7, provisional | 8 | Every obstacle kind reads in all eight screenshots, and a see-through tree still reads as solid. A gust on the lake looks like a patch of snow, and the trash bag looks like a battery. Nobody has played on a real phone. |
| Balance | 6, provisional | 7 | Obstacles cover about 1% of the ground, and nothing can shut her in. In the forest about 11% of her throws stop at a branch and about 5% of targets hide behind a solid: about 10% less damage in the stage that was already the hardest. Hail takes almost nothing from a player who moves. Nothing was measured in play. |
| Art | Not scored | Not scored | |
| Sound | Not scored | Not scored | |
| Menus | Not scored | Not scored | No change. |
| Performance | Not scored | Not scored | The smoke test held 60 frames per second with 147 snowmen, at 0.75 ms for each frame. A step with 200 enemies takes 0.43 ms. |
| Code | 7 | 8 | The game logic is pure, every number of the plan matches the tuning file, the caches have bounds, and a step allocates nothing for each enemy. One major bug: R65. |
| Gift fit | 8 | 9 | The obstacles suit their biomes. No logo, surname, address, or date. The parked car is a plain van. |

## Emily's issues

| Issue | Result | Evidence |
| --- | --- | --- |
| E7: check the global speed factor for a balance run, and use a factor of 4 if it changes the outcomes only marginally | Done | The balance run plays its 50 runs on worker threads and takes a step factor. Emily consented to three runs on the code of M3. They took 4.8, 3.1, and 2.0 seconds at factors of 1, 2, and 4, against 53 seconds of processor time. The medians at 4 were within 3% of the medians at 1, so 4 is the default. The medians at 2 differed by up to 42%: a change of the factor changes every run as a new seed does, and 10 seeds are few. |
| E8: document the architecture decisions that are not obvious and the commands that help development, as compactly as possible | Done | `README.md` and `ARCHITECTURE.md` in the game's folder, and a rule in PREFERENCES.md. |

## A finding of the three balance runs

On the code of M3, 4 of the 17 checks of the balance run fail at every factor. The casual scripted player lasts a median of 118 seconds, and the check asks for 180. The first stage lasts 180 seconds. The scripted players don't dodge what the elves throw, so the number overstates the problem. Emily decides by play.

## Issues

Issues R1 to R64 and N1 are in earlier review reports.

| Id | Severity | Dimension | Evidence | Instruction | Role | State |
| --- | --- | --- | --- | --- | --- | --- |
| R65 | Major | Code | `walkEnemy` wears only the obstacle that the enemy overlaps most. An enemy in a gap under 11 units between a solid and a branch overlaps the solid most, so the branch never wears and the enemy stays. A script of the reviewer: in 90 of 120 cases the enemy did not reach her in 10 seconds. | After the slide, wear every branch that the enemy touches. One unit test: an enemy aimed at such a gap reaches her within 3 seconds. | Game logic | Open |
| R66 | Major | Mechanics | A dash that a tall solid stops, and a slide that snow or a solid stops, end her protection at once. On the lake about 1 slide in 5 ends before the length of a normal dash. | Her protection lasts 0.15 seconds from the press, whatever stops the move. One unit test. | Game logic | Open |
| R67 | Minor | Code | The safe time of a slide is read before the step, so it is 0.2 seconds at a step of 4/60 second. | Count the safe time inside the step. | Game logic | Open |
| R68 | Minor | Code | The test of the safe time passes for any safe time from 0.12 to 0.6 seconds. | Check that she is unhurt at 0.14 seconds and hurt at 0.17. | Game logic | Open |
| R69 | Minor | Code | A branch that would overlap gets up to 8 new places. The plan says that it is left out. | No code change. A batch needs the new places to reach 5 branches. The plan of iteration 2 states it. | Project manager | Closed by a plan note |
| R70 | Minor | Code | A worker of the balance run that exits without an error holds the pool until the limit of 100 seconds. | Reject when a worker exits while it has a job. | Project manager | Open |
| R71 | Minor | Balance | With no aim input she throws at the nearest enemy also when a branch is on the line, and the snowball stops at the branch. | Prefer the nearest enemy with no branch on the line. This changes a rule of the design: "Trees and boulders block the throw. Branches don't." | Game logic | Waits for Emily |
| R72 | Minor | Controls | On the lake the pale gust of hail looks like a patch of snow. | Draw the gust's fill clearly darker than snow. | Engine | Open |
| R73 | Minor | Controls | The dark trash bag with its yellow tie looks like the battery that an elf throws. | Change the color of the bag, or drop the tie. | Engine | Open |
| R74 | Minor | Controls | The two dark marks of the boulder read as eyes. | Draw a crack or a line of moss. | Engine | Open |

## For Emily's play

- Does the first stage feel harder now that throws stop at trees and branches?
- On ice, can she stop and turn in time in a crowd? She needs 0.9 seconds to stop.
- Does a slide that ends on snow feel like a fair stop or like a broken dash?
- Does the hunt of the hail feel fair at the end of the forest and the lake, with a crowd round her?
- Does she use a slide to get away, or does she slide into enemies?
- Can she tell a car that is about to drive from the parked van at a glance?
- Do the white patches say "grip here" without a word?

## Notes for later milestones

- The balance run has not played the terrain. Its scripted players don't know about obstacles.
- With more seeds the medians of the balance run would be less noisy. 30 seeds would take about 5 seconds.
