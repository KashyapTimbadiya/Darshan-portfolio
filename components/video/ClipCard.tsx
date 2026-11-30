"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent } from "react";
import type { Project } from "@/lib/data";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { pad } from "@/lib/video-work";

const SPRING = { stiffness: 220, damping: 20 };
const TILT = 9; // degrees at the edges

/** A project on a strip of film that tips towards the pointer, with its words floating just above it. */
export function ClipCard({ project, index }: { project: Project; index: number }) {
  const reduced = usePrefersReducedMotion();
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, SPRING);
  const rotateY = useSpring(tiltY, SPRING);

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - box.left) / box.width - 0.5) * TILT * 2);
    tiltX.set((0.5 - (e.clientY - box.top) / box.height) * TILT * 2);
  };
  const rest = () => { tiltX.set(0); tiltY.set(0); };

  return (
    // the outer box swings in and stays flat for the pointer; only the card inside tips
    <motion.li initial={{ opacity: 0, y: 70 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.85, delay: index * 0.12, ease: [0.2, 0.8, 0.2, 1] }}>
      <div className="h-full [perspective:900px]" onPointerMove={onPointerMove} onPointerLeave={rest}>
        <motion.article className="ve-film h-full rounded-xl px-3 py-2.5 shadow-[0_26px_44px_-24px_rgba(0,0,0,.6)] [transform-style:preserve-3d]" style={{ rotateX, rotateY }}>
          <div aria-hidden className="ve-sprockets" />
          <div className="my-2.5 rounded-md border border-white/10 bg-white/[0.04] px-5 py-6 [transform:translateZ(26px)]">
            <p className="ve-label flex justify-between gap-3 text-[10px] text-white/55"><span>{project.kind}</span><span aria-hidden>Clip {pad(index + 1)}</span></p>
            <h3 className="mt-3 text-2xl font-bold tracking-tight">{project.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">{project.blurb}</p>
            {project.href && <a href={project.href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm underline">Live site ↗</a>}
          </div>
          <div aria-hidden className="ve-sprockets" />
        </motion.article>
      </div>
    </motion.li>
  );
}
