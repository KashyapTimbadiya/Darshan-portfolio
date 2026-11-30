"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type KeyboardEvent, type RefObject } from "react";
import { STORY } from "@/lib/data";
import { scrollToChapter } from "@/lib/story-scroll";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { ChapterSheet } from "./ChapterSheet";
import { PAPER, PEEK_ROOM, SHEET_RADIUS } from "./constants";
import { REST_SHADOW, fadeVariants, peelVariants } from "./peel-variants";
import { UnderSheets } from "./UnderSheets";

interface ChapterStackProps {
  /** Active chapter. Comes only from page scroll; this component never owns it. */
  readonly idx: number;
  readonly sectionRef: RefObject<HTMLElement | null>;
}

const COUNT = STORY.length;
const EDGE = "absolute inset-y-0 z-10 flex w-11 items-center text-[#101010] opacity-40 transition-opacity group-hover:opacity-80 hover:!opacity-100 focus-visible:!opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#101010] aria-disabled:pointer-events-none aria-disabled:opacity-0 [touch-action:manipulation]";

/**
 * A small pile of paper sheets, one per chapter. The top sheet is the chapter you are on. Clicking the
 * sheet or its edges, or using the arrow keys, only scrolls the page; the pile then follows the scroll
 * position like it always does, so scrolling and clicking can never disagree.
 */
export function ChapterStack({ idx, sectionRef }: ChapterStackProps) {
  const reduced = usePrefersReducedMotion();
  const [prev, setPrev] = useState(idx);
  const [dir, setDir] = useState(1);
  if (idx !== prev) { setPrev(idx); setDir(idx > prev ? 1 : -1); } // derive direction while rendering

  const go = (i: number) => {
    const section = sectionRef.current;
    if (section && i >= 0 && i < COUNT) scrollToChapter(i, COUNT, section, reduced);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const target: Record<string, number> = { ArrowLeft: idx - 1, ArrowRight: idx + 1, Home: 0, End: COUNT - 1 };
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !(e.key in target)) return;
    e.preventDefault();
    go(target[e.key]);
  };

  const entry = STORY[idx];
  const last = idx === COUNT - 1;
  const variants = reduced ? fadeVariants : peelVariants;

  return (
    <div role="group" aria-label="Story chapters" onKeyDown={onKeyDown} className="group relative mt-5 w-full max-w-[270px] sm:max-w-[340px] -rotate-[1.2deg]" style={{ paddingBottom: PEEK_ROOM }}>
      <p className="sr-only" aria-live="polite">{`Chapter ${idx + 1} of ${COUNT}: ${entry.title}, ${entry.org}`}</p>
      <div className="relative h-24 sm:h-28">
        <UnderSheets remaining={COUNT - 1 - idx} reduced={reduced} />
        {/* hovering (mouse only) lifts the top sheet a few px, tips it a touch and deepens its shadow */}
        <div className="absolute inset-0 transition-[translate,rotate] duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-[0.5deg] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:rotate-0 [perspective:1100px]">
          <div aria-hidden className="absolute inset-0 opacity-0 shadow-[0_22px_34px_rgba(0,0,0,.15)] transition-opacity duration-300 group-hover:opacity-100" style={{ borderRadius: SHEET_RADIUS }} />
          <AnimatePresence initial={false} custom={dir} mode={reduced ? "popLayout" : "sync"}>
            <motion.div
              key={idx}
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0 border-b border-[#d6d2c8]"
              style={{ borderRadius: SHEET_RADIUS, background: PAPER, transformOrigin: "0% 0%", boxShadow: REST_SHADOW }}
            >
              <ChapterSheet entry={entry} index={idx} count={COUNT} reduced={reduced} />
            </motion.div>
          </AnimatePresence>
        </div>
        {/* tap the sheet for the next chapter; the edges step back and forward */}
        <button type="button" tabIndex={-1} aria-hidden onClick={() => go(idx + 1)} className="absolute inset-0 z-[5] cursor-pointer rounded-[inherit] [touch-action:manipulation]" />
        <button type="button" aria-disabled={idx === 0} onClick={() => go(idx - 1)} aria-label={idx === 0 ? "No earlier chapter" : `Previous chapter: ${STORY[idx - 1].title}`} className={`${EDGE} left-0 justify-start pl-2`}><Chevron flip /></button>
        <button type="button" aria-disabled={last} onClick={() => go(idx + 1)} aria-label={last ? "No later chapter" : `Next chapter: ${STORY[idx + 1].title}`} className={`${EDGE} right-0 justify-end pr-2`}><Chevron /></button>
      </div>
    </div>
  );
}

function Chevron({ flip = false }: { flip?: boolean }) {
  return (
    <svg aria-hidden width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className={flip ? "-scale-x-100" : undefined}>
      <path d="M2 2l6 6-6 6" />
    </svg>
  );
}
