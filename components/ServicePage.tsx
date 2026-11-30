import type { ServicePageData } from "@/lib/data";
import { CtaFooter } from "./CtaFooter";
import { ServiceShowcase } from "./service/ServiceShowcase";

export function ServicePage({ data }: { data: ServicePageData }) {
  return (
    <main id="main">
      {/* keyed by service, so the entrance replays when you move from one work page to another */}
      <ServiceShowcase key={data.slug} data={data} />
      <CtaFooter />
    </main>
  );
}
