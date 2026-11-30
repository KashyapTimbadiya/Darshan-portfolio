import Image from "next/image";
import { pad, type Reel } from "@/lib/video-work";

// [backdrop top, backdrop bottom, shape, spot] for the sample frames, in the paper palette
const PALETTES = [
  ["#8ea283", "#3c4a37", "#e9ecdd", "#f2a681"],
  ["#d06f3d", "#5f2712", "#f6ddc9", "#262b4b"],
  ["#4a527f", "#171a30", "#dcd9ee", "#d9a441"],
  ["#4a4540", "#141211", "#efe9df", "#9fb596"],
] as const;

interface ReelPosterProps {
  readonly reel?: Reel;
  readonly index: number;
  readonly sizes?: string;
}

/** The still frame of a reel, filling its box: the poster if there is one, otherwise a marked sample. */
export function ReelPoster({ reel, index, sizes = "(min-width: 768px) 320px, 60vw" }: ReelPosterProps) {
  if (reel?.poster) return <Image draggable={false} src={reel.poster} alt="" fill sizes={sizes} className="object-cover" />;
  if (reel?.src) return <span className="absolute inset-0 grid place-items-center bg-[#1c1e1a] p-3 text-center text-sm font-bold text-white">{reel.title}</span>;
  const [top, bottom, shape, spot] = PALETTES[index % PALETTES.length];
  const variant = index % 3;
  return (
    <span aria-hidden className="@container absolute inset-0 block overflow-hidden" style={{ background: `linear-gradient(165deg, ${top}, ${bottom})` }}>
      {variant === 0 && <><span className="absolute left-[24%] top-[-8%] aspect-square w-[108%] rounded-full opacity-90" style={{ background: shape }} /><span className="absolute left-[12%] top-[52%] h-[2.5%] w-[42%]" style={{ background: spot }} /></>}
      {variant === 1 && <><span className="absolute inset-x-[14%] top-[16%] block h-[46%] rounded-t-full opacity-90" style={{ background: shape }} /><span className="absolute right-[12%] top-[46%] aspect-square w-[30%] rounded-full" style={{ background: spot }} /></>}
      {variant === 2 && <><span className="absolute inset-y-0 left-0 w-[40%] opacity-90" style={{ background: shape }} /><span className="absolute left-[20%] top-[24%] aspect-square w-[60%] rotate-45" style={{ background: spot }} /></>}
      <span className="absolute inset-x-0 bottom-0 block h-[48%]" style={{ background: "linear-gradient(transparent, rgba(10,10,8,.8))" }} />
      <span className="absolute inset-x-[10%] bottom-[8%] block text-left text-white">
        <span className="block font-extrabold uppercase leading-[0.95] tracking-tight" style={{ fontSize: "14cqw" }}>Your reel</span>
        <span className="ve-label mt-[3cqw] block opacity-80" style={{ fontSize: "max(7px, 4cqw)" }}>Sample · {pad(index + 1)}</span>
      </span>
    </span>
  );
}

export function PlayGlyph({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <span aria-hidden className={`grid place-items-center rounded-full border border-white/50 bg-black/35 backdrop-blur-sm ${className}`}>
      <svg viewBox="0 0 12 14" width="38%" fill="#fff"><path d="M1 1l10 6-10 6z" /></svg>
    </span>
  );
}
