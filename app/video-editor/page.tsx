import type { Metadata } from "next";
import { PAGE_META } from "@/lib/seo";
import { CtaFooter } from "@/components/CtaFooter";
import { VideoShowcase } from "@/components/video/VideoShowcase";
import { SERVICES } from "@/lib/data";

const data = SERVICES["video-editor"];
export const metadata: Metadata = PAGE_META.video;
export default function Page() {
  return (
    <main id="main">
      <VideoShowcase data={data} />
      <CtaFooter />
    </main>
  );
}
