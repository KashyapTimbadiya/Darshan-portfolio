"use client";

import { useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { clockParts } from "./format";
import { FlipTile } from "./FlipTile";
import { useMinute } from "./useMinute";

const WAVE_COOLDOWN_MS = 2500;

interface FlipClockProps {
  className?: string;
}

/**
 * The time and date as mechanical split-flap tiles. Tiles count up when the page loads, flip one step at a
 * time as the minute changes, and ripple when the pill is hovered. The label and the date only appear
 * on wide screens, so the nav links never get crowded.
 */
export function FlipClock({ className = "" }: FlipClockProps) {
  const minute = useMinute();
  const reduced = usePrefersReducedMotion();
  const parts = clockParts(minute);
  const [wave, setWave] = useState(0);
  const lastWave = useRef(0);

  const tile = (ch: string, i: number, offset: number) => <FlipTile key={i + offset} value={ch} index={i + offset} wave={wave} still={reduced} />;
  const group = (text: string, offset: number) => text.split("").map((ch, i) => tile(ch, i, offset));

  return (
    <div
      className={`items-center gap-3 rounded-xl border border-[var(--line)] px-3 py-[7px] text-[13px] ${className}`}
      onPointerEnter={() => {
        const now = Date.now();
        if (now - lastWave.current > WAVE_COOLDOWN_MS) { lastWave.current = now; setWave((w) => w + 1); }
      }}
    >
      <span className="sr-only">{parts.spoken ? `Local time ${parts.spoken}` : "Local time"}</span>
      <span aria-hidden className="hidden text-[var(--muted)] xl:inline">Local time</span>

      <span aria-hidden className="flex items-center gap-[2px]">
        {group(parts.hour, 0)}
        <span className="mx-[3px] flex flex-col gap-[5px]" style={reduced ? undefined : { animation: "caret-blink 1s steps(1) infinite" }}>
          <i className="h-[3px] w-[3px] rounded-full bg-[var(--fg)]" /><i className="h-[3px] w-[3px] rounded-full bg-[var(--fg)]" />
        </span>
        {group(parts.minute, 2)}
        <span className="ml-[5px] flex gap-[2px]">{group(parts.ampm, 4)}</span>
      </span>

      <span aria-hidden className="hidden items-center gap-[2px] border-l border-[var(--line)] pl-3 xl:flex">
        {group(parts.day, 6)}
        <span className="ml-[5px] flex gap-[2px]">{group(parts.month, 8)}</span>
        <span className="ml-[5px] flex gap-[2px]">{group(parts.year, 11)}</span>
      </span>
    </div>
  );
}
