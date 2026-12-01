"use client";

import { HoverLetters } from "@/components/fx/HoverLetters";
import { useChangeCue } from "@/lib/sound/use-change-cue";
import { playSound } from "@/lib/sound/engine";
import { motion, useMotionValueEvent, useScroll, type MotionStyle } from "motion/react";
import { useRef, useState } from "react";
import { STORY } from "@/lib/data";
import { ChapterCounter } from "./story/ChapterCounter";
import { Milestone } from "./story/Milestone";
import { StoryBackdrop } from "./story/StoryBackdrop";
import { TimelineRail } from "./story/TimelineRail";
import { useStoryMotion } from "./story/use-story-motion";
import { YearDigits } from "./YearDigits";

export function Timeline() {
  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setIdx(Math.min(STORY.length - 1, Math.max(0, Math.floor(p * STORY.length))));
  });
  const [prevIdx, setPrevIdx] = useState(0);
  const [dir, setDir] = useState(1);
  if (idx !== prevIdx) { setPrevIdx(idx); setDir(idx > prevIdx ? 1 : -1); } // which way the year rolls
  const { position, tail } = useStoryMotion(scrollYProgress, STORY.length);
  const cur = STORY[idx];

  // a page turning, higher going forward in the list and lower going back
  useChangeCue(idx, (next, before) => playSound("chapter", { pitch: next > before ? Math.min(5, next) : Math.max(0, next - 2) }));

  return (
    <section id="my-story" ref={ref} style={{ height: `${STORY.length * 80}vh` }} className="story-section relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        <StoryBackdrop gradient={cur.gradient} />
        <div className="relative mx-auto grid h-full max-w-[1226px] items-center gap-8 px-5 pt-16 md:grid-cols-2">
          <div>
            <span className="eyebrow">My story</span>
            <h2 className="mt-0.5 text-[clamp(1.9rem,2.8vw,3.2rem)] font-bold leading-[1.2] tracking-[-0.025em]"><HoverLetters text="Let's go back in time." /></h2>
            <div className="mt-[clamp(0.4rem,0.9vw,1.05rem)] text-[clamp(6rem,15vw,11rem)] md:text-[clamp(6rem,9.6vw,11rem)]">
              <div className="flex h-[1em] items-center overflow-hidden leading-none">
                <YearDigits year={cur.year} dir={dir} className="font-bold leading-[1] tracking-[0.01em]" />
              </div>
            </div>
            <p className="story-range mt-[clamp(0.25rem,0.65vw,0.75rem)]">{cur.range}</p>
            <ChapterCounter idx={idx} count={STORY.length} progress={scrollYProgress} />
            {/* The paper chapter stack is switched off to match the reference. To bring it back, import ChapterStack
            from "./chapter-stack/ChapterStack" and add: <ChapterStack idx={idx} sectionRef={ref} /> */}
          </div>
          <div className="relative h-[60vh] overflow-hidden pl-12 [mask-image:linear-gradient(transparent,#000_12px,#000_85%,transparent)] md:[mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)]">
            <motion.ul className="relative will-change-transform [--anchor:12px] [--row:330px] md:[--anchor:max(12px,calc(30vh_-_130px))] md:[--row:340px] lg:[--row:280px]" style={{ "--pos": position, "--tail": tail, transform: "translateY(calc(var(--anchor) - var(--pos) * var(--row)))" } as unknown as MotionStyle}>
              <TimelineRail count={STORY.length} />
              {STORY.map((s, n) => <Milestone key={`${s.title}-${s.org}`} entry={s} active={n === idx} />)}
            </motion.ul>
          </div>
        </div>
      </div>
    </section>
  );
}
