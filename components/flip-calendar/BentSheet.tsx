"use client";

import { motion } from "motion/react";
import { CURL_ROTATE, CURL_TIMES, FLIP_EASE, FLIP_LIFT_SCALE, FLIP_ROTATE, FLIP_S, FLIP_TIMES, PAPER, PAPER_BACK, SHEET_H, SHEET_RADIUS } from "./constants";
import { SheetContent } from "./SheetContent";

const HALF = SHEET_H / 2;
const HIDE_BACK = { backfaceVisibility: "hidden" } as const;

interface HalfProps {
  index: number;
  half: "top" | "bottom";
}

/** One half of the sheet: its printed front, and the blank back you see once it has turned over. */
function Half({ index, half }: HalfProps) {
  const bottom = half === "bottom";
  const corners = bottom ? { borderBottomLeftRadius: SHEET_RADIUS, borderBottomRightRadius: SHEET_RADIUS } : { borderTopLeftRadius: SHEET_RADIUS, borderTopRightRadius: SHEET_RADIUS };
  return (
    <>
      <div className="absolute inset-0 overflow-hidden" style={{ ...HIDE_BACK, ...corners, background: PAPER, boxShadow: bottom ? "0 1px 0 #e2dfd6" : undefined }}>
        {/* the full sheet content, shifted so each half shows its own part */}
        <div style={{ height: SHEET_H, transform: bottom ? `translateY(-${HALF - 0.5}px)` : undefined }}>
          <SheetContent index={index} />
        </div>
        {/* the face darkens a little as it turns away from the light */}
        <motion.div className="absolute inset-0 bg-black" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.08, 0.3, 0.3] }} transition={{ duration: FLIP_S, times: [...FLIP_TIMES], ease: "linear" }} />
      </div>
      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{ ...HIDE_BACK, ...corners, background: PAPER_BACK, transform: "rotateX(180deg)" }}
        initial={{ opacity: 1 }}
        animate={{ opacity: [1, 1, 1, 0] }}
        transition={{ duration: FLIP_S, times: [0, 0.62, 0.9, 1], ease: "linear" }}
      />
    </>
  );
}

interface BentSheetProps {
  index: number; // which role is printed on the sheet being flipped away
  onDone: () => void;
}

/**
 * The top sheet while it is being flipped. It hangs from the binding at the top and is made of two
 * segments hinged in the middle: the lower segment lags and curls ahead, so the paper bends instead of
 * turning like a stiff board. Mount it to start the flip; `onDone` fires when it has left the stack.
 */
export function BentSheet({ index, onDone }: BentSheetProps) {
  return (
    <motion.div
      className="absolute inset-0"
      style={{ transformOrigin: "50% 0%", transformStyle: "preserve-3d" }}
      initial={{ rotateX: 0 }}
      animate={{ rotateX: [...FLIP_ROTATE], scale: [...FLIP_LIFT_SCALE] }}
      transition={{ duration: FLIP_S, times: [...FLIP_TIMES], ease: FLIP_EASE.map((e) => [...e]) as [number, number, number, number][] }}
      onAnimationComplete={onDone}
    >
      <div className="absolute inset-x-0 top-0" style={{ height: HALF, transformStyle: "preserve-3d" }}>
        <Half index={index} half="top" />
        <motion.div
          className="absolute inset-x-0"
          style={{ top: "calc(100% - 0.5px)", height: "calc(100% + 0.5px)", transformOrigin: "50% 0%", transformStyle: "preserve-3d" }}
          initial={{ rotateX: 0 }}
          animate={{ rotateX: [...CURL_ROTATE] }}
          transition={{ duration: FLIP_S, times: [...CURL_TIMES], ease: "easeInOut" }}
        >
          <Half index={index} half="bottom" />
        </motion.div>
      </div>
    </motion.div>
  );
}
