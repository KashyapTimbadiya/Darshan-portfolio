import { motion, useTransform, type MotionValue } from "motion/react";
import type { WebProject } from "@/lib/web-work";
import { LaptopKeyboard } from "./LaptopKeyboard";
import { ScreenVideo } from "./ScreenVideo";
import { SHOW_STAGE_EFFECTS } from "./showroom-math";
import { LID_SHUT } from "./use-lid";

const DEPTH = 0.625; // how far the base comes forward, for each pixel of width: as deep as the lid is tall, so it shuts flush
const THICK = 0.019; // how thick the base is, for each pixel of width
const GLOW_STOP = 24; // px: the glow spreads about 17px past its box, so this keeps it behind the front edge

interface LaptopProps {
  readonly project: WebProject;
  readonly width: number;
  readonly lid: MotionValue<number>;
  readonly showVideo: boolean;
  readonly playing: boolean;
  readonly onOpen: () => void;
}

/** A laptop drawn in CSS: a lid that really hinges, a keyboard deck and the front edge. */
export function Laptop({ project, width, lid, showVideo, playing, onOpen }: LaptopProps) {
  const depth = Math.round(width * DEPTH);
  const screen = Math.round(width / 1.6);
  const thick = Math.max(7, Math.round(width * THICK));
  const lidThick = Math.max(4, Math.round(thick * 0.6));
  const dark = useTransform(lid, [LID_SHUT, -55, 0], [1, 0.75, 0]); // the screen wakes as the lid comes up
  const rim = useTransform(lid, [LID_SHUT, -55, -30], [1, 1, 0]);
  return (
    <div className="relative [transform-style:preserve-3d]" style={{ width, height: screen }}>
      {/* the base, lying flat and coming towards you from the hinge. Inside it, "down" is towards you, and +z is up */}
      {/* the glow lies just under the base and stops short of the front, so its colour never washes over the front edge */}
      {SHOW_STAGE_EFFECTS && <span aria-hidden className="pointer-events-none absolute left-0 rounded-t-[4px]" style={{ top: screen, width, height: depth - GLOW_STOP, transformOrigin: "50% 0", transform: "rotateX(90deg) translateZ(-3px)", boxShadow: `0 0 70px -18px ${project.accent}` }} />}
      <div aria-hidden className="wd-deck absolute left-0 rounded-t-[4px] [container-type:inline-size] [transform-style:preserve-3d]" style={{ top: screen, width, height: depth, transformOrigin: "50% 0", transform: "rotateX(90deg)" }}>
        <span className="wd-hinge absolute left-[13%] top-0 h-[3.2%] w-[74%] rounded-b-full" />
        <LaptopKeyboard accent={project.accent} wave={project.slug} />
        <span className="wd-speaker absolute left-[2.6%] top-[8.5%] h-[53%] w-[6.4%]" />
        <span className="wd-speaker absolute right-[2.6%] top-[8.5%] h-[53%] w-[6.4%]" />
        <span className="wd-trackpad absolute left-[30.5%] top-[65.5%] h-[31%] w-[39%] rounded-[1.1cqw]" />
      </div>
      {/* the front edge: one plain piece. Its top is square and laps 1px over the base, so the two read as solid */}
      <div aria-hidden className="wd-lip absolute left-0 rounded-b-[11px]" style={{ top: screen - 1, width, height: thick + 1, transform: `translateZ(${depth - 0.5}px)` }} />
      <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateX: lid, transformOrigin: "50% 100%" }}>
        <div className="wd-face wd-lid-front absolute inset-0 rounded-t-[18px] p-[1.7%]">
          <span aria-hidden className="absolute left-1/2 top-[0.55%] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[#1c2733] ring-1 ring-white/15" />
          <button type="button" onClick={onOpen} aria-label={`Watch the ${project.name} recording full screen`} className="group relative block h-full w-full cursor-pointer overflow-hidden rounded-[10px] bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--wd-accent)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- a still frame that must be there the moment the screen swaps */}
            <img src={project.poster} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
            {showVideo && <ScreenVideo key={project.slug} src={project.video} poster={project.poster} playing={playing} label={`Screen recording of ${project.name}`} />}
            <span aria-hidden className="wd-glare wd-sweep pointer-events-none absolute inset-0" />
            <motion.span aria-hidden className="pointer-events-none absolute inset-0 bg-[#050507]" style={{ opacity: dark }} />
            <span aria-hidden className="absolute inset-0 grid place-items-center bg-black/0 opacity-0 transition duration-300 group-hover:bg-black/35 group-hover:opacity-100 group-focus-visible:opacity-100">
              <span className="wd-label flex translate-y-3 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[11px] font-bold text-[#121216] transition-transform duration-300 group-hover:translate-y-0">▶ Watch full screen</span>
            </span>
          </button>
        </div>
        {/* the lid's thickness, seen only as it comes down: shut, it is the upper half of the front edge */}
        <motion.span aria-hidden className="wd-rim absolute left-[14px] right-[14px] top-0" style={{ height: lidThick, transformOrigin: "50% 0%", rotateX: -90, opacity: rim }} />
        <div aria-hidden className="wd-face wd-lid-back absolute inset-0 grid place-items-center rounded-t-[18px]" style={{ transform: `rotateY(180deg) translateZ(${lidThick}px)` }}>
          <span className="h-[16%] w-[10%] rounded-full" style={{ background: project.accent, boxShadow: `0 0 40px ${project.accent}` }} />
        </div>
      </motion.div>
    </div>
  );
}
