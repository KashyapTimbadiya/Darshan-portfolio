"use client";

import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { useIntroRevealed } from "@/lib/intro-store";

const PANELS = 6;
const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * The curtain that opens the Graphic Design page: the title rises letter by letter while a counter runs to
 * 100, then the curtain splits into strips that slide up and away. It waits for the site's intro film, plays
 * once each time the page is opened, and is skipped for anyone who prefers reduced motion.
 */
export function PageOpener({ title, label }: { title: string; label: string }) {
  const reduce = useReducedMotion();
  const revealed = useIntroRevealed();
  const [count, setCount] = useState(0);
  const [lifting, setLifting] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (reduce || !revealed) return;
    const run = animate(0, 100, { duration: 1.25, ease: [0.4, 0, 0.2, 1], delay: 0.25, onUpdate: (v) => setCount(Math.round(v)), onComplete: () => setLifting(true) });
    return () => run.stop();
  }, [reduce, revealed]);

  if (gone || reduce) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70]" style={{ pointerEvents: lifting ? "none" : "auto" }}>
      <div className="absolute inset-0 flex">
        {Array.from({ length: PANELS }, (_, i) => (
          <motion.span
            key={i}
            className="h-full flex-1 border-r border-[var(--line)] bg-[var(--bg)] last:border-r-0"
            initial={{ y: 0 }}
            animate={{ y: lifting ? "-101%" : 0 }}
            transition={{ duration: 0.85, delay: lifting ? i * 0.07 : 0, ease: EASE }}
            onAnimationComplete={() => { if (lifting && i === PANELS - 1) setGone(true); }}
          />
        ))}
      </div>
      <motion.div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" animate={{ opacity: lifting ? 0 : 1, y: lifting ? -40 : 0 }} transition={{ duration: 0.45, ease: "easeIn" }}>
        <p className="gd-mono text-[11px] text-[var(--gd-accent)]">{label}</p>
        <h1 className="mt-4 flex flex-wrap justify-center overflow-hidden font-extrabold uppercase leading-[0.95] tracking-[-0.04em]" style={{ fontSize: "clamp(2.6rem, 10vw, 8.5rem)" }}>
          {title.split("").map((letter, i) => (
            <span key={i} className="inline-block overflow-hidden py-[0.04em]">
              <motion.span className="inline-block" initial={{ y: "110%" }} animate={revealed ? { y: 0 } : undefined} transition={{ duration: 0.7, delay: 0.1 + i * 0.045, ease: [0.2, 0.8, 0.2, 1] }}>{letter === " " ? " " : letter}</motion.span>
            </span>
          ))}
        </h1>
        <div className="mt-8 w-[min(320px,70vw)]">
          <div className="h-px w-full bg-[var(--line)]"><span className="block h-px origin-left bg-[var(--gd-accent)]" style={{ transform: `scaleX(${count / 100})` }} /></div>
          <p className="gd-mono mt-3 flex justify-between text-[10.5px] text-[var(--muted)]"><span>Loading the work</span><span className="tabular-nums text-[var(--fg)]">{String(count).padStart(3, "0")}</span></p>
        </div>
      </motion.div>
    </div>
  );
}
