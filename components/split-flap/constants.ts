import type { Transition } from "motion/react";
import { SHEET_H } from "../flip-calendar/constants";

export const HALF = SHEET_H / 2; // the hinge line sits exactly here

export { HOLD_MS } from "../flip-calendar/constants"; // one shared value: each role stays on screen this long
export const FLAP_S = 0.64; // one full flap, top edge to landed

// The flap falls under gravity for the first half (accelerating), then lands softly (decelerating). No bounce.
export const FLAP_ROTATE = [0, -90, -180] as const;
export const FLAP_TIMES = [0, 0.48, 1] as const;
export const FLAP_EASE = ["easeIn", "easeOut"] as const;

/** Linear clock on the same keyframe times as the flap, for the shading that follows it. */
export const SHADE_CLOCK: Transition = { duration: FLAP_S, times: [...FLAP_TIMES], ease: "linear" };
