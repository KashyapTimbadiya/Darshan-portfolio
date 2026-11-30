import { useEffect, useState, type RefObject } from "react";

/** True while at least `amount` of the element is in the window. */
export function useOnScreen(ref: RefObject<Element | null>, amount = 0.25): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    // several changes can arrive together; only the newest is true now
    const observer = new IntersectionObserver((entries) => { const entry = entries[entries.length - 1]; setSeen(entry.isIntersecting && entry.intersectionRatio >= amount - 0.01); }, { threshold: [0, amount] });
    observer.observe(ref.current);
    return () => { observer.disconnect(); setSeen(false); }; // a hidden page sees nothing
  }, [ref, amount]);
  return seen;
}
