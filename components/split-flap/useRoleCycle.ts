"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useIntroRevealed } from "@/lib/intro-store";

interface Options {
  count: number; // how many roles
  holdMs: number; // time each role stays on screen
  reduced: boolean; // reduced motion: swap roles without any flip
  onFinish?: () => void; // called each time a flip has landed (e.g. to play a settle motion)
}

/**
 * Timing and pause logic for a role display that changes every few seconds: hold, flip, repeat.
 * Pausing (mouse over, the pause button, or a tap on touch screens) only stops the NEXT flip from
 * starting; one already under way always finishes. Keyboard users pause with the button.
 */
export function useRoleCycle({ count, holdMs, reduced, onFinish }: Options) {
  const [index, setIndex] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false); // paused on purpose
  const waiting = !useIntroRevealed(); // starts on the first role once the page is uncovered
  const paused = hovered || held || waiting;

  const onFinishRef = useRef(onFinish);
  useEffect(() => { onFinishRef.current = onFinish; });

  useEffect(() => {
    // If reduced motion is switched on mid-flip the flap disappears, so a flip in progress must not block the swap.
    if (paused || (flipping && !reduced)) return;
    const id = window.setTimeout(() => {
      if (reduced) {
        setFlipping(false);
        setIndex((v) => (v + 1) % count);
      } else {
        setFlipping(true);
      }
    }, holdMs);
    return () => window.clearTimeout(id);
  }, [paused, flipping, reduced, index, count, holdMs]);

  /** `from` is the role that was flipped away. Ignored if the display has already moved on, so a repeated callback can't skip a role. */
  const finishFlip = useCallback((from: number) => {
    setIndex((v) => (v === from ? (v + 1) % count : v));
    setFlipping(false);
    onFinishRef.current?.();
  }, [count]);

  const bind = {
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setHovered(true); },
    onPointerLeave: () => setHovered(false),
    onPointerUp: (e: React.PointerEvent) => {
      // touch has no hover: a tap on the card pauses it, another tap resumes
      if (e.pointerType === "touch" && !(e.target as HTMLElement).closest("button")) setHeld((v) => !v);
    },
  };

  return { index, next: (index + 1) % count, flipping, finishFlip, held, toggleHeld: () => setHeld((v) => !v), bind };
}
