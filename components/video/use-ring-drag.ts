import { useRef, type MouseEvent, type PointerEvent } from "react";

const SLOP = 6; // px a pointer may wander and still count as a click

interface RingDragOptions {
  /** The page scroll now. */
  readonly getTop: () => number;
  /** Scrolls the page at once. */
  readonly dragTo: (top: number) => void;
  /** Page pixels per sideways pixel dragged. */
  readonly ratio: () => number;
  /** Called on release, with the way the ring was pushed: 1 onward, -1 back. */
  readonly settle: (direction: 1 | -1) => void;
}

/**
 * Dragging sideways turns the ring by scrolling the page, so the scroll position stays the only thing that
 * says where the ring is. Vertical swipes are left to the browser.
 */
export function useRingDrag({ getTop, dragTo, ratio, settle }: RingDragOptions) {
  const drag = useRef<{ id: number; x: number; y: number; top: number; moved: number; active: boolean } | null>(null);
  const swallowClick = useRef(false);

  const onPointerDown = (e: PointerEvent) => {
    swallowClick.current = false;
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, top: getTop(), moved: 0, active: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const state = drag.current;
    if (!state || state.id !== e.pointerId) return;
    if (e.pointerType === "mouse" && e.buttons === 0) { drag.current = null; return; } // released elsewhere
    const dx = e.clientX - state.x;
    if (!state.active) {
      if (Math.abs(dx) < SLOP || Math.abs(dx) < Math.abs(e.clientY - state.y)) return;
      state.active = true;
      swallowClick.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    state.moved = dx;
    dragTo(state.top - dx * ratio());
  };
  const end = () => {
    const state = drag.current;
    drag.current = null;
    if (!state?.active) return;
    settle(state.moved < 0 ? 1 : -1);
    // the click that ends a drag, if the browser sends one, arrives before this runs; never swallow a later one
    window.setTimeout(() => { swallowClick.current = false; }, 0);
  };
  const onClickCapture = (e: MouseEvent) => {
    if (!swallowClick.current || e.detail === 0) return; // detail 0 is the keyboard
    swallowClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  return { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end, onClickCapture };
}
