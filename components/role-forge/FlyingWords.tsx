"use client";

import { motion, type Variants } from "motion/react";
import { playSound } from "@/lib/sound/engine";
import type { CraftRole } from "./roles";

const WAVE = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1] as const;

const stage: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.055, delayChildren: 0.05 } },
  gone: { transition: { staggerChildren: 0.025 } },
};
// every letter flies in from the right, turning to face you as it lands, and leaves to the left
const letter: Variants = {
  hidden: { opacity: 0, x: "2.4em", rotateY: 85, skewX: -22, filter: "blur(12px)" },
  shown: { opacity: 1, x: "0em", rotateY: 0, skewX: 0, filter: "blur(0px)", transition: { type: "spring", stiffness: 210, damping: 19, mass: 0.8 } },
  gone: { opacity: 0, x: "-0.9em", rotateY: -70, filter: "blur(8px)", transition: { duration: 0.24, ease: "easeIn" } },
};

/** The role's two words, assembled one letter at a time. */
export function FlyingWords({ role }: { role: CraftRole }) {
  const total = role.words.join("").length;
  const startOf = (w: number) => role.words.slice(0, w).join("").length;
  return (
    <motion.span variants={stage} initial="hidden" animate="shown" exit="gone" className={`rf-words rf-${role.craft}`}>
      {role.craft === "code" && <motion.span variants={letter} className="rf-tag">&lt;</motion.span>}
      {role.words.map((word, w) => (
        <span key={word} className="rf-line">
          {Array.from(word).map((char, i) => {
            const at = startOf(w) + i;
            return (
              <motion.span key={i} variants={letter} className="inline-block">
                <span
                  className="rf-char"
                  data-char={char}
                  style={{ "--mix": `${Math.round((at / (total - 1)) * 100)}%`, "--delay": `${(at * 0.055 + 0.25).toFixed(3)}s` } as React.CSSProperties}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") playSound("letter", { pitch: WAVE[at % WAVE.length] }); }}
                >{char}</span>
              </motion.span>
            );
          })}
          {w === 1 && role.craft === "code" && <><motion.span variants={letter} className="rf-tag"> /&gt;</motion.span><motion.span variants={letter} className="rf-caret" /></>}
        </span>
      ))}
    </motion.span>
  );
}
