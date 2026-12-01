import { useEffect, type RefObject } from "react";

const START_LIMIT_MS = 7000; // if the film has not begun by then, open the site without it
const STALL_LIMIT_MS = 8000; // the same if it freezes part way (a lost connection)
const CHECK_MS = 500;

/**
 * Plays the film and watches over it. Whatever goes wrong (blocked autoplay, a missing file, a very slow
 * connection), `onGiveUp` is called, so a visitor can never be stuck on a black screen.
 */
export function useIntroPlayback(video: RefObject<HTMLVideoElement | null>, active: boolean, onGiveUp: () => void): void {
  useEffect(() => {
    const element = video.current;
    if (!element || !active) return;
    let lastTime = element.currentTime;
    let waited = 0;
    // a hidden tab holds video back, so time only counts while the page can be seen
    const watch = window.setInterval(() => {
      if (document.hidden) return;
      if (element.currentTime !== lastTime) { lastTime = element.currentTime; waited = 0; return; }
      waited += CHECK_MS;
      if (waited >= (lastTime > 0 ? STALL_LIMIT_MS : START_LIMIT_MS)) onGiveUp();
    }, CHECK_MS);

    const play = () => {
      if (document.hidden || element.ended) return;
      element.play().catch((error: unknown) => {
        // "AbortError" only means this attempt was interrupted; the watcher above covers a real failure
        if (error instanceof DOMException && error.name === "NotAllowedError") onGiveUp();
      });
    };
    // the film may already have ended or failed before this code started running
    if (element.ended || element.error) onGiveUp();
    else play();
    document.addEventListener("visibilitychange", play);
    return () => { window.clearInterval(watch); document.removeEventListener("visibilitychange", play); };
  }, [video, active, onGiveUp]);
}
