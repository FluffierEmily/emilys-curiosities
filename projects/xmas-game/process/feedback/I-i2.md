# Feedback report: I iteration 2

- **Loop version.** v15
- **Review result.** Passed after two rounds of fixes

## Numbers

| Measure | Count |
| --- | --- |
| Agents started on Fable 5.2 | 3: 1 for the art, with 2 more rounds, and 2 art reviewers |
| Agents started on Opus 5.6 | 2, the code reviewers |
| Fix attempts in Test | 1 |
| Review issues that Test should have caught | 1, R156 |

No balance run and no sweep ran.

## Problems

### Deep bases gave pictures of roofs

- **What went wrong.** In iteration 1 the art was fitted to bases that were drawn before there was any art. Many were deep and narrow, so their picture was all roof.
- **Why.** Nobody looked at a whole level with its art. The map picture shows plain blocks.
- **How to fix it.** Done: `render-scene.mjs` draws a level with its art, and the levels say that a base is wider than deep.
- **Loop change.** None. Emily asked to leave the loop as it is.

### A new layout made traps for snowmen

- **What went wrong.** Fences that touch homes made inner corners, and snowmen stayed in them.
- **Why.** The rules of the levels test gaps and reach for her, not the way of a snowman.
- **How to fix it.** The wall logic now leaves an inner corner, with a test.
- **Loop change.** None.

### A tool was overwritten for a moment

- **What went wrong.** The new tool was first saved as `render-level.mjs`, which already existed.
- **Why.** The project manager did not look at the folder first.
- **How to fix it.** Done before any commit: the old tool is back from git, and the new one is `render-scene.mjs`.
- **Loop change.** None.
