"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { getLenis } from "@/lib/lenis-instance";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import type { Reel } from "@/lib/video-work";
import { ReelRing } from "./ReelRing";
import { ReelRow } from "./ReelRow";
import { ReelViewer } from "./ReelViewer";
import { ringGeometry } from "./ring-math";

const UNKNOWN = "0x0"; // on the server the screen's size is not known, so neither layout is drawn yet
const RETURN_DELAY_MS = 80; // the smooth scroller needs a moment to start again after the viewer closes

function subscribeToResize(onChange: () => void): () => void {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
// one string, so React only re-renders when a number changes. The root's height ignores a phone's moving bars less than innerHeight does.
const readViewport = (): string => `${document.documentElement.clientWidth}x${document.documentElement.clientHeight}`;

/** The reels: a turning ring where it fits, a swipeable row where it does not, and the full-screen viewer. */
export function ReelSection({ reels }: { reels: readonly Reel[] }) {
  const reduced = usePrefersReducedMotion();
  const [width, height] = useSyncExternalStore(subscribeToResize, readViewport, () => UNKNOWN).split("x").map(Number);
  const geometry = reduced ? null : ringGeometry(width, height, reels.length);
  const [viewing, setViewing] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const goTo = useRef<(index: number) => void>(() => {});
  const openedAsRing = useRef(false);
  const returnTimer = useRef<number | undefined>(undefined);

  // a page that is only hidden keeps its state: come back to it with the viewer shut
  useLayoutEffect(() => () => setViewing(null), []);
  useEffect(() => () => window.clearTimeout(returnTimer.current), []);

  const bringToFront = useCallback((fn: (index: number) => void) => { goTo.current = fn; }, []);

  const open = (index: number) => { openedAsRing.current = geometry !== null; setViewing(index); };

  /** Leaves the page showing the reel the visitor was last watching. */
  const close = (last: number) => {
    const opened = viewing;
    setViewing(null);
    // turning a phone while watching can swap ring for row, which also moves everything on the page
    const swapped = openedAsRing.current !== (geometry !== null);
    if (opened === null || (last === opened && !swapped)) return;
    returnTimer.current = window.setTimeout(() => {
      const section = wrap.current;
      if (!section?.getClientRects().length) return;
      if (swapped) {
        getLenis()?.resize();
        section.scrollIntoView({ block: "start", behavior: "instant" });
        section.querySelectorAll<HTMLElement>('nav[aria-label="Reel timeline"] button')[last]?.focus({ preventScroll: true });
      }
      goTo.current(last);
    }, RETURN_DELAY_MS);
  };

  if (reels.length === 0) return null;
  return (
    <section ref={wrap} aria-labelledby="ve-reels-title">
      <h2 id="ve-reels-title" className="sr-only">The reels</h2>
      {width === 0 ? <div className="ve-room min-h-[100svh]" />
        : geometry ? <ReelRing reels={reels} geometry={geometry} paused={viewing !== null} onOpen={open} bringToFront={bringToFront} />
        : <ReelRow reels={reels} autoplay={!reduced} paused={viewing !== null} onOpen={open} bringToFront={bringToFront} />}
      {viewing !== null && <ReelViewer reels={reels} start={viewing} onClose={close} />}
    </section>
  );
}
