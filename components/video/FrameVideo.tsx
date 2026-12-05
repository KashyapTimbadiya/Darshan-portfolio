"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

const MOVE_LIMIT_MS = 2500; // how long a move to the next reel may take

interface FrameVideoProps {
  readonly src: string;
  readonly poster?: string;
  readonly playing: boolean;
  readonly muted: boolean;
  /** The browser refused to play with sound. */
  readonly onSoundBlocked?: () => void;
  /** Given, the reel does not simply loop: this is asked at its end. Answer false to have it play again. */
  readonly onEnd?: () => boolean;
  /** Told, every frame, how far through the reel is (0 to 1); -1 when it can no longer say. */
  readonly onProgress?: (fraction: number) => void;
  readonly className?: string;
  /** Given, it is pointed at the video element, for scrubbing and reading its length. */
  readonly videoRef?: RefObject<HTMLVideoElement | null>;
}

/**
 * A reel on repeat (unless `onEnd` takes over). It plays, without stopping, for as long as it is asked to. The pause is a layout-effect cleanup so it also runs when the
 * page is merely hidden (earlier pages stay in the document, and a video would otherwise keep playing).
 */
export function FrameVideo({ src, poster, playing, muted, onSoundBlocked, onEnd, onProgress, className = "", videoRef }: FrameVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  useLayoutEffect(() => {
    if (!videoRef) return;
    videoRef.current = ref.current;
    return () => { videoRef.current = null; };
  }, [videoRef]);

  useLayoutEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = muted;
    if (!playing) return;
    let live = true;
    const start = () => {
      video.play().catch((error: unknown) => {
        // anything else (a pause arriving first, a file that will not load) leaves the poster on screen
        if (!live || muted || !(error instanceof DOMException) || error.name !== "NotAllowedError") return;
        onSoundBlocked?.();
      });
    };
    // visitors cannot pause a reel, so if anything else does (a phone call, a media key), it carries on: at
    // once, or as soon as the page can be seen again
    // (a reel that has reached its end also "pauses": that is left to the effect below)
    const resume = () => { if (!document.hidden && video.paused && !video.ended) start(); };
    start();
    video.addEventListener("pause", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      live = false;
      video.removeEventListener("pause", resume);
      document.removeEventListener("visibilitychange", resume);
      video.pause();
    };
  }, [playing, muted, src, onSoundBlocked]);

  // what happens at the end, kept apart so that a new `onEnd` never interrupts the playing
  const hasEnd = onEnd !== undefined;
  const askAtEnd = useRef(onEnd);
  useLayoutEffect(() => { askAtEnd.current = onEnd; });
  useEffect(() => {
    const video = ref.current;
    if (!video || !playing || !hasEnd) return;
    let retry: number | undefined;
    const again = () => { video.currentTime = 0; video.play().catch(() => {}); };
    const ended = () => {
      if (!askAtEnd.current?.()) { again(); return; }
      // if the move was interrupted and this reel is still here, it must not stay stopped
      retry = window.setTimeout(() => { if (video.ended) again(); }, MOVE_LIMIT_MS);
    };
    video.addEventListener("ended", ended);
    return () => { video.removeEventListener("ended", ended); window.clearTimeout(retry); };
  }, [playing, hasEnd, src]);

  // read every frame, as "timeupdate" comes only a few times a second and would move in jerks
  useEffect(() => {
    const video = ref.current;
    if (!video || !onProgress) return;
    let frame = 0;
    const report = () => {
      onProgress(video.duration > 0 && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA ? video.currentTime / video.duration : -1);
      frame = window.requestAnimationFrame(report);
    };
    report();
    return () => { window.cancelAnimationFrame(frame); onProgress(-1); };
  }, [onProgress, src]);

  return <video ref={ref} src={src} poster={poster} muted playsInline loop={!hasEnd} onPlaying={(e) => { e.currentTarget.dataset.showing = ""; }} preload="metadata" disablePictureInPicture className={`absolute inset-0 h-full w-full object-cover ${className}`} />;
}
