import { useAnimationFrame, useMotionValue, useSpring, type MotionValue } from "motion/react";
import { useRef } from "react";

const DRIFT_PX_PER_S = 45; // the resting speed of both rows
const SCROLL_MATCH = 1; // while scrolling, each row also travels as many pixels as the page does
const SMOOTHING = { stiffness: 420, damping: 46, mass: 0.35, restDelta: 0.3 } as const;

/**
 * How far the moving rows have travelled, in pixels. It only ever grows: scrolling in either direction
 * hurries the rows along their own way. Both rows read this one number, so their speeds are always equal.
 */
export function useRowsDrive(scrollY: MotionValue<number>, stopped: boolean): MotionValue<number> {
  const travelled = useMotionValue(0);
  const smooth = useSpring(scrollY, SMOOTHING);
  const last = useRef<number | null>(null);

  useAnimationFrame((_, delta) => {
    const now = smooth.get();
    const scrolled = last.current === null ? 0 : Math.abs(now - last.current);
    last.current = now; // kept up to date even while stopped, so nothing jumps afterwards
    if (stopped) return;
    travelled.set(travelled.get() + (DRIFT_PX_PER_S * Math.min(delta, 64)) / 1000 + scrolled * SCROLL_MATCH);
  });

  return travelled;
}
