"use client";

import { useEffect, useRef } from "react";
import { scrollToDoors } from "./landing";

/** The walk up to the doors: an invisible cover (so nothing else can be clicked) while the page scrolls there. */
export function DoorApproach({ onThere }: { onThere: () => void }) {
  const there = useRef(onThere);
  useEffect(() => { there.current = onThere; });
  // starts on the next tick, after the page has been held still, so that hold cannot cancel this scroll
  useEffect(() => {
    let giveUp = () => {};
    const start = window.setTimeout(() => { giveUp = scrollToDoors(() => there.current()); }, 0);
    return () => { window.clearTimeout(start); giveUp(); };
  }, []);

  return <div aria-hidden data-door-zoom className="fixed inset-0 z-[80] cursor-progress" />;
}
