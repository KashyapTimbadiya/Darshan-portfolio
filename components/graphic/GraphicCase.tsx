"use client";

import { motion, useScroll } from "motion/react";
import { useCallback, useLayoutEffect, useState } from "react";
import { ALL_WORK, BANNERS, BROCHURES, BROCHURE_PAGES, GRAPHIC_WORK, type WorkImage } from "@/lib/graphic-work";
import { BannerSection } from "./BannerSection";
import { BrochureSection } from "./BrochureSection";
import { PageOpener } from "./PageOpener";
import { CaseHero } from "./case/CaseHero";
import { CaseIntro } from "./case/CaseIntro";
import { toSlots, type Slot } from "./case/types";
import { useScrollInput } from "./case/use-scroll-input";
import "./graphic.css";
import { GraphicSection } from "./GraphicSection";
import { Lightbox } from "./Lightbox";
import { SectionIndex, type IndexEntry } from "./SectionIndex";

const byName = (...names: string[]) => names.flatMap((name) => ALL_WORK.filter((i) => i.src.endsWith(`/${name}.webp`)));

const WALL = toSlots(byName("connecta-01", "vedpras-01", "dhansetu-01", "kavish-15", "connecta-05", "vedpras-05", "kavish-01", "vedpras-09", "connecta-09", "kavish-16", "dhansetu-03"));

const INTRO = {
  label: "Social, brands and brochures",
  lead: "Social media creatives for Connecta, DhanSetu, Kavish Engineers, Vedpras and Om Engineering Works, plus print brochures. Every design is on this one page: scroll through it, and choose any piece to see it whole.",
  facts: [
    ["Covers", [...GRAPHIC_WORK.map((s) => s.title), BANNERS.title, "Brochures"].join(", ")],
    ["Tools", "Photoshop, Illustrator, Canva"],
  ],
  stats: [["Sections", String(GRAPHIC_WORK.length + 2).padStart(2, "0")], ["Brochures", String(BROCHURES.length).padStart(2, "0")]],
} as const;

const INDEX: readonly IndexEntry[] = [...GRAPHIC_WORK.map((s) => ({ id: s.id, short: s.short, count: s.id === "om" ? 1 : s.items.length })), { id: BANNERS.id, short: BANNERS.short, count: BANNERS.items.length }, { id: "brochures", short: "Brochures", count: BROCHURE_PAGES }];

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
  const openPages = useCallback((images: readonly WorkImage[], start: number) => setZoom({ images, start }), []);
  const still = zoom !== null;
  const fade = { opacity: holding ? 0 : 1 };

  return (
    <div className="gd">
      <PageOpener title="Graphic Design" label="Selected work" />
      <motion.span aria-hidden className="fixed inset-x-0 top-0 z-[55] h-[3px] origin-left bg-[var(--gd-accent)]" style={{ scaleX: scrollYProgress }} />
      <div className="pt-[72px] lg:pt-[82px]">
        <CaseHero slots={WALL} title="Graphic Design" label={INTRO.label} still={still} scrollY={scrollY} wallInput={wallInput} onOpen={openAny} onHold={setHolding} />
      </div>
      {/* while the wall is held, everything below it steps out of the way */}
      <div className="transition-opacity duration-300" style={fade}>
        <CaseIntro study={INTRO} designs={ALL_WORK.length} />
        <SectionIndex sections={INDEX} />
        {GRAPHIC_WORK.map((section, i) => <GraphicSection key={section.id} section={section} number={i + 1} slots={toSlots(section.items)} onOpen={openFrom(section.items)} />)}
        <BannerSection section={BANNERS} number={GRAPHIC_WORK.length + 1} slots={toSlots(BANNERS.items)} onOpen={openFrom(BANNERS.items)} />
        <BrochureSection number={GRAPHIC_WORK.length + 2} onOpen={openPages} />

      </div>
      {zoom && <Lightbox images={zoom.images} start={zoom.start} onClose={() => setZoom(null)} />}
    </div>
  );
}
