"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { timecode, type Reel } from "@/lib/video-work";
import { ownScroll, useOverflowing } from "./use-overflowing";

interface BinProps {
  readonly reels: readonly Reel[];
  readonly order: readonly number[];
  readonly lengths: readonly number[];
  readonly current: number;
  readonly onPick: (reelIndex: number) => void;
}

const SEARCH_FROM = 6; // fewer clips than this need no search box

/** The project bin: every reel, searchable once there are many. Picking one puts it on the monitor. */
export function Bin({ reels, order, lengths, current, onPick }: BinProps) {
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const list = useRef<HTMLUListElement>(null);
  const shown = reels.map((reel, i) => ({ reel, i })).filter(({ reel }) => !words || `${reel.title} ${reel.client} ${reel.kind}`.toLowerCase().includes(words));

  const over = useOverflowing(list, shown.length);
  return (
    <div className="ve-panel flex h-full min-h-0 flex-col rounded-xl">
      <div className="flex items-center justify-between border-b border-[var(--s-line)] px-3 py-2">
        <h3 className="ve-mono text-[11px] uppercase tracking-[0.12em] text-[var(--s-muted)]">Project bin</h3>
        <span className="ve-mono text-[10px] text-[var(--s-muted)]">{reels.length} {reels.length === 1 ? "item" : "items"}</span>
      </div>
      {reels.length >= SEARCH_FROM && (
        <label className="block border-b border-[var(--s-line)] px-3 py-2">
          <span className="sr-only">Search the clips</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clips…" className="w-full rounded-md border border-[var(--s-line)] bg-black/30 px-2.5 py-1.5 text-xs text-[var(--s-text)] placeholder:text-[var(--s-muted)] focus:border-[#a995ff] focus:outline-none" />
        </label>
      )}
      <ul ref={list} className="ve-scroll min-h-0 flex-1 space-y-1 overflow-y-auto p-2" {...ownScroll(over)}>
        {shown.map(({ reel, i }) => {
          const place = order.indexOf(i);
          const on = i === current;
          return (
            <li key={reel.src}>
              <button type="button" onClick={() => onPick(i)} aria-current={on ? "true" : undefined} className={`group flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition-colors ${on ? "bg-[#a995ff]/15 ring-1 ring-[#a995ff]/60" : "hover:bg-white/5"}`}>
                <span className="relative h-[54px] w-[30px] shrink-0 overflow-hidden rounded-[4px] bg-black">
                  <Image src={reel.poster} alt="" fill sizes="30px" className="object-cover transition-transform duration-300 group-hover:scale-110" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-[var(--s-text)]">{reel.title}</span>
                  <span className="block truncate text-[11px] text-[var(--s-muted)]">{reel.client} · {reel.kind}</span>
                </span>
                <span className="ve-mono shrink-0 text-right text-[10px] leading-tight text-[var(--s-muted)]">
                  {on ? <span className="text-[#ff7a7a]">● On air</span> : timecode(lengths[place] ?? 0).slice(3, 8)}
                </span>
              </button>
            </li>
          );
        })}
        {shown.length === 0 && <li className="px-2 py-6 text-center text-xs text-[var(--s-muted)]">No clip matches “{query}”.</li>}
      </ul>
    </div>
  );
}
