import type { Metadata } from "next";
import { CtaFooter } from "@/components/CtaFooter";
import { GraphicShowcase } from "@/components/graphic/GraphicShowcase";
import { SERVICES } from "@/lib/data";

const data = SERVICES["graphic-designer"];
export const metadata: Metadata = { title: `${data.title} — Darshan` };

export default function Page() {
  return (
    <main id="main">
      <GraphicShowcase data={data} />
      <CtaFooter />
    </main>
  );
}
