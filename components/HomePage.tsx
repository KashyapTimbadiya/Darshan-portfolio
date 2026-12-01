// import { AbilityCard } from "./AbilityCard"; // switched off for now — see below
import { CtaFooter } from "./CtaFooter";
import { DoorsSection } from "./DoorsSection";
import { MarqueeStrip } from "./fx/MarqueeStrip";
import { Hero } from "./Hero";
import { ScrollToSection } from "./ScrollToSection";
import { Timeline } from "./Timeline";

export function HomePage({ scrollTo }: { scrollTo?: string }) {
  return (
    <main id="main">
      <Hero />
      <MarqueeStrip />
      <DoorsSection />
      {/* Ability card (3D skills card) switched off for now. To bring it back, restore the import above and this line:
      <AbilityCard /> */}
      <Timeline />
      <CtaFooter />
      {scrollTo && <ScrollToSection id={scrollTo} />}
    </main>
  );
}
