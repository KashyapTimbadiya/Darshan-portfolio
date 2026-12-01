"use client";

import { animate } from "motion/react";
import { useEffect, useRef, type RefObject } from "react";

const SECONDS = 1.35;
const EASE = [0.76, 0, 0.18, 1] as const;
const SEED = 8; // px: the box's size as it appears
const OVERSHOOT = 28; // px past the screen edges, so the frame and its handles leave the screen
const HANDLES = ["left-0 top-0", "left-1/2 top-0", "left-full top-0", "left-0 top-1/2", "left-full top-1/2", "left-0 top-full", "left-1/2 top-full", "left-full top-full"] as const;

/** The whole screen with a rectangular hole in the middle, as a clip-path. */
function holePath(left: number, top: number, right: number, bottom: number): string {
  const l = `${left}px`, t = `${top}px`, r = `${right}px`, b = `${bottom}px`;
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l} ${t}, ${l} ${b}, ${r} ${b}, ${r} ${t}, ${l} ${t})`;
}

/**
 * The handover from film to website: a design tool's selection box, with its handles and size readout, grows
 * from the centre of the screen and the website is what shows through it.
 */
export function SelectionReveal({ cover, onDone }: { cover: RefObject<HTMLElement | null>; onDone: () => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = frame.current, film = cover.current;
    if (!box || !film) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (p: number) => {
      const vw = window.innerWidth, vh = window.innerHeight;
      if (reduced) { film.style.opacity = String(1 - p); box.style.display = "none"; return; }
      const w = SEED + (vw + OVERSHOOT * 2 - SEED) * p, h = SEED + (vh + OVERSHOOT * 2 - SEED) * p;
      const left = (vw - w) / 2, top = (vh - h) / 2;
      film.style.clipPath = holePath(left, top, left + w, top + h);
      Object.assign(box.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px`, opacity: "1" });
      if (readout.current) readout.current.textContent = `${Math.round(Math.min(w, vw))} × ${Math.round(Math.min(h, vh))}`;
    };
    const run = animate(0, 1, { duration: reduced ? 0.4 : SECONDS, ease: reduced ? "linear" : EASE, onUpdate: draw, onComplete: onDone });
    return () => run.stop();
  }, [cover, onDone]);

  return (
    <div ref={frame} aria-hidden className="intro-frame">
      {HANDLES.map((spot) => <i key={spot} className={`intro-handle ${spot}`} />)}
      <span ref={readout} className="intro-readout" />
    </div>
  );
}
