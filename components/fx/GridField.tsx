"use client";

import { useEffect, useRef } from "react";

/**
 * A background grid that lights up around the mouse. Put it inside a positioned element with its own
 * stacking order (`relative isolate`); it sits behind that element's content. On touch screens the light
 * simply rests near the top.
 */
export function GridField({ className = "" }: { className?: string }) {
  const field = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = field.current;
    if (!element || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0, x = 0, y = 0;
    const paint = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return; // off screen: nothing to light
      element.style.setProperty("--mx", `${x - box.left}px`);
      element.style.setProperty("--my", `${y - box.top}px`);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const onMove = (e: PointerEvent) => { x = e.clientX; y = e.clientY; queue(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", queue, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", onMove); window.removeEventListener("scroll", queue); };
  }, []);

  return (
    <div ref={field} aria-hidden className={`grid-field ${className}`}>
      <span className="grid-field-base" />
      <span className="grid-field-lit" />
    </div>
  );
}
