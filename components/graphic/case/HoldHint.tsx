import { motion, type MotionValue } from "motion/react";

/** The little tag that travels with the mouse over the wall, saying what a press will do. */
export function HoldHint({ x, y, shown, holding }: { x: MotionValue<number>; y: MotionValue<number>; shown: boolean; holding: boolean }) {
  return (
    <motion.span aria-hidden className="gd-mono pointer-events-none absolute left-0 top-0 z-20 flex items-center gap-2 whitespace-nowrap bg-[var(--fg)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--bg)] shadow-lg" style={{ x, y, opacity: shown ? 1 : 0 }}>
      <i className="h-1.5 w-1.5 bg-[var(--gd-accent)]" />
      {holding ? "Release" : "Hold"}
    </motion.span>
  );
}
