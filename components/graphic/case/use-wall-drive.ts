import { useAnimationFrame, useMotionValue, useSpring, type MotionValue } from "motion/react";
import { useRef } from "react";

const DRIFT = 0.18; // cards per second when nothing else is happening (one card in about 5.5s)
const RUSH = 7; // cards per second, left to right, while the wall is being held
const RUSH_EASE = 5; // how quickly it gets up to that speed and back down
const SCROLL_MATCH = 1; // 1 = the wall travels exactly as many pixels as the page is scrolled
const IDLE_PX_PER_S = 8; // slower than this counts as not scrolling
// only takes the steps out of a mouse wheel; stiff enough that the wall keeps pace with the scroll
const SMOOTHING = { stiffness: 420, damping: 46, mass: 0.35, restDelta: 0.3 } as const;

interface DriveOptions {
  readonly scrollY: MotionValue<number>;
  /** Distance between two neighbouring cards on screen, in pixels. */
  readonly cardSpacing: () => number;
  readonly stopped: boolean;
  readonly held: boolean;
}

/**
 * The wall's position, counted in cards; a rising position moves the cards from right to left.
 * - Left alone, it drifts slowly from right to left, endlessly; a pointer resting on it does not stop it.
 * - While it is held it rushes from left to right.
 * - While you scroll it follows the page at the same speed: scrolling down carries it right to left,
 *   scrolling up carries it left to right. The drift waits, so it never works against you.
 */
export function useWallDrive({ scrollY, cardSpacing, stopped, held }: DriveOptions): MotionValue<number> {
  const position = useMotionValue(0);
  const smooth = useSpring(scrollY, SMOOTHING);
  const last = useRef<number | null>(null);
  const rush = useRef(0); // current extra speed from holding, in cards per second

  useAnimationFrame((_, delta) => {
    const now = smooth.get();
    const travelled = last.current === null ? 0 : now - last.current; // pixels scrolled since the last frame
    last.current = now; // kept up to date even while stopped, so nothing jumps afterwards
    if (stopped) return;
    const seconds = Math.min(delta, 64) / 1000;
    const scrolling = Math.abs(travelled) > IDLE_PX_PER_S * seconds;
    rush.current += ((held ? -RUSH : 0) - rush.current) * Math.min(1, seconds * RUSH_EASE);
    const drift = scrolling || held ? 0 : DRIFT * seconds;
    position.set(position.get() + (travelled * SCROLL_MATCH) / cardSpacing() + drift + rush.current * seconds);
  });

  return position;
}
