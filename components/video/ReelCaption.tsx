import { AnimatePresence, motion } from "motion/react";
import { pad, type Reel } from "@/lib/video-work";

interface ReelCaptionProps {
  readonly reel: Reel;
  readonly index: number;
  readonly count: number;
  readonly onOpen: () => void;
}

/** What is at the front: its number, name, client and kind, and the button that opens it. */
export function ReelCaption({ reel, index, count, onOpen }: ReelCaptionProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1000px] items-center justify-between gap-4">
      <p className="sr-only" aria-live="polite">{`Reel ${index + 1} of ${count}: ${reel.title}`}</p>
      <div className="relative h-[60px] min-w-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={index} initial={{ y: 28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -28, opacity: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }} className="absolute inset-x-0 top-0">
            <p className="ve-label truncate text-[10px] text-[var(--muted)]"><span className="text-[var(--ve-accent-ink)]">Reel {pad(index + 1)} / {pad(count)}</span> · {reel.kind}</p>
            <h3 className="truncate text-xl font-bold leading-tight tracking-tight sm:text-2xl">{reel.title}</h3>
            <p className="truncate text-sm leading-tight text-[var(--muted)]">{reel.client}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <button type="button" onClick={onOpen} className="btn btn-solid shrink-0 cursor-pointer !py-1.5">
        <span className="hidden sm:inline">Play reel</span><span className="sm:hidden">Play</span>
        <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-[var(--ve-accent)] text-[10px] text-[#10120f]">▶</span>
      </button>
    </div>
  );
}
