# Development loop, version 8

This loop follows [Emily's process preferences](../PREFERENCES.md). Don't edit this file after an iteration has run under it. To change the loop, follow "Change the loop" in [the process README](../README.md).

## Terms

- **Milestone.** One deliverable from [the roadmap](../roadmap.md).
- **Iteration.** One pass through the five steps for one milestone.
- **Project manager.** The Claude session that runs the loop. It runs on Fable 5.2.
- **Critical issue.** An issue from the list in "Critical issues" below.

## The loop

```mermaid
flowchart TD
    P[1. Plan] --> D[2. Develop]
    D --> T[3. Test]
    T -->|gate fails, attempt 1 to 3| D
    T -->|gates pass, or 3 attempts used| R[4. Review]
    R --> F[5. Feedback]
    F --> Q{Review passed?}
    Q -->|yes| C[Close the milestone]
    Q -->|no, iteration 1 or 2| P
    Q -->|no, iteration 3 or later| K{Critical issue open?}
    K -->|no| C
    K -->|yes| A[Alert Emily] --> P
```

| Step | Who does it | What it produces |
| --- | --- | --- |
| 1. Plan | Project manager | `plans/M<n>-i<n>.md`: a task graph and a task table |
| 2. Develop | Agents from the model routing table | Code, tests, sprites, and sounds on `feat/xmas-game` |
| 3. Test | Commands: the gates with the integration tests, then a short smoke test in a browser | Gate results and smoke test results |
| 4. Review | Reviewer agents that did not write the work | `reviews/M<n>-i<n>.md`: scores, issues, and instructions |
| 5. Feedback | Project manager | `feedback/M<n>-i<n>.md`: what went wrong in the process, why, and how to fix it |

## Step 1: plan

1. Read the milestone in the roadmap.
2. Read the open issues in the last review report and the actions in the last feedback report.
3. Split the work into tasks. Each task has one role, a list of files that it owns, and a done check. A done check is a command that passes. For a task that adds or changes a mechanic, the done check is an integration test of that mechanic. See "Integration tests" in step 3.
4. Write each balance target as a check in the simulated run, and list the checks in the plan. Each check names its seeds and runs the game. A check that only compares constants does not count. Each check also asserts the number of samples that it measured, so that a check with no samples fails.
5. Check the balance checks against each other. If two checks can't both hold, change them before Develop starts.
6. Give no file to two tasks that run at the same time.
7. Draw the task graph. See "The task graph" below.
8. Write the task table: task id, role, model, owned files, and done check.
9. Save the graph and the table as `plans/M<n>-i<n>.md`.

In iterations 2 and later, plan only the tasks that close open issues. Don't add scope.

### The task graph

Every plan has a task graph. A plan without a task graph is not finished, and Develop does not start.

The task graph is a Mermaid `flowchart TD` that shows every task in the order in which it runs.

- The graph has one start node and one end node. The end node is the Test step.
- Every task is one node. The node label is the task id, a short name, and the model.
- An arrow from task A to task B means that B starts after A is done.
- Tasks that run at the same time share the same task before them and the same task after them.
- The graph has no cycles. Every task is on a path from the start node to the end node.

Example:

```mermaid
flowchart TD
    S([Start]) --> T1[T1 Game loop, Opus]
    T1 --> T2[T2 Spawn rules, Sonnet]
    T1 --> T3[T3 Player sprite, Fable]
    T2 --> T4[T4 Wire spawns into the loop, Opus]
    T3 --> T4
    T4 --> E([Test])
```

## Step 2: develop

1. Start one agent for each task that has no unfinished task before it in the graph. Use the model from the routing table.
2. Write each brief with these six parts: the goal, the sections of `GAME_DESIGN.md` to read, the owned files, the done check, the report format, and a budget of tool calls. Tell the agent to stop and report when the budget is used. Tell the agent not to run a formatter that the repo does not configure, and to keep the diff to the lines that the task changes. Tell the agent to report a number of the plan that does not work, and not to change it.
3. Tell the agent to write the unit tests and the integration test of each mechanic in the same task as the mechanic.
4. When a task is done, start the tasks that come after it in the graph.
5. If a done check fails, send one follow-up message to the same agent.
6. If the done check fails again, give the task to the next model up. Record the move for the feedback report.

Menu work follows [DESIGN.md](../../../../DESIGN.md). Art follows the art pipeline in `GAME_DESIGN.md`.

## Step 3: test

Run the gates as commands from the repo root. No agent runs them. Before the gates, compare each number in the plan with the tuning file.

```sh
pnpm --filter @curiosities/xmas-game typecheck
pnpm --filter @curiosities/xmas-game test
pnpm lint
pnpm --filter @curiosities/xmas-game bundle
```

The test command includes the simulated run. The simulated run is a Vitest test that plays the game logic with a scripted player at fixed time steps and no rendering. Milestone M0 builds it. Later milestones add checks to it:

- A chest appears every 20 to 30 seconds.
- A stage lasts about 3 minutes.
- The scripted player reaches the cabin cutscene in lap 1.
- A typical run lasts 10 to 15 minutes.

### Integration tests

Integration tests are the proof that a mechanic works. The playtest is not.

- Each mechanic has its own integration test in `src/tests/integration/`. Examples of a mechanic: the dash, the curl, the aim, a chest, one item, one enemy attack, the hail.
- The test checks one mechanic alone. It sets up the smallest state that the mechanic needs, and no other mechanic takes part.
- The test joins the real parts: the real input code, the real engine loop, and the real game logic, with the drawing layer replaced by a stub. It sends the input events that a player causes, runs the steps, and checks the game state.
- The test starts at the cause that a player triggers. It may set the random state so that a roll succeeds. It may not set the result of the mechanic.
- The test runs in Vitest with no browser, so it runs in the test gate.
- A rule from Emily, such as two thumbs at the same time or a turn of the phone, also has an integration test.

### Playtest

Keep the playtest as simple as it can be. It is a smoke test: it shows that the build starts and runs in a browser. It does not prove a mechanic.

When the gates pass, run the scripted playtest as a command: `node process/tools/playtest-cdp.mjs <output folder>`. It drives a headless browser at a phone size with 3 device pixels for each CSS pixel. It does only these checks:

1. The page loads, and a run starts.
2. One touch moves her.
3. A turn of the screen in the middle of the run keeps the run, in portrait and in landscape.
4. The frame rate and the work time of each frame with 150 snowmen.
5. No console errors.
6. When the milestone adds drawings: one screenshot of a staged scene in each orientation. The debug handle builds the scene, and it shows every new drawing at once. The screenshots go to the experience reviewer.

Don't add a check for a mechanic to the script. Write an integration test for it. Add a check to the script only for something that needs a real browser, and remove a check when an integration test can cover it.

Start a playtest agent only when a picture needs a judgment, for example a layout or a sprite, and give it that one question.

Read the game state from `window.__xmasGame`, which the dev build exposes. A frame rate at the refresh rate of the screen shows that nothing stalls. It does not show how a phone performs.

Before you start the dev server, check whether one is already running. Stop the dev server when the milestone closes.

When a gate fails, send the failure output to the agent that owns the failing file. Use at most 3 fix attempts in one iteration. After the third failed attempt, stop and record the failure as a critical issue for Review.

## Step 4: review

Review scores the quality and the player experience of the iteration. Review also tells the team what to improve.

1. Start the reviewers with a fresh context. Give them the diff, the test evidence, `GAME_DESIGN.md`, and `DESIGN.md`. Don't give them the project manager's opinion or the developers' reports.
2. The code reviewer scores Code. The experience reviewer scores the other dimensions that the milestone touches.
3. Each reviewer scores each dimension from 1 to 10 and lists issues.
4. Each issue has a severity (critical, major, or minor), the evidence, an instruction that says what to change, and the role that should change it. The severity follows the definitions in "Critical issues" below.
5. An issue whose instruction changes a rule in `GAME_DESIGN.md` gets the state "Waits for Emily". The project manager asks Emily. The reviewer scores the dimension without that issue.
6. A concern about a later milestone is not an issue. Each reviewer puts those concerns in a separate list with no severity.
7. The project manager merges the reviewer output into `reviews/M<n>-i<n>.md` with [the review template](../reviews/TEMPLATE.md).
8. The project manager copies the concerns about later milestones to the backlog in the roadmap.

| Dimension | What a 10 means |
| --- | --- |
| Mechanics | Every rule matches `GAME_DESIGN.md`, and every action responds at once |
| Controls | Play works with two thumbs at the same time, in portrait and in landscape, with one hand, and with keyboard and mouse |
| Balance | The difficulty rises gently, and the lap-1 cutscene is within reach |
| Art | Each sprite reads as its object at game size, with one palette and one outline style |
| Sound | Each effect matches its action, and the mute button silences everything |
| Menus | The menus follow every rule in `DESIGN.md` |
| Performance | 60 frames per second on a phone during a crowded wave |
| Code | Correct, tested, and split as "Technical approach" in `GAME_DESIGN.md` describes |
| Gift fit | The personal items and details are right, and the privacy rules hold |

The review passes when no critical issue is open and every scored dimension is 7 or higher.

In iterations 2 and later, the reviewers score only the dimensions that have open issues or changed files.

## Step 5: feedback

Feedback looks at how the loop was run, not at the game.

1. Fill in `feedback/M<n>-i<n>.md` with [the feedback template](../feedback/TEMPLATE.md).
2. For each problem, write what went wrong, why it went wrong, and how to fix it.
3. Check whether the fixes from the last feedback report worked.
4. Judge the model fit of each role: keep the model, move one model up, or move one model down.
5. If a fix changes this file, create the next loop version. The new version starts with the next iteration.

Look for these problems:

- A brief that needed a follow-up question.
- A task that moved one model up.
- A review issue that Test should have caught.
- Two agents that changed the same file.
- An agent report that the project manager had to verify by reading code.
- A task graph that Develop did not follow.

## Iteration limit

Every loop in this file stops after 3 passes.

| Loop | Limit | When the limit is reached |
| --- | --- | --- |
| Iterations of one milestone | 3 | See below |
| Fix attempts in Test, per iteration | 3 | Record a critical issue and go to Review |
| Redraws of one sprite | 3 | A grade under 5 is a critical issue. A grade of 5 or 6 goes to Emily's art review as it is. |

After the review of iteration 3:

- If no critical issue is open, close the milestone. Move the open major and minor issues to the backlog in the roadmap.
- If a critical issue is open, alert Emily and then start iteration 4.

Repeat the alert before every iteration after iteration 3. An iteration after iteration 3 must change the approach: a higher model, a different design, or a smaller scope. Don't run the same attempt again.

### The alert

Send the alert in the thread, and as a push notification when that tool is available. Record it under "Limit alerts" in [the status file](../status.md).

```text
LOOP LIMIT CROSSED: <milestone> starts iteration <n>.
Open critical issues: <list>
Why iterations 1 to <n-1> did not fix them: <one sentence each>
What changes in this iteration: <higher model, different design, or smaller scope>
```

## Critical issues

An issue is critical when one of these statements is true:

- The game crashes, freezes, or does not load.
- A run can't start, can't be played, or can't end.
- The touch controls don't work on a phone in portrait or in landscape.
- Two thumbs at the same time don't work: one touch blocks, moves, or ends the other.
- The album progress or the best time is lost.
- A gate fails: typecheck, tests, lint, or bundle.
- The frame rate drops under 30 frames per second on a phone during normal play.
- The scripted player can't reach the lap-1 cabin cutscene.
- The game shows a brand logo, a surname, an address, an exact date, or art copied from another game.
- A sprite gets a grade under 5 and can't be recognized at game size.

Every other issue is major or minor. Major means that the player notices it in a normal run. Minor means that she may not.

## Model routing

Start each agent with the native `Agent` tool and set `model`. The models cost more in this order: Haiku 5.5, Sonnet 5.5, Opus 5.5, Fable 5.2. Give each task to the cheapest model that fits it.

| Role | Work | Model | Effort |
| --- | --- | --- | --- |
| Project manager | Plan, briefs, review merge, feedback | Fable 5.2, this session | Session setting |
| Code search | Read-only lookups with the `Explore` agent | Haiku 5.5 | Low |
| Small edits | Config, renames, balance numbers, item tables, doc edits | Haiku 5.5 | Low |
| Game logic | Framework-free TypeScript with unit tests: spawning, items, damage, difficulty, storage | Sonnet 5.5 | Default |
| Menus | React screens: intro note, title, album, pause, game over | Sonnet 5.5 | Default |
| Sound | Sound effects as synth settings, and the mute button | Sonnet 5.5 | Default |
| Playtest | A judgment of one picture, only when the Test step needs it | Sonnet 5.5 | Default |
| Engine | PixiJS rendering, the game loop, input, the state bridge, performance | Opus 5.5 | Default |
| Code review | Scores Code from the diff | Opus 5.5 | Default |
| Experience review | Scores the other dimensions from the evidence | Opus 5.5 | Default |
| Pixel art | Sprites as data, with the self-grading loop | Fable 5.2 | High |
| Art review | Scores Art when the milestone has new sprites | Fable 5.2 | Default |

The project manager plans in its own session because it already holds the context. A planning agent would have to read everything again.

Fable 5.2 draws and reviews the art because `GAME_DESIGN.md` gives the art to the most capable model. Skip the art review when the milestone has no new sprites.

## Token rules

- Point each brief at files and sections. Don't paste file contents into a brief.
- Limit each agent report to 15 lines: what changed, which files, which commands ran with their results, and open questions.
- Run the gates as commands. Don't start an agent to run a command.
- Send a follow-up message to the agent that did the task. A new agent has to read the files again.
- Let the project manager fix a review issue of 10 lines or fewer. Don't start an agent for it.
- Start parallel agents only for tasks that own different files.
- Review each iteration once. In iterations 2 and later, review only the changed files and the open issues.
- Record the number of agents per model and the agent tokens per step in each feedback report. Move a role one model down when its work passes review the first time in two milestones in a row.

## Commits

Commit the work on `feat/xmas-game` at the end of each iteration, after the feedback report is written. Don't push, open a pull request, or deploy unless Emily asks.

## Emily's checkpoints

The loop does not wait for Emily, except before release in milestone M6.

- At each milestone close, the project manager gives Emily a link to play on her phone and a list of the new sprites to look at.
- The findings from Emily go into the next plan as issues. An issue from Emily outranks an issue from a reviewer.
- A deploy to a preview channel needs Emily's approval each time.
