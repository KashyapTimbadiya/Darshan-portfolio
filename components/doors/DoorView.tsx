import { AnimatePresence, motion } from "motion/react";
import type { Door } from "@/lib/data";
import { Handle, NamePlate } from "./Hardware";
import { ARCH, FRAME_H, FRAME_W, u } from "./units";

interface DoorViewProps {
  readonly door: Door;
  readonly open: boolean;
  readonly hovered: boolean;
  readonly onEnter: (element: HTMLElement) => void;
  /** Angle the leaf starts from when it is first drawn (used by the walk-through-the-door animation). */
  readonly startAngle?: number;
}

// The leaf hinges on its left edge. A positive angle sends the free edge away from you, INTO the room behind
// (a negative one would swing it out toward the viewer). The short perspective makes that depth easy to read.
export const HOVER_ANGLE = 16;
const OPEN_ANGLE = 74;
const HANDLE_LEAD_S = 0.18; // the handle goes down before the door starts to move

/** Stepped rings of the moulded door frame, outermost first: [inset, colour]. */
const MOULDING = [[0, "#e3e1dd"], [4, "#efedea"], [9, "#dedcd7"], [13, "#f5f4f1"]] as const;

/** One arched door in its moulded frame. On hover the leaf eases inward, showing the lit room behind; a click opens it. */
export function DoorView({ door, open, hovered, onEnter, startAngle }: DoorViewProps) {
  const leaf = `linear-gradient(112deg, color-mix(in srgb, ${door.color}, white 14%) 0%, ${door.color} 38%, color-mix(in srgb, ${door.color}, black 12%) 100%)`;
  const unlatched = open || hovered;
  const angle = open ? OPEN_ANGLE : hovered ? HOVER_ANGLE : 0;
  // a door that is already ajar has its handle down, so it can move straight away; closing never waits
  const lead = unlatched && !startAngle ? HANDLE_LEAD_S : 0;
  const ribs = `repeating-linear-gradient(90deg, rgba(255,255,255,.075) 0, rgba(255,255,255,.02) ${u(3)}, rgba(0,0,0,.17) ${u(6.5)}, rgba(255,255,255,.075) ${u(9)})`;

  return (
    <button type="button" onClick={(event) => onEnter(event.currentTarget)} aria-label={`Open ${door.title}`} className="@container relative block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b5048]">
      <div className="relative w-full" style={{ aspectRatio: `${FRAME_W} / ${FRAME_H}` }}>
        <div aria-hidden className="door-trim absolute inset-0">
          {MOULDING.map(([inset, colour]) => (
            <span key={inset} className="absolute bottom-0" style={{ left: u(inset), right: u(inset), top: u(inset), background: colour, borderRadius: ARCH, boxShadow: inset === 0 ? "0 0 0 1px rgba(0,0,0,.07), 0 6px 18px rgba(0,0,0,.16)" : "0 -1px 2px rgba(0,0,0,.10), inset 0 1px 0 rgba(255,255,255,.7)" }} />
          ))}
        </div>

        {/* the doorway: light from the room inside, seen as the leaf swings in */}
        <div className="doorway absolute bottom-0" style={{ left: u(20), right: u(19), top: u(19), perspective: 700 }}>
          <span aria-hidden className="absolute inset-0" style={{ borderRadius: ARCH, background: "radial-gradient(90% 45% at 70% 100%, #fffdf4, rgba(255,240,205,0) 75%), linear-gradient(100deg, #5d4526 0%, #b8945c 45%, #f3dfb4 100%)", boxShadow: "inset 3px 4px 10px rgba(0,0,0,.35)" }} />
          <motion.div
            className="absolute inset-0"
            style={{ transformOrigin: "left center", borderRadius: ARCH, background: leaf, boxShadow: "inset 0 0 0 1px rgba(0,0,0,.25)" }}
            initial={startAngle === undefined ? false : { rotateY: startAngle }}
            animate={{ rotateY: angle }}
            transition={{ duration: open ? 0.6 : 0.55, delay: lead, ease: [0.3, 0, 0.2, 1] }}
          >
            {/* recessed ribbed panel */}
            <span aria-hidden className="absolute" style={{ left: u(21), right: u(21), top: u(21), bottom: u(23), borderRadius: ARCH, background: ribs, boxShadow: `inset ${u(3)} ${u(6)} ${u(10)} rgba(0,0,0,.38), inset -1px -1px 0 rgba(255,255,255,.14), 0 0 0 1px rgba(0,0,0,.16)` }} />
            <NamePlate text={door.plate} />
            <Handle pressed={unlatched} />
          </motion.div>
        </div>

        {/* sits outside the leaf, so it stays flat and readable while the door swings */}
        <AnimatePresence>{hovered && !open && (
          <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="pointer-events-none absolute z-10 whitespace-nowrap rounded-full bg-[#1a1818] px-3.5 py-2 text-xs font-medium text-white shadow-[0_6px_14px_rgba(0,0,0,.25)]" style={{ right: u(8), bottom: u(66) }}>Click to enter</motion.span>
        )}</AnimatePresence>

        {/* plinth blocks at the foot of the frame */}
        {/* (the dark-theme filter goes on each block: on a wrapper it would become their positioning parent) */}
        {[{ left: u(-3) }, { right: u(-3) }].map((side, n) => (
          <span key={n} aria-hidden className="door-trim absolute bottom-0 bg-[#f2f0ed] shadow-[0_-1px_2px_rgba(0,0,0,.14),inset_0_3px_0_#e4e2de]" style={{ ...side, width: u(23), height: u(29) }} />
        ))}
      </div>
    </button>
  );
}
