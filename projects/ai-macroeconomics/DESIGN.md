# Design: the Dignity Guarantee page

This doc records the design preferences agreed for the page at `/ai-macroeconomics/` in December 2026.
Read it before changing how the page looks.
The content (facts, numbers, citations, glossary and debate data) lives in `src/dignity/`, and this doc does not cover it.

## Inspiration

The design follows [Apple Environment](https://www.apple.com/environment/), a page that explains a public commitment one claim per screen.
Draw inspiration from pages that explain a public-interest programme or commitment, because that is what this page does.

## Goals

- **Modern and professional.** The page reads as a landing page, not an article or a dashboard.
- **Calm to walk through.** Slow pacing, generous whitespace and clear hierarchy, so the page is never overwhelming.
- **One idea per screen.** Each problem, trend, walkthrough step and question gets a card of its own.
- **Questions follow what they question.** The hard questions about a step come straight after it, each with its answer, before the next step. They are never collected in a section of their own.
- **The walkthrough stands alone.** A reader who skips the map and never opens a dialog still learns every part (N1–N13), who gets what, who pays at what rates, every limitation and the timeline. Each part has a step that explains it in its own text, and each limitation in the proposal's section 7 is a question card after the step it concerns. The "Read the details" links that open a dialog are an optional extra.
- **Works on phones.** The page has no horizontal scroll at 390px.
- **Presentation only.** A design change never alters the content or breaks the interactive parts: the map and its dialogs, the tooltips, the walkthrough and the charts.

## Scroll progress

The page keeps a persistent progress indicator with a clickable checkpoint for each section. The indicator fills as the reader scrolls.

- **Sticky local nav (`LocalNav.tsx`).** The nav shows a link home, the page name and a link to each section. On phones, the section links fold into a menu.
- **Progress line.** The bottom edge of the nav is the reading-progress line. A tick marks where each section starts.
- **Dot pager.** During the walkthrough, a pager of dots floats at the bottom of the screen. The current step's dot stretches, and tapping a dot jumps to that step. Each dot is 24px wide, so the walkthrough has at most 14 steps to fit a 390px phone.

## Look

- **Field and cards.** Large white cards with rounded corners (28px) sit on a calm grey field (`#f5f5f7`). Each card scales in once as it arrives.
- **Type.** Inter, with tight tracking on large text. Headings are two-tone: a bold lead in near-black, then a grey continuation ("The package. Thirteen parts around one reservoir.").
- **Hero.** A centred title and the first sentence of the headline. A full-width band of soft green and blue carries the rest of the headline.
- **Palette.** The primary colour is blue, `#0071e3`. The second accent is green, `#1fae5b`, and the third is indigo, `#5e5ce6`. In code these are the Tailwind colours `blue`, `green` and `indigo`, whose shades are redefined in `src/index.css`. The SVGs use the same hex values.
- **Red means not solved.** Red (`#c4001a` text on a `#fff2f1` card) is reserved for a criticism that the proposal does not solve and that threatens whether the plan can be built or can last, or that leaves a large group short of the plan’s own standard (the 27.9 million adults on the 70% amount). Nothing else on the page is red.
- **Stat numerals.** Large numbers use a green-to-blue gradient.
- **Restrained decoration.** Type, cards and colour carry the page. The only drawings are the walkthrough illustrations.

## The policy map

- **Optional.** The map is an overview, not a step in the argument. Its intro says so in one plain sentence and ends with a "Skip to the step-by-step" link, placed before the map's first button, that moves focus to the walkthrough.
- **No card around the map.** The map sits directly on the page.
- **Width.** The map breaks out of the 1024px text column, up to 1400px wide, centred on the viewport. It never goes past the viewport and always stops 24px short of the edges (12px on phones).
- **No scrollbar on desktop.** The map opens fitted to show the whole map at every screen size, so a desktop reader never has to scroll it. "Zoom in to read" lets the reader zoom in.
- **Centred controls.** The legend, the zoom controls and the hint under the map are centred. The sticky zoom controls sit below the sticky nav, never under it.

## The timeline

- **Inside the step on who gets the full standard, and when.** The last step's card carries the timeline below its illustration, so the plan's order and its dates are read together.
- **A vertical rail.** Each phase (years 0–2, year 2, year 4, year 8, year 15) is a dot on a solid green rail, with what starts as a short list and the taxes that start in a white box. The three remaining steps, which have no date and wait for funding, sit on a dashed indigo rail. The rules that run in every phase (the shortfall rule, the price pause and the other automatic triggers) follow in a white card.
- **Plain HTML, not a drawing.** The timeline is a list, so it reflows at any width and reads to a screen reader.

## Graphs in question cards

- **Only where a graph carries the answer.** A question card gets a small graph, after its answer, when the answer turns on a comparison of magnitudes, a range of cases, a trend or a threshold. A graph that would restate one number stays text. The specs are in `src/dignity/question-charts.ts`; each plots only figures its named source section gives, and draws a range as a range.
- **Small, labelled and plain.** A card's graph is a horizontal bar chart (or a short column chart for a trend), about 160–260px tall, with a plain title, the unit, a value on every bar, its source and a "View as table" fallback. It uses the page palette and shows a deficit by position and sign. Red appears only on a red card, and only for the one series that shows what is unsolved.

## Tooltips and dialogs

- **One light tooltip style.** Glossary tooltips and source previews share one light panel: white, a thin border, a soft shadow, dark text and blue links. Do not use dark slate tooltips or accent-coloured labels.
- **Plain dialog header.** The map dialog follows the palette, and its header has no decoration.
- **Two kinds of reference.** A numbered green bubble cites a source whose text contains the figure. An indigo “?” box opens a calculation; it shows a question mark everywhere, never an equals sign. Under a chart or table, the same box comes with a short label. Write `{{sourceId}}` for a citation and `{{calc:calcId}}` for a calculation, straight after the figure.
- **Target size.** The bubble and the “?” box keep their small drawn size, but an invisible pad (`landing/marker.ts`) makes each one at least 24 × 24 px to click or tap. The pad stays clear of a marker written just before it, and a source preview opens beyond the pad, so neither a neighbouring marker nor the preview covers it.
- **Pointer on everything clickable.** Every button, summary and other click target shows the pointer cursor, set once in `src/index.css`, including glossary terms and map labels. A control that does something else on click, such as the map's zoom-in at its smallest size, keeps its own cursor.
- **Dialog widths.** On a phone a dialog fills the width. From 640px wide it is a centred panel that widens with the screen: the calculation dialog up to 832px, the map dialog up to 1024px. On a wide screen the map dialog moves “How it connects” to a side column, so its text keeps a readable line length.
- **What the calculation dialog shows.** It shows the title, the result and the kind: arithmetic on published figures, an output of the project’s cost model, or stated in the proposal without a derivation. Then it lists each input with its value and source, and gives the steps with ×, ÷ and −. A model output also gets its method, what drives it, and line-accurate links to the output and the code. Keep each dialog short enough to read in under a minute.
- **A figure stays with its label.** A figure always comes straight after its label, in the same line and element (“Food $4,288”), never under it and never in a separate list after a list of labels. An input with several figures lists them as labelled `parts`, and a result names every figure after the first. A test in `figures.test.ts` checks this. The large stat numerals above a caption are the one exception.
- **When a figure needs one.** Every number on the page needs a citation whose text contains it, a calculation, or both. Ids, years, step and phase labels, model names and ordinals are not figures. A figure that is worked out from other figures, or that comes from the model, needs a calculation. Do this even when its source states it.

## Open points

- **Short desktop screens.** On these screens the fitted map opens small (55% at 1280×720), because it has to fit the screen height as well as the width.
