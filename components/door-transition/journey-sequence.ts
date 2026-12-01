import { playSound } from "@/lib/sound/engine";
import type { animate as motionAnimate } from "motion/react";
import type { StageLayout } from "./stage-layout";
import { zoomIntoDoor } from "./zoom-math";

interface JourneyScript {
  readonly animate: typeof motionAnimate;
  readonly camera: HTMLElement;
  readonly stage: HTMLElement;
  readonly glow: HTMLElement;
  readonly layout: StageLayout;
  readonly fromDoor: number;
  readonly toDoor: number | null;
  readonly setOpenDoor: (door: number | null) => void;
  readonly navigate: () => void;
  readonly signal: AbortSignal;
}

const sleep = (seconds: number) => new Promise<void>((resolve) => window.setTimeout(resolve, seconds * 1000));

/** The order of events when leaving a room. Stops quietly as soon as the journey is cancelled. */
export async function runJourney({ animate, camera, stage, glow, layout, fromDoor, toDoor, setOpenDoor, navigate, signal }: JourneyScript): Promise<void> {
  // aim the camera at a door: where it must be for that doorway to fill the screen
  const aimAt = (index: number) => {
    const zoom = zoomIntoDoor(layout.doors[index], layout.view);
    camera.style.transformOrigin = `${layout.doors[index].left + zoom.originX}px ${layout.doors[index].top + zoom.originY}px`;
    return { x: zoom.x, y: zoom.y, scale: zoom.scale };
  };

  // 1. the doorway light fills the page we are leaving
  await animate(glow, { opacity: 1 }, { duration: 0.38, ease: "easeIn" });
  if (signal.aborted) return;
  await animate(camera, aimAt(fromDoor), { duration: 0 });
  stage.style.opacity = "1";
  if (toDoor === null) navigate(); // the next page can load while the doors hide it

  // 2. step back out of the room
  playSound("whooshBack");
  animate(glow, { opacity: 0 }, { duration: 0.5, ease: "easeOut" });
  await animate(camera, { x: 0, y: 0, scale: 1 }, { duration: 1.05, ease: [0.2, 0.75, 0.2, 1] });
  if (signal.aborted) return;

  // 3. the door shuts behind us
  setOpenDoor(null);
  playSound("doorShut", { pointing: false, delay: 0.5 });
  await sleep(0.86); // the door closes, then the handle springs up
  if (signal.aborted || toDoor === null) return;

  // 4. open the next door and walk in
  setOpenDoor(toDoor);
  playSound("latch", { pointing: false });
  playSound("creak", { pointing: false, delay: 0.18 });
  await sleep(0.54); // handle down, then the door starts to swing
  if (signal.aborted) return;
  const target = aimAt(toDoor); // safe to move the pivot now: the camera is at rest
  playSound("whoosh");
  playSound("arrive", { delay: 0.64 });
  animate(glow, { opacity: 1 }, { duration: 0.5, delay: 0.64, ease: "easeIn" });
  await animate(camera, target, { duration: 1.15, ease: [0.62, 0, 0.78, 0.2] });
  if (signal.aborted) return;
  navigate();
}
