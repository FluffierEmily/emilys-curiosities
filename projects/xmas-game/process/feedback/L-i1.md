# Feedback report: L iteration 1

- **Loop version.** v14 from round 2 of the maps. The first maps ran under v13.
- **Review result.** Not passed with 1 critical issue open

## Numbers

| Measure | Count |
| --- | --- |
| Agents started on Haiku 5.5 | 0 |
| Agents started on Sonnet 5.5 | 10 |
| Agents started on Opus 5.5 | 2 under v14, and 4 map designers under v13 |
| Agents started on Fable 5.2 | 0 |
| Tasks that needed a follow-up message | 0 |
| Tasks that moved one model up | 0 |
| Fix attempts in Test | 0 |
| Review issues that Test should have caught | 1 (R103, the test time) |
| Late follow-up messages | 1, inside the suburb designer's own run |
| Cost of the agents on Haiku 5.5 | $0 |
| Cost of the agents on Sonnet 5.5 | $7.62 |
| Cost of the agents on Opus 5.5 | $4.80 |
| Cost of the agents on Fable 5.2 | $0 |

The cost rows cover the agents of v14. The main thread on Fable 5.2 stands at $99 for the whole session, which is far more than all agents together.

## Fixes from the last report

- A-i3 asked for a rough first version at once in art tasks. This iteration had no art task, so it is not tested.

## Problems

### Emily did not approve the first maps

- **What went wrong.** The first four maps cost four Opus 5.5 agents, and Emily sent all four back.
- **Why.** The interview asked which places each level has. It did not ask how they should look: curved roads, cobblestone, the size of the Zwinger, how many stalls. The format could not draw a curve at all.
- **How to fix it.** Before a designer draws a place that Emily knows, the project manager asks her for the three things that make it that place. A format gets curves from the start.
- **Loop change.** None.

### The project manager passed Test with the test time over its limit

- **What went wrong.** The tests took 10.3 to 10.7 seconds and the review got the build anyway. The reviewer raised it as critical.
- **Why.** The project manager tried two small fixes, and then left the rest for the review, though the loop says to stop at the first failed gate.
- **How to fix it.** A test time over the limit is a failed gate: it goes back to the builder that added the test files before Review starts.
- **Loop change.** None. The rule exists.

### Level data was slow to load, and no task owned it

- **What went wrong.** The forest took 0.84 seconds to expand and the lake 0.45 seconds to map. On a phone that is a stall at the start of a stage. The project manager found it only through the test time.
- **Why.** The format was built for pictures and tests. No brief gave a time limit for loading a level.
- **How to fix it.** A brief for data that the game loads at run time names a time limit for loading it.
- **Loop change.** None.

### An agent ran `git stash` while others worked

- **What went wrong.** The forest designer stashed the working tree for a moment while three other designers wrote files.
- **Why.** No brief forbade it.
- **How to fix it.** Every brief since then says: no `git stash`, `git checkout`, or `git reset`. Keep the line in all briefs.
- **Loop change.** None.

### The main thread costs more than all agents

- **What went wrong.** The project manager on Fable 5.2 read large pictures and long reports and wrote long briefs.
- **Why.** Each map round put eight pictures of 1200 pixels into the main thread, and each of 581 requests carries the whole context.
- **How to fix it.** The project manager looks at a picture once, keeps messages short, and gives the check of pictures against a brief to a `reviewer` on Sonnet 5.5 when more than four pictures are due.
- **Loop change.** None.

## Model fit

- Game logic and level design on Sonnet 5.5 at medium effort: keep. All eight tasks passed their done check at the first attempt.
- Engine drawing on Sonnet 5.5: keep.
- The ice layer on Opus 5.5: keep for a new way of rendering.
