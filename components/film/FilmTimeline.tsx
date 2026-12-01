"use client";

import { useRef } from "react";
import { chapterAt, clockTime, FILM_CHAPTERS } from "@/lib/intro-video";

const STEP_S = 2; // one arrow-key press

interface FilmTimelineProps {
  readonly time: number;
  readonly duration: number;
  readonly onSeek: (seconds: number) => void;
  readonly onScrub: (scrubbing: boolean) => void;
}

/** The film's timeline: click or drag to move through it; the marks are where each scene begins. */
export function FilmTimeline({ time, duration, onSeek, onScrub }: FilmTimelineProps) {
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const clamp = (s: number) => Math.min(duration, Math.max(0, s));
  const seekTo = (clientX: number) => {
    const box = track.current?.getBoundingClientRect();
    if (box && box.width > 0) onSeek(clamp(((clientX - box.left) / box.width) * duration));
  };
  const release = () => { if (dragging.current) { dragging.current = false; onScrub(false); } };

  return (
    <div
      ref={track}
      role="slider"
      tabIndex={0}
      aria-label="Film timeline"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(time)}
      aria-valuetext={`${clockTime(time)}, ${chapterAt(time).name}`}
      className="film-track"
      onPointerDown={(e) => { if (e.button !== 0) return; dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); onScrub(true); seekTo(e.clientX); }}
      onPointerMove={(e) => { if (dragging.current) seekTo(e.clientX); }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onKeyDown={(e) => {
        const to = e.key === "ArrowRight" ? time + STEP_S : e.key === "ArrowLeft" ? time - STEP_S : e.key === "Home" ? 0 : e.key === "End" ? duration : null;
        if (to === null) return;
        e.preventDefault();
        onSeek(clamp(to));
      }}
    >
      <span aria-hidden className="film-rail">
        <span className="film-fill" style={{ width: `${(time / duration) * 100}%` }} />
        {FILM_CHAPTERS.slice(1).map((c) => <i key={c.at} className="film-tick" style={{ left: `${(c.at / duration) * 100}%` }} />)}
        <b className="film-head" style={{ left: `${(time / duration) * 100}%` }} />
      </span>
    </div>
  );
}
