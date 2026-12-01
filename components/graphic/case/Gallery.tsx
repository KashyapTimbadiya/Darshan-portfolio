"use client";

import { playSound } from "@/lib/sound/engine";
import { motion } from "motion/react";
import { Artwork } from "../Artwork";
import type { OpenSlot, Slot } from "./types";

const WIDE = 1.9; // wider than this (banners) gets a full row to itself

function Tile({ slot, onOpen, delay, sizes }: { slot: Slot; onOpen: OpenSlot; delay: number; sizes: string }) {
  const { image } = slot;
  return (
    <motion.figure className="mb-5 break-inside-avoid sm:mb-6" initial={{ opacity: 0, y: 70, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.85, delay, ease: [0.2, 0.8, 0.2, 1] }}>
      <button type="button" data-sound="own no-hover" onPointerEnter={(e) => { if (e.pointerType === "mouse") playSound("tile", { pitch: slot.index % 5 }); }} onClick={() => onOpen(slot)} aria-label={`View ${image.alt}`} className="gd-tile group relative block w-full cursor-zoom-in" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
        <span className="absolute inset-0 overflow-hidden rounded-[inherit]">
          <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.06]"><Artwork image={image} sizes={sizes} /></span>
        </span>
      </button>
      <figcaption className="gd-mono mt-3 flex justify-between gap-3 text-[10px] text-[var(--muted)]"><span>{image.caption}</span><span aria-hidden>{String(slot.index + 1).padStart(2, "0")}</span></figcaption>
    </motion.figure>
  );
}

/** Every design of a section, each in its own true shape: nothing is cropped. */
export function Gallery({ slots, onOpen }: { slots: readonly Slot[]; onOpen: OpenSlot }) {
  const wide = slots.filter((s) => s.image.width / s.image.height > WIDE);
  const rest = slots.filter((s) => s.image.width / s.image.height <= WIDE);
  return (
    <div className="gd-wide mt-10">
      {wide.map((slot) => <Tile key={slot.image.src} slot={slot} onOpen={onOpen} delay={0} sizes="(max-width: 767px) 1px, 90vw" />)}
      <div className="columns-1 gap-5 sm:columns-2 sm:gap-6 xl:columns-3">
        {rest.map((slot, i) => <Tile key={slot.image.src} slot={slot} onOpen={onOpen} delay={(i % 3) * 0.1} sizes="(max-width: 767px) 1px, (min-width: 1280px) 31vw, (min-width: 640px) 46vw, 92vw" />)}
      </div>
    </div>
  );
}
