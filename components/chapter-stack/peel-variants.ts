import type { Variants } from "motion/react";

export const REST_SHADOW = "0 1px 0 #e2dfd6, 0 14px 26px rgba(0,0,0,.10)";
const SETTLE = { type: "spring", stiffness: 260, damping: 26 } as const;

/**
 * Top-sheet motion. `custom` is the direction: +1 moving forward in the story, -1 going back.
 * Forward: the old sheet peels off from its top-left corner and the next one settles. Back: the earlier
 * sheet drops onto the pile from above-right while the current one is covered.
 */
export const peelVariants: Variants = {
  enter: (dir: number) =>
    dir > 0
      ? { opacity: 0.7, y: 5, x: 1.5, rotate: 0.9 }
      : { opacity: 0, y: -34, x: 22, rotate: -9, rotateX: 40 },
  center: { opacity: 1, y: 0, x: 0, rotate: 0, rotateX: 0, transition: SETTLE },
  exit: (dir: number) =>
    dir > 0
      ? {
          opacity: [1, 1, 0],
          rotateX: [0, 10, 70],
          rotate: [0, -3, -12],
          y: [0, -5, -38],
          x: [0, 6, 26],
          boxShadow: [REST_SHADOW, "0 2px 3px rgba(60,50,30,.10), 0 26px 38px rgba(0,0,0,.20)", "0 0 0 rgba(0,0,0,0), 0 0 0 rgba(0,0,0,0)"],
          transition: { duration: 0.5, times: [0, 0.25, 1], ease: [0.3, 0, 0.4, 1] },
        }
      : { opacity: 0, y: 4, transition: { duration: 0.25, ease: "easeIn" } },
};

/** Reduced motion: no transforms, just a short crossfade. */
export const fadeVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};
