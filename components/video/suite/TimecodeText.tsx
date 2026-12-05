"use client";

import { useMotionValueEvent, type MotionValue } from "motion/react";
import { useRef } from "react";
import { timecode } from "@/lib/video-work";

/** A running timecode. It writes straight into the page, so a clock that changes every frame costs no renders. */
export function TimecodeText({ seconds, className = "" }: { seconds: MotionValue<number>; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useMotionValueEvent(seconds, "change", (v) => { if (ref.current) ref.current.textContent = timecode(v); });
  return <span ref={ref} className={`tabular-nums ${className}`}>{timecode(seconds.get())}</span>;
}
