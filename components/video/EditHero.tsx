"use client";

import Image from "next/image";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, type Variants } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { DOORS, SITE, type ServicePageData } from "@/lib/data";
import { useIntroRevealed } from "@/lib/intro-store";
import { useIsPhone } from "@/lib/use-is-phone";
import { playSound } from "@/lib/sound/engine";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { FPS, pad, type Reel } from "@/lib/video-work";
import { FrameVideo } from "./FrameVideo";
import { TimecodeText } from "./suite/TimecodeText";

const HEADER_CLEARANCE = 112; // px: just clear of the fixed menu
const EASE = [0.2, 0.8, 0.2, 1] as const;
const intro: Variants = { hidden: {}, shown: { transition: { delayChildren: 0.15, staggerChildren: 0.08 } } };
const rise: Variants = { hidden: { opacity: 0, y: 30 }, shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } };

/**
 * One line of the title, cut through the middle with a razor: the two halves arrive from opposite sides and
 * meet, and afterwards slide apart a little as the pointer runs along them.
 */
function RazorLine({ text, delay, reduced, go, accent }: { text: string; delay: number; reduced: boolean; go: boolean; accent?: boolean }) {
  const shift = useMotionValue(0);
  const spring = useSpring(shift, { stiffness: 260, damping: 22 });
  const flip = useTransform(spring, (v) => -v);
  const onMove = (e: PointerEvent<HTMLSpanElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    shift.set(((e.clientX - box.left) / box.width - 0.5) * 26);
  };
  const half = (top: boolean) => (
    <motion.span
      aria-hidden
      className={`block ${top ? "" : "absolute inset-0"} ${accent ? "text-[var(--ve-accent)]" : ""}`}
      style={{ clipPath: top ? "inset(-10% -20% 49.6% -20%)" : "inset(50% -20% -10% -20%)" /* overlapping a hair, so no seam shows */ }}
      initial={reduced ? false : { x: top ? -90 : 90, opacity: 0 }}
      animate={go ? { x: 0, opacity: 1 } : undefined}
      transition={{ delay, duration: 0.9, ease: [0.7, 0, 0.2, 1] }}
    >
      <motion.span className="block" style={{ x: top ? spring : flip }}>{text}</motion.span>
    </motion.span>
  );
  return (
    <span className="relative block w-fit" onPointerMove={onMove} onPointerLeave={() => shift.set(0)}>
      {half(true)}
      {half(false)}
      {/* the blade's mark */}
      <motion.span aria-hidden className="pointer-events-none absolute left-[-4%] right-[-4%] top-1/2 h-[3px] origin-left bg-[#ff4d4d]" initial={reduced ? { opacity: 0 } : { scaleX: 0, opacity: 1 }} animate={reduced ? { opacity: 0 } : go ? { scaleX: [0, 1, 1], opacity: [1, 1, 0] } : undefined} transition={{ delay: delay + 0.75, duration: 0.9, times: [0, 0.45, 1] }} />
    </span>
  );
}

/** A clapperboard that snaps shut, then drops out of shot. */
function Slate({ reduced, go }: { reduced: boolean; go: boolean }) {
  const [gone, setGone] = useState(reduced);
  useEffect(() => {
    if (reduced || !go) return;
    const clap = window.setTimeout(() => playSound("lidClack"), 900);
    const leave = window.setTimeout(() => setGone(true), 1700);
    return () => { window.clearTimeout(clap); window.clearTimeout(leave); };
  }, [reduced, go]);
  if (reduced) return null;
  return (
    <motion.div aria-hidden className="absolute inset-x-[8%] top-[30%] z-20 max-lg:inset-x-[20%] max-lg:top-[17%]" initial={{ y: 0, rotate: 0, opacity: 1 }} animate={gone ? { y: "160%", rotate: 14, opacity: 0 } : { y: 0, rotate: -3, opacity: 1 }} transition={{ duration: 0.7, ease: [0.6, 0, 0.4, 1] }}>
      <motion.div className="ve-slate-stick h-[14%] min-h-6 origin-bottom-left rounded-t-sm" initial={{ rotate: -26 }} animate={go ? { rotate: [-26, -26, 0] } : undefined} transition={{ duration: 0.9, times: [0, 0.75, 1], ease: "easeIn" }} />
      <div className="ve-slate-stick h-[14%] min-h-6" />
      <div className="ve-mono grid grid-cols-3 gap-px bg-white/40 text-[10px] text-white">
        <span className="col-span-3 bg-[#141414] px-2 py-1.5 text-[12px] font-bold uppercase tracking-wide">Prod · {SITE.name} — Video editing</span>
        <span className="bg-[#141414] px-2 py-1">Roll<br /><b className="text-base">A</b></span>
        <span className="bg-[#141414] px-2 py-1">Scene<br /><b className="text-base">01</b></span>
        <span className="bg-[#141414] px-2 py-1">Take<br /><b className="text-base">01</b></span>
      </div>
    </motion.div>
  );
}

