# Review report: I iteration 2

- **Loop version.** v15
- **Result.** Passed after two rounds of fixes. No critical and no major issue is open.

Two reviewers scored the iteration. After the fixes, two new reviewers scored it again and found R156 to R158. The project manager fixed those and checked them with tests, a measurement, and pictures. No third round of reviewers ran.

## Scores

| Dimension | Score, 1 to 10 | First round | Evidence |
| --- | --- | --- | --- |
| Mechanics | 6, before the fix of R156 | 7 | A held curl on whole ice: 2.05 to 2.3 seconds from a stand, 2.8 to 2.98 after a walk |
| Art | 7, before the fixes of R157 and R158 | 7. The version before this iteration scored 5 | The buildings show their fronts, and homes and roofs differ |
| Performance | 8 | Not scored | Project manager, from three smoke tests: 56 frames a second. With the processor slowed 4 times, 6 to 8 ms of work a frame. One frame took 51 ms in one of the three |
| Code | 8 | 8 | No new critical bug |

## Issues

| Id | Severity | Dimension | Evidence | Instruction | Role | State |
| --- | --- | --- | --- | --- | --- | --- |
| R150 | Major | Mechanics | The new crown gate was one block, and the main path of the yard ended at it | One picture over two solid piers, with a passage of 28. Test in `walls.test.ts` | Project manager | Closed |
| R151 | Minor | Mechanics | At a share of 0.145, ice held for 3.0 to 3.3 seconds after a walk | 0.17 | Project manager | Closed |
| R152 | Major | Art | The sides of the Zwinger were loose blocks, and the yard did not read as a palace | Galleries touch the gate, and Christmas trees stand between the side buildings | Project manager | Closed |
| R153 | Major | Art | The roofs of the homes looked like flat white lids | A ridge, a darker front slope, and a band of bare shingles | Pixel art | Closed |
| R154 | Major | Art | No building had a shadow on the ground | `partContext` draws one at the foot and at the right side | Project manager | Closed |
| R155 | Minor | Art | Fences stood alone in the snow | A fence starts at the wall of a home. Two stay loose as the broken corner of the back lot | Project manager | Closed |
| R156 | Major | Mechanics | Snowmen got stuck for good in the inner corner of two parts that touch | Parts that touch count as one wall, and after an inner corner a snowman follows walls the same way round for 4 seconds. Snowmen that never reach her: Dresden 6.6% to 2.9%, suburb 4.4% to 3.2%. Test in `terrain.test.ts` | Project manager | Closed |
| R157 | Major | Art | Slate roofs in Dresden read as glass pyramids | Darker slate, and the snow of the red roofs | Pixel art | Closed |
| R158 | Major | Art | The ridge of the homes was still weak, and the roof was too wide | A clearer ridge, and an overhang of 1 | Pixel art | Closed |
| R159 | Minor | Mechanics | A curl right after a dash holds for 3.2 to 3.5 seconds, because she still slides onto whole ice | Emily decides whether that is too long | Game logic | Open, in the backlog |
| R160 | Minor | Mechanics | Snowmen still get stuck behind water, at rows of parked cars, and at mailboxes | Give them a way round these too | Game logic | Open, in the backlog |
