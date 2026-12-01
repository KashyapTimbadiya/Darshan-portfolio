"use client";

import { playSound, setQuiet } from "@/lib/sound/engine";
import { useEffect, useRef, useState } from "react";
import { useModalDialog } from "@/components/graphic/use-modal-dialog";
import { chapterAt, clockTime, FILM_CHAPTERS, FILM_SECONDS, FILM_SRC } from "@/lib/intro-video";
import { FilmTimeline } from "./FilmTimeline";
import { FullScreenButton } from "./FullScreenButton";
import { useIdle } from "./use-idle";

/** The film in its own player: play and pause, sound, a timeline with the scenes marked, and Close or Escape. */
export function FilmDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const resume = useRef(false); // was it playing when a drag on the timeline began?
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(FILM_SECONDS);

  const { idle, wake } = useIdle(playing);

  useModalDialog(dialog);
  // an opening flourish (heard if the film starts muted), then the site stays quiet while the player is up
  useEffect(() => {
    playSound("film");
    setQuiet("film", true);
    return () => setQuiet("film", false);
  }, []);
  // the dialog focuses its first button as it opens; Play/Pause is the one wanted
  useEffect(() => { playButton.current?.focus(); }, []);
  // closing the player also leaves full screen
  useEffect(() => () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }, []);

  // Opening was a click, so the film may start with sound. If the browser still refuses, it starts muted.
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    element.play().catch((error: unknown) => {
      if (!(error instanceof DOMException) || error.name !== "NotAllowedError") return;
      element.muted = true;
      setMuted(true);
      element.play().catch(() => setPlaying(false)); // the play button stays available
    });
    return () => element.pause();
  }, []);

  // follow the film frame by frame while it plays, so the timeline moves smoothly
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const follow = () => { setTime(video.current?.currentTime ?? 0); frame = requestAnimationFrame(follow); };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const toggle = () => {
    const element = video.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => setPlaying(false));
    else element.pause();
  };
  const seek = (seconds: number) => {
    if (video.current) video.current.currentTime = seconds;
    setTime(seconds);
  };
  const scrub = (scrubbing: boolean) => {
    const element = video.current;
    if (!element) return;
    if (scrubbing) { resume.current = !element.paused; element.pause(); }
    else if (resume.current) element.play().catch(() => setPlaying(false));
  };

  return (
    <dialog
      ref={dialog}
      className="film-dialog"
      aria-label="Intro film"
      onClose={() => { if (!dialog.current?.open) onClose(); }}
      onKeyDown={(e) => {
        // Space and K play or pause. A focused button already answers Space itself.
        const onButton = e.target instanceof HTMLButtonElement;
        if (e.key === "k" || (e.key === " " && !onButton)) { e.preventDefault(); toggle(); }
      }}
    >
      {/* the film fills the whole screen; the bars lie over it and slip away while it plays untouched */}
      <div ref={stage} className="film-stage" data-idle={idle || undefined} onPointerMove={wake} onPointerDown={wake} onKeyDown={wake} onFocus={wake}>
        <video
          ref={video}
          className="film-video cursor-pointer"
          src={FILM_SRC}
          playsInline
          preload="auto"
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={(e) => { setPlaying(false); setTime(e.currentTarget.currentTime); }}
          onEnded={() => setPlaying(false)}
          onSeeked={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || FILM_SECONDS)}
        />
        {!playing && <span aria-hidden className="film-paused">▶</span>}

        <div className="film-bar film-bar-top">
          <p className="film-label">Film <span className="text-[#a995ff]">{String(FILM_CHAPTERS.indexOf(chapterAt(time)) + 1).padStart(2, "0")} / {FILM_CHAPTERS.length}</span> — {chapterAt(time).name}</p>
          <button type="button" onClick={() => dialog.current?.close()} className="intro-button">Close <kbd className="opacity-60">Esc</kbd></button>
        </div>

        <div className="film-bar film-bar-bottom">
          <button ref={playButton} type="button" onClick={toggle} className="intro-button min-w-[6.5rem] justify-center">{playing ? "❚❚ Pause" : "▶ Play"}</button>
          <button type="button" onClick={() => { if (video.current) { video.current.muted = !muted; setMuted(!muted); } }} className="intro-button">{muted ? "Sound off" : "Sound on"}</button>
          <FullScreenButton target={stage} />
          <div className="order-last w-full md:order-none md:w-auto md:flex-1"><FilmTimeline time={time} duration={duration} onSeek={seek} onScrub={scrub} /></div>
          <p className="film-label ml-auto tabular-nums">{clockTime(time)} <span className="opacity-50">/ {clockTime(duration)}</span></p>
        </div>
      </div>
    </dialog>
  );
}
