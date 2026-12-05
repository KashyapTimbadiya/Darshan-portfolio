"use client";

import Image from "next/image";
import { AnimatePresence, motion, useIsPresent, type MotionValue, type Variants } from "motion/react";
import { useEffect, type RefObject } from "react";
import { pad, type Reel } from "@/lib/video-work";
import { FrameVideo } from "../FrameVideo";
import type { Look } from "./looks";
import { TimecodeText } from "./TimecodeText";

/** The transitions the monitor cycles through, one per cut, named on screen as an editor would. */
export const TRANSITIONS = ["Wipe", "Zoom blur", "Whip pan", "Glitch"] as const;

const shot: Variants = {
  enter: (kind: number) => [
    { clipPath: "inset(0 0 0 100%)", zIndex: 2 },
    { scale: 1.3, filter: "blur(14px)", opacity: 0, zIndex: 2 },
    { x: "100%", skewX: -10, filter: "blur(10px)", zIndex: 2 },
    { x: 0, opacity: 0, filter: "hue-rotate(90deg) saturate(3)", zIndex: 2 },
  ][kind],
  on: (kind: number) => [
    { clipPath: "inset(0 0 0 0%)", zIndex: 2, transition: { duration: 0.55, ease: [0.7, 0, 0.2, 1] as const } },
    { scale: 1, filter: "blur(0px)", opacity: 1, zIndex: 2, transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] as const } },
    { x: "0%", skewX: 0, filter: "blur(0px)", zIndex: 2, transition: { duration: 0.45, ease: [0.8, 0, 0.2, 1] as const } },
    { x: [14, -12, 8, -4, 0], opacity: [1, 0.4, 1, 0.7, 1], filter: ["hue-rotate(90deg) saturate(3)", "hue-rotate(-60deg) saturate(2)", "hue-rotate(0deg) saturate(1)"], zIndex: 2, transition: { duration: 0.42 } },
  ][kind],
  // the old shot stays underneath until the new one covers it
  out: (kind: number) => [
    { zIndex: 1, transition: { duration: 0.55 } },
    { zIndex: 1, opacity: 0, transition: { duration: 0.6 } },
    { x: "-60%", skewX: 10, filter: "blur(10px)", zIndex: 1, transition: { duration: 0.45, ease: [0.8, 0, 0.2, 1] as const } },
    { zIndex: 1, opacity: 0, transition: { duration: 0.2 } },
  ][kind],
};
const still: Variants = { enter: { opacity: 1 }, on: { opacity: 1 }, out: { opacity: 0, transition: { duration: 0 } } };

interface ShotProps {
  readonly reel: Reel;
  readonly kind: number;
  readonly reduced: boolean;
  readonly playing: boolean;
  readonly muted: boolean;
  readonly videoRef: RefObject<HTMLVideoElement | null>;
  readonly onReady: (video: HTMLVideoElement) => void;
  readonly onEnd: () => boolean;
  readonly onProgress: (fraction: number) => void;
  readonly onSoundBlocked: () => void;
}

/** One clip on the monitor. Only the shot that is staying plays; the one on its way out stops at once. */
function Shot({ reel, kind, reduced, playing, muted, videoRef, onReady, onEnd, onProgress, onSoundBlocked }: ShotProps) {
  const present = useIsPresent();

  useEffect(() => {
    const video = videoRef.current;
    if (!present || !video) return;
    const ready = () => onReady(video);
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) ready();
    video.addEventListener("loadedmetadata", ready);
    return () => video.removeEventListener("loadedmetadata", ready);
  }, [present, videoRef, onReady, reel.src]);

  return (
    <motion.div custom={kind} variants={reduced ? still : shot} initial="enter" animate="on" exit="out" className="absolute inset-0 bg-black will-change-transform">
      <Image src={reel.poster} alt="" fill sizes="(min-width: 1024px) 420px, 80vw" className="object-cover" draggable={false} />
      <FrameVideo
        src={reel.src}
        poster={reel.poster}
        playing={present && playing}
        muted={!present || muted}
        onEnd={present ? onEnd : undefined}
        onProgress={present ? onProgress : undefined}
        onSoundBlocked={onSoundBlocked}
        videoRef={present ? videoRef : undefined}
      />
    </motion.div>
  );
}

