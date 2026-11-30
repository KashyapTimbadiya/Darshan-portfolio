"use client";

import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { ROLES } from "@/lib/data";
import { PAPER, PAPER_EDGES, SHEET_H, SHEET_RADIUS } from "./flip-calendar/constants";
import { SheetContent } from "./flip-calendar/SheetContent";
import { Flap } from "./split-flap/Flap";
import { HALF, HOLD_MS, SHADE_CLOCK } from "./split-flap/constants";
import { PauseButton } from "./split-flap/PauseButton";
import { useRoleCycle } from "./split-flap/useRoleCycle";

const RADIUS = { borderRadius: SHEET_RADIUS } as const;
const COUNT = ROLES.length;

/** A half of the card: the full printed sheet shifted so only its top or bottom half shows. */
function HalfPane({ index, half, children }: { index: number; half: "top" | "bottom"; children?: React.ReactNode }) {
  const bottom = half === "bottom";
  return (
    <div
      className="absolute inset-x-0 overflow-hidden"
      style={{
        top: bottom ? HALF : 0,
        height: HALF,
        background: PAPER,
        ...(bottom ? { borderBottomLeftRadius: SHEET_RADIUS, borderBottomRightRadius: SHEET_RADIUS } : { borderTopLeftRadius: SHEET_RADIUS, borderTopRightRadius: SHEET_RADIUS }),
      }}
    >
      <div style={{ transform: bottom ? `translateY(-${HALF}px)` : undefined }}><SheetContent index={index} /></div>
      {children}
    </div>
  );
}

/**
 * Role display as a mechanical split-flap card: a hinge line runs through the middle, and each change is
 * a single flap that falls forward and down — revealing the new top half, then covering the old bottom
 * half with the new one. Same card, rings and paper stack as before. The animation lives in split-flap/.
 */
export function SplitFlapRole() {
  const reduced = usePrefersReducedMotion();
  const cycle = useRoleCycle({ count: COUNT, holdMs: HOLD_MS, reduced });
  const { index, next, flipping } = cycle;

  return (
    <div className="@container relative w-full max-w-[590px] pt-5" {...cycle.bind}>
      <ul className="sr-only" aria-label="Roles">{ROLES.map((r) => <li key={r}>{r}</li>)}</ul>
      <PauseButton held={cycle.held} onToggle={cycle.toggleHeld} />

      <div aria-hidden className="relative -rotate-[1.6deg]" style={{ height: SHEET_H }}>
        <div className="absolute -bottom-[20px] -right-[10px] left-[24px] top-[14px] bg-[#0b0b0b] shadow-[0_28px_44px_rgba(0,0,0,.3)]" style={RADIUS} />
        {PAPER_EDGES.map(({ offset, color }) => (
          <div key={offset} className="absolute inset-0 border-b border-[#d6d2c8]" style={{ ...RADIUS, transform: `translateY(${offset}px)`, background: color }} />
        ))}

        <div className="absolute inset-0 [perspective:1500px] sm:[perspective:1100px]">
          {reduced ? (
            <div className="absolute inset-0" style={{ ...RADIUS, background: PAPER }}>
              <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <SheetContent index={index} />
              </motion.div>
            </div>
          ) : flipping ? (
            <>
              {/* waiting underneath: the NEW top half (shaded by the falling flap) and the OLD bottom half (shaded as the flap closes in) */}
              <HalfPane index={next} half="top">
                <motion.div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.34), rgba(0,0,0,0))" }} initial={{ opacity: 0.9 }} animate={{ opacity: [0.9, 0, 0] }} transition={SHADE_CLOCK} />
              </HalfPane>
              <HalfPane index={index} half="bottom">
                <motion.div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.3), rgba(0,0,0,0))" }} initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 0.9] }} transition={SHADE_CLOCK} />
              </HalfPane>
              <Flap key={index} from={index} to={next} onDone={cycle.finishFlip} />
            </>
          ) : (
            <div className="absolute inset-0" style={{ ...RADIUS, background: PAPER }}>
              <SheetContent index={index} />
            </div>
          )}
        </div>

        {/* the hinge: a fine groove across the middle with an axle cap at each end */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 z-[5]" style={{ top: HALF - 1 }}>
          <div className="h-px bg-black/25" />
          <div className="h-px bg-white/70" />
          {["left-2", "right-2"].map((side) => (
            <i key={side} className={`absolute top-[-2px] h-[6px] w-[6px] rounded-full bg-[#cfcac0] shadow-[inset_0_-1px_1px_rgba(0,0,0,.35),0_1px_0_rgba(255,255,255,.7)] ${side}`} />
          ))}
        </div>

        <div className="absolute inset-x-6 -top-[15px] z-10 flex justify-between">
          {Array.from({ length: 12 }).map((_, n) => (
            <span key={n} className="relative h-[30px] w-[9px] rounded-full border border-[#8f8f8f] shadow-[1px_2px_2px_rgba(0,0,0,.25)]" style={{ background: "linear-gradient(90deg,#fff 0%,#cfcfcf 45%,#7d7d7d 100%)" }}>
              <span className="absolute inset-x-[1px] top-[2px] h-[5px] rounded-full bg-[#4a4a4a]/40" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
