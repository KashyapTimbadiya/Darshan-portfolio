import Image from "next/image";
import type { WorkImage } from "@/lib/graphic-work";

/** One piece of work, filling its frame. */
export function Artwork({ image, sizes = "(min-width: 1024px) 40vw, 80vw", fit = "cover" }: { image: WorkImage; sizes?: string; fit?: "cover" | "contain" }) {
  return <Image draggable={false} src={image.src} alt={image.alt} fill sizes={sizes} className={fit === "contain" ? "object-contain" : "object-cover"} />;
}
