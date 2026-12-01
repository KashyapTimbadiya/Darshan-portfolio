import { useCallback, useEffect, useState } from "react";
import { setSoundEnabled, useSoundEnabled } from "@/lib/sound/engine";

const VISITOR_EVENTS = ["click", "keydown"] as const; // what browsers accept as permission for sound

/**
 * The sound of an opened reel. (On the page itself reels play silently.) It follows the site's sound button,
 * so it starts as soon as the reel is opened unless the visitor has switched sound off. Should the browser
 * refuse sound, the reel carries on silently and the next click or key press turns it on.
 */
export function useReelSound() {
  const siteSound = useSoundEnabled();
  const [blocked, setBlocked] = useState(false);
  const muted = !siteSound || blocked;
  const onSoundBlocked = useCallback(() => setBlocked(true), []);

  useEffect(() => {
    if (!blocked) return;
    const unblock = (e: Event) => {
      // a reel's own sound button does its own job
      if (e.target instanceof Element && e.target.closest("[data-reel-sound]")) return;
      setBlocked(false);
    };
    VISITOR_EVENTS.forEach((name) => window.addEventListener(name, unblock, true));
    return () => VISITOR_EVENTS.forEach((name) => window.removeEventListener(name, unblock, true));
  }, [blocked]);

  /** For a sound button shown with the reel. It switches the whole site's sound, so the two never disagree. */
  const toggle = () => { setSoundEnabled(muted); setBlocked(false); };

  return { muted, onSoundBlocked, toggle };
}
