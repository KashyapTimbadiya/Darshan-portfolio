import type { Metadata } from "next";
import { PAGE_META } from "@/lib/seo";
import { CtaFooter } from "@/components/CtaFooter";
import { GraphicCase } from "@/components/graphic/GraphicCase";
import { SERVICES } from "@/lib/data";

const data = SERVICES["graphic-designer"];
export const metadata: Metadata = PAGE_META.graphic;

export default function Page() {
  return (
    <main id="main">
      <GraphicCase />
      <CtaFooter />
    </main>
  );
}
