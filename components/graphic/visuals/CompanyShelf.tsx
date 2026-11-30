"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { WorkCategory } from "@/lib/graphic-work";
import { Artwork } from "../Artwork";
import { companyGroups, pieces } from "../pieces";

// Where the three sheets of a company's folder come to rest: [left %, rotation].
const SPREAD = [[8, -5], [36.5, 1], [65, 6]] as const;

/** One folder per company: pick a name and its pieces are dealt onto the table. */
export function CompanyShelf({ category }: { category: WorkCategory }) {
  const groups = companyGroups(category);
  const [active, setActive] = useState(0);
  const group = groups[active];
  if (!group) return null;
  const anyReal = groups.some((g) => g.items.length > 0);
  // once there is real work anywhere, an empty company says so instead of showing samples
  const sheets = anyReal ? group.items.slice(0, 3) : pieces(group.items, 3);
  // one or two sheets sit in the middle of the table rather than to one side
  const shift = (3 - sheets.length) * 14;

  return (
    <div className="absolute inset-0 flex flex-col">
      <div role="group" aria-label="Companies" className="flex shrink-0 gap-1 overflow-x-auto border-b border-[var(--line)] p-2">
        {groups.map((g, i) => (
          <button key={g.name} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={`gd-mono relative shrink-0 cursor-pointer rounded-full px-3.5 py-2 text-[10px] transition-colors ${i === active ? "text-[var(--bg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}>
            {i === active && <motion.span layoutId="gd-company" className="absolute inset-0 rounded-full bg-[var(--fg)]" transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }} />}
            <span className="relative">{g.name}</span>
          </button>
        ))}
      </div>
      <div className="relative flex-1">
        <AnimatePresence mode="popLayout">
          <motion.div key={group.name} className="absolute inset-0" exit={{ opacity: 0, y: -16, transition: { duration: 0.25 } }}>
            {sheets.length === 0 && <p className="gd-mono absolute inset-0 grid place-items-center px-6 text-center text-[11px] text-[var(--muted)]">Work from {group.name} coming soon</p>}
            {sheets.map((image, i) => (
              <motion.div key={i} className="absolute top-[11%] h-[64%] w-[32%] lg:w-[27%] bg-[var(--gd-paper)] p-1.5 shadow-[0_18px_30px_rgba(0,0,0,.22)]" initial={{ left: "34%", rotate: 0, y: 40, opacity: 0 }} animate={{ left: `${SPREAD[i][0] + shift}%`, rotate: SPREAD[i][1], y: 0, opacity: 1 }} whileHover={{ y: -10, rotate: 0, zIndex: 5 }} transition={{ duration: 0.65, delay: i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}>
                <span className="relative block h-full w-full overflow-hidden"><Artwork image={image} index={active + i} label={group.name} sizes="240px" /></span>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
        <p className="gd-mono absolute inset-x-4 bottom-3 text-[10px] leading-relaxed text-[var(--muted)]"><span className="text-[var(--fg)]">{group.role}</span> · {group.period}{group.items.length > 3 && ` · +${group.items.length - 3} more in View all`}</p>
      </div>
    </div>
  );
}
