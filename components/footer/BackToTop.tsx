"use client";

import { getLenis } from "@/lib/lenis-instance";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

/**
 * Scrolls to the top of the page. It uses the site's own smooth scroller (Lenis) so it feels like the rest of the
 * page; without it, the browser's smooth scroll — or an instant jump for visitors who asked for reduced motion.
 */
export function BackToTop() {
  const reduced = usePrefersReducedMotion();

  const toTop = () => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      className="group inline-flex cursor-pointer items-center gap-1 leading-5 transition-colors hover:text-[#efece8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#efece8]"
    >
      Back to top <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5">↑</span>
    </button>
  );
}
