"use client";

import { motion } from "motion/react";
import { WindowFrame, type WindowTone } from "./WindowFrame";
import { ROLE_TEXT, type SceneProps } from "./types";

const TONE: WindowTone = { bar: "#fbfbfc", barText: "#55555f", body: "#f1f1f4", border: "#dcdce2" };
const BLUE = "#0d99ff", PINK = "#ff2d95", PURPLE = "#7b61ff";
const HANDLE = "absolute h-[7px] w-[7px] rounded-[1px] border bg-white";
const CORNERS = ["-left-1 -top-1", "-right-1 -top-1", "-left-1 -bottom-1", "-right-1 -bottom-1"];
const GUIDES = ["left-0 -top-9 -bottom-9 w-px", "right-0 -top-9 -bottom-9 w-px"];

/** Design tool: a text layer gets selected, snapped by alignment guides and resized by a named cursor. */
export function UiUxScene({ text, count, still }: SceneProps) {
  return (
    <WindowFrame tone={TONE} tab="Frame 1 — Design" count={count}>
      <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(#cfcfd8 1px, transparent 1px)", backgroundSize: "12px 12px" }} />
      <span className="absolute left-3 top-2 rounded-sm bg-white/80 px-1.5 py-0.5 font-mono text-[9px] normal-case tracking-[0.04em] text-[#7a7a86]">Frame 1</span>

      <div className="relative flex h-full items-center px-4 sm:px-9">
        <motion.div
          className="relative px-2.5 py-1.5"
          style={{ border: `1.5px solid ${BLUE}` }}
          initial={still ? false : { opacity: 0, scaleX: 0.93, scaleY: 0.9, transformOrigin: "0% 0%" }}
          animate={{ opacity: 1, scaleX: 1, scaleY: 1 }}
          transition={{ delay: 0.3, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <span className={`block whitespace-nowrap text-[#14141a] ${ROLE_TEXT}`}>{text}</span>

          {CORNERS.map((pos) => <i key={pos} className={`${HANDLE} ${pos}`} style={{ borderColor: BLUE }} />)}

          {/* alignment guides that flash as the layer snaps into place (skipped when still) */}
          {!still && GUIDES.map((cls) => (
            <motion.i key={cls} aria-hidden className={`absolute ${cls}`} style={{ background: PINK }}
              initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ delay: 0.9, duration: 1.1, times: [0, 0.15, 0.7, 1] }} />
          ))}

          <motion.span aria-hidden className="absolute -bottom-[26px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[9px] normal-case tracking-[0.04em] text-white" style={{ background: BLUE }}
            initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }}>
            Hug × Hug
          </motion.span>

          {/* named cursor drags the corner handle; its name tag sits below-left so it can't be clipped on narrow screens */}
          <motion.div aria-hidden className="absolute -bottom-3 -right-3 h-4 w-4"
            initial={still ? false : { x: 110, y: 70, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ delay: 0.6, duration: 0.75, ease: [0.2, 0.8, 0.2, 1] }}>
            <svg width="16" height="16" viewBox="0 0 16 16"><path d="M1 1l5.2 13 1.8-5.2L13.2 7z" fill="#14141a" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" /></svg>
            <span className="absolute right-[-4px] top-[17px] whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[9px] normal-case tracking-[0.04em] text-white" style={{ background: PURPLE }}>Kashyap</span>
          </motion.div>
        </motion.div>
      </div>
    </WindowFrame>
  );
}
