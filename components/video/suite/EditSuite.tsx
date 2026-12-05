"use client";

import { useMotionValue } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { HoverLetters } from "@/components/fx/HoverLetters";
import { playSound, setQuiet } from "@/lib/sound/engine";
import { useIsPhone } from "@/lib/use-is-phone";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { FPS, pad, timecode, type Reel } from "@/lib/video-work";
import { useReelSound } from "../use-reel-sound";
import { Bin } from "./Bin";
import { LOOKS } from "./looks";
import { Monitor } from "./Monitor";
import { Timeline } from "./Timeline";
import { PhoneOverlay, type Sheet } from "./PhoneOverlay";
import { ownScroll, useOverflowing } from "./use-overflowing";
import { useSequence } from "./use-sequence";

/** On a phone, a panel is a sheet that slides up over the reel. Wide screens ignore all of this. */
const SHEET = "max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-30 max-lg:flex max-lg:flex-col max-lg:rounded-t-2xl max-lg:border-t max-lg:border-white/10 max-lg:bg-[#100e17] max-lg:px-2 max-lg:pb-2 max-lg:shadow-[0_-24px_60px_rgba(0,0,0,.65)] max-lg:transition-transform max-lg:duration-300 max-lg:ease-out";
const TALL_SHEET = "max-lg:h-[60%]";
const SHEET_NAMES: Record<Sheet, string> = { timeline: "Timeline", clips: "Clips", looks: "Try a look", info: "Clip info" };

/** The top of a sheet: a grab bar, its name and a close button. Phones only. */
function SheetHead({ name, onClose }: { name: string; onClose: () => void }) {
  return (
    <div className="relative flex items-center justify-between px-2 pb-2 pt-4 lg:hidden">
      <span aria-hidden className="absolute left-1/2 top-1.5 h-1 w-10 -translate-x-1/2 rounded-full bg-white/25" />
      <h3 className="text-sm font-bold">{name}</h3>
      <button type="button" onClick={onClose} aria-label={`Close ${name}`} className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-sm">✕</button>
    </div>
  );
}
const SWIPE_PX = 50; // a sideways swipe this long on the monitor changes clip
const TAP_PX = 8; // a touch that moves less than this is a tap: play or pause

const SEEK_LIMIT_MS = 400; // a seek that never reports back is given up after this long
const KEY_FLASH_MS = 160;

interface Seeker { busy: boolean; next: number | null }

/** Scrubbing asks for many seeks; only one runs at a time and the newest waiting one goes next, so it never piles up. */
function seekTo(video: HTMLVideoElement | null, offset: number, state: Seeker) {
  if (!video) return;
  if (state.busy) { state.next = offset; return; }
  state.busy = true;
  let timer = 0;
  const done = () => {
    window.clearTimeout(timer);
    video.removeEventListener("seeked", done);
    state.busy = false;
    const next = state.next;
    state.next = null;
    if (next !== null) seekTo(video, next, state);
  };
  video.addEventListener("seeked", done);
  timer = window.setTimeout(done, SEEK_LIMIT_MS);
  video.currentTime = offset;
}

