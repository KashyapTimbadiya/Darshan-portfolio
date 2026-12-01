"use client";

import { useMotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useOnScreen } from "@/components/web/use-on-screen";
import { nextWithVideo, type Reel } from "@/lib/video-work";
import { FrameVideo } from "./FrameVideo";
import { ReelCaption } from "./ReelCaption";
import { PlayGlyph, ReelPoster } from "./ReelPoster";
import { ReelTimeline } from "./ReelTimeline";
import { useVisitorBusy } from "./use-visitor-busy";

interface ReelRowProps {
  readonly reels: readonly Reel[];
  /** Whether the reel in the middle plays by itself: not for visitors who ask for less motion. */
  readonly autoplay: boolean;
  /** True while the full-screen viewer is open. */
  readonly paused: boolean;
  readonly onOpen: (index: number) => void;
  readonly bringToFront: (goTo: (index: number) => void) => void;
}

const CARD_W = "min(56vw, 250px, 38svh)"; // the last limit keeps a whole card on a short screen

/** The flat version: a row you swipe. The reel in the middle plays silently, unless less motion is asked for. */
export function ReelRow({ reels, autoplay, paused, onOpen, bringToFront }: ReelRowProps) {
  const row = useRef<HTMLUListElement>(null);
  const position = useMotionValue(0);
  const [index, setIndex] = useState(0);
  const visitorBusy = useVisitorBusy();
  const played = useMotionValue(-1); // how far through the playing reel is, for the timeline
  const onProgress = useCallback((fraction: number) => played.set(fraction), [played]);
  const inView = useOnScreen(row, 0.5);

  const onScroll = () => {
    const element = row.current;
    const first = element?.children[0] as HTMLElement | undefined;
    const second = element?.children[1] as HTMLElement | undefined;
    if (!element || !first || !second) return;
    const at = element.scrollLeft / (second.offsetLeft - first.offsetLeft);
    const clamped = Math.min(reels.length - 1, Math.max(0, at));
    position.set(clamped);
    setIndex(Math.round(clamped));
  };

  const goTo = useCallback((i: number) => {
    const element = row.current;
    const card = element?.children[i] as HTMLElement | undefined;
    if (!element || !card) return;
    element.scrollTo({ left: card.offsetLeft - (element.clientWidth - card.offsetWidth) / 2, behavior: "auto" });
  }, []);

  useEffect(() => bringToFront(goTo), [bringToFront, goTo]);

  /** When the reel in the middle ends, the row moves to the next one that has a video. */
  const moveOn = () => {
    const next = nextWithVideo(reels, index);
    if (next === null || document.hidden || visitorBusy()) return false;
    goTo(next); // sideways only: the page stays where it is
    return true;
  };

  return (
    <div className="ve-room space-y-6 px-5 py-14">
      <ul ref={row} onScroll={onScroll} className="ve-row relative -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto py-2" style={{ paddingInline: `calc(50% - ${CARD_W} / 2)` }}>
        {reels.map((reel, i) => (
          <li key={i} className="shrink-0 snap-center" style={{ width: CARD_W }}>
            <button type="button" onClick={() => onOpen(i)} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) goTo(i); }} aria-label={`Play ${reel.title}`} className="relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--ve-film)]">
              <ReelPoster reel={reel} index={i} />
              {autoplay && i === index && reel.src
                ? <FrameVideo src={reel.src} poster={reel.poster} playing={inView && !paused} muted onEnd={moveOn} onProgress={onProgress} />
                : <span className="absolute inset-0 grid place-items-center"><PlayGlyph /></span>}
            </button>
          </li>
        ))}
      </ul>
      <ReelCaption reel={reels[index]} index={index} count={reels.length} onOpen={() => onOpen(index)} />
      <ReelTimeline reels={reels} index={index} position={position} played={played} onSelect={goTo} />
    </div>
  );
}
