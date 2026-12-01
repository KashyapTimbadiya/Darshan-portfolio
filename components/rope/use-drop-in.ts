import { animate, useMotionValue, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import { useEffect } from "react";

const DELAY_S = 0.35; // a beat after load, so the fall is actually seen
const FALL_S = 0.55;
const GRAVITY = [0.55, 0, 1, 0.45] as const; // starts slow, keeps speeding up until the cord catches
// The jolt as the cord catches: smaller and smaller bounces. The values never go below 0, because a cord
// shorter than its rest length goes slack and would flick the bulb sideways.
const BOUNCE = [0, 38, 0, 14, 0, 5, 0];
const BOUNCE_TIMING = { duration: 1.15, times: [0, 0.18, 0.4, 0.57, 0.74, 0.87, 1], ease: ["easeOut", "easeIn", "easeOut", "easeIn", "easeOut", "easeIn"] as ("easeIn" | "easeOut")[] };
const SWAY = { type: "spring", stiffness: 38, damping: 2.4, mass: 1, velocity: 230 } as const; // then it swings and settles

/**
 * On page load the whole cord falls in from above the screen. When it reaches full length it stretches,
 * bounces, and swings like a pendulum until it hangs still. Returns the vertical offset of the cord.
 * With reduced motion it is simply there.
 */
export function useDropIn(restLength: number, dx: MotionValue<number>, dy: MotionValue<number>, ready: boolean): MotionValue<number> {
  const hidden = -(restLength + 90); // far enough up that the bulb and its glow are off screen
  const drop = useMotionValue(hidden); // also the server-rendered position, so there is no flash before it falls

  useEffect(() => {
    if (!ready) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drop.set(0);
      return;
    }
    let landing: AnimationPlaybackControls[] = [];
    let cancelled = false;
    const fall = animate(drop, 0, {
      duration: FALL_S,
      delay: DELAY_S,
      ease: GRAVITY,
      onComplete: () => {
        if (!cancelled) landing = [animate(dy, BOUNCE, BOUNCE_TIMING), animate(dx, 0, SWAY)];
      },
    });
    return () => {
      cancelled = true;
      fall.stop();
      landing.forEach((a) => a.stop());
    };
  }, [drop, dx, dy, ready]);

  return drop;
}
