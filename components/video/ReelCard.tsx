import { motion, useTransform, type MotionValue } from "motion/react";
import type { Reel } from "@/lib/video-work";
import { FrameVideo } from "./FrameVideo";
import { PlayGlyph, ReelPoster } from "./ReelPoster";
import { distanceFromFront, type RingGeometry } from "./ring-math";

interface ReelCardProps {
  readonly reel: Reel;
  readonly index: number;
  readonly count: number;
  readonly geometry: RingGeometry;
  readonly turn: MotionValue<number>;
  readonly front: boolean;
  readonly withVideo: boolean;
  readonly playing: boolean;
  /** Asked when the reel ends; false plays it again. */
  readonly onEnd: () => boolean;
  readonly onProgress: (fraction: number) => void;
  readonly onChoose: (index: number) => void;
  readonly register: (index: number, element: HTMLButtonElement | null) => void;
}

/** One reel standing on the ring. Cards further round fade into the room. */
export function ReelCard({ reel, index, count, geometry, turn, front, withVideo, playing, onEnd, onProgress, onChoose, register }: ReelCardProps) {
  // the fading is done by a veil on top: fading the card itself would flatten the ring
  const veil = useTransform(turn, (v) => Math.min(0.82, distanceFromFront(index, v, count) * 0.3));
  const pointerEvents = useTransform(turn, (v) => (distanceFromFront(index, v, count) * geometry.step < 80 ? "auto" : "none"));
  return (
    <motion.button
      ref={(element) => register(index, element)}
      type="button"
      tabIndex={front ? 0 : -1}
      aria-hidden={!front}
      aria-label={`Play ${reel.title}`}
      // only the keyboard comes through here: mouse and finger are read by the ring (see use-card-pointer.ts)
      onClick={(e) => { if (e.detail === 0) onChoose(index); }}
      className="ve-card group absolute inset-0 cursor-pointer overflow-hidden rounded-2xl bg-[var(--ve-film)]"
      style={{ transform: `rotateY(${index * geometry.step}deg) translateZ(${geometry.radius}px)`, pointerEvents }}
    >
      <ReelPoster reel={reel} index={index} />
      {withVideo && reel.src && <FrameVideo src={reel.src} poster={reel.poster} playing={playing} muted onEnd={onEnd} onProgress={onProgress} />}
      <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-[var(--ve-accent)] transition-transform duration-500" style={{ transform: `scaleX(${front ? 1 : 0})` }} />
      {/* over a reel that is playing, the play mark would look as if it had stopped */}
      {front && !(withVideo && reel.src) && <span className="pointer-events-none absolute inset-0 grid place-items-center"><PlayGlyph className="h-14 w-14 transition-transform duration-300 group-hover:scale-110" /></span>}
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 bg-[var(--ve-stage)]" style={{ opacity: veil }} />
    </motion.button>
  );
}
