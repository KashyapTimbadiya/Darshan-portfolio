"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { WindowFrame, type WindowTone } from "./WindowFrame";
import type { SceneProps } from "./types";

const TONE: WindowTone = { bar: "#fbfaf7", barText: "#5c5a55", body: "#f6f4ef", border: "#dedad0" };
const BLUE = "#1c7cff";
const VIEW_W = 600; // wide enough that a slightly wider fallback font is not cut off
const DRAW_S = 1.45; // seconds to trace the outline
const DRAW_AT = 0.35;
const ANCHORS = [{ x: 3.5, t: 0.35 }, { x: 33, t: 0.85 }, { x: 62, t: 1.25 }, { x: 94, t: 1.7 }]; // % across, when each appears
const FONT = { fontFamily: "var(--font-onest), system-ui, sans-serif", fontWeight: 700, letterSpacing: "-0.03em" } as const;

/** Vector tool: the pen traces the outline of the role, anchor points appear, then the letters fill in. */
export function GraphicScene({ text, count, still }: SceneProps) {
  const clipId = `trace-${useId().replace(/:/g, "")}`;

  return (
    <WindowFrame tone={TONE} tab="Artboard 1 — Vector" count={count}>
      <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(#e6e2d8 1px, transparent 1px), linear-gradient(90deg, #e6e2d8 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
      <span className="absolute left-3 top-2 rounded-sm bg-white/80 px-1.5 py-0.5 font-mono text-[9px] normal-case tracking-[0.04em] text-[#8a867c]">Artboard 1</span>

      <div className="relative flex h-full items-center px-4 sm:px-8">
        <div className="relative w-full">
          <svg viewBox={`0 0 ${VIEW_W} 84`} className="block w-full" role="img" aria-label={text}>
            <defs>
              <clipPath id={clipId}>
                <motion.rect x="0" y="0" height="84" initial={{ width: still ? VIEW_W : 0 }} animate={{ width: VIEW_W }} transition={{ delay: DRAW_AT, duration: DRAW_S, ease: "linear" }} />
              </clipPath>
            </defs>
            <text x="4" y="64" fontSize="64" fill="none" stroke="#17171b" strokeWidth="1.6" clipPath={`url(#${clipId})`} style={FONT}>{text}</text>
            <motion.text x="4" y="64" fontSize="64" fill="#17171b" style={FONT} initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: DRAW_AT + DRAW_S, duration: 0.35 }}>{text}</motion.text>
          </svg>

          {!still && (
            <>
              {/* anchor points along the baseline, with a bezier handle on the second one */}
              {ANCHORS.map(({ x, t }, i) => (
                <motion.i key={x} aria-hidden className="absolute top-[76%] h-[7px] w-[7px] -translate-x-1/2 border bg-white" style={{ left: `${x}%`, borderColor: BLUE }}
                  initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ delay: t, duration: 1.9 - t + 0.5, times: [0, 0.1, 0.8, 1] }}>
                  {i === 1 && <span className="absolute left-1/2 top-1/2 block h-px w-8 origin-left -rotate-[24deg]" style={{ background: BLUE }} />}
                </motion.i>
              ))}

              {/* pen nib following the outline as it is traced */}
              <motion.div aria-hidden className="absolute top-[58%] -translate-x-1/2" initial={{ left: "2%", opacity: 0 }} animate={{ left: "97%", opacity: [0, 1, 1, 0] }}
                transition={{ delay: DRAW_AT, duration: DRAW_S + 0.3, left: { duration: DRAW_S, ease: "linear", delay: DRAW_AT }, opacity: { times: [0, 0.05, 0.9, 1] } }}>
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M3 19l2.5-7L15 3l4 4-9.5 9.5L3 19z" fill="#17171b" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" /><circle cx="3.6" cy="18.4" r="1.4" fill={BLUE} /></svg>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </WindowFrame>
  );
}
