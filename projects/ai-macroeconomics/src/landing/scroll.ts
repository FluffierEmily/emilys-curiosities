// Scroll-driven state for the page: reading progress per section, the active walkthrough step,
// and the scale-in reveal for cards.
import { useEffect, useState } from 'react';
import { prefersReducedMotion } from './page';

export type Progress = {
  /** Whole-page progress, 0–1. */
  progress: number;
  /** Where each section starts along the page, 0–1 (for checkpoint ticks). */
  starts: number[];
  /** How much of each section has been read, 0–1. */
  fills: number[];
  /** Index of the section being read. */
  active: number;
  /** Index of the walkthrough step being read, or -1 before the first. */
  step: number;
};

/** Element id of a step's card, so the pager can jump to it. */
export const stepId = (n: number) => `lp-step-${n + 1}`;
/** Selector for the step cards, for the progress tracker. */
export const STEP_SELECTOR = '[data-step]';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const near = (a: number, b: number) => Math.abs(a - b) < 0.001;

/** Tracks the sections (by element id) and the walkthrough steps (by selector) as the page scrolls. */
export function useReadingProgress(ids: readonly string[], stepSelector: string): Progress {
  const [p, setP] = useState<Progress>({ progress: 0, starts: ids.map(() => 0), fills: ids.map(() => 0), active: 0, step: -1 });
  const key = ids.join(',');

  useEffect(() => {
    const list = key.split(',');
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const vh = window.innerHeight;
        const max = Math.max(1, document.documentElement.scrollHeight - vh);
        const progress = clamp(y / max);
        const atEnd = progress > 0.995;
        // A section counts as being read once it crosses 40% of the way down the screen.
        const anchor = y + vh * 0.4;
        const boxes = list.map((id) => {
          const r = document.getElementById(id)?.getBoundingClientRect();
          return r ? { top: r.top + y, bottom: r.bottom + y } : { top: 0, bottom: 1 };
        });
        const starts = boxes.map((b) => clamp(b.top / max));
        const fills = boxes.map((b) => (atEnd ? 1 : clamp((anchor - b.top) / Math.max(1, b.bottom - b.top - vh * 0.4))));
        let active = 0;
        boxes.forEach((b, i) => {
          if (anchor >= b.top) active = i;
        });
        let step = -1;
        document.querySelectorAll(stepSelector).forEach((el, i) => {
          if (el.getBoundingClientRect().top < vh * 0.55) step = i;
        });
        setP((old) =>
          old.active === active && old.step === step && near(old.progress, progress) && old.fills.every((f, i) => near(f, fills[i])) && old.starts.every((s, i) => near(s, starts[i]))
            ? old
            : { progress, starts, fills, active, step },
        );
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    ro?.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      ro?.disconnect();
    };
  }, [key, stepSelector]);

  return p;
}

/**
 * Every [data-reveal] element below the fold waits (data-reveal="wait") until it scrolls in (data-reveal="in").
 * Anything already on screen stays as it is, and content stays visible if the observer never runs.
 */
export function useReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return;
    const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]')].filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.reveal = 'in';
            io.unobserve(e.target);
          }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    for (const el of els) {
      el.dataset.reveal = 'wait';
      io.observe(el);
    }
    return () => {
      io.disconnect();
      for (const el of els) el.dataset.reveal = '';
    };
  }, []);
}