/** The camera's view: the first reel through a viewfinder, with the record light, a running clock and sound meters. */
function Viewfinder({ reels, reduced, go }: { reels: readonly Reel[]; reduced: boolean; go: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const clock = useMotionValue(0);
  const first = reels[0];
  const dailies = reels.slice(1, 3);

  useAnimationFrame((t) => { if (!reduced) clock.set(t / 1000); });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="relative mx-auto aspect-[9/16] max-lg:h-full max-lg:w-full max-lg:aspect-auto lg:h-[min(66svh,600px)] lg:max-w-[78vw]">
      {/* the next takes, stacked behind (on wide screens only: a phone shows the one camera) */}
      {dailies.map((reel, i) => (
        <motion.div key={reel.src} aria-hidden className="absolute inset-0 overflow-hidden rounded-[18px] opacity-70 shadow-2xl max-lg:hidden" initial={reduced ? false : { rotate: 0, x: 0 }} animate={go ? { rotate: i === 0 ? -9 : 8, x: i === 0 ? "-22%" : "22%", y: "4%" } : undefined} transition={{ delay: 1.9 + i * 0.12, duration: 1, ease: EASE }}>
          <Image src={reel.poster} alt="" fill sizes="300px" className="object-cover saturate-50" />
          <span className="absolute inset-0 bg-[var(--bg)]/40" />
        </motion.div>
      ))}

      <div className="absolute inset-0 overflow-hidden rounded-[18px] bg-[#0b0a10] shadow-[0_40px_90px_-30px_rgba(20,10,60,.7)] ring-1 ring-white/10 max-lg:rounded-none max-lg:shadow-none max-lg:ring-0">
        {first && (
          <>
            <Image src={first.poster} alt="" fill sizes="(min-width: 1024px) 340px, 100vw" className="object-cover" preload />
            {!reduced && <FrameVideo src={first.src} poster={first.poster} playing={inView} muted />}
          </>
        )}
        <span aria-hidden className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_50%,transparent_55%,rgba(0,0,0,.6))]" />
        {/* on a phone the reel is the backdrop: it fades into the page where the words begin */}
        <span aria-hidden className="ve-hero-fade absolute inset-0 lg:hidden" />

        {/* viewfinder marks */}
        <motion.span aria-hidden className="ve-focus absolute inset-[9%] max-lg:hidden" initial={reduced ? false : { scale: 1.25, opacity: 0 }} animate={go ? { scale: 1, opacity: 1 } : undefined} transition={{ delay: 0.3, duration: 1.1, ease: EASE }} />
        <span aria-hidden className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 opacity-70 max-lg:hidden"><span className="absolute left-1/2 h-full w-px bg-white" /><span className="absolute top-1/2 h-px w-full bg-white" /></span>
        <div aria-hidden className="ve-mono absolute inset-x-4 top-4 flex items-center justify-between text-[11px] text-white max-lg:inset-x-5 max-lg:top-[96px]">
          <span className="flex items-center gap-1.5"><span className="ve-rec h-2.5 w-2.5 rounded-full bg-[#ff4d4d]" />REC</span>
          <span>{FPS} FPS</span>
        </div>
        <div aria-hidden className="ve-mono absolute inset-x-4 bottom-4 flex items-end justify-between text-white max-lg:inset-x-5 max-lg:bottom-auto max-lg:top-[120px]">
          <TimecodeText seconds={clock} className="text-[13px]" />
          <span className="flex h-10 gap-1">{[0, 1].map((c) => <span key={c} className="ve-meter w-1.5 rounded-sm" style={{ animationDelay: `${c * -0.37}s` }} />)}</span>
        </div>
        <Slate reduced={reduced} go={go} />
      </div>
    </div>
  );
}

