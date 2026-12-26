# Xmas game development process

The game is built in a loop of five steps: plan, develop, test, review, and feedback. This folder holds the loop setup and the records that the loop produces.

## What is in this folder

| Path | Contents |
| --- | --- |
| [status.md](status.md) | The loop version in use, the current milestone and iteration, the history, and the limit alerts. Read this file first. |
| [PREFERENCES.md](PREFERENCES.md) | Emily's rules for the process. Every loop version must follow them. |
| [roadmap.md](roadmap.md) | The milestones and the backlog |
| [loops/](loops/CHANGELOG.md) | One file per loop version, and the list of versions |
| `plans/` | One plan per iteration: a task graph and a task table |
| `reviews/` | One review report per iteration: scores, issues, and instructions |
| `feedback/` | One feedback report per iteration: what went wrong in the process, why, and how to fix it |
| `tools/` | Scripts that the Test step runs, such as the scripted playtest, and the cost script of the Feedback step |
| [token-cost.md](token-cost.md) | What the agents cost by role, and the reasons for the model routing since loop v14 |

Plans, review reports, and feedback reports share one file name: `<milestone>-i<iteration>.md`. For example, `feedback/M3-i2.md` is the feedback report for the second iteration of milestone M3, and `plans/T-i1.md` is the first plan of milestone T.

## Run an iteration

1. Read [status.md](status.md) to find the loop version, the milestone, and the iteration number.
2. Follow the loop file for that version in `loops/`.
3. Update [status.md](status.md) when the iteration ends.

## Change the loop

Only a feedback report or a new rule from Emily can change the loop. A change must not break a rule in [PREFERENCES.md](PREFERENCES.md).

1. Copy the loop file in use to `loops/loop-v<next>.md`.
2. Make the change in the new file. Update the version number in its heading.
3. Add a row to [loops/CHANGELOG.md](loops/CHANGELOG.md) that gives the cause: a link to the feedback report, or the rule from Emily.
4. Set "Loop version in use" in [status.md](status.md) to the new version.

The new version starts with the next iteration, never in the middle of one. Old loop files stay unchanged.
