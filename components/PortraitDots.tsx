"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useIntroRevealed } from "@/lib/intro-store";
import { startPortraitDots } from "@/lib/portrait-dots";
import { PortraitReveal } from "./PortraitReveal";

const HANDOFF_MS = 160; // keep in step with HANDOFF_MS in lib/portrait-dots.ts

interface PortraitDotsProps {
  src: string;
  alt: string;
}

const subscribeNever = () => () => {};

/**
 * Dots fly in from every edge of the page each time the portrait scrolls into view. As each dot lands it
 * melts into the real photo at that exact spot, so the solid photo builds up as the dots arrive — there is
 * no waiting for the last dot. Hovering the finished photo shows its real colours for ~2s.
 * The animation itself lives in lib/portrait-dots.ts.
 */
export function PortraitDots({ src, alt }: PortraitDotsProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  const [solid, setSolid] = useState(false); // true once the photo is complete: the live photo takes over
  const [failed, setFailed] = useState(false); // if the animation can't run, just show the photo
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false); // portal only after hydration

  const revealed = useIntroRevealed(); // the dots fly in as the intro film uncovers the page

  useEffect(() => {
    if (!revealed) return;
    const host = wrap.current, canvas = layer.current;
    if (!host || !canvas) return;
    return startPortraitDots({ host, canvas, src, onSolid: setSolid, onFailed: () => setFailed(true) });
  }, [src, mounted, revealed]);

  return (
    <>
      <div ref={wrap} role="img" aria-label={alt} className="absolute inset-0 touch-pan-y">
        {/* The live photo (black & white, colour on hover). It takes over once the canvas photo is complete. */}
        <div className="absolute inset-0 transition-opacity ease-out" style={{ opacity: solid || failed ? 1 : 0, transitionDuration: `${HANDOFF_MS}ms` }}>
          <PortraitReveal src={src} alt={alt} />
        </div>
      </div>
      {/* Full-screen layer (in <body>, so no transformed parent can clip it) lets the dots arrive from every edge of the page. */}
      {mounted && createPortal(<canvas ref={layer} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40" />, document.body)}
    </>
  );
}
