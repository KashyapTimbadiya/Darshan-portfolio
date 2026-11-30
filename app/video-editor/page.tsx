import type { Metadata } from "next";
import { CtaFooter } from "@/components/CtaFooter";
import { VideoShowcase } from "@/components/video/VideoShowcase";
import { SERVICES } from "@/lib/data";

const data = SERVICES["video-editor"];
export const metadata: Metadata = { title: `${data.title} — Darshan` };
export default function Page() {
  return (
    <main id="main">
      <VideoShowcase data={data} />
      <CtaFooter />
    </main>
  );
}
