"use client";

import { motion, Reorder, useDragControls, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { playSound } from "@/lib/sound/engine";
import { pad, timecode, type Reel } from "@/lib/video-work";

const PAD = 14; // px of empty track before the first clip
const MIN_ZOOM = 3; // px per second
const MAX_ZOOM = 48;
const LABEL_GAP = 76; // px wanted between ruler labels
const STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300] as const;
const FOLLOW_PAUSE_MS = 2500; // after the visitor scrolls the timeline, it stops chasing the playhead this long

interface TimelineProps {
  readonly reels: readonly Reel[];
  readonly order: readonly number[];
  readonly lengths: readonly number[];
  readonly at: number;
  readonly total: number;
  readonly time: MotionValue<number>;
  readonly reduced: boolean;
  readonly onSelect: (place: number) => void;
  readonly onReorder: (order: number[]) => void;
  readonly onScrubStart: () => void;
  readonly onScrub: (t: number) => void;
  readonly onScrubEnd: (t: number) => void;
}

/** The sequence laid out as tracks: titles, the reels themselves, and their sound. Scroll, zoom, scrub and recut. */
export function Timeline({ reels, order, lengths, at, total, time, reduced, onSelect, onReorder, onScrubStart, onScrub, onScrubEnd }: TimelineProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [chosenZoom, setChosenZoom] = useState<number | null>(null);
  const lastTouched = useRef(0);
  const scrubbing = useRef(false);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // until the visitor zooms, the whole sequence fits the screen, as far as that stays readable
  const fit = width > 0 && total > 0 ? (width - PAD * 2) / total : 10;
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, chosenZoom ?? fit));
  const step = STEPS.find((s) => s * zoom >= LABEL_GAP) ?? STEPS[STEPS.length - 1];
  const labels = Array.from({ length: Math.floor(total / step) + 1 }, (_, i) => i * step);
  const playheadX = useTransform(time, (t) => PAD + t * zoom);

  // the timeline keeps the playhead in sight, unless the visitor is looking somewhere else
  useMotionValueEvent(time, "change", (t) => {
    const el = scroller.current;
    if (!el || scrubbing.current || performance.now() - lastTouched.current < FOLLOW_PAUSE_MS) return;
    const x = PAD + t * zoom;
    if (x < el.scrollLeft + 8 || x > el.scrollLeft + el.clientWidth - 40) el.scrollTo({ left: x - el.clientWidth * 0.2, behavior: reduced ? "auto" : "smooth" });
  });
  // a new zoom keeps the playhead where it was on screen
  const lastZoom = useRef(zoom);
  useEffect(() => {
    const el = scroller.current;
    if (!el || lastZoom.current === zoom) return;
    const t = time.get();
    const onScreen = PAD + t * lastZoom.current - el.scrollLeft;
    el.scrollLeft = PAD + t * zoom - onScreen;
    lastZoom.current = zoom;
  }, [zoom, time]);

  const timeAt = (clientX: number) => {
    const box = lane.current?.getBoundingClientRect();
    return box ? Math.min(total, Math.max(0, (clientX - box.left - PAD) / zoom)) : 0;
  };
  const scrubStart = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubbing.current = true;
    onScrubStart();
    onScrub(timeAt(e.clientX));
  };
  const scrubMove = (e: ReactPointerEvent<HTMLElement>) => { if (scrubbing.current) onScrub(timeAt(e.clientX)); };
  const scrubEnd = (e: ReactPointerEvent<HTMLElement>) => {
    if (!scrubbing.current) return;
    scrubbing.current = false;
    onScrubEnd(timeAt(e.clientX));
  };
  const scrubHandlers = { onPointerDown: scrubStart, onPointerMove: scrubMove, onPointerUp: scrubEnd, onPointerCancel: scrubEnd };

  const zoomBy = (factor: number) => { setChosenZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * factor))); playSound(factor > 1 ? "zoomIn" : "zoomOut"); };
  const contentWidth = PAD * 2 + total * zoom;

  return (
    <div className="ve-panel overflow-hidden rounded-xl">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--s-line)] px-3 py-2 lg:flex-wrap">
        <p className="ve-mono min-w-0 truncate text-[11px] uppercase tracking-[0.12em] text-[var(--s-muted)]">
          Sequence 01 · {order.length} {order.length === 1 ? "clip" : "clips"} · <span className="text-[var(--s-text)]">{timecode(total)}</span>
        </p>
        <p className="hidden text-[11px] text-[var(--s-muted)] md:block">Drag <span aria-hidden>⠿</span> to recut the order · drag the ruler to scrub</p>
        <div className="flex shrink-0 items-center gap-1" role="group" aria-label="Timeline zoom">
          <button type="button" onClick={() => zoomBy(1 / 1.5)} disabled={zoom <= MIN_ZOOM} className="ve-key" aria-label="Zoom out">−</button>
          <button type="button" onClick={() => { setChosenZoom(null); playSound("click"); }} className="ve-key px-2 text-[10px]" aria-label="Fit the whole sequence">Fit</button>
          <button type="button" onClick={() => zoomBy(1.5)} disabled={zoom >= MAX_ZOOM} className="ve-key" aria-label="Zoom in">+</button>
        </div>
      </div>

      <div className="flex">
        {/* track names */}
        <div aria-hidden className="ve-mono w-10 shrink-0 border-r border-[var(--s-line)] text-[10px] text-[var(--s-muted)]">
          <div className="h-7" />
          <div className="grid h-6 place-items-center">V2</div>
          <div className="grid h-[74px] place-items-center text-[var(--s-text)]">V1</div>
          <div className="grid h-9 place-items-center">A1</div>
        </div>

        <div ref={scroller} className="ve-tracks relative min-w-0 flex-1 overflow-x-auto overflow-y-hidden" onWheel={() => { lastTouched.current = performance.now(); }} onPointerDown={() => { lastTouched.current = performance.now(); }}>
          <div ref={lane} className="relative" style={{ width: contentWidth }}>
            {/* ruler: press and drag to scrub */}
            <div {...scrubHandlers} className="ve-ruler-track relative h-7 cursor-ew-resize touch-none select-none border-b border-[var(--s-line)]" style={{ backgroundSize: `${(step * zoom) / 5}px 6px`, backgroundPositionX: PAD }} aria-hidden>
              {labels.map((s) => (
                <span key={s} className="ve-mono absolute top-1 text-[9px] text-[var(--s-muted)]" style={{ left: PAD + s * zoom + 3 }}>{timecode(s).slice(3, 8)}</span>
              ))}
            </div>

            {/* V2: a title at the head of every clip */}
            <div className="flex h-6 items-center" style={{ paddingLeft: PAD }} aria-hidden>
              {order.map((reelIndex, place) => (
                <motion.div layout={!reduced} key={reelIndex} className="h-full shrink-0 py-1 pr-px" style={{ width: lengths[place] * zoom }}>
                  <span className="block h-full overflow-hidden rounded-sm bg-[#a995ff]/25 px-1 text-[9px] leading-4 text-[#cfc3ff]" style={{ width: Math.min(lengths[place] * zoom - 2, Math.max(28, 3 * zoom)) }}>T</span>
                </motion.div>
              ))}
            </div>

            {/* V1: the reels, in running order */}
            <Reorder.Group as="ol" axis="x" values={order as number[]} onReorder={onReorder} className="flex h-[74px] items-stretch py-1" style={{ paddingLeft: PAD }} aria-label="Clips in running order">
              {order.map((reelIndex, place) => (
                <Clip key={reelIndex} reel={reels[reelIndex]} reelIndex={reelIndex} place={place} count={order.length} width={lengths[place] * zoom} length={lengths[place]} active={place === at} onSelect={onSelect} onMove={(by) => {
                  const next = [...order];
                  const to = place + by;
                  if (to < 0 || to >= next.length) return;
                  [next[place], next[to]] = [next[to], next[place]];
                  onReorder(next);
                }} />
              ))}
            </Reorder.Group>

            {/* A1: each clip's sound */}
            <div className="flex h-9 items-stretch pb-1.5" style={{ paddingLeft: PAD }} aria-hidden>
              {order.map((reelIndex, place) => (
                <motion.div layout={!reduced} key={reelIndex} className="shrink-0 pr-px" style={{ width: lengths[place] * zoom }}>
                  <span className={`ve-wave block h-full rounded-sm ${place === at ? "text-[#7fe3d0]" : "text-[#7fe3d0]/45"}`} style={{ backgroundColor: "rgba(127,227,208,.08)", maskPosition: `${reelIndex * 37}px 0` }} />
                </motion.div>
              ))}
            </div>

            {/* the playhead */}
            <motion.div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-20 w-px bg-[#ff4d4d]" style={{ x: playheadX }}>
              <span className="absolute -left-[6px] top-0 h-3 w-[13px] bg-[#ff4d4d] [clip-path:polygon(0_0,100%_0,100%_55%,50%_100%,0_55%)]" />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ClipProps {
  readonly reel: Reel;
  readonly reelIndex: number;
  readonly place: number;
  readonly count: number;
  readonly width: number;
  readonly length: number;
  readonly active: boolean;
  readonly onSelect: (place: number) => void;
  readonly onMove: (by: number) => void;
}

/** One reel on the V1 track: a strip of its frames. The grip drags it to a new place; Alt+arrows do the same. */
function Clip({ reel, reelIndex, place, count, width, length, active, onSelect, onMove }: ClipProps) {
  const controls = useDragControls();
  const roomy = width > 70;
  return (
    <Reorder.Item
      value={reelIndex}
      dragListener={false}
      dragControls={controls}
      onDragStart={() => playSound("slide")}
      className="relative shrink-0 pr-px"
      style={{ width }}
      whileDrag={{ zIndex: 30, scale: 1.04, boxShadow: "0 16px 30px -10px rgba(0,0,0,.8)" }}
    >
      <button
        type="button"
        onClick={() => onSelect(place)}
        onKeyDown={(e) => {
          if (!e.altKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
          e.preventDefault();
          onMove(e.key === "ArrowLeft" ? -1 : 1);
        }}
        aria-current={active ? "true" : undefined}
        aria-label={`${reel.title}, ${reel.client}. Clip ${place + 1} of ${count}, ${Math.round(length)} seconds.${count > 1 ? " Alt and arrow keys move it." : ""}`}
        className={`ve-clip group relative block h-full w-full overflow-hidden rounded-md text-left ring-inset transition-[box-shadow,filter] ${active ? "ring-2 ring-[#a995ff]" : "ring-1 ring-white/10 brightness-[.7] hover:brightness-100"}`}
        style={{ backgroundImage: `url(${reel.poster})` }}
      >
        <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40" />
        {roomy && (
          <span className="relative flex h-full flex-col justify-between p-1.5 pl-5">
            <span className="ve-mono truncate text-[9px] text-white/70">{pad(place + 1)} · {timecode(length).slice(3, 8)}</span>
            <span className="truncate text-[11px] font-bold leading-tight text-white">{reel.title}</span>
          </span>
        )}
      </button>
      {count > 1 && (
        <span
          aria-hidden
          onPointerDown={(e) => { e.preventDefault(); controls.start(e); }}
          className="absolute inset-y-1 left-1 z-10 grid w-3.5 cursor-grab touch-none place-items-center rounded-sm bg-black/50 text-[10px] text-white/80 active:cursor-grabbing"
          title="Drag to move"
        >⠿</span>
      )}
    </Reorder.Item>
  );
}
