import { AnimatePresence, motion } from "motion/react";
import type { Piece } from "./build-timeline";

interface MiniSiteProps {
  readonly built: ReadonlySet<Piece>;
  readonly pointing: boolean;
  readonly pressed: boolean;
  readonly clicked: boolean;
  readonly shipped: boolean;
}

const SPRING = { type: "spring", stiffness: 240, damping: 20 } as const;
/** A part of the little website, flipping up into the page when its line of code has been written. */
const part = (on: boolean) => ({ initial: false as const, animate: on ? { opacity: 1, y: 0, rotateX: 0, scale: 1 } : { opacity: 0, y: 22, rotateX: -70, scale: 0.86 }, transition: SPRING });

/** The website the code on the left is describing. Plain boxes: it is a picture, not a page. */
export function MiniSite({ built, pointing, pressed, clicked, shipped }: MiniSiteProps) {
  return (
    <div className="relative h-full overflow-hidden rounded-xl bg-white text-[#14151c] [perspective:600px]">
      <motion.div {...part(built.has("nav"))} className="absolute inset-x-[7%] top-[6%] flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[11px] font-bold"><span className="h-3 w-3 rounded-[4px] bg-[#4a63e7]" />Studio</span>
        <span className="flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-6 rounded-full bg-[#d9dbe6]" />)}</span>
      </motion.div>
      <motion.div {...part(built.has("headline"))} className="absolute inset-x-[7%] top-[20%]">
        <span className="block text-[clamp(15px,1.9vw,26px)] font-extrabold leading-tight tracking-tight">Ideas,<br />shipped.</span>
        <span className="mt-2 block h-1.5 w-[62%] rounded-full bg-[#e3e5ee]" />
      </motion.div>
      <motion.div {...part(built.has("button"))} className="absolute left-[7%] top-[52%]">
        <motion.span animate={{ scale: pressed ? 0.9 : 1 }} className="relative block rounded-full bg-[#4a63e7] px-3.5 py-1.5 text-[10px] font-semibold text-white">
          {clicked ? "Let’s go ✓" : "Start now"}
          {pressed && <motion.span className="absolute inset-0 rounded-full border-2 border-[#4a63e7]" initial={{ scale: 1, opacity: 1 }} animate={{ scale: 1.9, opacity: 0 }} transition={{ duration: 0.45 }} />}
        </motion.span>
      </motion.div>
      <div className="absolute inset-x-[7%] bottom-[8%] grid h-[24%] grid-cols-3 gap-2 [perspective:500px]">
        {["#c9d3ff", "#e3d3ff", "#c9efe3"].map((color, i) => (
          <motion.span key={color} {...part(built.has("cards"))} transition={{ ...SPRING, delay: built.has("cards") ? i * 0.12 : 0 }} className="block rounded-lg p-1.5" style={{ background: color }}>
            <span className="block h-[46%] rounded-md bg-white/70" /><span className="mt-1.5 block h-1.5 w-[70%] rounded-full bg-black/15" />
          </motion.span>
        ))}
      </div>
      <motion.svg width="16" height="20" viewBox="0 0 16 20" className="absolute z-10 drop-shadow" initial={false} animate={pointing ? { left: "19%", top: "57%", opacity: 1 } : { left: "82%", top: "88%", opacity: 0 }} transition={{ duration: 0.75, ease: [0.4, 0, 0.2, 1] }}>
        <path d="M1 1v15l4-3.4 2.6 6 3-1.3-2.6-5.8H13z" fill="#111" stroke="#fff" strokeWidth="1.4" />
      </motion.svg>
      <AnimatePresence>
        {shipped && (
          <motion.div initial={{ y: -34, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -20, opacity: 0 }} transition={SPRING} className="absolute right-[5%] top-[22%] flex items-center gap-2 rounded-full bg-[#101116] py-1.5 pl-1.5 pr-3 text-[10px] font-semibold text-white shadow-lg">
            <span className="relative grid h-4 w-4 place-items-center rounded-full bg-[#33c38a] text-[9px]">✓<span className="wd-ping absolute inset-0 rounded-full border border-[#33c38a]" /></span>Shipped
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
