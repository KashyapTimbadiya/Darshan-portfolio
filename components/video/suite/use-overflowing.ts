import { useEffect, useState, type RefObject } from "react";

/**
 * True while a box holds more than it shows, so it has something of its own to scroll.
 *
 * Only then may it take the mouse wheel from the smooth page scroller (`data-lenis-prevent`). A box marked that
 * way with nothing to scroll hands the wheel to the browser, which moves the page underneath the smooth scroller,
 * and the two fight: the page jumps back up.
 */
export function useOverflowing(ref: RefObject<HTMLElement | null>, contentKey: unknown): boolean {
  const [over, setOver] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOver(el.scrollHeight > el.clientHeight + 1);
    const observer = new ResizeObserver(check);
    observer.observe(el);
    Array.from(el.children).forEach((child) => observer.observe(child));
    check();
    return () => observer.disconnect();
  }, [ref, contentKey]);
  return over;
}

/** The props that let an overflowing box scroll on its own, and nothing for one that does not. */
export const ownScroll = (over: boolean) => (over ? { "data-lenis-prevent": "", style: { overscrollBehavior: "contain" as const } } : {});
