"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { getIntroPhase, subscribeIntro } from "@/lib/intro-store";
import { setLenis } from "@/lib/lenis-instance";

export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    setLenis(lenis);
    // the page holds still until the intro film has gone
    let unsubscribe = () => {};
    if (getIntroPhase() !== "done") {
      lenis.stop();
      unsubscribe = subscribeIntro(() => { if (getIntroPhase() === "done") { unsubscribe(); lenis.start(); } });
    }
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { unsubscribe(); cancelAnimationFrame(raf); setLenis(null); lenis.destroy(); };
  }, []);
  return null;
}
