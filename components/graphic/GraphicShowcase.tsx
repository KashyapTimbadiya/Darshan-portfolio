"use client";

import { useRef } from "react";
import type { ServicePageData } from "@/lib/data";
import { GRAPHIC_WORK } from "@/lib/graphic-work";
import { CategorySection } from "./CategorySection";
import "./graphic.css";
import { GraphicHero } from "./GraphicHero";
import { ProgressBar } from "./ProgressBar";

/** The Graphic Design page: cover, one section per category, and the progress line. */
export function GraphicShowcase({ data }: { data: ServicePageData }) {
  const area = useRef<HTMLDivElement>(null);
  return (
    <div className="gd">
      <GraphicHero data={data} categories={GRAPHIC_WORK} />
      <div ref={area}>
        {GRAPHIC_WORK.map((category, i) => <CategorySection key={category.id} category={category} index={i} count={GRAPHIC_WORK.length} next={GRAPHIC_WORK[(i + 1) % GRAPHIC_WORK.length]} />)}
      </div>
      <ProgressBar categories={GRAPHIC_WORK} area={area} />
    </div>
  );
}
