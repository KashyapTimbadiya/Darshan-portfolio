"use client";

import Image from "next/image";
import type { WorkImage } from "@/lib/graphic-work";
import { useIntroPhase } from "@/lib/intro-store";

interface ArtworkProps {
  readonly image: WorkImage;
  readonly sizes?: string;
  readonly fit?: "cover" | "contain";
  /** For the designs at the top of the page, which are on screen first. */
  readonly first?: boolean;
}

/**
 * One piece of work, filling its frame. All the designs are fetched as soon as the page is open, at low
 * priority (the top ones at normal priority), so they are already there when scrolled or turned into view.
 * Until the intro film is over they are left lazy, so that fetching them all does not slow it down.
 */
export function Artwork({ image, sizes = "(min-width: 1024px) 40vw, 80vw", fit = "cover", first = false }: ArtworkProps) {
  const ready = useIntroPhase() === "done";
  return <Image draggable={false} src={image.src} alt={image.alt} fill sizes={sizes} loading={ready ? "eager" : "lazy"} fetchPriority={first ? "auto" : "low"} className={fit === "contain" ? "object-contain" : "object-cover"} />;
}
