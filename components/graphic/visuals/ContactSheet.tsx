"use client";

import { motion } from "motion/react";
import type { WorkCategory } from "@/lib/graphic-work";
import { Artwork } from "../Artwork";
import { pieces } from "../pieces";

/** A photographer-style contact sheet: numbered frames that develop one after another. */
export function ContactSheet({ category }: { category: WorkCategory }) {
  const frames = pieces(category.items, 8).slice(0, 8);
  return (
    <div className="absolute inset-0 grid grid-cols-2 grid-rows-4 gap-2.5 p-4 sm:grid-cols-4 sm:grid-rows-2 sm:gap-4 sm:p-7">
      {frames.map((image, i) => (
        <motion.figure key={i} className="flex min-h-0 flex-col" initial={{ opacity: 0, filter: "blur(8px) grayscale(1)" }} whileInView={{ opacity: 1, filter: "blur(0px) grayscale(0)" }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.09 }}>
          <span className="relative block min-h-0 flex-1 overflow-hidden rounded-[3px] shadow-[0_8px_18px_rgba(0,0,0,.2)] transition-transform duration-300 hover:z-10 hover:scale-[1.06]">
            <Artwork image={image} index={i + 1} label={category.short} sizes="240px" />
          </span>
          <figcaption className="gd-mono mt-1.5 flex justify-between text-[9px] text-[var(--muted)]"><span>▸ {String(i + 1).padStart(2, "0")}</span><span className="truncate pl-2">{image?.caption ?? "Concept"}</span></figcaption>
        </motion.figure>
      ))}
    </div>
  );
}
