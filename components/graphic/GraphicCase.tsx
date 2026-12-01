"use client";

import { motion, useScroll } from "motion/react";
import { useCallback, useLayoutEffect, useState } from "react";
import { ALL_WORK, GRAPHIC_WORK, type WorkImage } from "@/lib/graphic-work";
import { ArcWheel } from "./case/ArcWheel";
import { CaseHero } from "./case/CaseHero";
import { CaseIntro } from "./case/CaseIntro";
import { FigureHeader } from "./case/FigureHeader";
import { MarqueeRows } from "./case/MarqueeRows";
import { toSlots, type Slot } from "./case/types";
import { useScrollInput } from "./case/use-scroll-input";
import "./graphic.css";
import { GraphicSection } from "./GraphicSection";
import { Lightbox } from "./Lightbox";
import { SectionIndex } from "./SectionIndex";

const isUpright = (image: WorkImage) => image.width / image.height <= 1.05; // survives a tall card's crop
const byName = (...names: string[]) => names.flatMap((name) => ALL_WORK.filter((i) => i.src.endsWith(`/${name}.webp`)));

const WALL = toSlots(byName("hero-croissant", "qura-campaign", "cups", "navratri-day-4", "business-cards", "rudrax-creative", "classic-crunch", "white-fumes-cafe", "yoga-signature", "taste-is-back", "lakecity-handicrafts"));
const WHEEL = toSlots(ALL_WORK.filter(isUpright));
const ROWS = toSlots(ALL_WORK);

const INTRO = {
  label: "Brands, social and posters",
  lead: "Brand identity, logos, social media creatives and posters. Every design is on this one page: scroll through it, and choose any piece to see it whole.",
  facts: [
    ["Covers", GRAPHIC_WORK.map((s) => s.title).join(", ")],
    ["Tools", "Photoshop, Illustrator, Canva"],
  ],
  stats: [["Sections", String(GRAPHIC_WORK.length).padStart(2, "0")]],
} as const;

/** What is enlarged: a design, within the list it was chosen from (so the arrows step through that list). */
interface Zoom { readonly images: readonly WorkImage[]; readonly start: number }

/** The whole Graphic Design page, told as one long case study with a section for each kind of work. */
export function GraphicCase() {
  const { scrollY, scrollYProgress } = useScroll(); // the page's position drives the wall, its title and the progress line
  const wallInput = useScrollInput(scrollY); // also hears scrolling up while already at the top
  const [zoom, setZoom] = useState<Zoom | null>(null);
  const [holding, setHolding] = useState(false); // the opening wall is being held
  // leaving the page (even one the browser keeps for Back) closes the enlarged design
  useLayoutEffect(() => () => setZoom(null), []);

  const openFrom = useCallback((images: readonly WorkImage[]) => (slot: Slot) => setZoom({ images, start: Math.max(0, images.indexOf(slot.image)) }), []);
  const openAny = openFrom(ALL_WORK);
  const still = zoom !== null;
  const fade = { opacity: holding ? 0 : 1 };

  return (
    <div className="gd">
      <motion.span aria-hidden className="fixed inset-x-0 top-0 z-[55] h-[3px] origin-left bg-[var(--gd-accent)]" style={{ scaleX: scrollYProgress }} />
      <div className="pt-[72px] lg:pt-[82px]">
        <CaseHero slots={WALL} title="Graphic Design" label={INTRO.label} still={still} scrollY={scrollY} wallInput={wallInput} onOpen={openAny} onHold={setHolding} />
      </div>
      {/* while the wall is held, everything below it steps out of the way */}
      <div className="transition-opacity duration-300" style={fade}>
        <CaseIntro study={INTRO} designs={ALL_WORK.length} />
        <SectionIndex sections={GRAPHIC_WORK} />
        {GRAPHIC_WORK.map((section, i) => <GraphicSection key={section.id} section={section} number={i + 1} slots={toSlots(section.items)} onOpen={openFrom(section.items)} />)}

        <div className="pt-20">
          <FigureHeader figure="05.1" name="Everything — in motion" note="Endless loop" />
          <MarqueeRows slots={ROWS} scrollY={scrollY} still={still} onOpen={openAny} />
        </div>
        <div className="pt-16">
          <FigureHeader figure="05.2" name="Everything — the wheel" note="Drag to spin" />
          <ArcWheel slots={WHEEL} total={ALL_WORK.length} still={still} onOpen={openAny} />
        </div>
      </div>
      {zoom && <Lightbox images={zoom.images} start={zoom.start} onClose={() => setZoom(null)} />}
    </div>
  );
}
