# Feedback report: T iteration 2

- **Loop version.** v13
- **Review result.** Passed with 0 critical issues open. T closed after 2 iterations.

## Numbers

| Measure | Count |
| --- | --- |
| Agents started on Haiku 5.5 | 0 |
| Agents started on Sonnet 5.5 | 1 |
| Agents started on Opus 5.5 | 1, the reviewer |
| Agents started on Fable 5.2 | 0 |
| Tasks that needed a follow-up message | 0 |
| Tasks that moved one model up | 0 |
| Fix attempts in Test | 0 |
| Review issues that Test should have caught | 0 |
| Agent tokens in Develop | 92,000 |
| Agent tokens in Test | 0 |
| Agent tokens in Review | 112,000 |
| Balance runs and sweeps | 0 |
| Time of the test gate | 7 seconds for 299 tests |

## Fixes from the last report

- **Every risk in the plan names its test.** It worked. The plan named three risks with a test each. The reviewer used the two tests of the game logic as its evidence for R65 and R66, and neither risk came true.

## Problems

### The review cost more than the development

- **What went wrong.** The reviewer used 112,000 tokens for a diff of 437 lines. The developer used 92,000.
- **Why.** A reviewer reads the plan of both iterations, the first review, the diff, the full files round the diff, and eight screenshots, whatever the size of the diff.
- **How to fix it.** Nothing to change now. The review found a real rounding error with a proof, so the cost bought something. If a later iteration 2 has a diff under 200 lines and no major issue to close, the project manager checks it against the first review, and no reviewer starts.
- **Loop change.** None. This is a note for the next plan.

## What worked

- The project manager made the three drawing fixes and the pool fix, each under 10 lines, while the logic agent worked. No engine agent started.
- Both tests for the major bugs failed before their fixes, and the reviewer could rely on them.
- The rounding error of the review was fixed with a test that failed first. It took three tool calls.

## Model fit

| Role | Model used | Verdict | Reason |
| --- | --- | --- | --- |
| Game logic | Sonnet 5.5 | Keep | Four fixes and two numbers in 21 tool calls, with one protection timer in place of two special cases. |
| Review | Opus 5.5 | Keep | It checked the fix at three step sizes and found the rounding error at the largest. |
| Pixel art | Fable 5.2, the project manager | Keep | Three small drawings, right on the first try. |