interface MonitorProps extends Omit<ShotProps, "kind"> {
  readonly cut: number;
  readonly place: number;
  readonly count: number;
  readonly look: Look;
  readonly time: MotionValue<number>;
  readonly paused: boolean;
  readonly monitorRef: RefObject<HTMLDivElement | null>;
}

/** The program monitor: the reel on air, with an editor's guides, timecode and a title for each new shot. */
export function Monitor({ cut, place, count, look, time, paused, monitorRef, ...shotProps }: MonitorProps) {
  const { reel, reduced } = shotProps;
  const kind = cut % TRANSITIONS.length;
  return (
    <div ref={monitorRef} className="ve-monitor relative aspect-[9/16] h-full max-w-full overflow-hidden rounded-[14px] bg-black shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)] ring-1 ring-white/10 max-lg:absolute max-lg:inset-0 max-lg:aspect-auto max-lg:rounded-none max-lg:ring-0">
      <div className="absolute inset-0" style={{ filter: look.filter === "none" ? undefined : look.filter }}>
        <AnimatePresence initial={false} custom={kind}>
          <Shot key={cut} kind={kind} {...shotProps} />
        </AnimatePresence>
      </div>

      {look.wash && <span aria-hidden className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: look.wash }} />}
      {look.grain && <span aria-hidden className="ve-grain pointer-events-none absolute inset-0" />}
      {look.scanlines && <span aria-hidden className="ve-scan pointer-events-none absolute inset-0" />}

      {/* the white frame of a hard cut */}
      {!reduced && (
        <AnimatePresence>
          {cut > 0 && <motion.span key={cut} aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-white mix-blend-overlay" initial={{ opacity: 0.85 }} animate={{ opacity: 0 }} transition={{ duration: 0.35 }} />}
        </AnimatePresence>
      )}

      <span aria-hidden className="ve-safe pointer-events-none absolute inset-[6%] z-10" />
      <div aria-hidden className="ve-mono pointer-events-none absolute inset-x-3 top-3 z-10 max-lg:top-8 flex items-center justify-between text-[10px] text-white/85">
        <span className="flex items-center gap-1.5 rounded bg-black/45 px-1.5 py-0.5 backdrop-blur-sm">
          {paused ? <><span className="inline-block h-2 w-2 bg-white/80" />Paused</> : <><span className="ve-rec inline-block h-2 w-2 rounded-full bg-[#ff4d4d]" />Program</>}
        </span>
        <span className="rounded bg-black/45 px-1.5 py-0.5 backdrop-blur-sm"><TimecodeText seconds={time} /></span>
      </div>

      {/* a lower third that slides in with every new shot */}
      <AnimatePresence mode="wait">
        <motion.div
          key={cut}
          className="pointer-events-none absolute bottom-[7%] left-[7%] right-[7%] z-10 max-lg:right-[22%]"
          initial={reduced ? false : { opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0, transition: { delay: reduced ? 0 : 0.45, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] as const } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
        >
          <span className="ve-mono block truncate text-[10px] uppercase tracking-[0.14em] text-white/70">{pad(place + 1)} / {pad(count)} · {reel.kind}</span>
          <span className="mt-1 inline-block bg-[#a995ff] px-2 py-1 text-lg font-extrabold uppercase leading-none tracking-tight text-[#0d0a1a]">{reel.title}</span>
          <span className="block w-fit bg-black/70 px-2 py-0.5 text-xs text-white/85">{reel.client}</span>
        </motion.div>
      </AnimatePresence>

      {/* the name of the transition just used */}
      {!reduced && cut > 0 && (
        <AnimatePresence>
          <motion.span key={cut} aria-hidden className="ve-mono pointer-events-none absolute left-1/2 top-[44%] z-10 -translate-x-1/2 rounded-full border border-white/30 bg-black/50 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-white backdrop-blur" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: [0, 1, 1, 0], scale: 1 }} transition={{ duration: 1.3, times: [0, 0.15, 0.7, 1] }}>
            Cut {pad(cut)} · {TRANSITIONS[kind]}
          </motion.span>
        </AnimatePresence>
      )}
    </div>
  );
}
