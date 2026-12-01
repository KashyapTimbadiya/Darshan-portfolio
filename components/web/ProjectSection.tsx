"use client";

import { HoverLetters } from "@/components/fx/HoverLetters";
import { motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { getLenis } from "@/lib/lenis-instance";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import type { WebProject } from "@/lib/web-work";
import { ProjectCards } from "./ProjectCards";
import { ProjectStack } from "./ProjectStack";
import { ScreenPlayer } from "./ScreenPlayer";
import { Showroom } from "./Showroom";
import { laptopGeometry } from "./showroom-math";

const UNKNOWN = "0x0"; // on the server the screen's size is not known, so neither layout is drawn yet
const RETURN_DELAY_MS = 80; // the smooth scroller needs a moment to start again after the player closes
const PHONE_BELOW = 768; // px wide
const STACK_MIN_HEIGHT = 560; // a phone on its side is too short to hold a whole card

function subscribeToResize(onChange: () => void): () => void {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const readViewport = (): string => `${document.documentElement.clientWidth}x${document.documentElement.clientHeight}`;

/** The projects: stacked layers on phones, the laptop showroom where it fits, plain cards otherwise, and the full-screen player. */
export function ProjectSection({ projects, anchor }: { projects: readonly WebProject[]; anchor: RefObject<HTMLElement | null> }) {
  const reduced = usePrefersReducedMotion();
  const [width, height] = useSyncExternalStore(subscribeToResize, readViewport, () => UNKNOWN).split("x").map(Number);
  const stacked = !reduced && width < PHONE_BELOW && height >= STACK_MIN_HEIGHT;
  const geometry = reduced || stacked ? null : laptopGeometry(width, height);
  const [watching, setWatching] = useState<number | null>(null);
  const goTo = useRef<(index: number) => void>(() => {});
  const openedAt = useRef(""); // the screen size when the player was opened
  const timer = useRef<number | undefined>(undefined);

  // a page that is only hidden keeps its state: come back to it with the player shut
  useLayoutEffect(() => () => setWatching(null), []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const bringToFront = useCallback((fn: (index: number) => void) => { goTo.current = fn; }, []);
  const open = (index: number) => { openedAt.current = `${width}x${height}`; setWatching(index); };

  /** Leaves the page showing the project the visitor was last watching. */
  const close = (last: number) => {
    const opened = watching;
    setWatching(null);
    // turning or resizing the screen while watching moves everything on the page, even for the same project
    const resized = openedAt.current !== `${width}x${height}`;
    if (opened === null || (last === opened && !resized)) return;
    timer.current = window.setTimeout(() => {
      const section = anchor.current;
      if (!section?.getClientRects().length) return;
      getLenis()?.resize();
      goTo.current(last);
      section.querySelectorAll<HTMLElement>(geometry ? 'nav[aria-label="Projects"] button' : "article > button")[last]?.focus({ preventScroll: true });
    }, RETURN_DELAY_MS);
  };

  return (
    <section ref={anchor} aria-labelledby="wd-work-title">
      <motion.div className="wd-wide pt-6 text-center" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
        <h2 id="wd-work-title" className="text-[clamp(2.2rem,5vw,4.4rem)] font-bold tracking-[-0.03em]"><HoverLetters text="Selected builds" /></h2>
        <p className="mx-auto mt-2 max-w-md text-[var(--muted)]">{geometry ? "Keep scrolling to switch sites. Click the screen to watch one full size." : stacked ? "Scroll to flip through them. Tap a screen to watch it full size." : "Open any screen to watch it full size."}</p>
      </motion.div>
      {width === 0 ? <div className="min-h-[100svh]" />
        : stacked ? <ProjectStack projects={projects} onOpen={open} bringToFront={bringToFront} />
        : geometry ? <Showroom projects={projects} geometry={geometry} paused={watching !== null} onOpen={open} bringToFront={bringToFront} />
        : <ProjectCards projects={projects} onOpen={open} bringToFront={bringToFront} />}
      {watching !== null && <ScreenPlayer projects={projects} start={watching} onClose={close} />}
    </section>
  );
}