/** The cover: a sliced title and a camera rolling on the first reel. It drifts away as the page scrolls on. */
export function EditHero({ data, reels }: { data: ServicePageData; reels: readonly Reel[] }) {
  const reduced = usePrefersReducedMotion();
  const go = useIntroRevealed(); // the entrance waits for the intro film to clear
  const isPhone = useIsPhone(); // on a phone the camera is the backdrop, so it holds still
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const camY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 140]);
  const camTilt = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -6]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -80]);
  const points = DOORS.find((d) => d.href === `/${data.slug}`)?.points ?? [];

  return (
    <motion.header ref={ref} className="ve-hero ve-wide relative overflow-hidden pb-20 max-lg:min-h-[100svh]" style={{ paddingTop: HEADER_CLEARANCE }} variants={intro} initial="hidden" animate={go ? "shown" : "hidden"}>
      <span aria-hidden className="ve-hero-glow pointer-events-none absolute inset-0" />
      <div className="mx-auto grid max-w-[1320px] items-center gap-12 lg:relative lg:grid-cols-[1.25fr_1fr]">
        <motion.div className="relative z-10 max-lg:pt-[30svh]" style={{ y: textY }}>
          <motion.p variants={rise} className="ve-label flex items-center gap-2.5 text-[11px] text-[var(--muted)]">
            <span aria-hidden className="ve-rec h-2 w-2 rounded-full bg-[#ff4d4d]" /> 01 — Rolling · Promos, reels &amp; sports edits
          </motion.p>
          <h1 className="mt-5 font-extrabold uppercase leading-[0.88] tracking-[-0.05em]" style={{ fontSize: "clamp(3.8rem, 10vw, 9.5rem)" }}>
            <span className="sr-only">{data.heading}</span>
            <RazorLine text="Video" delay={0.1} reduced={reduced} go={go} />
            <RazorLine text="Editing." delay={0.28} reduced={reduced} go={go} accent />
          </h1>
          <motion.p variants={rise} className="mt-7 max-w-xl text-lg leading-relaxed text-[var(--muted)]">{data.intro}</motion.p>

          {/* what is offered, as markers along a strip of timeline */}
          <motion.ol variants={intro} aria-label="What is included" className="ve-marker-rail relative mt-9 max-w-2xl space-y-2.5 pl-6">
            {points.map((point, i) => (
              <motion.li key={point} variants={rise} className="relative flex items-baseline gap-3 text-[15px]">
                <span aria-hidden className="absolute -left-[27px] top-[5px] h-3 w-3 rotate-45 rounded-[2px]" style={{ background: ["#a995ff", "#7fe3d0", "#ffb86b", "#ff7a9c", "#7fb4ff"][i % 5] }} />
                <span aria-hidden className="ve-mono w-14 shrink-0 text-[11px] text-[var(--muted)]">00:{pad(i * 4)}:00</span>
                {point}
              </motion.li>
            ))}
          </motion.ol>

          <motion.div variants={rise} className="mt-10 flex flex-wrap items-center gap-4">
            <a href="#ve-editor" className="ve-cta group inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-sm font-bold">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-white/20 text-[10px] transition-transform group-hover:scale-110" aria-hidden>▶</span>
              Open the edit suite
            </a>
            <span className="ve-mono text-[11px] text-[var(--muted)]">{reels.length} {reels.length === 1 ? "reel" : "reels"} on the timeline</span>
          </motion.div>
        </motion.div>

        <motion.div className="max-lg:absolute max-lg:inset-0" style={isPhone ? undefined : { y: camY, rotate: camTilt }}>
          <Viewfinder reels={reels} reduced={reduced} go={go} />
        </motion.div>
      </div>
    </motion.header>
  );
}
