"use client";

import { useEffect } from "react";
import { introIsSkipped, PLACE_KEY, readPlace } from "@/lib/intro-resume";
import { getLenis } from "@/lib/lenis-instance";

const GIVE_UP_MS = 4000; // if the page never gets that tall, stop trying
const SETTLE_MS = 600; // parts of the page can still change height just after it first fits
const VISITOR_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

/** Remembers how far down the page the visitor is, and puts them back there after a refresh. */
export function KeepPlace() {
  useEffect(() => {
    const save = () => {
      try { window.sessionStorage.setItem(PLACE_KEY, JSON.stringify({ path: window.location.pathname, y: Math.round(window.scrollY) })); }
      catch { /* nothing to do */ }
    };
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, []);

  useEffect(() => {
    const place = introIsSkipped() ? readPlace() : null;
    if (!place || place.path !== window.location.pathname || place.y <= 0) return;
    window.history.scrollRestoration = "manual"; // this does the job, so the browser must not as well
    const started = performance.now();
    let fitted = 0;
    let frame = 0;
    const stop = () => {
      window.cancelAnimationFrame(frame);
      VISITOR_EVENTS.forEach((name) => window.removeEventListener(name, stop));
    };
    const step = (now: number) => {
      const reachable = document.documentElement.scrollHeight - window.innerHeight >= place.y - 1;
      if (reachable) {
        fitted ||= now;
        if (Math.abs(window.scrollY - place.y) > 1) {
          const lenis = getLenis();
          lenis?.resize();
          if (lenis) lenis.scrollTo(place.y, { immediate: true, force: true });
          else window.scrollTo(0, place.y);
        }
      }
      if ((fitted && now - fitted > SETTLE_MS) || now - started > GIVE_UP_MS) stop();
      else frame = window.requestAnimationFrame(step);
    };
    // a visitor who starts moving is left alone
    VISITOR_EVENTS.forEach((name) => window.addEventListener(name, stop, { passive: true }));
    frame = window.requestAnimationFrame(step);
    return stop;
  }, []);

  return null;
}
