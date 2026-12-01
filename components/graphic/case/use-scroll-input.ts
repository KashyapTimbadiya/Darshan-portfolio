import { useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useEffect } from "react";

const LINE_PX = 16; // some browsers report the wheel in lines rather than pixels

/**
 * Everything the visitor scrolls, in pixels, for driving the wall. The page's scroll position alone is not
 * enough: at the very top, scrolling up cannot move the page, so that push is read from the wheel (or finger)
 * itself and added on. Only the part the page could not use is counted, so nothing is counted twice.
 */
export function useScrollInput(scrollY: MotionValue<number>): MotionValue<number> {
  const beyondTop = useMotionValue(0); // only ever goes down: the pushes upward that went past the top

  useEffect(() => {
    const pushUp = (pixels: number) => {
      const unused = pixels - Math.max(0, window.scrollY);
      if (unused > 0) beyondTop.set(beyondTop.get() - unused);
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY >= 0 || e.ctrlKey) return; // ctrl + wheel is zooming
      const unit = e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? window.innerHeight : 1;
      pushUp(-e.deltaY * unit);
    };
    let fingerY: number | null = null;
    const onTouchStart = (e: TouchEvent) => { fingerY = e.touches.length === 1 ? e.touches[0].clientY : null; };
    const onTouchMove = (e: TouchEvent) => {
      if (fingerY === null || e.touches.length !== 1) return;
      const moved = e.touches[0].clientY - fingerY;
      fingerY = e.touches[0].clientY;
      if (moved > 0) pushUp(moved); // a finger moving down is a scroll up
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [beyondTop]);

  return useTransform(() => scrollY.get() + beyondTop.get());
}
