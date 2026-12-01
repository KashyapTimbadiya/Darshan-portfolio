"use client";

import { playSound } from "@/lib/sound/engine";
import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useModalDialog } from "@/components/graphic/use-modal-dialog";
import { pad, type Reel } from "@/lib/video-work";
import { ReelPoster } from "./ReelPoster";
import { ViewerSlide } from "./ViewerSlide";

const SWIPE_PX = 50;
const CONTROL = "ve-label cursor-pointer rounded-full border border-white/25 px-4 py-2.5 text-[11px] transition-colors hover:bg-white/10 aria-disabled:cursor-default aria-disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const FRAME_W = "min(calc(100cqw - 8px), calc(100cqh * 9 / 16))"; // measured from the space left between the title bar and the buttons

interface ReelViewerProps {
  readonly reels: readonly Reel[];
  readonly start: number;
  /** Called with the reel that was showing when it closed. */
  readonly onClose: (index: number) => void;
}

/** One reel at a time, filling the screen. It starts with sound, or silent if the browser refuses. */
export function ReelViewer({ reels, start, onClose }: ReelViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeFrom = useRef<number | null>(null);
  const [[index, direction], setPlace] = useState<[number, number]>([start, 1]);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(true);
  const count = reels.length;
  const reel = reels[index];
  const anyVideo = reels.some((r) => r.src);
  useModalDialog(dialog);

  useEffect(() => { playSound("open"); }, []);
  const step = (by: 1 | -1) => { playSound("slide", { pitch: by > 0 ? 3 : 0 }); setPlace(([i]) => [(i + by + count) % count, by]); setPlaying(true); };
  const silence = useCallback(() => setMuted(true), []);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    step(e.key === "ArrowRight" ? 1 : -1);
  };
  const onPointerUp = (e: PointerEvent) => {
    const from = swipeFrom.current;
    swipeFrom.current = null;
    if (from !== null && Math.abs(e.clientX - from) >= SWIPE_PX) step(e.clientX < from ? 1 : -1);
  };

  return (
    <dialog ref={dialog} className="ve ve-dialog" aria-label="Reel viewer" data-lenis-prevent onKeyDown={onKeyDown} onClose={() => { if (!dialog.current?.open) { playSound("close"); onClose(index); } }}>
      <div className="flex h-full flex-col items-center gap-4 overflow-hidden px-5 py-4">
        <div className="flex w-full items-center justify-between gap-4">
          <p className="ve-label text-[11px] text-white/60" aria-live="polite">Reel <span className="text-white">{pad(index + 1)}</span> / {pad(count)}<span className="sr-only">: {reel.title}</span></p>
          <button type="button" data-sound="own" onClick={() => dialog.current?.close()} className={CONTROL}>Close <span className="text-white/50">Esc</span></button>
        </div>
        <div className="relative flex min-h-0 w-full flex-1 items-center justify-center [container-type:size] [perspective:1500px]">
          <Neighbour reels={reels} index={(index - 1 + count) % count} side={-1} onClick={() => step(-1)} />
          <div className="relative aspect-[9/16] [touch-action:none]" style={{ width: FRAME_W }} onPointerDown={(e) => { swipeFrom.current = e.clientX; }} onPointerUp={onPointerUp} onPointerCancel={() => { swipeFrom.current = null; }}>
            <AnimatePresence initial={false} custom={direction}>
              <ViewerSlide key={index} reel={reel} index={index} direction={direction} playing={playing} muted={muted} onSoundBlocked={silence} />
            </AnimatePresence>
          </div>
          <Neighbour reels={reels} index={(index + 1) % count} side={1} onClick={() => step(1)} />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold leading-tight tracking-tight">{reel.title}</h2>
          <p className="text-sm text-white/60">{reel.client} · {reel.kind}{reel.src ? "" : " · sample, no video yet"}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" data-sound="none" onClick={() => step(-1)} className={CONTROL} aria-label="Previous reel">← Prev</button>
          {/* kept in place for a sample, only switched off: a button that vanishes drops the keyboard's place */}
          {anyVideo && <button type="button" aria-disabled={!reel.src} onClick={() => { if (reel.src) setPlaying((p) => !p); }} className={CONTROL}>{playing ? "Pause" : "Play"}</button>}
          {anyVideo && <button type="button" aria-disabled={!reel.src} onClick={() => { if (reel.src) setMuted((m) => !m); }} className={CONTROL}>{muted ? "Sound on" : "Sound off"}</button>}
          <button type="button" data-sound="none" onClick={() => step(1)} className={CONTROL} aria-label="Next reel">Next →</button>
        </div>
      </div>
    </dialog>
  );
}

/** The reel before or after, turned away at the side. The Prev and Next buttons do the same job. */
function Neighbour({ reels, index, side, onClick }: { reels: readonly Reel[]; index: number; side: 1 | -1; onClick: () => void }) {
  return (
    <button type="button" tabIndex={-1} aria-hidden onClick={onClick} className={`relative hidden aspect-[9/16] h-[66%] shrink-0 cursor-pointer overflow-hidden rounded-xl opacity-40 transition-opacity hover:opacity-70 md:block ${side < 0 ? "mr-[clamp(16px,4vw,64px)]" : "order-last ml-[clamp(16px,4vw,64px)]"}`} style={{ transform: `rotateY(${side * -38}deg)` }}>
      <ReelPoster reel={reels[index]} index={index} />
    </button>
  );
}
