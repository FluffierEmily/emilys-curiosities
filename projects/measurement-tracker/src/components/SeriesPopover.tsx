import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { seriesTitleId, type SeriesId } from '../data/parts';
import { SeriesPanel } from './SeriesPanel';

interface Props {
  series: SeriesId;
  onClose: () => void;
  /** The box the figure is drawn in. The popover lines up with the tapped part inside it. */
  figureRef: RefObject<HTMLElement | null>;
}

/**
 * The series panel in a card floating beside the figure, with an arrow pointing at the tapped part.
 * It doesn't block the page: tapping another part switches to it, and Escape or a click elsewhere closes it.
 */
export function SeriesPopover({ series, onClose, figureRef }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ top: number; arrow: number; maxHeight?: number }>({ top: 0, arrow: 40 });

  // Line the card up with the tapped part and keep it within the figure's height, scrolling inside if needed.
  useLayoutEffect(() => {
    const popover = ref.current;
    const column = figureRef.current;
    if (!popover || !column || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const part = column.querySelector(`[data-part="${series}"]`);
      if (!part) return;
      const columnBox = column.getBoundingClientRect();
      const partBox = part.getBoundingClientRect();
      const anchor = partBox.top + partBox.height / 2 - columnBox.top;
      const height = popover.offsetHeight;
      const top = Math.max(0, Math.min(anchor - 56, columnBox.height - height));
      setPlace({ top, arrow: Math.min(Math.max(anchor - top, 24), height - 24), maxHeight: columnBox.height });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(column);
    observer.observe(popover);
    return () => observer.disconnect();
  }, [series, figureRef]);

  // Move focus into the card so keyboard users land on what they just opened.
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, [series]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      // The figure handles its own taps (another part switches the popover), and the app header navigates.
      if (ref.current?.contains(target) || figureRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest('header')) return;
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, figureRef]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-labelledby={seriesTitleId(series)}
      tabIndex={-1}
      className="relative outline-none"
      style={{ marginTop: place.top }}
    >
      <span
        aria-hidden="true"
        className="absolute -left-[7px] z-10 size-3.5 -translate-y-1/2 rotate-45 border-b border-l border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
        style={{ top: place.arrow }}
      />
      <div
        style={{ maxHeight: place.maxHeight && `min(100dvh - 6rem, ${place.maxHeight}px)` }}
        className="max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white shadow-xl [scrollbar-width:thin] dark:border-slate-700 dark:bg-slate-900"
      >
        <SeriesPanel series={series} onClose={onClose} />
      </div>
    </div>
  );
}
