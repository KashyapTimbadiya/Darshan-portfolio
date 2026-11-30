import type { Metadata } from "next";
import { CtaFooter } from "@/components/CtaFooter";
import { WebShowcase } from "@/components/web/WebShowcase";
import { SERVICES } from "@/lib/data";

const data = SERVICES["web-developer"];
export const metadata: Metadata = { title: `${data.title} — Darshan` };
export default function Page() {
  return (
    <main id="main">
      <WebShowcase data={data} />
      <CtaFooter />
    </main>
  );
}
