"use client";

import { playSound } from "@/lib/sound/engine";
import { useState } from "react";

const WORDS = ["Web", "Development"] as const;
const LIFT_EM = 0.14;
const FIRST_DELAY_S = 0.1;
const STAGGER_S = 0.035;

/**
 * The page title, letter by letter: each swings up into place, then they ripple under the pointer.
 *
 * The entrance is plain CSS on purpose. It starts as soon as the page is drawn, without waiting for any
 * script, and keeps running smoothly while the rest of the page is still busy loading. A letter can never be
 * left invisible: visible is its normal state, and hidden is only where the animation starts.
 */
export function SplitTitle() {
  const [hot, setHot] = useState<number | null>(null);
  const offsets = WORDS.map((_, w) => WORDS.slice(0, w).join("").length);
  return (
    <h1 className="font-extrabold uppercase leading-[0.9] tracking-[-0.045em]" style={{ fontSize: "clamp(2.7rem, 6.8vw, 7rem)" }} onPointerLeave={() => setHot(null)}>
      <span className="sr-only">Web Development</span>
      {WORDS.map((word, w) => (
        <span key={word} aria-hidden className="flex [perspective:700px]">
          {word.split("").map((letter, n) => {
            const i = offsets[w] + n;
            const lift = hot === null ? 0 : Math.exp(-((i - hot) ** 2) / 3);
            return (
              <span key={i} className="wd-letter inline-block origin-bottom" style={{ animationDelay: `${(FIRST_DELAY_S + i * STAGGER_S).toFixed(3)}s` }} onPointerEnter={(e) => { setHot(i); if (e.pointerType === "mouse") playSound("letter", { pitch: i % 6 }); }}>
                <span className="inline-block transition-[translate,color] duration-300 [transition-timing-function:cubic-bezier(.3,1.7,.5,1)]" style={{ translate: `0 ${(-lift * LIFT_EM).toFixed(3)}em`, color: lift > 0.6 ? "var(--wd-accent)" : "var(--fg)" }}>{letter}</span>
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
