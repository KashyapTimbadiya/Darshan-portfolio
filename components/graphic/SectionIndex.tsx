"use client";

import { suppressScrollSounds } from "@/lib/sound/engine";
import { useEffect, useRef, useState } from "react";
import { getLenis } from "@/lib/lenis-instance";

const NAV_CLEARANCE = 136; // px: the top bar plus this index

/** The bar of sections that stays under the menu. The one being read is lit. */
export interface IndexEntry { readonly id: string; readonly short: string; readonly count: number }

export function SectionIndex({ sections }: { sections: readonly IndexEntry[] }) {
  const [active, setActive] = useState<string | null>(null);
  const row = useRef<HTMLUListElement>(null);

  // where the bar is too narrow for every section, it slides to keep the one being read in the middle
  useEffect(() => {
    const list = row.current;
    const chip = list?.querySelector("[aria-current]");
    if (!list || !chip) return;
    const box = chip.getBoundingClientRect();
    const by = box.left + box.width / 2 - (list.getBoundingClientRect().left + list.clientWidth / 2);
    list.scrollBy({ left: by, behavior: "smooth" }); // only the bar moves: scrollIntoView could move the page too
  }, [active]);

  useEffect(() => {
    // a section counts as being read while it crosses a thin band a little above the middle of the screen
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const id = entry.target.getAttribute("data-section") ?? "";
        if (entry.isIntersecting) setActive(id);
        else setActive((now) => (now === id ? null : now));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach((s) => { const element = document.getElementById(`gd-${s.id}`); if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, [sections]);


  const go = (id: string) => {
    suppressScrollSounds(1400); // passing sections on the way there says nothing
    const element = document.getElementById(`gd-${id}`);
    if (!element) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(element, { offset: -NAV_CLEARANCE + 56 });
    else element.scrollIntoView({ block: "start" });
  };

  return (
    <nav aria-label="Sections" className="sticky top-[72px] z-30 border-y border-[var(--line)] bg-[var(--nav)] backdrop-blur-[14px] lg:top-[82px]">
      <ul ref={row} className="gd-wide gd-no-scrollbar flex gap-2 overflow-x-auto py-2.5 lg:justify-between">
        {sections.map((s, i) => (
          <li key={s.id} className="shrink-0">
            <button type="button" onClick={() => go(s.id)} aria-current={active === s.id ? "true" : undefined} className="gd-chip">
              <span className="opacity-60">{String(i + 1).padStart(2, "0")}</span>{s.short}<sup>{s.count}</sup>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
