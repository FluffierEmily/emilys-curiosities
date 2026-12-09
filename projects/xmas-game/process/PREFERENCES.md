# Emily's process preferences

Emily set these rules for how the xmas game is developed. Every loop version must follow them. A feedback report can change the loop, but only Emily can change this file.

When Emily gives a new preference, add it here first, and then update the loop.

## Priorities

- The first priority is a working MVP. Build the smallest playable game before any other scope.

## The loop

- The loop has five steps: plan, develop, test, review, and feedback.
- Review scores the quality and the player experience of the results. Review also gives instructions on what to improve in the mechanics, the assets, and the rest of the game.
- Feedback finds problems in how the loop is managed. Feedback improves how the team works together.

## Planning

- Every planning step produces a sequential graph of its steps.

## Testing

- Test each mechanic on its own with integration tests. This is the main way to test the game.
- Keep playtests as simple as possible.
- Keep test time short. Full coverage is not a goal. Test what matters.
- Don't run the balance run or the sweep without a critical reason. Each run needs Emily's consent, and each run gets a time limit. The ban stays until Emily lifts it, however short a run is.
- Emily tests the balance herself by playing.

## Limits

- No loop repeats more than 3 times, unless critical issues remain.
- Alert Emily every time a loop crosses the limit of 3.

## Records

- Save the feedback reports in their own folder. Each report says what went wrong, why, and how to fix it.
- Version the loop setups.
- Commit the work after each iteration.
- Don't write dates in the files in this folder. The deadline is in "Fixed constraints" in [GAME_DESIGN.md](../GAME_DESIGN.md).

## Documents for developers

- Document the architecture decisions that are not obvious, and the commands that make development easier, for developers who join the project. They are in [ARCHITECTURE.md](../ARCHITECTURE.md) and [README.md](../README.md).
- Keep these documents as compact as possible.

## Delegation

- Give each task to the model that fits it best at the lowest token cost.
- Cut the Opus 5.5 spend by at least 40%, measured against the spend under loop v13. Don't move work to Fable 5.2 to reach the cut.
- Use a cheaper model or a lower effort for each task where it is sufficient. A marginal loss of quality is acceptable.
