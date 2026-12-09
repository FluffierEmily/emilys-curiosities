# Token cost of the agents

Emily's rule is to cut the Opus 5.5 spend by at least 40% without more spend on Fable 5.2. She accepts a marginal loss of quality. This page gives the numbers behind the model routing of [loop v14](loops/loop-v14.md).

The numbers come from the transcripts of the project manager's session, from milestone M0 to the maps of milestone L. To get them again, run `node process/tools/agent-cost.mjs --session <id>` from `projects/xmas-game`.

## Where the Opus 5.5 spend went

All of it went to 33 agents. Each ran at medium effort.

| Work | Agents | Cost | Model in v14 | Opus 5.5 cost in v14 |
| --- | --- | --- | --- | --- |
| Engine core: the first engine, the full-screen view, the integration harness, pause and reports | 4 | $16.87 | Opus 5.5 | $16.87 |
| Code review, and the two reviews that scored every dimension | 10 | $15.39 | Opus 5.5 | $15.39 |
| Engine drawings, a cutscene, small engine fixes, the level format, and the four maps | 11 | $17.38 | Sonnet 5.5 | $0 |
| Experience review | 8 | $9.76 | Sonnet 5.5 | $0 |
| Total | 33 | $59.40 | | $32.26 |

The routing alone cuts the Opus 5.5 spend by 46%. The moved work costs half as much on Sonnet 5.5, so the cost of the same agents on all models falls from $59.40 to $45.83.

Two more rules of v14 take the cut to between 55% and 60%:

- **Late follow-up messages.** 13 times, an Opus 5.5 agent got a message more than 5 minutes after its last reply. Its cache was gone, and it wrote its whole context again. Those 13 messages cost about $8. The agents that stay on Opus 5.5 paid $5.91 of it.
- **Agent types with a short tool list.** A `general-purpose` agent starts with 44,000 tokens, most of them descriptions of tools. It sends them again with every request. A test agent of the type `reviewer` started with 20,000 tokens. For the agents that stay on Opus 5.5, the difference is about $3.

## Why these roles move down

- **Experience review.** The reviewer reads the tuning file, the tests, and the screenshots against `GAME_DESIGN.md`. Emily also judges the experience herself at each checkpoint, so a miss of this reviewer gets a second look.
- **Engine drawings and small fixes.** These tasks use rendering that exists, and each has a done check. A task that fails its done check twice still moves one model up.
- **Level maps.** The seven level rules run as unit tests, and Emily approves each picture.

The engine core and the code review stay on Opus 5.5. A fault in the game loop, the input, or the state bridge spoils a run, and the code review is the last check before Emily plays.

## What the old feedback reports missed

The reports recorded "agent tokens", which was the size of the last context of each agent. The report of M4 iteration 1 recorded 329,000 tokens for the two reviewers. Their 49 requests sent 5.7 million tokens in all, because each request sent the context again. The feedback template now records the cost per model from the cost script.

## What is not proven

- No agent has run under v14 yet. The first feedback report under v14 shows whether Sonnet 5.5 passes the done checks and the review at the first attempt.
- The saving from the short tool list is measured for one test agent, not for a task of the game.
- The project manager's own thread on Fable 5.2 cost $92.71, more than all the Opus 5.5 agents. v14 does not change it. Emily's rule says only that it must not rise.
