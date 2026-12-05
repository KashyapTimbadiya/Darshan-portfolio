"use client";

import type { ServicePageData } from "@/lib/data";
import { REELS } from "@/lib/video-work";
import { EditHero } from "./EditHero";
import { EndCredits } from "./EndCredits";
import { FilmBand } from "./FilmBand";
import { EditSuite } from "./suite/EditSuite";
import "./video.css";

/** The Video Editor page, told as a production: the camera rolls, the edit happens in front of you, the credits roll. */
export function VideoShowcase({ data }: { data: ServicePageData }) {
  return (
    <div className="ve">
      <EditHero data={data} reels={REELS} />
      <FilmBand reels={REELS} />
      {REELS.length > 0 && <EditSuite reels={REELS} />}
      <EndCredits data={data} reels={REELS} />
    </div>
  );
}
