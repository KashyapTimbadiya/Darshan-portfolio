"use client";

import { useRef } from "react";
import type { ServicePageData } from "@/lib/data";
import { getLenis } from "@/lib/lenis-instance";
import { WEB_PROJECTS } from "@/lib/web-work";
import { FullStack } from "./FullStack";
import { ProjectSection } from "./ProjectSection";
import { ToolRibbons } from "./ToolRibbons";
import "./web.css";
import { WebHero } from "./WebHero";

/** The Web Development page: a live build, the tools, the projects and the layers behind a website. */
export function WebShowcase({ data }: { data: ServicePageData }) {
  const work = useRef<HTMLElement>(null);
  const seeWork = () => {
    const element = work.current;
    if (!element) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(element, { offset: -40, duration: 1.3 });
    else element.scrollIntoView({ block: "start" });
  };
  return (
    <div className="wd overflow-x-clip">
      <WebHero data={data} onSeeWork={seeWork} />
      <ToolRibbons />
      <ProjectSection projects={WEB_PROJECTS} anchor={work} />
      <FullStack />
    </div>
  );
}
