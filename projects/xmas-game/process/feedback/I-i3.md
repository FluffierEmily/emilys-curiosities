# Feedback report: I iteration 3

- **Loop version.** v15
- **Review result.** Passed after one round of fixes

## Numbers

| Measure | Count |
| --- | --- |
| Agents started on Fable 5.2 | 4: 3 for the art, with more rounds after the review, and 1 art reviewer |
| Agents started on Opus 5.6 | 1, the code reviewer |
| Agents started on Sonnet 5.6 | 1, the experience reviewer |
| Fix attempts in Test | 2: the crash at the end of the ending, and its dark strips |
| Review issues that Test should have caught | 2, R173 and R176 |

No balance run and no sweep ran, so nobody has measured what the burn, the bleed, and the second snowball do to the balance.

## Problems

### The tests did not see a crash

- **What went wrong.** The game crashed when the ending closed. All tests passed.
- **Why.** The stand-in for Pixi in the tests was kinder than Pixi: it did not let go of a drawing on `destroy`.
- **How to fix it.** Done: the stand-in does as Pixi does, and it records contexts and textures.
- **Loop change.** None. Emily asked to leave the loop as it is.

### New tests that could not fail

- **What went wrong.** The tests of the effects asked the engine what it would draw, not what it drew.
- **Why.** The project manager wrote a debug call for the test and did not try to break the code.
- **How to fix it.** Done: the tests read the drawn picture, and each new test was checked against a broken line.
- **Loop change.** None.

### The tests take longer than 10 seconds here

- **What went wrong.** All tests together took 12.3 seconds alone at the end of the iteration, over the limit of 10. While agents worked on the same computer they took 21 to 25.
- **Why.** Partly the computer, which ran at 66% of its clock speed when that was measured. The new test files added about 2 seconds in the slow runs. Half of the time goes into the browser stand-in, which starts once for each of 37 files.
- **How to fix it.** Partly done: only the 4 files that use the jest-dom matchers load them now, which makes a run about 24% shorter (three pairs of runs in turn, on a slow computer: 18 seconds instead of 23). Open: time them again on a computer at full speed. If they stay above 10 seconds, put small test files together, so that the stand-in starts less often.
- **Loop change.** None.

### Many tests did not follow "What gets a test"

- **What went wrong.** About a fifth of the tests checked something twice, the debug handle, a test helper, a constant, or a case that the engine never reaches.
- **Why.** Unit tests from the first milestones stayed when integration tests covered the same mechanic.
- **How to fix it.** Done, after Emily asked for it: they are removed. 30 breaks of the code, one at a time, each make one of the tests that stay fail.
- **Loop change.** None.
