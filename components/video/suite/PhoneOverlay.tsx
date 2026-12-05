"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import type { ReactNode } from "react";
import type { Look } from "./looks";

export type Sheet = "timeline" | "clips" | "looks" | "info";

interface PhoneOverlayProps {
  readonly lengths: readonly number[];
  readonly starts: readonly number[];
  readonly at: number;
  readonly time: MotionValue<number>;
  readonly paused: boolean;
  readonly muted: boolean;
  readonly look: Look;
  readonly sheet: Sheet | null;
  readonly onSheet: (sheet: Sheet) => void;
  readonly onSelect: (place: number) => void;
  readonly onSound: () => void;
  readonly onFullScreen: () => void;
}

/** How far through its own clip the sequence is, 0 to 1. */
function useClipFill(time: MotionValue<number>, start: number, length: number) {
  return useTransform(time, (t) => (length > 0 ? Math.min(1, Math.max(0, (t - start) / length)) : 0));
}

function Segment({ place, at, start, length, time, onSelect }: { place: number; at: number; start: number; length: number; time: MotionValue<number>; onSelect: (place: number) => void }) {
  const fill = useClipFill(time, start, length);
  return (
    <button type="button" onClick={() => onSelect(place)} aria-label={`Clip ${place + 1}`} aria-current={place === at ? "true" : undefined} className="flex h-5 min-w-1 flex-1 items-center">
      <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-white/30">
        {place < at && <span className="absolute inset-0 bg-white" />}
        {place === at && <motion.span className="absolute inset-0 origin-left bg-white" style={{ scaleX: fill }} />}
      </span>
    </button>
  );
}

const RAIL = "grid h-11 w-11 place-items-center rounded-full bg-black/45 text-[17px] text-white shadow-lg ring-1 ring-white/15 backdrop-blur-md transition-transform active:scale-90";

/**
 * On a phone the monitor fills the screen like a reel app: a progress bar per clip along the top, the editor's
 * panels behind round buttons down the right, and a play sign while paused. Wide screens never see any of it.
 */
export function PhoneOverlay({ lengths, starts, at, time, paused, muted, look, sheet, onSheet, onSelect, onSound, onFullScreen }: PhoneOverlayProps) {
  const rail: readonly { id: Sheet; label: string; icon: ReactNode }[] = [
    { id: "timeline", label: "Timeline", icon: <svg viewBox="0 0 20 20" width="19" fill="currentColor" aria-hidden><rect x="2" y="4" width="9" height="4" rx="1" /><rect x="9" y="12" width="9" height="4" rx="1" /><rect x="13" y="1" width="1.6" height="18" rx=".8" fill="#ff6b6b" /></svg> },
    { id: "clips", label: "Clips", icon: <svg viewBox="0 0 20 20" width="18" fill="currentColor" aria-hidden><rect x="2" y="3" width="16" height="3" rx="1" /><rect x="2" y="8.5" width="16" height="3" rx="1" /><rect x="2" y="14" width="16" height="3" rx="1" /></svg> },
    { id: "looks", label: "Looks", icon: <span aria-hidden className="h-5 w-5 rounded-full ring-2 ring-white/70" style={{ background: `linear-gradient(135deg, ${look.swatch[0]} 50%, ${look.swatch[1]} 50%)` }} /> },
    { id: "info", label: "Clip info", icon: <span aria-hidden className="font-serif text-lg italic leading-none">i</span> },
  ];
  return (
    <div className="lg:hidden">
      {/* one bar per clip, all the same width (as in story apps): each fills over its own clip's length */}
      <nav aria-label="Clips" className="absolute inset-x-3 top-1.5 z-20 flex gap-1">
        {lengths.map((length, place) => <Segment key={place} place={place} at={at} start={starts[place] ?? 0} length={length} time={time} onSelect={onSelect} />)}
      </nav>

      {paused && (
        <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-20 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-2xl text-white backdrop-blur-md">▶</span>
      )}

      <div className="absolute bottom-[24%] right-3 z-20 flex flex-col items-center gap-3">
        <button type="button" data-reel-sound onClick={onSound} aria-pressed={!muted} aria-label={muted ? "Sound on" : "Sound off"} className={RAIL}>
          <span aria-hidden>{muted ? "🔇" : "🔊"}</span>
        </button>
        {rail.map((r) => (
          <button key={r.id} type="button" onClick={() => onSheet(r.id)} aria-expanded={sheet === r.id} aria-label={r.label} className={`${RAIL} ${sheet === r.id ? "!bg-[#a995ff] !text-[#0d0a1a]" : ""}`}>{r.icon}</button>
        ))}
        <button type="button" onClick={onFullScreen} aria-label="Full screen" className={RAIL}>
          <svg viewBox="0 0 20 20" width="17" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5" /></svg>
        </button>
      </div>
    </div>
  );
}
