"use client";

import { useRef } from "react";
import { HireButton } from "@/components/HireButton";
import type { ServicePageData } from "@/lib/data";
import { BuildWindow } from "./BuildWindow";
import { Magnetic } from "./Magnetic";
import { SplitTitle } from "./SplitTitle";
import { useOnScreen } from "./use-on-screen";

const HEADER_CLEARANCE = 112; // px: just clear of the fixed menu

/** The cover: the title, what is offered, and a website building itself. */
export function WebHero({ data, onSeeWork }: { data: ServicePageData; onSeeWork: () => void }) {
  const header = useRef<HTMLElement>(null);
  const seen = useOnScreen(header, 0.05);
  return (
    <header ref={header} className="wd-wide relative pb-14" style={{ paddingTop: HEADER_CLEARANCE }}>
      <div aria-hidden className={`absolute inset-0 overflow-hidden [mask-image:linear-gradient(#000_62%,transparent)] ${seen ? "" : "wd-still"}`}>
        <div className="wd-grid absolute inset-0" />
        <span className="wd-aurora wd-drift left-[-8%] top-[8%] h-[46vh] w-[38vw] bg-[var(--wd-accent)]" />
        <span className="wd-aurora wd-drift right-[-6%] top-[28%] h-[42vh] w-[34vw] bg-[var(--wd-accent-2)]" style={{ animationDelay: "-7s" }} />
      </div>
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-12 lg:grid-cols-[1fr_1.02fr]">
        <div>
          <SplitTitle />
          <svg aria-hidden viewBox="0 0 320 18" className="mt-3 h-4 w-[min(320px,70%)]" fill="none">
            <path className="wd-draw" d="M3 12C60 3 120 3 168 9s98 7 149-4" stroke="var(--wd-accent)" strokeWidth="5" strokeLinecap="round" pathLength={1} />
          </svg>
          <p className="wd-rise mt-5 max-w-xl text-lg leading-relaxed text-[var(--muted)]" style={{ animationDelay: ".45s" }}>{data.intro}</p>
          <div className="wd-rise mt-7 flex flex-wrap items-center gap-2" style={{ animationDelay: ".58s" }}>
            <Magnetic>
              <button type="button" onClick={onSeeWork} className="btn btn-solid cursor-pointer">Watch the builds<span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-[var(--wd-accent)] text-white">↓</span></button>
            </Magnetic>
            <Magnetic><HireButton className="btn cursor-pointer !py-3.5">Hire me</HireButton></Magnetic>
          </div>
        </div>
        {/* outside the fading blocks: a fading parent would flatten the 3D */}
        <BuildWindow />
      </div>
    </header>
  );
}
