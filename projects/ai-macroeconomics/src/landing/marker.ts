// The hit area shared by the two inline reference markers: the green citation bubble and the indigo calculation box.

/**
 * The invisible pad around a marker: a ::before, so the marker's drawn size, the text layout and the line height do
 * not change. It reaches 4px sideways and 6px (HIT_PAD_Y) up and down, which makes a 1.2rem marker at least
 * 27 × 31 px to click (WCAG 2.2 asks for 24 × 24). Sideways it stays inside the gap before the marker, so it never
 * covers the marker written just before it, and that marker keeps at least 25px.
 */
export const HIT_PAD = "before:absolute before:-inset-x-1 before:-inset-y-1.5 before:content-['']";
export const HIT_PAD_Y = 6;

/**
 * The inline wrapper that raises a marker like a superscript. Give it `data-marker`: a marker written straight after
 * another one, with no space between, sits 6px after it instead of 2px, so the pad stays clear of the one before.
 */
export const MARKER_WRAP = 'relative -top-[0.45em] ml-0.5 inline-block align-baseline leading-none [[data-marker]+&]:ml-1.5';
