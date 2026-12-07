# Design preferences

These rules apply to every site in this repo. Follow them when you build or change a UI. If two rules conflict, the earlier rule wins.

## Minimalism first

If a design element or style is not necessary for comprehension, don't add it.

- Add a border, background, shadow, divider, icon, label, or animation only when the page is harder to understand without it.
- Don't repeat information. For example, don't show "No measurements yet" in two places on the same screen.
- Don't put highlight backgrounds behind text that is already readable.

## No nested boxes

A box must not contain another box. A box is any element with a visible border, ring, background fill, or shadow, such as a card, panel, popover, or framed list. Form controls such as text fields and buttons don't count as boxes.

- Inside a box, group content with spacing, headings, and plain dividers.
- A popover or sheet is a box. The form, chart, and list inside it must not have their own border or background.
- Show a list, such as a history log, as rows separated by lines: a border above and below each row, with no side borders, background, or rounded corners.

## Icons and forms

- Label buttons with icons instead of words wherever an icon is clear: + to add, ✓ to confirm, a red ✗ to cancel, a pencil to edit, a trash can to delete. Give each icon button an `aria-label` and a `title`.
- Don't add explainer text that repeats what the screen already shows, such as a "New measurement" heading over a form.
- Hide secondary detail, such as a full log of entries, behind an icon button. When it opens, give it a heading so it reads as its own section.
- Don't show placeholders for things that aren't there yet, such as "Add one more to see a trend". Show the element once it has something to show.
- Keep forms hidden until + is pressed. Confirm with a green ✓ and cancel with a red ✗.
- Don't put visible labels on inputs when the context makes them clear. Keep an `aria-label` for screen readers.
- Show dates relative to now where it reads better: a new entry's date says "today".

## Type

- A popover's or sheet's title is its largest text. Values and section headings inside it are smaller.

## Corners

Keep corners small: 8px (`rounded-lg`) for boxes such as popovers, sheets, cards, and banners, and 6px or less for controls such as buttons, inputs, and switches. Don't use pill shapes.

## Layout

- Center the main content.
- Overlays must not move the main content. A popover floats beside the content instead of pushing it aside.

## Show data where it belongs

- Prefer direct manipulation. If an illustration shows something, make the parts of the illustration the controls. Don't add a separate list of buttons for the same things.
- Show the current value on the illustration itself.
- Put details, forms, and history in a popover instead of inline on the page.
- On wide screens, a popover sits next to the element that opened it, points at it, and doesn't block the rest of the page. On phones, use a bottom sheet.

## States and values

- Show a missing value as "?".
- Use solid lines. Don't use dashed outlines to show a state; use color.
- Put a unit switch (such as cm/in) next to the values it changes. Switching units converts every value already shown.

## Illustrations

- An illustration of an object must look like that object. For example, draw body weight as a weight, not as a generic box.
- Write values directly on the illustration, without a panel behind them.
