"use client";

import { motion } from "motion/react";
import type { CraftRole } from "./roles";

const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.3 } } as const;
const HANDLES = ["left-0 top-0", "left-1/2 top-0", "left-full top-0", "left-0 top-1/2", "left-full top-1/2", "left-0 top-full", "left-1/2 top-full", "left-full top-full"] as const;
const SWATCHES = ["#a995ff", "#7fb4ff", "#e58ad8", "#7fe3d0"] as const;
const CLIPS = [[0, 22], [24, 16], [42, 27], [71, 12], [85, 15]] as const; // [start, width] in %

/** What surrounds the words and shows the craft at work: code notes, a design selection, or an edit timeline. */
export function CraftLayer({ craft }: { craft: CraftRole["craft"] }) {
  if (craft === "code") {
    return (
      <motion.span {...fade} aria-hidden className="rf-layer">
        <motion.span className="rf-note -top-2 right-0" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.8 }}>React · Next.js · Node.js</motion.span>
        <motion.span className="rf-note -bottom-1 left-0" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 1.1 }}><b>✓</b> compiled — ready to ship</motion.span>
      </motion.span>
    );
  }
  if (craft === "design") {
    return (
      <motion.span {...fade} aria-hidden className="rf-layer">
        {/* the box is dragged out from its top-left corner, as in a design tool */}
        <motion.span className="rf-select" initial={{ width: "0%", height: "0%" }} animate={{ width: "100%", height: "100%" }} transition={{ delay: 0.15, duration: 0.8, ease: [0.76, 0, 0.18, 1] }}>
          {HANDLES.map((spot) => <i key={spot} className={`intro-handle ${spot}`} />)}
          <svg className="rf-pen" viewBox="0 0 24 24" width="22" height="22"><path d="M3 2l16 7-7 2.5L9 19z" fill="#fff" stroke="#6a4ee0" strokeWidth="1.5" strokeLinejoin="round" /></svg>
        </motion.span>
        <span className="rf-swatches">
          {SWATCHES.map((colour, i) => <motion.i key={colour} style={{ background: colour }} initial={{ scale: 0, y: 12 }} animate={{ scale: 1, y: 0 }} transition={{ delay: 1 + i * 0.09, type: "spring", stiffness: 400, damping: 16 }} />)}
        </span>
      </motion.span>
    );
  }
  return (
    <motion.span {...fade} aria-hidden className="rf-layer">
      <span className="rf-rec"><i />REC</span>
      <span className="rf-edit-line">
        {CLIPS.map(([start, width], i) => <motion.i key={start} style={{ left: `${start}%`, width: `${width}%` }} initial={{ x: 120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 + i * 0.11, ease: [0.2, 0.8, 0.2, 1] }} />)}
        <b className="rf-playhead" />
      </span>
    </motion.span>
  );
}
