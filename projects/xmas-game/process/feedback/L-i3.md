# Feedback report: L iterations 2 and 3

- **Loop version.** v14
- **Review result.** Iteration 2 not passed (Code 7, R116). Iteration 3 passed (Code 8)

## Numbers

| Measure | Count |
| --- | --- |
| Agents started on Haiku 5.5 | 0 |
| Agents started on Sonnet 5.5 | 6 |
| Agents started on Opus 5.5 | 2, both reviewers |
| Agents started on Fable 5.2 | 0 |
| Tasks that needed a follow-up message | 0 |
| Tasks that moved one model up | 0 |
| Fix attempts in Test | 0 |
| Review issues that Test should have caught | 0 |
| Late follow-up messages | 0 |
| Cost of the agents on Haiku 5.5 | $0 |
| Cost of the agents on Sonnet 5.5 | $3.66 |
| Cost of the agents on Opus 5.5 | $1.84 |
| Cost of the agents on Fable 5.2 | $0 |

## Fixes from the last report

- The test time as a gate: it worked. Iteration 2 gave the time to the fix task with a goal of 9.5 seconds, and the tests take 8.7 seconds.
- The line against `git stash` in every brief: it worked, and one agent used `git rm --cached` instead. The briefs since then name `git rm` too.
- A short main thread: partly. The project manager looked at each screenshot once and wrote shorter messages, but still wrote every brief in full.

## Problems

### Emily's findings came in the middle of the iteration, three times

- **What went wrong.** The ice per pixel, the snow outlines, and the cracks on thin ice only each arrived while a fix task ran on the same files. Each waited for the running task and then got its own task.
- **Why.** Emily sees the game for the first time in the screenshots of a status message. That is the right moment for her findings, and the loop has no place for it.
- **How to fix it.** Keep doing what worked: write the finding into the plan at once as an issue from Emily, run it as the next task on those files, and review it with the iteration. Don't open a new iteration for it.
- **Loop change.** None.

### The first drawing of the ice missed what Emily meant by a map layer

- **What went wrong.** Iteration 1 built the ice in cells of 8 units. Emily asked for a map layer and got squares.
- **Why.** The project manager read "color coded image map layer" as a way to store the state, not as the look, and chose the cell size for speed.
- **How to fix it.** When Emily names a technique, the brief gives her words and builds what the words show on the screen. A cheaper reading goes to her as a question first.
- **Loop change.** None.

### A staged screenshot showed a state that the game can't reach

- **What went wrong.** The staged ice drew cracks on snow and thick ice, and Emily took it for a bug of the game.
- **Why.** The debug handle wrote into the layer with no rule of the game.
- **How to fix it.** A brief for a staged scene says: stage through the rules of the game, or through the same checks.
- **Loop change.** None.

## Model fit

- Game logic, level design, and engine drawing on Sonnet 5.5 at medium effort: keep. Seven of seven tasks passed their done check at the first attempt.
- Code review on Opus 5.5: keep. It found the trap on the stepping stone and the cost at the edge of the tile, and neither showed in a test.
