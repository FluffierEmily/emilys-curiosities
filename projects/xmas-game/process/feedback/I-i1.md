# Feedback report: I iteration 1

- **Loop version.** v15
- **Review result.** Passed after one round of fixes

## Numbers

| Measure | Count |
| --- | --- |
| Agents started on Sonnet 5.6 | 8: 6 builders and 2 experience reviewers |
| Agents started on Opus 5.6 | 2, the code reviewers |
| Agents started on Fable 5.2 | 12: 10 for the art, of which 3 did not finish, and 2 art reviewers |
| Tasks that moved one model up | 0 |
| Fix attempts in Test | 2 |
| Review issues that Test should have caught | 1, R136 |
| Late follow-up messages | 5, all on Fable 5.2 |
| Cost of the agents on Fable 5.2 | $42.25 |
| Cost of the agents on Sonnet 5.6 and Opus 5.6 | Not known: the cost script has no price for these versions |

No balance run and no sweep ran.

## Fixes from the last report

- **A brief that changes who writes a value says who must hear of it.** Not tried: no task changed a writer.

## Problems

### The smoke test paused by itself

- **What went wrong.** The smoke test took minutes and gave the same picture four times.
- **Why.** Edge signed a new profile in with the account of Windows and installed an extension, whose page opened in front. The game was then hidden, and it paused as it should.
- **How to fix it.** Done: `playtest-cdp.mjs` starts Edge with no sync, no extensions, and no sign-in.
- **Loop change.** None.

### A red test run looked green

- **What went wrong.** Eight tests failed, and the run was first taken as passed.
- **Why.** The output went through a pipe, and the exit code was that of the pipe.
- **How to fix it.** The project manager reads the line with the number of tests, not the exit code.
- **Loop change.** None.

### The art took most of the cost

- **What went wrong.** The art cost more than any milestone before it.
- **Why.** 24 kinds of parts at 57 sizes, three agents that were stopped and started again, and one round of corrections. The first brief left out six kinds that still were plain boxes.
- **How to fix it.** Before an art task, the project manager lists every kind that has no drawing, from the data of the levels.
- **Loop change.** None. Emily asked to leave the loop as it is.

## Model fit

| Role | Model used | Verdict | Reason |
| --- | --- | --- | --- |
| Game logic, menus, engine drawing | Sonnet 5.6 | Keep | Small fixes at the merge |
| Pixel art | Fable 5.2 | Keep | The style holds over all buildings |
| Code review | Opus 5.6 | Keep | It found R136 with a test of its own |
| Experience review | Sonnet 5.6 | Keep | It measured the hail with bots |
| Art review | Fable 5.2 | Keep | It found the boar and the pencils |
| Project manager | Opus 5.6 | Keep | Emily's session ran on it |
