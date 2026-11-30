"use client";

import { motion, useAnimate } from "motion/react";
import { ROLES } from "@/lib/data";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { BentSheet } from "./flip-calendar/BentSheet";
import { PauseButton } from "./split-flap/PauseButton";
import { useRoleCycle } from "./split-flap/useRoleCycle";
import { FLIP_S, HOLD_MS, PAPER, PAPER_EDGES, SHEET_H, SHEET_RADIUS } from "./flip-calendar/constants";
import { SheetContent } from "./flip-calendar/SheetContent";

const RADIUS = { borderRadius: SHEET_RADIUS } as const;
const COUNT = ROLES.length;

/**
 * A small stack of paper sheets on a spiral binding. Each role is printed on the top sheet; after a few
 * seconds it peels off the stack, bends and flips up and over the rings, and the next role is waiting
 * underneath. Hovering pauses it; with reduced motion the sheets simply swap with a soft fade.
 */
export function FlipCalendar() {
  const reduced = usePrefersReducedMotion();
  const [stack, animateStack] = useAnimate<HTMLDivElement>();
  const cycle = useRoleCycle({
    count: COUNT,
    holdMs: HOLD_MS,
    reduced,
    // the stack settles with the faintest bounce, like paper landing on paper
    onFinish: () => { if (stack.current) animateStack(stack.current, { y: [0, 1.6, 0] }, { duration: 0.3, ease: "easeOut" }); },
  });
  const { index, next, flipping } = cycle;

  return (
    <div className="@container relative w-full max-w-[590px] pt-5" {...cycle.bind}>
      <ul className="sr-only" aria-label="Roles">{ROLES.map((r) => <li key={r}>{r}</li>)}</ul>
      <PauseButton held={cycle.held} onToggle={cycle.toggleHeld} />

      <div aria-hidden className="relative -rotate-[1.6deg]" style={{ height: SHEET_H }}>
        <div ref={stack} className="absolute inset-0">
          {/* slab and the paper edges peeking out under the top sheet; they stay visible throughout */}
          <div className="absolute -bottom-[20px] -right-[10px] left-[24px] top-[14px] bg-[#0b0b0b] shadow-[0_28px_44px_rgba(0,0,0,.3)]" style={RADIUS} />
          {PAPER_EDGES.map(({ offset, color }) => (
            <div key={offset} className="absolute inset-0 border-b border-[#d6d2c8]" style={{ ...RADIUS, transform: `translateY(${offset}px)`, background: color }} />
          ))}

          {/* perspective sits on the direct parent of the turning sheet; a little flatter on small screens */}
          <div className="absolute inset-0 [perspective:1500px] sm:[perspective:1100px]">
            {reduced ? (
              <div className="absolute inset-0" style={{ ...RADIUS, background: PAPER }}>
                <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                  <SheetContent index={index} />
                </motion.div>
              </div>
            ) : (
              <>
                {/* the sheet waiting underneath: shaded by the one above, its text rising into place as it is uncovered */}
                <div className="absolute inset-0 overflow-hidden" style={{ ...RADIUS, background: PAPER }}>
                  <motion.div
                    animate={flipping ? { opacity: [0.35, 0.35, 1], y: [6, 6, 0] } : { opacity: 1, y: 0 }}
                    transition={{ duration: FLIP_S, times: [0, 0.5, 1], ease: "easeOut" }}
                  >
                    <SheetContent index={next} />
                  </motion.div>
                  <motion.div
                    aria-hidden
                    className="absolute inset-0"
                    style={{ background: "linear-gradient(180deg, rgba(0,0,0,.4), rgba(0,0,0,0) 78%)" }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: flipping ? [0, 0.9, 0.5, 0] : 0 }}
                    transition={{ duration: FLIP_S, times: [0, 0.3, 0.65, 1], ease: "linear" }}
                  />
                </div>

                {flipping ? (
                  <BentSheet key={index} index={index} onDone={() => cycle.finishFlip(index)} />
                ) : (
                  <div key={index} className="absolute inset-0 shadow-[0_1px_0_#e2dfd6]" style={{ ...RADIUS, background: PAPER }}>
                    <SheetContent index={index} />
                  </div>
                )}
              </>
            )}
          </div>

          {/* spiral binding */}
          <div className="absolute inset-x-6 -top-[15px] z-10 flex justify-between">
            {Array.from({ length: 12 }).map((_, n) => (
              <span key={n} className="relative h-[30px] w-[9px] rounded-full border border-[#8f8f8f] shadow-[1px_2px_2px_rgba(0,0,0,.25)]" style={{ background: "linear-gradient(90deg,#fff 0%,#cfcfcf 45%,#7d7d7d 100%)" }}>
                <span className="absolute inset-x-[1px] top-[2px] h-[5px] rounded-full bg-[#4a4a4a]/40" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
