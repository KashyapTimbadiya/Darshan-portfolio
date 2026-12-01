import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { playSound, scrollSoundsWanted } from "@/lib/sound/engine";

const HEADINGS = "main h1, main h2:not(.sr-only), footer h2";

/** A short sweep when you move to another page. (Walking through a door has its own sounds.) */
function usePageChangeSound() {
  const pathname = usePathname();
  const last = useRef(pathname);
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (!document.querySelector("[data-door-zoom]")) playSound("page");
  }, [pathname]);
}

/**
 * A soft chime as each section's heading is scrolled to, on every page. Only the visitor's own scrolling
 * counts, and each heading speaks once, so going back and forth stays quiet.
 */
function useArrivalSounds() {
  useEffect(() => {
    let count = 0;
    const seen = new WeakSet<Element>();
    const watched = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || seen.has(entry.target)) return;
        seen.add(entry.target);
        if (!scrollSoundsWanted()) return;
        playSound("section", { pitch: count++ % 5 });
      });
    }, { rootMargin: "0px 0px -18% 0px", threshold: 0.6 });

    // pages arrive and change after this starts, so new headings are picked up as they appear
    let frame = 0;
    const scan = () => {
      frame = 0;
      document.querySelectorAll(HEADINGS).forEach((heading) => {
        if (watched.has(heading)) return;
        watched.add(heading);
        observer.observe(heading);
      });
    };
    const changes = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(scan); });
    changes.observe(document.body, { childList: true, subtree: true });
    scan();

    return () => {
      cancelAnimationFrame(frame);
      changes.disconnect();
      observer.disconnect();
    };
  }, []);
}

export function usePageSounds(): void {
  usePageChangeSound();
  useArrivalSounds();
}
