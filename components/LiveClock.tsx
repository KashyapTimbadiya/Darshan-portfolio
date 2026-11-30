"use client";

import { clockParts } from "./flip-clock/format";
import { useMinute } from "./flip-clock/useMinute";

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** The nav's "Local time" pill: the visitor's time and date as plain text. */
export function LiveClock({ className = "flex" }: { className?: string }) {
  const minute = useMinute(); // 0 until the page has loaded in the browser
  const t = clockParts(minute).short;
  const d = minute === 0 ? "" : date.format(new Date(minute * 60000)).replace(/(\d+) (\w+) (\d+)/, "$1 $2, $3");

  return (
    <div className={`items-center gap-[14px] whitespace-nowrap rounded-xl border border-[var(--line)] px-[14px] py-[9px] text-[13px] ${className}`}>
      <span className="text-[var(--muted)]">Local time</span>
      <span className="font-medium">{t}</span>
      <span className="hidden items-center gap-2 text-[var(--muted)] xl:flex"><i aria-hidden className="h-[3px] w-[3px] rounded-full bg-current" />{d}</span>
    </div>
  );
}

/** Plain-text time, e.g. "4:46pm" (used in the footer). */
export function ClockText() {
  return <>{clockParts(useMinute()).short}</>;
}
