import { useSpring, useTransform, type MotionValue } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const SPRING = { stiffness: 170, damping: 30, mass: 0.5, restDelta: 0.0005 } as const; // takes the steps out of a mouse wheel, without lagging
const EASE_MIX = 0.6; // 0 = perfectly even speed, 1 = pauses fully beside each entry

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/**
 * Continuous position in the list for scroll progress `p`: 0 is the first entry, count - 1 the last. Entry i is
 * reached at the middle of its stretch of scroll. It slows a little beside each entry but never stops dead.
 */
export function storyPosition(p: number, count: number): number {
  const linear = clamp(p * count - 0.5, 0, count - 1);
  const base = Math.floor(linear);
  const f = linear - base;
  const eased = f * f * (3 - 2 * f);
  return base + f + (eased - f) * EASE_MIX;
}

interface StoryMotion {
  readonly position: MotionValue<number>;
  /** 0 until the middle of the last entry, then rises to 1 at the end of the section. */
  readonly tail: MotionValue<number>;
}

/** Everything that moves with the scroll in the story list, so the list, line and marker can never drift apart. */
export function useStoryMotion(progress: MotionValue<number>, count: number): StoryMotion {
  const reduced = usePrefersReducedMotion();
  const rawPosition = useTransform(progress, (p) => storyPosition(p, count));
  const rawTail = useTransform(progress, [(count - 0.5) / count, 1], [0, 1], { clamp: true });
  const smoothPosition = useSpring(rawPosition, SPRING);
  const smoothTail = useSpring(rawTail, SPRING);
  return reduced ? { position: rawPosition, tail: rawTail } : { position: smoothPosition, tail: smoothTail };
}
