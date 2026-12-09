# Development loop, version 15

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
| 3. Test | Commands: the gates, then the smoke test only when its files changed. No balance run and no sweep | Gate results, and the smoke test results when it ran |
| 4. Review | Reviewer agents that did not write the work | `reviews/M<n>-i<n>.md`: scores, issues, and instructions |
| 5. Feedback | Project manager | `feedback/M<n>-i<n>.md`: what went wrong in the process, why, and how to fix it |

## Step 1: plan

1. Read the milestone in the roadmap.
2. Read the open issues in the last review report and the actions in the last feedback report.
3. Split the work into tasks. Each task has one role, a list of files that it owns, and a done check. A done check is a command that passes. For a task that adds or changes a mechanic, the done check is an integration test of that mechanic. See "Integration tests" in step 3.
4. Write each balance number of the milestone in the plan, with what she should feel because of it. A task sets the number in the tuning file. No task proves it with a balance run or a sweep: see "The balance run and the sweep" in step 3. For every new source of damage, the plan also gives the most damage a second that it can do to a player who stands still, with every copy that can be alive at the same time, next to her health. A source that can take more than 10 health a second this way gets a limit in the plan.
5. A rule of one mechanic, such as a walking speed, a spawn distance, or the time between chests, is not a balance question. It gets a unit test or an integration test that sets up the state directly.
6. Put each balance question that only play can answer on the list for Emily's checkpoint. When the plan names a risk, it also names the test or the check that covers the risk. A risk is often the place where two rules meet, and no single rule's test covers it. When a risk depends on a rule of the browser or of the phone that no test of the repo can show, such as what counts as a touch that may start sound, a `researcher` answers that one question from the documentation before Develop, and the plan gives the answer with its source.
7. Give no file to two tasks that run at the same time.
8. Draw the task graph. See "The task graph" below.
9. Write the task table: task id, role, model, owned files, and done check.
10. Save the graph and the table as `plans/M<n>-i<n>.md`.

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

1. Start one agent for each task that has no unfinished task before it in the graph. Use the agent type, the model, and the effort from the routing table. Start the `description` of the agent with the iteration and the task, for example `L-i1 W2 walls`.
2. Write each brief with these six parts: the goal, the sections of `GAME_DESIGN.md` to read, the owned files, the done check, the report format, and a budget of tool calls. Tell the agent to stop and report when the budget is used. Tell the agent not to run a formatter that the repo does not configure, and to keep the diff to the lines that the task changes. Tell the agent to report a number of the plan that does not work, and not to change it.
3. Tell the agent to write the integration test of each mechanic in the same task as the mechanic, and to follow "What gets a test" in step 3. While it works, the agent runs only the test files of its task. It runs the tests once before it reports. Tell every agent that it must never run the balance run or the sweep, and that it must not change the spawn numbers to make a run last longer or shorter.
4. When a task is done, start the tasks that come after it in the graph.
5. If a done check fails, send one follow-up message to the same agent. When its last reply is more than 5 minutes old, follow "Follow-up messages" in the token rules.
6. If the done check fails again, give the task to the next model up. The step up from Opus 5.5 is Opus 5.5 at high effort, not Fable 5.2. Record the move for the feedback report.

Menu work follows [DESIGN.md](../../../../DESIGN.md). Art follows the art pipeline in `GAME_DESIGN.md`.

## Step 3: test

Run the gates as commands from the repo root. No agent runs them. Before the gates, compare each number in the plan with the tuning file.

Run the gates in this order, and stop at the first one that fails:

1. These three gates, at the same time. They run in every iteration.

    ```sh
    pnpm --filter @curiosities/xmas-game typecheck
    pnpm --filter @curiosities/xmas-game test
    pnpm lint
    ```

2. The bundle and the smoke test, only when the iteration changed the engine, the screens, or the build setup.

    ```sh
    pnpm --filter @curiosities/xmas-game bundle
    ```

The test command leaves out the folder `src/tests/balance/`.

### Time limits

Tests that take long get run less often and get trusted less. Keep them short.

| What | Limit |
| --- | --- |
| The tests, all files | 10 seconds |
| One test | 0.5 seconds |

When a limit is passed, shorten or remove tests before the iteration closes. Don't raise the limit. A test does not play a whole run. A test that needs a scripted player plays at most 30 simulated seconds on one seed.

### What gets a test

Full coverage is not a goal. Test what would spoil her run if it broke.

- A mechanic that she can trigger gets one integration test of its normal case. It gets a second test only for a failure that would end or spoil a run.
- A unit test is for logic where a mistake is likely and an integration test would not show it: the touch gestures, the fit of the view to the screen, random rolls, and saved progress.
- Don't test the place, the size, or the color of a drawing. The screenshot of the staged scene shows them. The exception is a layout rule from Emily, such as the safe area of a phone.
- Don't test the debug handle, a constant, or a text.
- When a test fails and the game is right, and the test is not on this list, remove the test. Don't repair it.
- A test that is written for a bug must fail on the code before the fix. The agent that writes the test takes the fix out, runs that one test, sees it fail, and puts the fix back. Its report says that it did.