/** The edit suite: the project bin, the program monitor, the inspector and the timeline, all working on the real reels. */
export function EditSuite({ reels }: { reels: readonly Reel[] }) {
  const reduced = usePrefersReducedMotion();
  const seq = useSequence(reels);
  const [paused, setPaused] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const [listen, setListen] = useState(false);
  const [lookId, setLookId] = useState(LOOKS[0].id);
  const [inView, setInView] = useState(false);
  const [pressed, setPressed] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const isPhone = useIsPhone();
  const swipeFrom = useRef<number | null>(null);
  const { muted: siteMuted, onSoundBlocked, toggle: toggleSiteSound } = useReelSound();
  const muted = !listen || siteMuted;

  const time = useMotionValue(0);
  const section = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const monitorRef = useRef<HTMLDivElement>(null);
  const pendingSeek = useRef<number | null>(null);
  const scrubbingNow = useRef(false);
  const seeker = useRef<Seeker>({ busy: false, next: null });
  const inspector = useRef<HTMLDivElement>(null);
  const inspectorOver = useOverflowing(inspector, null);

  const reel = reels[seq.current];
  const look = LOOKS.find((l) => l.id === lookId) ?? LOOKS[0];
  const clip = useRef({ start: 0, length: 0 });
  useLayoutEffect(() => { clip.current = { start: seq.starts[seq.at] ?? 0, length: seq.lengths[seq.at] ?? 0 }; });

  // a new shot starts the clock at its head (or where the scrub let go)
  useEffect(() => { if (!scrubbingNow.current) time.set(clip.current.start + (pendingSeek.current ?? 0)); }, [seq.cut, seq.at, time]);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.3), { threshold: [0, 0.3, 0.6] });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const playing = inView && !paused && !scrubbing;
  const aloud = playing && !muted;
  // the site's own little sounds keep quiet while a reel is heard
  useEffect(() => { setQuiet("edit-suite", aloud); return () => setQuiet("edit-suite", false); }, [aloud]);

  const onProgress = useCallback((fraction: number) => {
    if (fraction < 0 || scrubbingNow.current) return;
    time.set(clip.current.start + fraction * clip.current.length);
  }, [time]);

  const { learn, current } = seq;
  const onReady = useCallback((video: HTMLVideoElement) => {
    learn(current, video.duration);
    if (pendingSeek.current !== null) { video.currentTime = Math.min(pendingSeek.current, Math.max(0, video.duration - 0.1)); pendingSeek.current = null; }
  }, [learn, current]);

  const onEnd = () => {
    if (seq.order.length < 2) return false;
    seq.step(1);
    return true;
  };

  const select = (place: number) => { if (place !== seq.at) playSound("slide"); seq.goTo(place); setPaused(false); };
  const step = (by: number) => { playSound("slide"); seq.step(by); setPaused(false); };
  const togglePause = () => { playSound("click"); setPaused((p) => !p); };
  const toggleSound = () => {
    if (muted) { setListen(true); if (siteMuted) toggleSiteSound(); setPaused(false); } else setListen(false);
  };
  const fullScreen = () => {
    const box = monitorRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (box?.requestFullscreen) box.requestFullscreen().catch(() => video?.webkitEnterFullscreen?.());
    else if (box?.webkitRequestFullscreen) box.webkitRequestFullscreen();
    else video?.webkitEnterFullscreen?.();
  };

  // J, K and L: back a clip, play or pause, on a clip. The keys every editor's fingers know.
  const keys = useRef({ step, togglePause });
  useLayoutEffect(() => { keys.current = { step, togglePause }; });
  useEffect(() => {
    if (!inView) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable='true'], dialog")) return;
      const key = e.key.toLowerCase();
      if (key === "j") keys.current.step(-1);
      else if (key === "k") keys.current.togglePause();
      else if (key === "l") keys.current.step(1);
      else return;
      e.preventDefault();
      setPressed(key);
      window.setTimeout(() => setPressed((p) => (p === key ? null : p)), KEY_FLASH_MS);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView]);

  const onScrubStart = () => { scrubbingNow.current = true; setScrubbing(true); };
  const onScrub = (t: number) => {
    time.set(t);
    const { place, offset } = seq.locate(t);
    if (place === seq.at) seekTo(videoRef.current, offset, seeker.current);
  };
  const onScrubEnd = (t: number) => {
    scrubbingNow.current = false;
    setScrubbing(false);
    const { place, offset } = seq.locate(t);
    if (place !== seq.at) { pendingSeek.current = offset; playSound("slide"); seq.goTo(place); }
    else seekTo(videoRef.current, offset, seeker.current);
    time.set(t);
  };

  const several = seq.order.length > 1;
  const keyClass = (k: string) => `ve-key h-11 gap-1.5 text-xs lg:col-span-2 ${pressed === k ? "ve-key-down" : ""}`;
  const openSheet = (next: Sheet) => { setSheet((now) => (now === next ? null : next)); playSound("click"); };
  /** A panel's place on a phone: up over the reel when it is the open one, out of sight below when not. */
  const sheetProps = (t: Sheet) => ({
    className: `${SHEET} ${sheet === t ? "max-lg:translate-y-0" : "max-lg:pointer-events-none max-lg:translate-y-[105%]"}`,
    inert: isPhone && sheet !== t,
  });

  return (
    <section ref={section} id="ve-suite" aria-labelledby="ve-suite-title" className="ve-suite ve-wide scroll-mt-16 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px]">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-6 md:mb-10">
          <div>
            <p className="ve-label flex items-center gap-2 text-[11px] text-[var(--s-muted)]"><span className="ve-rec inline-block h-2 w-2 rounded-full bg-[#ff4d4d]" />02 — The edit suite</p>
            <h2 id="ve-suite-title" className="mt-3 font-extrabold uppercase leading-[0.9] tracking-[-0.045em]" style={{ fontSize: "clamp(2.4rem, 6vw, 5.6rem)" }}><HoverLetters text="Step into the edit" /></h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--s-muted)]">
            The real reels, loaded into an editor you can use. Pick a clip, drag the ruler to scrub, drag <span aria-hidden>⠿</span> to recut the running order, or try a look.
            <span className="md:hidden"> Swipe the reel for the next one, tap it to pause, and open the timeline, clips and looks from the buttons on its right.</span>
            <span className="hidden md:inline"> On a keyboard: <kbd className="ve-kbd">J</kbd> <kbd className="ve-kbd">K</kbd> <kbd className="ve-kbd">L</kbd>.</span>
          </p>
        </header>

        <div id="ve-editor" className="ve-window scroll-mt-[88px] overflow-hidden rounded-2xl">
          {/* the editor's title bar */}
          <div aria-hidden className="flex items-center gap-4 border-b border-[var(--s-line)] px-4 py-2.5 max-lg:hidden">
            <span className="flex gap-1.5"><i className="h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="h-3 w-3 rounded-full bg-[#febc2e]" /><i className="h-3 w-3 rounded-full bg-[#28c840]" /></span>
            <span className="hidden gap-4 text-[12px] text-[var(--s-muted)] md:flex">{["File", "Edit", "Clip", "Sequence", "Markers", "Window"].map((m) => <span key={m}>{m}</span>)}</span>
            <span className="ve-mono ml-auto truncate text-[11px] text-[var(--s-muted)]">darshan_reels.prproj · {FPS} fps · 9:16</span>
          </div>

          {/* Desktop: bin, monitor and inspector side by side, the timeline under them, all on one screen below the menu.
              Phone: the reel fills the editor like a reel app, with buttons down its right side that slide each panel up over
              it as a sheet. Each part is drawn once and only placed differently. */}
          <div className="gap-3 p-3 max-lg:relative max-lg:h-[calc(100svh-100px)] max-lg:min-h-[520px] max-lg:overflow-hidden max-lg:p-0 lg:grid lg:grid-cols-[minmax(220px,270px)_minmax(0,1fr)_minmax(250px,300px)] lg:grid-rows-[clamp(356px,calc(100svh-394px),696px)_auto]">
            <div {...sheetProps("clips")} className={`min-h-0 ${sheetProps("clips").className} ${TALL_SHEET}`}>
              <SheetHead name={SHEET_NAMES.clips} onClose={() => setSheet(null)} />
              <div className="h-full min-h-0 max-lg:flex-1"><Bin reels={reels} order={seq.order} lengths={seq.lengths} current={seq.current} onPick={(i) => select(seq.order.indexOf(i))} /></div>
            </div>

            <div
              className="ve-stage relative grid min-h-0 place-items-center overflow-hidden rounded-xl p-4 [touch-action:pan-y] max-lg:absolute max-lg:inset-0 max-lg:rounded-none max-lg:border-0 max-lg:p-0"
              onPointerDown={(e) => { if (e.pointerType !== "mouse") swipeFrom.current = e.clientX; }}
              onPointerUp={(e) => {
                if (swipeFrom.current === null) return;
                const moved = e.clientX - swipeFrom.current;
                swipeFrom.current = null;
                if (Math.abs(moved) > SWIPE_PX) step(moved < 0 ? 1 : -1);
                else if (Math.abs(moved) < TAP_PX && !(e.target instanceof Element && e.target.closest("button"))) togglePause();
              }}
              onPointerCancel={() => { swipeFrom.current = null; }}
            >
              <Monitor
                monitorRef={monitorRef}
                reel={reel}
                cut={seq.cut}
                place={seq.at}
                count={seq.order.length}
                look={look}
                time={time}
                paused={paused || scrubbing}
                reduced={reduced}
                playing={playing}
                muted={muted}
                videoRef={videoRef}
                onReady={onReady}
                onEnd={onEnd}
                onProgress={onProgress}
                onSoundBlocked={onSoundBlocked}
              />
              <PhoneOverlay
                lengths={seq.lengths}
                starts={seq.starts}
                at={seq.at}
                time={time}
                paused={paused}
                muted={muted}
                look={look}
                sheet={sheet}
                onSheet={openSheet}
                onSelect={select}
                onSound={toggleSound}
                onFullScreen={fullScreen}
              />
            </div>

            {/* a tap beside an open sheet puts it away */}
            {sheet && <button type="button" aria-label="Close the panel" onClick={() => setSheet(null)} className="absolute inset-0 z-[25] bg-black/35 lg:hidden" />}

            {/* on a phone this box steps aside (display: contents) and its parts take their own places */}
            <div ref={inspector} className="ve-panel ve-scroll min-h-0 flex-col gap-5 overflow-y-auto rounded-xl p-4 max-lg:contents lg:flex" {...ownScroll(inspectorOver)}>
              <div role="group" aria-label="Transport" className="grid gap-1.5 max-lg:hidden lg:grid-cols-6">
                <button type="button" onClick={() => step(-1)} disabled={!several} className={keyClass("j")} aria-label="Previous clip (J)"><span aria-hidden>◀◀</span><kbd className="ve-kbd max-lg:hidden" aria-hidden>J</kbd></button>
                <button type="button" onClick={togglePause} className={keyClass("k")} aria-label={paused ? "Play (K)" : "Pause (K)"}><span aria-hidden>{paused ? "▶" : "❚❚"}</span><kbd className="ve-kbd max-lg:hidden" aria-hidden>K</kbd></button>
                <button type="button" onClick={() => step(1)} disabled={!several} className={keyClass("l")} aria-label="Next clip (L)"><span aria-hidden>▶▶</span><kbd className="ve-kbd max-lg:hidden" aria-hidden>L</kbd></button>
                <button type="button" data-reel-sound onClick={toggleSound} aria-pressed={!muted} className={`ve-key h-11 gap-1.5 text-xs lg:col-span-3 lg:h-10 ${!muted ? "ve-key-on" : ""}`}><span aria-hidden>{muted ? "🔇" : "🔊"}</span><span className="max-lg:sr-only">{muted ? "Sound off" : "Sound on"}</span></button>
                <button type="button" onClick={fullScreen} className="ve-key h-11 gap-1.5 text-xs lg:col-span-3 lg:h-10"><span aria-hidden>⛶</span><span className="max-lg:sr-only">Full screen</span></button>
              </div>

              <div {...sheetProps("info")}>
                <SheetHead name={SHEET_NAMES.info} onClose={() => setSheet(null)} />
                <div className="max-lg:min-h-0 max-lg:overflow-y-auto max-lg:px-2 max-lg:pb-3">
                <h3 className="ve-mono text-[11px] uppercase tracking-[0.12em] text-[var(--s-muted)] max-lg:sr-only">Inspector</h3>
                <p className="text-xl font-bold leading-tight tracking-tight lg:mt-2">{reel.title}</p>
                <dl className="ve-mono mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[11px]">
                  <dt className="text-[var(--s-muted)]">Client</dt><dd className="truncate text-right">{reel.client}</dd>
                  <dt className="text-[var(--s-muted)]">Type</dt><dd className="truncate text-right">{reel.kind}</dd>
                  <dt className="text-[var(--s-muted)]">Length</dt><dd className="text-right">{timecode(seq.lengths[seq.at] ?? 0)}</dd>
                  <dt className="text-[var(--s-muted)]">In point</dt><dd className="text-right">{timecode(seq.starts[seq.at] ?? 0)}</dd>
                  <dt className="text-[var(--s-muted)]">Clip</dt><dd className="text-right">{pad(seq.at + 1)} of {pad(seq.order.length)}</dd>
                </dl>
                </div>
              </div>

              <div {...sheetProps("looks")}>
                <SheetHead name={SHEET_NAMES.looks} onClose={() => setSheet(null)} />
                <div className="max-lg:min-h-0 max-lg:overflow-y-auto max-lg:px-2 max-lg:pb-3">
                <h3 className="ve-mono text-[11px] uppercase tracking-[0.12em] text-[var(--s-muted)] max-lg:sr-only">Try a look</h3>
                <div className="grid grid-cols-2 gap-1.5 lg:mt-2" role="radiogroup" aria-label="Look">
                  {LOOKS.map((l) => (
                    <button key={l.id} type="button" role="radio" aria-checked={l.id === lookId} onClick={() => { setLookId(l.id); playSound("switch", { pitch: LOOKS.indexOf(l) }); }} className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-[11px] transition-colors ${l.id === lookId ? "border-[#a995ff] bg-[#a995ff]/15" : "border-[var(--s-line)] hover:border-white/25"}`}>
                      <span aria-hidden className="h-5 w-5 shrink-0 rounded-full ring-1 ring-white/20" style={{ background: `linear-gradient(135deg, ${l.swatch[0]} 50%, ${l.swatch[1]} 50%)` }} />
                      {l.name}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[10px] leading-snug text-[var(--s-muted)]">A live preview laid over the finished reel, for fun: not how it was delivered.</p>
                </div>
              </div>
            </div>

            <div {...sheetProps("timeline")} className={`min-w-0 lg:col-span-3 ${sheetProps("timeline").className}`}>
              <SheetHead name={SHEET_NAMES.timeline} onClose={() => setSheet(null)} />
              <Timeline
                reels={reels}
                order={seq.order}
                lengths={seq.lengths}
                at={seq.at}
                total={seq.total}
                time={time}
                reduced={reduced}
                onSelect={select}
                onReorder={(next) => seq.reorder(next)}
                onScrubStart={onScrubStart}
                onScrub={onScrub}
                onScrubEnd={onScrubEnd}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
