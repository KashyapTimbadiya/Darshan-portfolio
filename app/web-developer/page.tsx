import type { Metadata } from "next";
import { PAGE_META } from "@/lib/seo";
import { CtaFooter } from "@/components/CtaFooter";
import { WebShowcase } from "@/components/web/WebShowcase";
import { SERVICES } from "@/lib/data";

const data = SERVICES["web-developer"];
export const metadata: Metadata = PAGE_META.web;
export default function Page() {
  return (
    <main id="main">
      <WebShowcase data={data} />
      <CtaFooter />
    </main>
  );
}