### The balance run and the sweep

Both are banned without a critical reason, and each run needs Emily's consent. This is Emily's rule.

- The balance run is the Vitest file in `src/tests/balance/`. It plays whole runs of the game logic with scripted players. The sweep is the script in the same folder. It prints how long each scripted player lasts on each seed.
- Neither is a gate, a done check, or a step of a task. No agent runs them.
- A critical reason is a critical issue from the list in "Critical issues" that only such a run can confirm or rule out. An example is a sign that a run can't end, or that the lap-1 cutscene is out of reach. A doubt about a balance number is not a critical reason.
- To ask for consent, tell Emily the reason, which players and seeds would run, and about how long it takes. Wait for her answer. Her consent covers that one run.
- With her consent, set the variable `XMAS_BALANCE=consented` for that one command. Without it, the test command skips the balance run and the sweep refuses to start.
- Record each run in the feedback report: the reason, and that Emily agreed.

Without a run, balance is judged in two ways. The reviewer reads the numbers in the tuning file against `GAME_DESIGN.md`. Emily plays the game at her checkpoint and says how it feels.

### Integration tests

Integration tests are the proof that a mechanic works. The playtest is not.

- Each mechanic has its own integration test in `src/tests/integration/`. Examples of a mechanic: the dash, the curl, the aim, a chest, one item, one enemy attack, the hail.
- The test checks one mechanic alone. It sets up the smallest state that the mechanic needs, and no other mechanic takes part.
- The test joins the real parts: the real input code, the real engine loop, and the real game logic, with the drawing layer replaced by a stub. It sends the input events that a player causes, runs the steps, and checks the game state.
- The test starts at the cause that a player triggers. It may set the random state so that a roll succeeds. It may not set the result of the mechanic.
- The test runs in Vitest with no browser, so it runs in the test gate.
- The test is short. It does not play through a long stretch of a run to reach its cause. It sets up the state just before the cause.
- A rule from Emily, such as two thumbs at the same time or a turn of the phone, also has an integration test.

### Playtest

Keep the playtest as simple as it can be. It is a smoke test: it shows that the build starts and runs in a browser. It does not prove a mechanic.

When the gates pass and the iteration changed the engine, the screens, or the build setup, run the scripted playtest as a command: `node process/tools/playtest-cdp.mjs <output folder>`. It drives a headless browser at a phone size with 3 device pixels for each CSS pixel. It does only these checks:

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

1. Start the reviewers with a fresh context, as new agents of the type `reviewer`. Give them the diff, the test evidence, `GAME_DESIGN.md`, and `DESIGN.md`. Don't give them the project manager's opinion or the developers' reports.
2. The code reviewer scores Code. The experience reviewer scores the other dimensions that the milestone touches.
3. Each reviewer scores each dimension from 1 to 10 and lists issues.
4. Each issue has a severity (critical, major, or minor), the evidence, an instruction that says what to change, and the role that should change it. The severity follows the definitions in "Critical issues" below.
5. An issue whose instruction changes a rule in `GAME_DESIGN.md` gets the state "Waits for Emily". The project manager asks Emily. The reviewer scores the dimension without that issue.
6. A concern about a later milestone is not an issue. Each reviewer puts those concerns in a separate list with no severity.
7. A reviewer asks for a new test only for a bug that it found or for a mechanic that has no test. A reviewer raises an issue about an existing test only when that test can pass while its mechanic is broken.
8. No reviewer asks for a balance run or a sweep. The experience reviewer scores Balance from the numbers in the tuning file and from the tests, and marks the score as provisional. A balance doubt that only play can settle goes on the list for Emily's checkpoint. It is not an issue.
9. The project manager merges the reviewer output into `reviews/M<n>-i<n>.md` with [the review template](../reviews/TEMPLATE.md).
10. The project manager copies the concerns about later milestones to the backlog in the roadmap.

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

The review passes when no critical issue is open, no major issue is open, and every scored dimension is 7 or higher. A major issue that waits for Emily does not count. After iteration 3, "Iteration limit" below decides: open major issues then move to the backlog.

In iterations 2 and later, the reviewers score only the dimensions that have open issues or changed files.

## Step 5: feedback

Feedback looks at how the loop was run, not at the game.

1. Fill in `feedback/M<n>-i<n>.md` with [the feedback template](../feedback/TEMPLATE.md). For the cost rows, run `node process/tools/agent-cost.mjs <iteration>` from `projects/xmas-game`, for example with `L-i1`.
2. For each problem, write what went wrong, why it went wrong, and how to fix it.
3. Check whether the fixes from the last feedback report worked.
4. Judge the model fit of each role: keep the model, move one model up, or move one model down.
5. If a fix changes this file, create the next loop version. The new version starts with the next iteration.

Look for these problems:

