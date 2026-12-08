# Loop versions

Each row gives the cause of the change: a feedback report or a rule from Emily.

| Version | Change | Reason |
| --- | --- | --- |
| [v1](loop-v1.md) | First setup: five steps, a limit of 3 passes, model routing, and a task graph in every plan | Emily's brief |
| [v2](loop-v2.md) | The playtest tab is visible and reads the game state from a debug handle. Plans write balance targets as checks in the simulated run. Reviews list concerns about later milestones apart from issues. Commits wait for Emily's approval. Feedback reports record agent tokens. | [Feedback report M0 iteration 1](../feedback/M0-i1.md) |
| [v3](loop-v3.md) | Balance checks name their seeds, run the game, and are checked against each other before Develop. Each brief has a budget of tool calls. The playtest records the work time of each frame. One dev server runs at a time, and it stops when the milestone closes. | [Feedback report M0 iteration 2](../feedback/M0-i2.md) |
| [v4](loop-v4.md) | The playtest runs in portrait and in landscape, turns the screen in the middle of a run, and sends two touches at the same time. The Controls score and the critical issues cover both. The work is committed at the end of each iteration. | Emily's rules: the game works in landscape, two thumbs work at the same time, and each iteration ends with a commit |
| [v5](loop-v5.md) | The playtest measures the frame rate first and reports what a slow tab can't measure. Playtest checks are listed in order of priority. Briefs forbid a formatter that the repo does not configure. An issue that changes the game design waits for Emily and does not lower the score. Each balance check asserts its number of samples. | [Feedback report M1 iteration 1](../feedback/M1-i1.md) |
| [v6](loop-v6.md) | Test runs a scripted playtest in a headless browser as a command. A playtest agent starts only when a picture needs a judgment. | [Feedback report M1 iteration 2](../feedback/M1-i2.md) |
| [v7](loop-v7.md) | Each mechanic has its own integration test, and that test is the done check of its task. The playtest is a smoke test with five checks, and no mechanic is checked in it. | Emily's rules: test each mechanic on its own with integration tests, and keep playtests as simple as possible |
| [v8](loop-v8.md) | The smoke test takes a screenshot of a staged scene when a milestone adds drawings. The Test step compares the numbers of the plan with the tuning file. An integration test starts at the cause that a player triggers. | [Feedback report M2 iteration 1](../feedback/M2-i1.md) |
