# Feedback report: A iteration 3

- **Loop version.** v13
- **Review result.** Passed with 0 critical issues open. Art scored 8.

## Numbers

| Measure | Count |
| --- | --- |
| Agents started on Haiku 5.5 | 0 |
| Agents started on Sonnet 5.5 | 0 |
| Agents started on Opus 5.5 | 0 |
| Agents started on Fable 5.2 | 2 at high effort, one after the other |
| Tasks that needed a follow-up message | 0 |
| Tasks that moved one model up | 0 |
| Fix attempts in Test | 0 |
| Review issues that Test should have caught | 0 |
| Agent tokens in Develop | 273,000: five items 146,000, four items 127,000 |
| Agent tokens in Test | 0 |
| Agent tokens in Review | 0. The project manager reviewed. |
| Redraws of one sprite | At most 2 |

## Fixes from the last report

- **Ask Emily how a personal item looks before it is drawn.** It worked. Emily answered ten questions in an interview, her words went into the briefs, and no item of this iteration needed a correction. In iteration 2, two of four items did.
- **Collect corrections and give them to one artist.** No correction came.

## Where the time of a sprite goes

Emily asked. The numbers come from the transcripts of five art agents, 53 minutes in all. The transcript has one time stamp for each block, so the split is good to about 10%.

| Part | Share of the time | What it is |
| --- | --- | --- |
| Thinking before the first draw | About 55% | One pass of 7 to 8 minutes at the start of each agent on Fable 5.2, with 44,000 to 49,000 tokens. The model works out every sprite pixel by pixel before it writes a row or sees a picture. |
| Writing the pixel rows, with the thinking between redraws | About 30% | 20 to 60 seconds for each draw or redraw. |
| Wiring: the script, the index, the test, the palette | About 8% | |
| Rendering, looking at the PNG, tests, reading code | About 6% | A render takes 1 second, and a look at the PNG takes 1 second. 49 looks cost 49 seconds in all. |

What follows:

- The loop of render and look is almost free. The cost is the long thinking before the first picture exists.
- The thinking is a fixed cost of each agent, not of each sprite. Five items took 11.8 minutes, and one necklace took 12.9.
- The high effort setting buys that long first pass. Opus 5.5 at the default effort drew one item in 5 minutes with a first pass of 3 minutes, and its grade was 6.

## Problems

### The first pass is long, and it is paid again for each agent

- **What went wrong.** Nothing broke. But 55% of the time of the art goes into thinking before the first render, and a redraw of one sprite by a new agent costs as much as five sprites.
- **Why.** The brief asks for finished sprites and says nothing about how to get there. At high effort the model designs everything in its head first.
- **How to fix it.** Three changes for the next art plan. (1) The brief says: write a rough first version of each sprite within the first few tool calls, render it, and improve it from the picture. (2) A tool in the repo builds rows from shapes, such as a filled box, an ellipse, and a line. Two artists already wrote such a script and threw it away. (3) Sprites that share no file are drawn by agents at the same time: the project manager adds the colors and the wiring first, so that each artist owns only its sprite file.
- **Loop change.** None yet. If the next art iteration confirms the gain, the rule goes into the pixel art row of the next loop version.

## What worked

- Two artists one after the other, so that the palette and the index had one owner at a time. No conflict.
- The second artist got the free characters of the palette and the render command from the report of the first, and used 32 of 50 tool calls.

## Model fit

| Role | Model used | Verdict | Reason |
| --- | --- | --- | --- |
| Pixel art | Fable 5.2 at high effort | Keep the model. Try the default effort with a rough first version. | Nine items at grade 7 or more with at most 2 redraws. The time goes into the first pass, which the effort setting drives. |
| Art review | Fable 5.2, the project manager | Keep | One sheet. |