- A brief that needed a follow-up question.
- A task that moved one model up.
- A review issue that Test should have caught.
- A test time over its limit, or an agent that waited on tests for most of its task.
- A balance run or a sweep that ran without Emily's consent.
- Two agents that changed the same file.
- An agent report that the project manager had to verify by reading code.
- A task graph that Develop did not follow.
- An agent that ran on a model above its row in the routing table, or with no effort set.
- A late follow-up message in the output of the cost script.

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

Emily's rule: the Opus 5.5 spend goes down by at least 40%, no work moves to Fable 5.2, and a marginal loss of quality is acceptable. [The token cost findings](../token-cost.md) give the numbers behind this table.

Start each agent with the native `Agent` tool. Set the agent type, the model, and the effort from the table on every call. An agent with no model and no effort takes both from the session of the project manager. The models cost more in this order: Haiku 5.5, Sonnet 5.5, Opus 5.5, Fable 5.2. Give each task to the cheapest model that fits it.

| Role | Work | Agent type | Model | Effort |
| --- | --- | --- | --- | --- |
| Project manager | Plan, briefs, review merge, feedback | This session | Fable 5.2 | Session setting |
| Code search | Read-only lookups | `Explore` | Haiku 5.5 | Low |
| Small edits | Config, renames, balance numbers, item tables, doc edits | `builder` | Haiku 5.5 | Low |
| Game logic | Framework-free TypeScript with unit tests: spawning, items, damage, difficulty, storage, levels as data | `builder` | Sonnet 5.5 | Medium |
| Menus | React screens: intro note, title, album, pause, game over | `builder` | Sonnet 5.5 | Medium |
| Sound | Sound effects as synth settings, and the mute button | `builder` | Sonnet 5.5 | Medium |
| Engine drawing | A drawing with the rendering that exists: a sprite in the engine, ground, a staged scene, a cutscene. Also an engine fix of 50 lines or fewer | `builder` | Sonnet 5.5 | Medium |
| Playtest | A judgment of one picture, only when the Test step needs it | `reviewer` | Sonnet 5.5 | Medium |
| Experience review | Scores the dimensions other than Code from the evidence | `reviewer` | Sonnet 5.5 | Medium |
| Engine core | The game loop, input, the state bridge, performance, and a new way of rendering | `builder` | Opus 5.5 | Medium |
| Code review | Scores Code from the diff | `reviewer` | Opus 5.5 | Medium |
| Pixel art | Sprites as data, with the self-grading loop | `builder` | Fable 5.2 | High |
| Art review | Scores Art when the milestone has new sprites | `reviewer` | Fable 5.2 | Medium |

- The agent types `builder` and `reviewer` are in `~/.claude/agents/`. They leave out the tools that no task of the game needs, so each request of such an agent is about 20,000 tokens smaller. A `reviewer` can't edit files.
- The model in the table goes on the call as `model`, because `builder` runs on Sonnet 5.5 and `reviewer` runs on Opus 5.5 when the call names no model.
- If the `Agent` tool does not list `builder` or `reviewer`, use `general-purpose` with the same model and effort.
- Use Opus 5.5 at high effort only as the step up in step 2 of Develop.
- Don't give a task of an agent to the project manager to save Opus 5.5 cost. Fable 5.2 costs twice as much as Opus 5.5.

The project manager plans in its own session because it already holds the context. A planning agent would have to read everything again.

Fable 5.2 draws and reviews the art because `GAME_DESIGN.md` gives the art to the most capable model. Skip the art review when the milestone has no new sprites.

## Token rules

- Point each brief at files and sections. Don't paste file contents into a brief.
- Limit each agent report to 15 lines: what changed, which files, which commands ran with their results, and open questions.
- Run the gates as commands. Don't start an agent to run a command.
- Let the project manager fix a review issue of 10 lines or fewer. Don't start an agent for it.
- Start parallel agents only for tasks that own different files.
- Review each iteration once. In iterations 2 and later, review only the changed files and the open issues.
- Record the cost per model and the number of late follow-up messages in each feedback report, from the cost script. Move a role one model down when its work passes review the first time in two milestones in a row.

### Follow-up messages

An agent keeps its context in a cache for 5 minutes after each reply. A message that comes later makes the agent write its whole context again, at 25 times the price of a read.

- Send a follow-up message to an agent only when its last reply is less than 5 minutes old, or when the agent has used fewer than 60,000 tokens. The result of each agent gives its token count.
- In every other case, start a new agent. Give it the files to read and the lines of the old report that it needs.
- Check the report of an agent as soon as it arrives, so that a follow-up message goes out within 5 minutes.
- Start a new agent for a new iteration and for a new task.


## Commits

Commit the work on `feat/xmas-game` at the end of each iteration, after the feedback report is written. Don't push, open a pull request, or deploy unless Emily asks.

## Emily's checkpoints

The loop does not wait for Emily, except before release in milestone M6.

- At each milestone close, the project manager gives Emily a link to play on her phone and a list of the new sprites to look at.
- The findings from Emily go into the next plan as issues. An issue from Emily outranks an issue from a reviewer.
- A deploy to a preview channel needs Emily's approval each time.
