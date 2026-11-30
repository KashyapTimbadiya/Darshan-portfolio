import { motion, useIsPresent, type Variants } from "motion/react";
import type { Reel } from "@/lib/video-work";
import { FrameVideo } from "./FrameVideo";
import { ReelPoster } from "./ReelPoster";

// `custom` is the way we are going: 1 to the next reel, -1 to the one before
const slide: Variants = {
  enter: (direction: number) => ({ x: `${direction * 70}%`, rotateY: direction * 55, scale: 0.8, opacity: 0 }),
  centre: { x: "0%", rotateY: 0, scale: 1, opacity: 1 },
  leave: (direction: number) => ({ x: `${direction * -70}%`, rotateY: direction * -55, scale: 0.8, opacity: 0 }),
};

interface ViewerSlideProps {
  readonly reel: Reel;
  readonly index: number;
  readonly direction: number;
  readonly playing: boolean;
  readonly muted: boolean;
  readonly onSoundBlocked: () => void;
}

/** The large reel in the viewer, swinging in and out like a turning card. */
export function ViewerSlide({ reel, index, direction, playing, muted, onSoundBlocked }: ViewerSlideProps) {
  const present = useIsPresent(); // the reel on its way out stops at once, so only one is ever playing
  return (
    <motion.div custom={direction} variants={slide} initial="enter" animate="centre" exit="leave" transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }} className="absolute inset-0 overflow-hidden rounded-2xl bg-[#1c1e1a] shadow-2xl">
      <ReelPoster reel={reel} index={index} sizes="(min-width: 768px) 480px, 90vw" />
      {reel.src && <FrameVideo src={reel.src} poster={reel.poster} playing={present && playing} muted={!present || muted} onSoundBlocked={onSoundBlocked} />}
    </motion.div>
  );
}
