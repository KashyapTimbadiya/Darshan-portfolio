import { AnimatePresence, motion } from "motion/react";
import { pad, type Reel } from "@/lib/video-work";

interface ReelCaptionProps {
  readonly reel: Reel;
  readonly index: number;
  readonly count: number;
  readonly onOpen: () => void;
  /** Given when the reel at the front is playing by itself, so it can be stopped. */
  readonly preview?: { readonly held: boolean; readonly onToggle: () => void };
}

/** What is at the front: its number, name, client and kind, and the button that opens it. */
export function ReelCaption({ reel, index, count, onOpen, preview }: ReelCaptionProps) {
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
      {preview && (
        <button type="button" onClick={preview.onToggle} aria-label={preview.held ? "Play the preview" : "Pause the preview"} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--line)] bg-[var(--ve-panel)]">
          <svg aria-hidden viewBox="0 0 12 12" width="12" fill="currentColor"><path d={preview.held ? "M2 1l9 5-9 5z" : "M2 1h3v10H2zM7 1h3v10H7z"} /></svg>
        </button>
      )}
      <button type="button" onClick={onOpen} className="btn btn-solid shrink-0 cursor-pointer !py-1.5">
        <span className="hidden sm:inline">Play reel</span><span className="sm:hidden">Play</span>
        <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-[var(--ve-accent)] text-[10px] text-[#10120f]">▶</span>
      </button>
    </div>
  );
}
