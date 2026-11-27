import { useRef } from "react";

/** Finger swipe left/right (like the original app's banners). A swipe also cancels the tap so the banner link doesn't open. */
export function useSwipe(onNext: () => void, onPrev: () => void, min = 35) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  return {
    onTouchStart: (e: React.TouchEvent) => { if ((e.target as Element).closest?.(".tb-chips, .no-scrollbar, [data-noswipe]")) { start.current = null; return; } const t = e.touches[0]!; start.current = { x: t.clientX, y: t.clientY }; swiped.current = false; },
    onTouchEnd: (e: React.TouchEvent) => {
      const s = start.current; start.current = null; if (!s) return;
      const t = e.changedTouches[0]!; const dx = t.clientX - s.x;
      if (Math.abs(dx) < min || Math.abs(dx) < Math.abs(t.clientY - s.y)) return;
      swiped.current = true; if (dx < 0) onNext(); else onPrev();
    },
    onClickCapture: (e: React.MouseEvent) => { if (swiped.current) { e.preventDefault(); e.stopPropagation(); swiped.current = false; } },
  };
}
