"use client";

import { AnimatePresence, motion, useIsPresent, type Variants } from "motion/react";
import { useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { useModalDialog } from "@/components/graphic/use-modal-dialog";
import { pad, type WebProject } from "@/lib/web-work";
import { ScreenVideo } from "./ScreenVideo";

const SWIPE_PX = 50;
const CONTROL = "wd-label cursor-pointer rounded-full border border-white/25 px-4 py-2.5 text-[11px] transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
// `custom` is the way we are going: 1 to the next project, -1 to the one before
const slide: Variants = {
  enter: (d: number) => ({ x: `${d * 60}%`, rotateY: d * 38, scale: 0.82, opacity: 0 }),
  centre: { x: "0%", rotateY: 0, scale: 1, opacity: 1 },
  leave: (d: number) => ({ x: `${d * -60}%`, rotateY: d * -38, scale: 0.82, opacity: 0 }),
};

/** The recording filling the screen, with a bar to move through it. */
export function ScreenPlayer({ projects, start, onClose }: { projects: readonly WebProject[]; start: number; onClose: (last: number) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const swipeFrom = useRef<number | null>(null);
  const wantedTime = useRef<number | null>(null); // asked for before the video knew its length
  const nextButton = useRef<HTMLButtonElement>(null);
  const [[index, direction], setPlace] = useState<[number, number]>([start, 1]);
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(0);
  const count = projects.length;
  const project = projects[index];
  useModalDialog(dialog);

  const step = (by: 1 | -1) => {
    // the "Live site" link is not there for every project: do not let the keyboard's place vanish with it
    if (document.activeElement instanceof HTMLAnchorElement) nextButton.current?.focus();
    wantedTime.current = null;
    setPlace(([i]) => [(i + by + count) % count, by]);
    setPlaying(true);
    setTime(0);
  };
  const seek = (fraction: number) => {
    const element = video.current;
    if (!element) return;
    setTime(fraction);
    if (element.readyState >= HTMLMediaElement.HAVE_METADATA) { element.currentTime = fraction * element.duration; return; }
    const waiting = wantedTime.current !== null;
    wantedTime.current = fraction;
    if (waiting) return;
    element.addEventListener("loadedmetadata", () => { if (wantedTime.current !== null) element.currentTime = wantedTime.current * element.duration; wantedTime.current = null; }, { once: true });
    if (element.networkState === HTMLMediaElement.NETWORK_LOADING) return; // loading again would stop it
    element.preload = "metadata";
    element.load();
    if (playing) element.play().catch(() => {});
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.target instanceof HTMLInputElement) return; // the bar uses its own arrows
    e.preventDefault();
    step(e.key === "ArrowRight" ? 1 : -1);
  };
  const onPointerUp = (e: PointerEvent) => {
    const from = swipeFrom.current;
    swipeFrom.current = null;
    if (from !== null && Math.abs(e.clientX - from) >= SWIPE_PX) step(e.clientX < from ? 1 : -1);
  };

  return (
    <dialog ref={dialog} className="wd wd-dialog" aria-label="Project recording" data-lenis-prevent onKeyDown={onKeyDown} onClose={() => { if (!dialog.current?.open) onClose(index); }}>
      <div className="flex h-full flex-col gap-3 overflow-hidden px-4 py-4 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <p className="min-w-0 truncate" aria-live="polite"><span className="wd-label mr-3 text-[11px] text-white/55">{pad(index + 1)} / {pad(count)}</span><span className="text-lg font-bold">{project.name}</span></p>
          <button type="button" onClick={() => dialog.current?.close()} className={CONTROL}>Close <span className="text-white/50">Esc</span></button>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center [container-type:size] [perspective:1600px]">
          <div className="relative aspect-[16/10] [touch-action:pan-y]" style={{ width: "min(100cqw, calc(100cqh * 1.6))" }} onPointerDown={(e) => { swipeFrom.current = e.clientX; }} onPointerUp={onPointerUp} onPointerCancel={() => { swipeFrom.current = null; }}>
            <AnimatePresence initial={false} custom={direction}>
              <Slide key={project.slug} project={project} direction={direction} playing={playing} videoRef={video} onTime={setTime} />
            </AnimatePresence>
          </div>
        </div>
        <input type="range" min={0} max={1000} step={1} value={Math.round(time * 1000)} onChange={(e) => seek(Number(e.target.value) / 1000)} onKeyDown={(e) => {
          const by: Record<string, number> = { ArrowLeft: -0.04, ArrowDown: -0.04, ArrowRight: 0.04, ArrowUp: 0.04 };
          if (!(e.key in by)) return;
          e.preventDefault();
          seek(Math.min(1, Math.max(0, time + by[e.key])));
        }} aria-label="Position in the recording" aria-valuetext={`${Math.round(time * 100)}%`} className="mx-auto w-full max-w-3xl cursor-pointer" style={{ accentColor: project.accent }} />
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => step(-1)} className={CONTROL} aria-label="Previous project">← Prev</button>
          <button type="button" onClick={() => setPlaying((p) => !p)} className={CONTROL}>{playing ? "Pause" : "Play"}</button>
          <button ref={nextButton} type="button" onClick={() => step(1)} className={CONTROL} aria-label="Next project">Next →</button>
          {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer" className={CONTROL}>Live site ↗</a>}
        </div>
      </div>
    </dialog>
  );
}

function Slide({ project, direction, playing, videoRef, onTime }: { project: WebProject; direction: number; playing: boolean; videoRef: RefObject<HTMLVideoElement | null>; onTime: (f: number) => void }) {
  const present = useIsPresent(); // the one on its way out stops at once, and lets go of the controls
  return (
    <motion.div custom={direction} variants={slide} initial="enter" animate="centre" exit="leave" transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }} className="absolute inset-0 overflow-hidden rounded-xl bg-black shadow-2xl">
      <ScreenVideo src={project.video} poster={project.poster} playing={present && playing} label={`Screen recording of ${project.name}`} videoRef={present ? videoRef : undefined} onTime={present ? onTime : undefined} />
    </motion.div>
  );
}
