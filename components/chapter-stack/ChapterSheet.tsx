import { motion } from "motion/react";
import type { StoryEntry } from "@/lib/data";

interface ChapterSheetProps {
  readonly entry: StoryEntry;
  readonly index: number;
  readonly count: number;
  readonly reduced: boolean;
}

const pad = (n: number): string => String(n).padStart(2, "0");

/** The printed face of one sheet: chapter label, date range, title and place. Uses existing story data only. */
export function ChapterSheet({ entry, index, count, reduced }: ChapterSheetProps) {
  return (
    <motion.div
      className="flex h-full flex-col justify-between px-8 py-3.5 text-left text-[#101010]"
      initial={{ opacity: 0, y: reduced ? 0 : 6 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.35, delay: reduced ? 0 : 0.12, ease: "easeOut" } }}
      exit={{ opacity: 0, y: reduced ? 0 : -5, transition: { duration: 0.18, ease: "easeIn" } }}
    >
      <div className="mono flex justify-between text-[10px] tracking-[0.1em] text-[#a19d94]">
        <span>CHAPTER {pad(index + 1)}</span>
        <span>{index === 0 ? "CURRENT" : `/ ${pad(count)}`}</span>
      </div>
      <div className="min-w-0">
        <p className="mono text-[10px] text-[#6b3b3b]">{entry.range}</p>
        <p className="truncate text-[1.1rem] font-bold leading-tight tracking-tight">{entry.title}</p>
        <p className="hidden truncate text-xs text-[#6f6b63] sm:block">{entry.org}</p>
      </div>
    </motion.div>
  );
}
