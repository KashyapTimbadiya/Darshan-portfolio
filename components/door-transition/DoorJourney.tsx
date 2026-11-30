"use client";

import { animate, motion, useAnimate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DOORS } from "@/lib/data";
import { useTheme } from "../ThemeProvider";
import { DoorStage } from "./DoorStage";
import { GLOW } from "./glow";
import { runJourney } from "./journey-sequence";
import { currentStageLayout } from "./stage-layout";

interface DoorJourneyProps {
  readonly fromDoor: number; // the room we are leaving
  readonly toDoor: number | null; // another work page's door, or null for home / my story / contact
  readonly arrived: boolean;
  readonly onNavigate: () => void;
  readonly onDone: () => void;
}

const REVEAL_S = 0.7;
const DOORS_FADE_S = 0.35;

/**
 * Leaving a work page: the light of the doorway returns, the camera backs out of the room, and the door
 * shuts. Then either the next work door opens and we walk into it, or the wall fades to the chosen page.
 */
export function DoorJourney({ fromDoor, toDoor, arrived, onNavigate, onDone }: DoorJourneyProps) {
  const { theme } = useTheme();
  const [layout] = useState(() => currentStageLayout(DOORS.length));
  const [openDoor, setOpenDoor] = useState<number | null>(fromDoor);
  const [finished, setFinished] = useState(false);
  const [camera] = useAnimate<HTMLDivElement>();
  const glow = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  // the sequence runs once; it reads the latest navigate callback through a ref
  const navigate = useRef(onNavigate);
  useEffect(() => { navigate.current = onNavigate; });

  useEffect(() => {
    const controller = new AbortController();
    if (camera.current && glow.current && stage.current) {
      void runJourney({
        animate, camera: camera.current, stage: stage.current, glow: glow.current, layout, fromDoor, toDoor,
        setOpenDoor, navigate: () => navigate.current(), signal: controller.signal,
      }).then(() => { if (!controller.signal.aborted) setFinished(true); });
    }
    return () => controller.abort();
  }, [camera, layout, fromDoor, toDoor]);

  const leaving = finished && arrived; // only uncover the page once it is really there

  return (
    <motion.div
      aria-hidden
      data-door-zoom
      className="fixed inset-0 z-[80] cursor-progress overflow-hidden" // covers the page, so clicks cannot reach it
      // to the home page it is a plain cross-fade (its doors are right underneath); a work page gets a slight push-in
      animate={leaving ? { opacity: 0, scale: toDoor === null ? 1 : 1.06 } : { opacity: 1, scale: 1 }}
      transition={{ duration: toDoor === null ? DOORS_FADE_S : REVEAL_S, ease: [0.4, 0, 0.2, 1] }}
      onAnimationComplete={() => { if (leaving) onDone(); }}
    >
      {/* hidden until the light has covered the page we are leaving */}
      <div ref={stage} className="absolute inset-0" style={{ opacity: 0 }}>
        <div ref={camera} className="absolute inset-0" style={{ willChange: "transform" }}>
          <DoorStage layout={layout} openDoor={openDoor} />
        </div>
      </div>
      <div ref={glow} className="pointer-events-none absolute inset-0" style={{ background: GLOW[theme === "dark" ? "dark" : "light"], opacity: 0 }} />
    </motion.div>
  );
}
