# Feedback report: T iteration 1

- **Loop version.** v12
- **Review result.** Not passed with 0 critical issues open

## Numbers

| Measure | Count |
| --- | --- |
| Agents started on Haiku 5.5 | 0 |
| Agents started on Sonnet 5.5 | 3: two for the game logic, and one for two integration tests |
| Agents started on Opus 5.5 | 3: one for the engine, and two reviewers |
| Agents started on Fable 5.2 | 0 |
| Tasks that needed a follow-up message | 0 |
| Tasks that moved one model up | 0 |
| Fix attempts in Test | 0 |
| Review issues that Test should have caught | 0 |
| Agent tokens in Develop | 480,000 |
| Agent tokens in Test | 0 |
| Agent tokens in Review | 260,000 |
| Balance runs | 3, each with Emily's consent and a time limit, for her issue E7 |
| Time of the test gate | 7 seconds for 293 tests |
| Time of the four Develop tasks | About 20 minutes in all |

## Fixes from the last report

- **A test for a bug must fail before the fix.** It was used once. The agent wrote the test of the weights first, saw it fail, and then made the fix.

## Problems

### The plan named a risk and asked for no test of it

- **What went wrong.** The plan said under "Risks" that a batch of branches can close a gap, and that enemies break through in 2 seconds. No task had a test for an enemy in a gap. The enemy stays there for good: R65.
- **Why.** The done check asked for one test for each rule. The rule "gets round a base within 2 seconds" got a test with one base. A risk is where two rules meet, and no rule owns it.
- **How to fix it.** Every risk in the plan names the test or the check that covers it. A risk with none is a task without a done check.
- **Loop change.** v13

### A plan rule that the first build could not keep

- **What went wrong.** The plan said that a branch that would overlap is left out. With that rule a batch seldom reaches 5 branches, so the agent gave each branch up to 8 new places. The reviewer reported the difference.
- **Why.** I chose the rule without trying how often random places in a circle of radius 14 overlap.
- **How to fix it.** Nothing to add. The agent said in its report what it chose, and the plan of iteration 2 states the rule as built.
- **Loop change.** None

### The engine task went over its budget

- **What went wrong.** The engine agent used 60 tool calls on a budget of 45, and 164,000 tokens.
- **Why.** One task held nine obstacle drawings, the hail, the snow, the see-through check, the puff, four scenes, and two integration tests.
- **How to fix it.** A drawing task holds at most about ten drawings. The scenes and the tests are a second task.
- **Loop change.** None. The plan of a later milestone splits its drawing task.

## What worked

- Emily's balance question was answered in an isolated copy of the pushed code, while two agents changed the working tree. The measure was not mixed with half-built terrain.
- Before each consented run I checked the new worker code with two jobs of 5 simulated seconds. The first check failed on a path problem, and it cost none of the three runs.
- The second logic agent and the engine agent ran at the same time, because the first logic task had already written the layout functions that the drawings read.
- The code reviewer proved the stuck enemy with a script of one mechanic on 60 places, in seconds.

## Model fit

| Role | Model used | Verdict | Reason |
| --- | --- | --- | --- |
| Game logic | Sonnet 5.5 | Keep | 634 lines of terrain in 20 tool calls, and hail and ice in 14. One major bug where two rules meet. |
| Integration tests | Sonnet 5.5 | Keep | Two tests in 11 tool calls and 63,000 tokens. Opus is not needed for a test with the harness. |
| Engine | Opus 5.5 | Keep | Every drawing read on its ground on the first try. Over the budget. |
| Code review | Opus 5.5 | Keep | It found the stuck enemy and measured the cost of a step. |
| Experience review | Opus 5.5 | Keep | It worked out the share of blocked throws and found the lost protection. |
| The balance run's worker pool | Fable 5.2, the project manager | Keep | It needed Emily's consent for each run, so no agent could test it. |
