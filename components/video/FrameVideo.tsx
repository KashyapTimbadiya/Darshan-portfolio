"use client";

import { useLayoutEffect, useRef } from "react";

interface FrameVideoProps {
  readonly src: string;
  readonly poster?: string;
  readonly playing: boolean;
  readonly muted: boolean;
  /** The browser refused to play with sound. */
  readonly onSoundBlocked?: () => void;
  readonly className?: string;
}

/**
 * A looping reel. It plays only while asked to. The pause is a layout-effect cleanup so it also runs when the
 * page is merely hidden (earlier pages stay in the document, and a video would otherwise keep playing).
 */
export function FrameVideo({ src, poster, playing, muted, onSoundBlocked, className = "" }: FrameVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useLayoutEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = muted;
    if (!playing) return;
    let live = true;
    video.play().catch((error: unknown) => {
      // anything else (a pause arriving first, a file that will not load) leaves the poster on screen
      if (!live || muted || !(error instanceof DOMException) || error.name !== "NotAllowedError") return;
      onSoundBlocked?.();
    });
    return () => { live = false; video.pause(); };
  }, [playing, muted, src, onSoundBlocked]);

  return <video ref={ref} src={src} poster={poster} muted playsInline loop preload="metadata" className={`absolute inset-0 h-full w-full object-cover ${className}`} />;
}
