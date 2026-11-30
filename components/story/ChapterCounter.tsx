import { motion, useTransform, type MotionValue } from "motion/react";

interface ChapterCounterProps {
  readonly idx: number;
  readonly count: number;
  /** Scroll progress through the story, 0..1. */
  readonly progress: MotionValue<number>;
}

const pad = (n: number): string => String(n).padStart(2, "0");

/** "04 / 05" with a clock that winds backwards and a line that fills as you scroll back through the story. */
export function ChapterCounter({ idx, count, progress }: ChapterCounterProps) {
  const wind = useTransform(progress, [0, 1], [0, -360]);
  return (
    <div className="mt-[18px] flex items-center text-sm">
      <motion.svg aria-hidden style={{ rotate: wind }} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--muted)]">
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l4 2" />
      </motion.svg>
      <span className="sr-only">{`Chapter ${idx + 1} of ${count}`}</span>
      <b aria-hidden className="ml-2.5 tabular-nums">{pad(idx + 1)}</b>
      <span aria-hidden className="ml-2.5 tabular-nums text-[var(--muted)]">/ {pad(count)}</span>
      <span aria-hidden className="relative ml-[19px] h-[2px] w-[170px] bg-[var(--line)]">
        <motion.span className="absolute inset-0 origin-left bg-[var(--fg)]" style={{ scaleX: progress }} />
      </span>
    </div>
  );
}
