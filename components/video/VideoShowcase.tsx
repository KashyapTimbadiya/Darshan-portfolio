"use client";

import { HoverLetters } from "@/components/fx/HoverLetters";
import { motion } from "motion/react";
import type { ServicePageData } from "@/lib/data";
import { REELS } from "@/lib/video-work";
import { ClipCard } from "./ClipCard";
import { ReelSection } from "./ReelSection";
import "./video.css";
import { VideoHero } from "./VideoHero";

/** The Video Editor page: cover, the reels, and where the editing happens. */
export function VideoShowcase({ data }: { data: ServicePageData }) {
  return (
    <div className="ve">
      <VideoHero data={data} reels={REELS} />
      <ReelSection reels={REELS} />
      <section aria-labelledby="ve-work-title" className="ve-wide pb-24 pt-16">
        <div className="mx-auto max-w-[1186px]">
          <motion.h2 id="ve-work-title" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="text-[clamp(2rem,4vw,3.4rem)] font-bold tracking-tight">
            <HoverLetters text="Where I edit" />
          </motion.h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {data.projects.map((project, i) => <ClipCard key={project.name} project={project} index={i} />)}
          </ul>
        </div>
      </section>
    </div>
  );
}
