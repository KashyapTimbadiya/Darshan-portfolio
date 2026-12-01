"use client";

import { playSound } from "@/lib/sound/engine";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Door } from "@/lib/data";
import { DoorView, HANDLE_LEAD_S } from "../doors/DoorView";
import "../doors/doors.css";
import { useTheme } from "../ThemeProvider";
import { GLOW } from "./glow";
import { zoomIntoDoor, type DoorRect } from "./zoom-math";

const HEAD_START = 0.95; // the handle turns and the door is seen swinging open before we move in
const ZOOM_S = 1.15;
const GLOW_LAG = 0.64; // the light starts this long after we begin moving
const GLOW_S = 0.5;
const REVEAL_S = 0.75;

interface DoorZoomProps {
  readonly door: Door;
  readonly rect: DoorRect;
  readonly arrived: boolean; // the destination page is now underneath
  readonly onInside: () => void; // we are through the door: time to change page
  readonly onDone: () => void;
}

/** A full-screen copy of the clicked door: it opens, we fly through the doorway, and the light clears to the new page. */
export function DoorZoom({ door, rect, arrived, onInside, onDone }: DoorZoomProps) {
  const { theme } = useTheme();
  const [view] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const zoom = zoomIntoDoor(rect, view);

  // each sound starts with the movement it belongs to
  useEffect(() => {
    playSound("latch", { pointing: false }); // the handle turns,
    playSound("creak", { pointing: false, delay: HANDLE_LEAD_S }); // then the door swings open
    playSound("whoosh", { delay: HEAD_START });
    playSound("arrive", { delay: HEAD_START + GLOW_LAG });
  }, []);

  return (
    <motion.div
      aria-hidden
      data-door-zoom
      className="fixed inset-0 z-[80] cursor-progress overflow-hidden" // covers the page, so clicks cannot reach it
      animate={arrived ? { opacity: 0, scale: 1.08 } : { opacity: 1, scale: 1 }}
      transition={{ duration: REVEAL_S, ease: [0.4, 0, 0.2, 1] }}
      onAnimationComplete={() => { if (arrived) onDone(); }}
    >
      {!arrived && (
        <>
          <motion.div className="absolute inset-0" style={{ background: "var(--wall)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45, delay: HEAD_START - 0.16 }} />
          <motion.div
            className="absolute"
            style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height, originX: `${zoom.originX}px`, originY: `${zoom.originY}px`, willChange: "transform" }}
            initial={{ x: 0, y: 0, scale: 1 }}
            animate={{ x: zoom.x, y: zoom.y, scale: zoom.scale }}
            transition={{ duration: ZOOM_S, delay: HEAD_START, ease: [0.62, 0, 0.78, 0.2] }}
          >
            <div className="pointer-events-none"><DoorView door={door} open fromShut hovered={false} onEnter={() => {}} /></div>
          </motion.div>
        </>
      )}
      <motion.div
        className="absolute inset-0"
        style={{ background: GLOW[theme === "dark" ? "dark" : "light"] }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: GLOW_S, delay: HEAD_START + GLOW_LAG, ease: "easeIn" }}
        onAnimationComplete={onInside}
      />
    </motion.div>
  );
}
