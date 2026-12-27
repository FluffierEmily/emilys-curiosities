# Review report: I iteration 3

- **Loop version.** v15
- **Result.** Passed after one round of fixes. No critical and no major issue is open.

Three reviewers scored the iteration: code on Opus, experience on Sonnet, and art on Fable. The project manager checked the fixes with tests, a second run of the experience reviewer's play script, and pictures. No second round of reviewers ran, so the scores are from before the fixes.

## Scores

| Dimension | Score, 1 to 10 | Evidence |
| --- | --- | --- |
| Code | 7, before the fixes | Nine findings, R173 to R181 |
| Mechanics | 7, before the fix of R173 | The same review |
| Controls and HUD | 6, before the fixes of R168 to R171 | Played in both orientations, down to 360 by 640 |
| Feel | 7 | The same review |
| Art | 7, before the fixes. Items 7, effects 7, turns 6, night 8, room 7 | Pictures of the game at 3x, and the art alone |
| Performance | Not scored | Project manager, from the smoke test: 57 frames a second with 170 enemies. With the processor slowed 4 times, 5.2 ms of work a frame on average and 11.9 ms at most |

## Issues

| Id | Severity | Dimension | Evidence | Instruction | Role | State |
| --- | --- | --- | --- | --- | --- | --- |
| R161 | Critical | Code | The game crashed when the ending closed, and she would have seen an empty screen. The stand-in for Pixi in the tests did not let go of a drawing as Pixi does | Shared drawings, freed once. The stand-in now does as Pixi does. Test in `cutscene.test.ts` | Project manager | Closed |
| R162 | Minor | Art | Dark strips above and below the ending on a tall phone | The camera move gets smaller on a screen as tall as the scene. Same test file | Project manager | Closed |
| R163 | Major | Art | The turns seen from behind had uneven steps | Turns 7 to 11 are drawn again | Pixel art | Closed |
| R164 | Major | Art | The two of them were small on a phone | The picture grows 1.5 times toward the couch | Project manager | Closed |
| R165 | Major | Art | Emily seemed to look sideways, and her wife's hair read as short and curly | Both heads are drawn again, from behind | Pixel art | Closed |
| R166 | Major | Art | The drops could not be seen on the red clothes of an elf | Drops with a dark edge, beside and below the body | Pixel art | Closed |
| R167 | Minor | Art | The air fryer read as a stove. The fire did not light the two of them. The wreath was cut in landscape | Drawn again | Pixel art | Closed |
| R168 | Major | Controls and HUD | The banner of an item covers 60% of the height in landscape, and 28% in portrait | It leaves after 1.2 seconds when another one waits. The large sprite stays, because Emily asked for it. She decides by play | Project manager | Closed, for Emily to confirm |
| R169 | Major | Feel | The flame hid the drops on an enemy that burns and bleeds | The drops fall in front of the flame | Project manager | Closed |
| R170 | Minor | Controls and HUD | The banner of a stage showed through the pause menu, and was large in landscape | No banner in a pause, and small letters in landscape | Project manager | Closed |
| R171 | Minor | Controls and HUD | The countdown was close to the pause button and to a long health bar | A plate of 50 units in the middle of the free room | Project manager | Closed |
| R172 | Minor | Feel | The sparks looked grey on snow, and the texts of the burn and the bleed did not say of what | Stronger colors, and "of a hit each second" | Project manager | Closed |
| R173 | Major | Mechanics | An enemy with just as much health as a hit and its bleed take stayed alive with almost nothing, from rounding | A rest below 1e-9 counts as zero. Test in `item-effects.test.ts` | Project manager | Closed |
| R174 | Major | Code | The tests of the shake, the red, and the flame could not fail when the engine did not draw them | They read the drawn picture | Project manager | Closed |
| R175 | Major | Code | No test held the rules of a second hit, and of an enemy that returns to the ring | Two tests | Project manager | Closed |
| R176 | Minor | Code | A pause in a heavy hit held the red and the shake | A pause shows the field at rest. Test in `effects.test.ts` | Project manager | Closed |
| R177 | Minor | Code | A turn of the phone in a pause showed the banner again | `drawBanner` checks the pause | Project manager | Closed |
| R178 | Minor | Code | With many bleeding enemies the spots vanished at once | Fixed places in the pool, and the oldest spots fade first | Project manager | Closed |
| R179 | Minor | Code | No test held the limit of the flashes and the reduced motion | Two tests through the engine | Project manager | Closed |
| R180 | Minor | Code | No test held that the ending frees its pictures | The stand-in records them | Project manager | Closed |
| R181 | Minor | Code | Both scenes were drawn before the first picture, up to a second on a phone | The room is drawn while the screen is black | Project manager | Closed |

The new tests were checked by breaking the code on purpose, one line at a time. Each of the ten breaks fails a test.
