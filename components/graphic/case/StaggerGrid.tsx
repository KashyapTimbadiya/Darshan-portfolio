import { motion } from "motion/react";
import { Piece } from "./Piece";
import type { OpenSlot, Slot } from "./types";

const DROP = [0, 38, 11, 48] as const; // px each card sits below the first, so the row never lines up flat

const COLUMNS = ["grid-cols-1 max-w-xl", "grid-cols-2", "grid-cols-2 lg:grid-cols-3", "grid-cols-2 lg:grid-cols-4"] as const;

/** Four designs shown large, each rising into its own height. */
export function StaggerGrid({ slots, onOpen }: { slots: readonly Slot[]; onOpen: OpenSlot }) {
  return (
    <div className={`gd-wide mt-12 grid items-start gap-4 pb-14 sm:gap-6 ${COLUMNS[Math.min(slots.length, 4) - 1]}`}>
      {slots.slice(0, 4).map((slot, i) => (
        <motion.div key={slot.index} initial={{ opacity: 0, y: 90 }} whileInView={{ opacity: 1, y: DROP[i] }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.9, delay: i * 0.1, ease: [0.2, 0.8, 0.2, 1] }}>
          <Piece slot={slot} onOpen={onOpen} className="w-full transition-transform duration-500 hover:-translate-y-2" sizes="(min-width: 1024px) 24vw, 46vw" />
        </motion.div>
      ))}
    </div>
  );
}
