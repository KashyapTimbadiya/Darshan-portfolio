"use client";

import { useEffect, useRef } from "react";

const FOLLOW = 0.2; // how much of the remaining distance the ring covers each frame
const TARGETS = "a, button, [role='slider'], input, textarea, label";

/** A lavender ring that trails the mouse and opens up over anything clickable. The normal pointer stays. */
export function CursorRing() {
  const ring = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ring.current;
    if (!element || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0, x = 0, y = 0, cx = 0, cy = 0, seen = false;
    const follow = () => {
      cx += (x - cx) * FOLLOW; cy += (y - cy) * FOLLOW;
      element.style.translate = `${cx}px ${cy}px`;
      frame = Math.hypot(x - cx, y - cy) > 0.3 ? requestAnimationFrame(follow) : 0; // rests when caught up
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; cx = x; cy = y; }
      element.dataset.shown = "";
      element.toggleAttribute("data-over", e.target instanceof Element && !!e.target.closest(TARGETS));
      if (!frame) frame = requestAnimationFrame(follow);
    };
    const onLeave = () => { delete element.dataset.shown; };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", onMove); document.documentElement.removeEventListener("pointerleave", onLeave); };
  }, []);

  return <span ref={ring} aria-hidden className="cursor-ring" />;
}
