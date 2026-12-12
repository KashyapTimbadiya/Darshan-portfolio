"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { setIntroPhase, useIntroPhase } from "@/lib/intro-store";
import { INTRO_FAILED } from "@/lib/intro-failsafe";
import { introIsSkipped } from "@/lib/intro-resume";
import { introSourceScript } from "@/lib/intro-video";
import { FullScreenButton } from "@/components/film/FullScreenButton";
import { getLenis } from "@/lib/lenis-instance";
import { SelectionReveal } from "./SelectionReveal";
import { useIntroPlayback } from "./use-intro-playback";

const LANDING = "/home";
const ROUTE_LIMIT_MS = 2500; // reveal anyway if Home is somehow still not there

/**
 * The film that opens the website on every new visit (not on a refresh, see intro-resume.ts). It is part of the very first HTML, so nothing of the
 * site shows before it. It has no player controls; when it ends (or is skipped) the site is uncovered,
 * always on the Home page.
 */
export function IntroOverlay() {
  const phase = useIntroPhase();
  const pathname = usePathname();
  const router = useRouter();
  const overlay = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const [ending, setEnding] = useState(false); // finished or skipped, waiting for Home to be ready
  const [sound, setSound] = useState(false);
  const [started, setStarted] = useState(false);

  const finish = useCallback(() => setEnding(true), []);
  useIntroPlayback(video, phase === "playing" && !ending, finish);

  // Tell the safety net in the page's head (see intro-failsafe.ts) that this code is running. If it had
  // already given up on the intro, the intro stays gone.
  useEffect(() => {
    window.__introAlive = true;
    if (introIsSkipped() || document.documentElement.hasAttribute(INTRO_FAILED)) setIntroPhase("done");
  }, []);

  // A new visit lands on Home. The move happens now, behind the film.
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current || phase !== "playing" || introIsSkipped()) return;
    moved.current = true;
    window.history.scrollRestoration = "manual";
    if (window.location.pathname !== LANDING) router.replace(LANDING, { scroll: false });
  }, [phase, router]);

  const beginReveal = useCallback(() => {
    window.scrollTo(0, 0);
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    setIntroPhase("revealing");
  }, []);
  useEffect(() => {
    if (!ending || phase !== "playing") return;
    if (pathname === LANDING) { beginReveal(); return; }
    const limit = window.setTimeout(beginReveal, ROUTE_LIMIT_MS);
    return () => window.clearTimeout(limit);
  }, [ending, phase, pathname, beginReveal]);

  // the sound fades with the picture instead of stopping dead
  useEffect(() => {
    const element = video.current;
    if (phase !== "revealing" || !element) return;
    const fade = window.setInterval(() => {
      element.volume = Math.max(0, element.volume - 0.08);
      if (element.volume === 0) { element.pause(); window.clearInterval(fade); }
    }, 60);
    return () => window.clearInterval(fade);
  }, [phase]);

  // While the film is up, keyboard focus stays with it. (The page behind is left untouched: parts of it may
  // still be starting up, and changing their attributes now would upset React.)
  const over = phase === "done";
  useEffect(() => {
    if (over) return;
    const keepFocus = (e: FocusEvent) => {
      if (e.target instanceof Node && !overlay.current?.contains(e.target)) overlay.current?.querySelector<HTMLElement>("button")?.focus();
    };
    document.addEventListener("focusin", keepFocus);
    return () => document.removeEventListener("focusin", keepFocus);
  }, [over]);

  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, finish]);

  const done = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setIntroPhase("done");
  }, []);

  if (over) return null;

  const toggleSound = () => {
    const element = video.current;
    if (!element) return;
    element.muted = !element.muted;
  };

  return (
    <div ref={overlay} id="intro" role="dialog" aria-modal="true" aria-label="Intro film">
      {/* the empty onClick makes iPhones report taps on the film, which is how its sound gets turned on */}
      <div ref={film} className="intro-film" onClick={() => {}}>
        <video
          ref={video}
          id="intro-video"
          className="film-video"
          autoPlay
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          onTimeUpdate={() => setStarted(true)}
          onVolumeChange={(e) => setSound(!e.currentTarget.muted)}
          onEnded={finish}
          onError={finish}
        />
        {/* sets the video's source before anything else runs: the phone film on phones, the laptop film elsewhere */}
        <script dangerouslySetInnerHTML={{ __html: introSourceScript }} />
        {!started && !ending && <p aria-live="polite" className="intro-loading">Loading</p>}
        <div className="intro-controls" style={{ opacity: phase === "playing" ? 1 : 0 }}>
          <button type="button" onClick={toggleSound} className="intro-button">
            <span aria-hidden className={`intro-bars ${sound ? "intro-bars-on" : ""}`}><i /><i /><i /><i /></span>
            {sound ? "Sound on" : "Sound off"}
          </button>
          <FullScreenButton />
          <button type="button" onClick={finish} className="intro-button">Skip intro →</button>
        </div>
      </div>
      {phase === "revealing" && <SelectionReveal cover={film} onDone={done} />}
    </div>
  );
}
