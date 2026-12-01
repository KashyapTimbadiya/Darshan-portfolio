import { motion, useTransform, type MotionValue } from "motion/react";
import { pad, type Reel } from "@/lib/video-work";

interface ReelTimelineProps {
  readonly reels: readonly Reel[];
  readonly index: number;
  /** Position along the reels, from 0 to count - 1, moving continuously. */
  readonly position: MotionValue<number>;
  /** How far through the reel at the front is (0 to 1), or -1 if none is playing. */
  readonly played: MotionValue<number>;
  readonly onSelect: (index: number) => void;
}

const GAP = 3; // px between clips

/** An editing timeline: one clip per reel, and a playhead that runs across a clip in step with its playing reel. */
export function ReelTimeline({ reels, index, position, played, onSelect }: ReelTimelineProps) {
  const count = reels.length;
  const left = useTransform(() => {
    const at = position.get();
    const through = played.get();
    // nothing playing: the playhead shows where you are, in the middle of a clip
    if (through < 0) return `${((at + 0.5) / count) * 100}%`;
    const step = `((100% + ${GAP}px) / ${count})`; // from the start of one clip to the start of the next
    return `calc(${step} * ${index} + (${step} - ${GAP}px) * ${Math.min(1, through)})`;
  });
  return (
    <nav aria-label="Reel timeline" className="mx-auto w-full max-w-[1000px]">
      <div aria-hidden className="ve-ruler" />
      <div className="relative mt-1.5">
        <ol className="flex" style={{ gap: GAP }}>
          {reels.map((reel, i) => (
            <li key={i} className="min-w-0 flex-1">
              <button type="button" onClick={() => onSelect(i)} aria-current={i === index ? "true" : undefined} aria-label={`Reel ${i + 1} of ${count}: ${reel.title}`} className={`flex h-12 w-full cursor-pointer flex-col justify-between overflow-hidden rounded-md border px-1 py-1 text-left transition-colors duration-300 sm:px-1.5 ${i === index ? "border-transparent bg-[var(--ve-accent)] text-[#10120f]" : "border-[var(--line)] bg-[var(--ve-panel)] text-[var(--muted)] hover:text-[var(--fg)]"}`}>
                <span aria-hidden className="ve-label text-[9px] tabular-nums leading-none">{pad(i + 1)}</span>
                <span aria-hidden className="ve-wave block h-4 w-full opacity-60" />
              </button>
            </li>
          ))}
        </ol>
        <motion.span aria-hidden className="pointer-events-none absolute -bottom-1 -top-3 w-[2px] -translate-x-1/2 bg-[var(--fg)]" style={{ left }}>
          <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-[var(--fg)]" />
        </motion.span>
      </div>
    </nav>
  );
}
