"use client";

import { HoverLetters } from "./fx/HoverLetters";
import { playSound } from "@/lib/sound/engine";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { DOORS, type Door } from "@/lib/data";
import { descriptionPosition } from "./doors/description-position";
import { DoorView } from "./doors/DoorView";
import { useEnterDoor } from "./door-transition/DoorTransitionProvider";
import "./doors/doors.css";

export function DoorsSection() {
  const enterDoor = useEnterDoor();
  const [hover, setHover] = useState<string | null>(null);
  const active = DOORS.find((d) => d.slug === hover) ?? null;

  const point = (slug: string) => {
    if (slug === hover) return;
    setHover(slug);
    playSound("hover"); // just the usual soft note: the handle and hinge are heard only when a door is chosen
  };
  const leave = () => {
    if (hover === null) return;
    setHover(null);
  };

  const enter = (d: Door, element: HTMLElement) => {
    enterDoor(d, element);
    setHover(null); // the page can be kept for "back", so leave the doors at rest
  };

  return (
    <section id="work" className="doors-wall relative overflow-hidden pt-[clamp(4rem,4.6vw,5.5rem)]">
      <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="relative z-10 px-5 text-center text-[clamp(2.2rem,4.4vw,4.6rem)] font-bold leading-[1.15] tracking-[-0.025em]">
        <HoverLetters text="Magic happens behind the doors" />
      </motion.h2>
      {/* the skirting board runs the full width, behind the door frames */}
      <div className="relative mt-[clamp(2.5rem,3.4vw,4rem)]">
        <div aria-hidden className="door-skirting absolute inset-x-0 bottom-0 h-[clamp(12px,1.2vw,22px)]" />
        <div className="relative mx-auto flex w-fit items-end gap-[var(--door-gap)] [--door-gap:clamp(10px,2.5vw,46px)] [--door-w:min(262px,calc((100vw_-_40px_-_2*var(--door-gap))/3))] md:[--door-w:clamp(200px,14.2vw,262px)]" data-sound="none" onPointerLeave={(e) => { if (e.pointerType === "mouse") leave(); }}>
        {DOORS.map((d) => {
          const isActive = hover === d.slug;
          const dim = hover !== null && !isActive;
          return (
            <div
              key={d.slug}
              className="relative w-[var(--door-w)] shrink-0"
              onPointerEnter={(e) => { if (e.pointerType === "mouse") point(d.slug); }}
              onFocus={() => point(d.slug)}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) leave(); }}
            >
              {/* a pool of light on the wall above the door */}
              <span aria-hidden className="door-light pointer-events-none absolute left-1/2 top-0 h-[75%] w-[170%] -translate-x-1/2 -translate-y-[32%] transition-opacity duration-500" style={{ opacity: dim ? 0 : 1 }} />
              {/* every door stays exactly where it is; the others just fade back */}
              <div
                className="relative"
                style={{
                  opacity: dim ? 0.12 : 1, // pale, almost colourless outlines behind the description
                  filter: dim ? "grayscale(1) contrast(0.18) brightness(1.5)" : "none",
                  transition: "opacity .45s, filter .45s",
                  zIndex: isActive ? 2 : 1,
                }}
              >
                <DoorView door={d} open={false} hovered={isActive} onEnter={(element) => enter(d, element)} />
              </div>
            </div>
          );
        })}
        <AnimatePresence mode="wait">
          {active && (
            <motion.div
              key={active.slug}
              style={descriptionPosition(DOORS.indexOf(active), DOORS.length)}
              className="pointer-events-none absolute z-10 hidden md:block"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.4 }}
            >
              <h3 className="font-bold leading-tight tracking-tight" style={{ fontSize: "clamp(1.4rem, 3vw, 2.25rem)" }}>{active.title}</h3>
              <p className="mono mt-2 text-[11px]" style={{ color: "#7a3b3b" }}>{active.tagline}</p>
              <ul className="mt-5 space-y-2.5 leading-snug" style={{ fontSize: "clamp(0.8rem, 1.55vw, 1rem)" }}>
                {active.points.map((p, n) => (
                  <motion.li key={p} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * n }} className="flex items-center gap-3">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#7a3b3b] text-[10px] text-white">✓</span>{p}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
