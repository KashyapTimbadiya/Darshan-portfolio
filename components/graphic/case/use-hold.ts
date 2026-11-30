import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

const HOLD_AFTER_MS = 220; // shorter than this is an ordinary click
const SLOP_PX = 10; // moving further than this before the hold starts means a swipe or drag, not a hold

/**
 * Press-and-hold, for a mouse or a finger. A quick click still reaches the card underneath; once the hold
 * has started, the click that follows the release is swallowed so nothing opens by accident.
 */
export function useHold(enabled: boolean) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swallowClick = useRef(false);

  const release = useCallback(() => {
    window.clearTimeout(timer.current);
    start.current = null;
    setHolding(false);
  }, []);

  // the button can come up anywhere, or the window can lose focus, so listen on the window
  useEffect(() => {
    const events = ["pointerup", "pointercancel", "blur"] as const;
    events.forEach((name) => window.addEventListener(name, release));
    return () => { events.forEach((name) => window.removeEventListener(name, release)); window.clearTimeout(timer.current); };
  }, [release]);

  return {
    holding: holding && enabled,
    handlers: {
      onPointerDown: (e: PointerEvent) => {
        swallowClick.current = false;
        if (!enabled || e.button !== 0) return;
        start.current = { x: e.clientX, y: e.clientY };
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => { swallowClick.current = true; setHolding(true); }, HOLD_AFTER_MS);
      },
      onPointerMove: (e: PointerEvent) => {
        const from = start.current;
        if (from && !holding && Math.hypot(e.clientX - from.x, e.clientY - from.y) > SLOP_PX) release();
      },
      onClickCapture: (e: MouseEvent) => {
        if (!swallowClick.current || e.detail === 0) return; // detail 0 is a keyboard "click"
        swallowClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      },
      onContextMenu: (e: MouseEvent) => { if (start.current || swallowClick.current) e.preventDefault(); }, // long-press menu on phones
    },
  };
}
