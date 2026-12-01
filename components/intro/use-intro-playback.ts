import { useEffect, type RefObject } from "react";
import { introIsSkipped } from "@/lib/intro-resume";

const START_LIMIT_MS = 7000; // if the film has not begun by then, open the site without it
const STALL_LIMIT_MS = 8000; // the same if it freezes part way (a lost connection)
const CHECK_MS = 500;
const VISITOR_EVENTS = ["click", "keydown"] as const; // what browsers accept as permission for sound

const setMuted = (element: HTMLVideoElement, muted: boolean): void => { element.muted = muted; };

/**
 * Plays the film, with sound if the browser allows it, and watches over it. Whatever goes wrong (blocked
 * autoplay, a missing file, a very slow connection), `onGiveUp` is called, so a visitor can never be stuck on
 * a black screen.
 *
 * Browsers usually refuse sound until the visitor has clicked or pressed a key. The film then plays muted, and
 * the first such action turns the sound on. The intro's own buttons are left to do their own job.
 */
export function useIntroPlayback(video: RefObject<HTMLVideoElement | null>, active: boolean, onGiveUp: () => void): void {
  useEffect(() => {
    const element = video.current;
    if (!element || !active || introIsSkipped()) return;
    let lastTime = element.currentTime;
    let waited = 0;
    // a hidden tab holds video back, so time only counts while the page can be seen
    const watch = window.setInterval(() => {
      if (document.hidden) return;
      if (element.currentTime !== lastTime) { lastTime = element.currentTime; waited = 0; return; }
      waited += CHECK_MS;
      if (waited >= (lastTime > 0 ? STALL_LIMIT_MS : START_LIMIT_MS)) onGiveUp();
    }, CHECK_MS);

    let live = true;
    const play = () => {
      if (document.hidden || element.ended) return;
      element.play().catch((error: unknown) => {
        // "AbortError" only means this attempt was interrupted; the watcher above covers a real failure
        if (!live || !(error instanceof DOMException) || error.name !== "NotAllowedError") return;
        if (element.muted) { onGiveUp(); return; }
        setMuted(element, true);
        waitForVisitor();
        play();
      });
    };
    const unmute = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key === "Escape") return; // Escape skips the film
      if (e.target instanceof Element && e.target.closest(".intro-controls")) return;
      stopWaiting();
      setMuted(element, false);
      play();
    };
    const waitForVisitor = () => VISITOR_EVENTS.forEach((name) => window.addEventListener(name, unmute, true));
    const stopWaiting = () => VISITOR_EVENTS.forEach((name) => window.removeEventListener(name, unmute, true));
    // once the sound is on, by any route, the visitor's later choice to mute it must stick
    const onVolume = () => { if (!element.muted) stopWaiting(); };

    // the film may already have ended or failed before this code started running
    if (element.ended || element.error) onGiveUp();
    else {
      // the page's HTML starts the film muted, because that is always allowed
      setMuted(element, false);
      play();
    }
    element.addEventListener("volumechange", onVolume);
    document.addEventListener("visibilitychange", play);
    return () => {
      live = false;
      window.clearInterval(watch);
      stopWaiting();
      element.removeEventListener("volumechange", onVolume);
      document.removeEventListener("visibilitychange", play);
    };
  }, [video, active, onGiveUp]);
}
