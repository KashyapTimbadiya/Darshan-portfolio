import Image from "next/image";
import type { WorkImage } from "@/lib/graphic-work";

// Sample compositions drawn with plain shapes, in the paper palette. They stand in until real work is added.
const PALETTES = [
  ["#a44d22", "#f2d9c4", "#1a1818"],
  ["#262b4b", "#d9d6ea", "#f2a681"],
  ["#71866a", "#e6ead8", "#1a1818"],
  ["#1a1818", "#efe9df", "#d9a441"],
  ["#e7dccb", "#a44d22", "#262b4b"],
] as const;

interface ArtworkProps {
  readonly image?: WorkImage;
  readonly index: number;
  readonly label: string;
  readonly sizes?: string;
}

/** One piece of work, filling its frame: the real image if there is one, otherwise a marked sample layout. */
export function Artwork({ image, index, label, sizes = "(min-width: 1024px) 40vw, 80vw" }: ArtworkProps) {
  if (image) return <Image draggable={false} src={image.src} alt={image.alt} fill sizes={sizes} className={image.fit === "contain" ? "bg-[var(--gd-paper)] object-contain p-2" : "object-cover"} />;
  const [base, light, spot] = PALETTES[index % PALETTES.length];
  const variant = index % 3;
  return (
    <div role="img" aria-label={`Sample layout for ${label}`} className="@container absolute inset-0 overflow-hidden" style={{ background: base }}>
      {variant === 0 && <><span className="absolute rounded-full" style={{ width: "110%", aspectRatio: 1, left: "30%", top: "-18%", background: light, opacity: 0.92 }} /><span className="absolute" style={{ left: "10%", bottom: "26%", width: "46%", height: "3%", background: spot }} /></>}
      {variant === 1 && <><span className="absolute inset-x-[12%] top-[14%] h-[48%] rounded-t-full" style={{ background: light }} /><span className="absolute rounded-full" style={{ width: "26%", aspectRatio: 1, right: "14%", top: "46%", background: spot }} /></>}
      {variant === 2 && <><span className="absolute inset-y-0 left-0 w-[42%]" style={{ background: light }} /><span className="absolute" style={{ left: "22%", top: "22%", width: "56%", aspectRatio: 1, background: spot, transform: "rotate(45deg)" }} /></>}
      {/* a soft shade keeps the white lettering readable on every colour */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[46%]" style={{ background: "linear-gradient(transparent, rgba(12,10,10,.72))" }} />
      <span className="absolute inset-x-[10%] bottom-[8%] block text-white">
        <span className="block font-extrabold uppercase leading-[0.95] tracking-tight" style={{ fontSize: "13cqw" }}>Your work</span>
        <span className="gd-mono mt-1 block opacity-80" style={{ fontSize: "max(7px, 3.6cqw)" }}>Sample · {String(index + 1).padStart(2, "0")}</span>
      </span>
    </div>
  );
}
