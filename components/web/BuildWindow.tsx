"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { BUILD_LINES, FINAL_TICK, LAST_TICK, TICK_MS, frameAt } from "./build-timeline";
import { MiniSite } from "./MiniSite";
import { useOnScreen } from "./use-on-screen";
import { usePointerTilt } from "./use-pointer-tilt";

// [tool, left %, top %, depth px]
const FLOATERS = [["React.js", -4, 8, 90], ["Node.js", 88, -3, 60], ["MySQL", 91, 74, 110], ["Next.js", 3, 90, 70]] as const;

/** A website being built in front of you: the code types itself and the page appears piece by piece. */
export function BuildWindow() {
  const reduced = usePrefersReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(wrap, 0.3);
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const running = !reduced && !paused && seen;
  const { rotateX, rotateY } = usePointerTilt(!reduced && seen, 11, 7);
  const frame = frameAt(reduced ? FINAL_TICK : tick);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setTick((t) => (t >= LAST_TICK ? 0 : t + 1)), TICK_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  return (
    <motion.div ref={wrap} className={`relative mx-auto w-full max-w-[640px] [perspective:1400px] ${running ? "" : "wd-still"}`} initial={{ y: 60, scale: 0.92 }} animate={{ y: 0, scale: 1 }} transition={{ delay: 0.35, duration: 1.1, ease: [0.2, 0.9, 0.2, 1] }}>
      <motion.div aria-hidden className="relative [transform-style:preserve-3d]" style={{ rotateX, rotateY }}>
        <div className="wd-bob [transform-style:preserve-3d]">
          <div className="overflow-hidden rounded-2xl bg-[var(--wd-code)] shadow-[0_40px_80px_-30px_rgba(15,16,30,.6)] ring-1 ring-white/10">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
              {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}
              <span className="wd-code-font ml-3 text-[11px] text-white/45">app/page.tsx</span>
              <span className="ml-auto flex items-center gap-1.5 text-[10px] text-white/45"><span className={`h-1.5 w-1.5 rounded-full ${frame.shipped ? "bg-[#33c38a]" : "bg-[#febc2e]"}`} />{frame.shipped ? "Live" : "Building"}</span>
            </div>
            <div className="grid gap-3 p-3 sm:grid-cols-[1.05fr_1fr]">
              <ol className="wd-code-font min-h-[132px] space-y-2 py-2 text-[11px] leading-snug text-[#cdd3ff] sm:text-[11.5px]">
                {BUILD_LINES.map((line, i) => (
                  <li key={line.piece} className="flex gap-3">
                    <span className="w-3 shrink-0 text-right text-white/25">{i + 1}</span>
                    <span className="min-w-0 whitespace-pre-wrap break-all"><Highlighted text={frame.lines[i]} />{frame.writing === i && <span className="wd-caret" />}</span>
                  </li>
                ))}
              </ol>
              <div className="aspect-[4/3.5] sm:aspect-auto sm:min-h-[250px]"><MiniSite {...frame} /></div>
            </div>
            <span className="block h-[3px] origin-left bg-gradient-to-r from-[var(--wd-accent)] to-[var(--wd-accent-2)]" style={{ transform: `scaleX(${Math.min(1, (reduced ? FINAL_TICK : tick) / FINAL_TICK)})` }} />
          </div>
        </div>
        {FLOATERS.map(([name, left, top, depth], i) => (
          <motion.span key={name} className="absolute hidden sm:block" style={{ left: `${left}%`, top: `${top}%`, z: depth }} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.1 + i * 0.16, type: "spring", stiffness: 260, damping: 14 }}>
            <span className="wd-bob block rounded-full border border-[var(--line)] bg-[var(--wd-panel)] px-3 py-1.5 text-xs font-semibold shadow-lg" style={{ animationDelay: `${-i * 1.7}s`, animationDuration: `${4 + i}s` }}>{name}</span>
          </motion.span>
        ))}
      </motion.div>
      {!reduced && (
        <div className="mt-4 flex justify-center gap-2">
          <button type="button" onClick={() => setPaused((p) => !p)} className="wd-label cursor-pointer rounded-full border border-[var(--line)] bg-[var(--wd-panel)] px-3.5 py-1.5 text-[10px]">{paused ? "▶ Play build" : "❚❚ Pause build"}</button>
          <button type="button" onClick={() => { setTick(0); setPaused(false); }} className="wd-label cursor-pointer rounded-full border border-[var(--line)] bg-[var(--wd-panel)] px-3.5 py-1.5 text-[10px]">↻ Replay</button>
        </div>
      )}
    </motion.div>
  );
}

const TOKENS = /("[^"]*"?|<\/?[A-Za-z0-9]*|\/?>|\bawait\b)/;
/** Just enough colouring for these few lines. */
function Highlighted({ text }: { text: string }) {
  return <>{text.split(TOKENS).map((part, i) => <span key={i} style={{ color: part.startsWith('"') ? "#8ee6b5" : part.startsWith("<") || part === ">" || part === "/>" ? "#8fa2ff" : part === "await" ? "#d6a6ff" : undefined }}>{part}</span>)}</>;
}
