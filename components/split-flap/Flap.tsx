"use client";

import { motion } from "motion/react";
import { PAPER, SHEET_RADIUS } from "../flip-calendar/constants";
import { SheetContent } from "../flip-calendar/SheetContent";
import { FLAP_EASE, FLAP_ROTATE, FLAP_S, FLAP_TIMES, HALF, SHADE_CLOCK } from "./constants";

const HIDE_BACK = { backfaceVisibility: "hidden" } as const;

interface FlapProps {
  from: number; // role printed on the front of the flap (the one leaving)
  to: number; // role printed on the back of the flap (the one arriving)
  onDone: (from: number) => void;
}

/**
 * The moving flap of a split-flap display. It hangs from the hinge line in the middle of the card: its
 * front is the top half of the old role, its back is the bottom half of the new one. It falls forward
 * and down through 180° and lands face-down-side-up over the lower half. Mount it to start; `onDone`
 * fires when it has landed.
 */
export function Flap({ from, to, onDone }: FlapProps) {
  return (
    <motion.div
      className="absolute inset-x-0 top-0"
      style={{ height: HALF, transformOrigin: "50% 100%", transformStyle: "preserve-3d" }}
      initial={{ rotateX: 0 }}
      animate={{ rotateX: [...FLAP_ROTATE] }}
      transition={{ duration: FLAP_S, times: [...FLAP_TIMES], ease: [...FLAP_EASE] }}
      onAnimationComplete={() => onDone(from)}
    >
      {/* front: the top half of the role that is leaving; it darkens as it falls away from the light */}
      <div className="absolute inset-0 overflow-hidden" style={{ ...HIDE_BACK, background: PAPER, borderTopLeftRadius: SHEET_RADIUS, borderTopRightRadius: SHEET_RADIUS }}>
        <SheetContent index={from} />
        <motion.div className="absolute inset-0 bg-black" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.4, 0.4] }} transition={SHADE_CLOCK} />
      </div>

      {/* back: the bottom half of the role that is arriving; it starts in shade and brightens as it lands */}
      <div className="absolute inset-0 overflow-hidden" style={{ ...HIDE_BACK, background: PAPER, borderBottomLeftRadius: SHEET_RADIUS, borderBottomRightRadius: SHEET_RADIUS, transform: "rotateX(180deg)" }}>
        <div style={{ transform: `translateY(-${HALF}px)` }}><SheetContent index={to} /></div>
        <motion.div className="absolute inset-0 bg-black" initial={{ opacity: 0.45 }} animate={{ opacity: [0.45, 0.45, 0] }} transition={SHADE_CLOCK} />
      </div>
    </motion.div>
  );
}
