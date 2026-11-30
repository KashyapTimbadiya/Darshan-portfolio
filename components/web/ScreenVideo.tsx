"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

interface ScreenVideoProps {
  readonly src: string;
  readonly poster: string;
  readonly playing: boolean;
  readonly label: string;
  readonly videoRef?: RefObject<HTMLVideoElement | null>;
  readonly onTime?: (fraction: number) => void;
}

/**
 * A silent screen recording. Nothing is downloaded until it is asked to play. The pause is a layout-effect
 * cleanup, so it also runs when the page is only hidden.
 */
export function ScreenVideo({ src, poster, playing, label, videoRef, onTime }: ScreenVideoProps) {
  const own = useRef<HTMLVideoElement>(null);
  const ref = videoRef ?? own;
  useLayoutEffect(() => {
    const video = ref.current;
    if (!video || !playing) return;
    video.muted = true;
    video.play().catch(() => {}); // the poster simply stays if the browser will not start it
    return () => video.pause();
  }, [playing, src, ref]);
  return <video ref={ref} src={src} poster={poster} muted playsInline loop preload="none" aria-label={label} onTimeUpdate={onTime && ((e) => { const v = e.currentTarget; if (v.duration) onTime(v.currentTime / v.duration); })} className="absolute inset-0 h-full w-full bg-black object-cover" />;
}
