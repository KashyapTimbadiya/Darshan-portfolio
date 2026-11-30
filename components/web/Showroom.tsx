"use client";

import { AnimatePresence, motion, useTransform } from "motion/react";
import { useEffect, useRef, type KeyboardEvent } from "react";
import type { WebProject } from "@/lib/web-work";
import { Laptop } from "./Laptop";
import { ProjectDock } from "./ProjectDock";
import { ProjectInfo } from "./ProjectInfo";
import { BASE_ROOM, SHOW_STAGE_EFFECTS, STEP_VH, type LaptopGeometry } from "./showroom-math";
import { LID_SHUT, useLid } from "./use-lid";
import { useOnScreen } from "./use-on-screen";
import { usePointerTilt } from "./use-pointer-tilt";
import { useProjectScroll } from "./use-project-scroll";

// where the floating labels sit around the laptop: [which edge, % beyond it, top %, how far it slides with the pointer]
const ORBIT = [["left", -7, 9, 24], ["right", -4, -8, -18], ["right", -5, 70, 30], ["left", -8, 80, -26]] as const;

const CAMERA_OPEN = -15; // degrees
const CAMERA_SHUT = -25;

interface ShowroomProps {
  readonly projects: readonly WebProject[];
  readonly geometry: LaptopGeometry;
  /** True while the full-screen player is open: the laptop holds its video. */
  readonly paused: boolean;
  readonly onOpen: (index: number) => void;
  readonly bringToFront: (goTo: (index: number) => void) => void;
}

/** One laptop, held on screen while you scroll. It shuts and reopens to show each project. */
export function Showroom({ projects, geometry, paused, onOpen, bringToFront }: ShowroomProps) {
  const section = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const count = projects.length;
  const { position, index, goTo } = useProjectScroll(section, count);
  const inView = useOnScreen(stage, 0.5);
  const near = useOnScreen(stage, 0.2);
  const { angle, shown, ready } = useLid(index, near);
  const project = projects[shown];
  const { rotateX, rotateY, x } = usePointerTilt(inView, 9, 4);
  const turn = useTransform(rotateY, (v) => v - (geometry.wide ? 8 : 0));
  // Seen from above, so the keys show. As the lid comes down the view rises with it: seen from nearly level,
  // a closing lid swings at you and looks far bigger than the base under it.
  const lean = useTransform(() => rotateX.get() + CAMERA_OPEN + (CAMERA_SHUT - CAMERA_OPEN) * (angle.get() / LID_SHUT));
  const drift = useTransform(position, (p) => `${(0.5 - (p - Math.floor(p))) * 6}%`);

  useEffect(() => bringToFront(goTo), [bringToFront, goTo]);

  // the words (and their link) are replaced for each project: keyboard focus on them moves to the dock first
  useEffect(() => {
    const focused = document.activeElement;
    if (focused?.closest("[data-project-words]")) stage.current?.querySelectorAll<HTMLElement>('nav[aria-label="Projects"] button')[index]?.focus({ preventScroll: true });
  }, [index]);

  const onKeyDown = (e: KeyboardEvent) => {
    const target: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1 };
    if (e.altKey || e.ctrlKey || e.metaKey || !(e.key in target)) return;
    e.preventDefault();
    goTo(target[e.key]);
  };

  return (
    <div ref={section} className="wd-room relative" style={{ height: `calc(100svh + ${(count - 1) * STEP_VH}svh)` }}>
      <div ref={stage} onKeyDown={onKeyDown} className={`sticky top-0 flex h-[100svh] flex-col overflow-x-clip pb-4 pt-[88px] ${inView ? "" : "wd-still"}`}>
        {/* the room takes on the colour of the site on screen */}
        {SHOW_STAGE_EFFECTS && <span aria-hidden className="wd-aurora wd-drift left-[18%] top-[14%] h-[62%] w-[64%] !opacity-30 transition-colors duration-700" style={{ backgroundColor: project.accent }} />}
        {SHOW_STAGE_EFFECTS && (
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[96px] flex justify-center overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={project.slug} initial={{ y: "70%", opacity: 0 }} animate={{ y: "0%", opacity: 1 }} exit={{ y: "-70%", opacity: 0 }} transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1] }} className="block">
                <motion.span className="wd-outline block whitespace-nowrap font-extrabold uppercase leading-none tracking-[-0.04em]" style={{ x: drift, fontSize: `min(15vw, 15rem)` }}>{project.name}</motion.span>
              </motion.span>
            </AnimatePresence>
          </div>
        )}
        <div className={`relative flex min-h-0 flex-1 ${geometry.wide ? "items-center justify-center gap-[clamp(32px,4vw,76px)] px-10" : "flex-col items-center justify-center gap-8 px-5"}`}>
          {geometry.wide && <div className="w-[min(360px,26vw)] shrink-0"><ProjectInfo project={project} index={shown} count={count} compact={false} /></div>}
          <div className="relative shrink-0 [perspective:4200px]" style={{ width: geometry.width, marginBottom: Math.round(geometry.width * BASE_ROOM) }}>
            <motion.div className="[transform-style:preserve-3d]" style={{ rotateX: lean, rotateY: turn }}>
              <Laptop project={project} width={geometry.width} lid={angle} showVideo={ready} playing={ready && inView && !paused} onOpen={() => onOpen(shown)} />
            </motion.div>
            {SHOW_STAGE_EFFECTS && <span aria-hidden className="pointer-events-none absolute inset-x-[4%] -bottom-[24%] h-[12%] rounded-[50%] bg-black/25 blur-2xl" />}
            <AnimatePresence>
              {ready && geometry.wide && project.features.map((feature, i) => <Floater key={`${project.slug}-${feature}`} text={feature} at={ORBIT[i % ORBIT.length]} order={i} pointer={x} accent={project.accent} />)}
            </AnimatePresence>
          </div>
          {!geometry.wide && <div className="w-full"><ProjectInfo project={project} index={shown} count={count} compact /></div>}
        </div>
        <div className="relative z-10 mt-2"><ProjectDock projects={projects} index={index} position={position} onSelect={goTo} /></div>
      </div>
    </div>
  );
}

/** A label that bursts out of the screen once the lid is open, then hovers, sliding with the pointer. */
function Floater({ text, at, order, pointer, accent }: { text: string; at: (typeof ORBIT)[number]; order: number; pointer: ReturnType<typeof usePointerTilt>["x"]; accent: string }) {
  const [edge, out, top, slide] = at;
  const x = useTransform(pointer, (v) => v * slide);
  return (
    <motion.span aria-hidden className="pointer-events-none absolute z-10" style={{ [edge]: `${out}%`, top: `${top}%`, x }}>
      <motion.span className="block" initial={{ opacity: 0, scale: 0.2, x: edge === "left" ? 170 : -170, y: (45 - top) * 2 }} animate={{ opacity: 1, scale: 1, x: 0, y: 0 }} exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.2 } }} transition={{ delay: 0.12 + order * 0.1, type: "spring", stiffness: 190, damping: 15 }}>
        <span className="wd-bob flex items-center gap-2 whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--wd-panel)] px-3.5 py-2 text-xs font-semibold shadow-xl" style={{ animationDelay: `${-order * 1.4}s`, animationDuration: `${4.2 + order * 0.7}s` }}>
          <span className="h-2 w-2 rounded-full" style={{ background: accent }} />{text}
        </span>
      </motion.span>
    </motion.span>
  );
}
