"use client";

import { AnimatePresence, motion } from "motion/react";

interface YearDigitsProps {
  year: string;
  /** +1 when moving forward through the story, -1 when going back; sets which way the digits roll. */
  dir?: number;
  className?: string;
}

const roll = {
  enter: (dir: number) => ({ y: `${dir * 100}%`, opacity: 0 }),
  center: { y: "0%", opacity: 1 },
  exit: (dir: number) => ({ y: `${dir * -100}%`, opacity: 0 }),
};

/**
 * A year where each digit rolls on its own: only the digits that differ move (2026 → 2025 moves just the
 * last one), the rest stay perfectly still. Each digit slot is a mask, so a digit rolls out of and into
 * its own line instead of sliding across the page.
 */
export function YearDigits({ year, dir = 1, className }: YearDigitsProps) {
  return (
    <span role="img" aria-label={year} className={`inline-flex ${className ?? ""}`}>
      {year.split("").map((digit, slot) => (
        <span key={slot} aria-hidden className="relative inline-block overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.span
              key={digit}
              custom={dir}
              variants={roll}
              initial="enter"
              animate="center"
              exit="exit"
              className="inline-block"
              transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
