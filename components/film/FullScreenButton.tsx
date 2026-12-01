"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const never = () => () => {};

/**
 * Switches `target` (or the whole page) in and out of true full screen, with the browser's bars hidden.
 * Browsers only allow that after a click, so it cannot happen by itself. Where it is not supported
 * (iPhones), the button is not shown.
 */
export function FullScreenButton({ target }: { target?: RefObject<HTMLElement | null> }) {
  const supported = useSyncExternalStore(never, () => document.fullscreenEnabled, () => false);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement);
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  if (!supported) return null;
  const toggle = () => {
    const request = document.fullscreenElement ? document.exitFullscreen() : (target?.current ?? document.documentElement).requestFullscreen();
    request.catch(() => setFull(!!document.fullscreenElement)); // refused: the film simply carries on as it was
  };
  return <button type="button" onClick={toggle} className="intro-button">{full ? "Exit full screen" : "Full screen"}</button>;
}
