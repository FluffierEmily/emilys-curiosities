# Review report: I iteration 1

- **Loop version.** v15
- **Result.** Passed after one round of fixes. No critical and no major issue is open.

Three reviewers scored the iteration, the open issues were fixed, and three new reviewers scored it again.

## Scores

| Dimension | Score, 1 to 10 | First round | Evidence |
| --- | --- | --- | --- |
| Mechanics | 8 | 7 | All nine changes work as asked. Hail lands inside the view. Ice under her gives way after 0.9 seconds |
| Controls | 7 | 7 | She walks on after a dash, also from the snow onto the ice. A tap does not stop her |
| Balance | 7, provisional | 5 | A bot that ignores hail reached 3:00 in the forest in 11 of 12 runs, was 0 of 6. A bot that steps out of hail did in 6 of 6. Bots are not Emily |
| Menus | 8 | 8 | The items show in the pause menu only, and the time there says "Survived" |
| Art | 7 | 7 | The buildings and the wolf look 3D. The trams, the bridge, and the enemies other than the wolf don't yet |
| Performance | 8 | Not scored | Project manager, from the smoke test: 57 frames a second. With the processor slowed 4 times and over 150 enemies, 7.7 ms of work a frame on average, and one frame of 22 ms |
| Code | 9 | 8 | All fixes are right, and the review found no new bug |

## Issues

| Id | Severity | Dimension | Evidence | Instruction | Role | State |
| --- | --- | --- | --- | --- | --- | --- |
| R136 | Major | Code | A dash from the snow onto the ice stopped her for 0.6 seconds | The end of a dash gives her the speed of her walk. Test in `dash.test.ts` | Project manager | Closed |
| R137 | Major | Balance | At 5 health a second, hail was the main killer in the forest | `HAIL_DPS` 3 | Project manager | Closed |
| R138 | Major | Balance | The shadow of hail was faint | A darker fill and a dark blue rim | Project manager | Closed |
| R139 | Major | Mechanics | On thin ice she fell before a curl was charged | `ICE_CURL_DRAIN` 0.25. Test in `dash.test.ts`. Emily then asked for less, see [I iteration 2](I-i2.md) | Project manager | Closed |
| R140 | Major | Art | The wolf that gets ready read as a boar | New pose with ears and tail, and a light red blink | Pixel art | Closed |
| R141 | Major | Art | Homes with the gable end in front looked like pencils | A new roof, and a base of 42 by 46 for them. The project manager closed this from a picture in the level, after the second round | Pixel art, project manager | Closed |
| R142 | Major | Art | Woodpile, log, boat, fence, swing set, and bench were plain boxes | Drawings in `homes-yard.ts` | Pixel art | Closed |
| R143 | Major | Art | Deep town houses had a roof like a slab | Several houses one behind the other | Pixel art | Closed |
| R144 | Minor | Code | A revive in the middle of a slide left her walking | `tryRevive` ends every movement. Test in `dash.test.ts` | Project manager | Closed |
| R145 | Minor | Mechanics | The first enemy power left out wolves and forms, and it was hard to feel | It counts for every kind, and it is 1.25 | Project manager | Closed |
| R146 | Minor | Art, Code | The wagons stood like stairs beside the rails | The columns of a wagon lean with the rails | Project manager | Closed |
| R147 | Minor | Controls | After a dash on a phone, only a drag or a curl stops her | Emily decides whether a tap stops her | Engine | Open, in the backlog |
| R148 | Minor | Art | The trams are flat views from above. The fence seen from its end reads as a pole. The bridge is a brown box | Draw them like the buildings | Pixel art | Open, in the backlog |
| R149 | Minor | Menus | In landscape the item banner covers part of the field above her | Emily decides on her phone | Engine | Open, in the backlog |

## Notes for later milestones

- Hail also defeats enemies. In most runs it did 15 to 20% of the damage that her defeats need.
- One landscape view of Dresden cost a bot about 16 health a second in the last 15 seconds of a stage. That was before the fixes, and Dresden was the first stage. Emily plays it before a number changes.
- After a pause she walks on at once when she walked on before it.
