import { getLenis } from "@/lib/lenis-instance";
import { onScreen } from "@/lib/on-screen";

const NAV_CLEARANCE = 72; // keeps the figure's label clear of the fixed menu

export function scrollToCategory(id: string): void {
  const section = onScreen(`#gd-${id}`);
  if (!section) return;
  // keyboard focus goes along, so the next Tab does not jump back to where the visitor was
  section.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(section, { offset: -NAV_CLEARANCE, duration: 1.2 });
  else section.scrollIntoView({ block: "start" }); // reduced motion: go straight there
}
