"use client";

import { playSound } from "@/lib/sound/engine";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { HireForm } from "./HireForm";

interface HireModalApi {
  open: () => void;
}

const HireModalContext = createContext<HireModalApi>({ open: () => {} });

/** Opens the "start a project" popup from anywhere on the site. */
export function useHireModal(): HireModalApi {
  return useContext(HireModalContext);
}

/**
 * Provides the hire-me popup. It uses the browser's native <dialog>, which traps keyboard focus, closes on
 * Escape, and returns focus to the button that opened it. The panel animates in and out; the dialog itself
 * is only closed once the exit animation has finished.
 */
export function HireModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOnBackdrop = useRef(false); // where the current click began: only a press AND release on the backdrop closes
  const open = useCallback(() => setIsOpen(true), []);
  const api = useMemo(() => ({ open }), [open]);

  const wasOpen = useRef(false);
  useEffect(() => {
    if (isOpen !== wasOpen.current) playSound(isOpen ? "open" : "close");
    wasOpen.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    const d = dialog.current;
    if (isOpen && d && !d.open) d.showModal();
  }, [isOpen]);

  // Keep the page behind the popup from scrolling while it is open.
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = before; };
  }, [isOpen]);

  return (
    <HireModalContext.Provider value={api}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="hire-title"
        data-lenis-prevent
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden overscroll-contain bg-transparent p-4 backdrop:bg-black/60 backdrop:backdrop-blur-sm"
        onCancel={(e) => { e.preventDefault(); setIsOpen(false); }} // Escape
        onPointerDown={(e) => { pressedOnBackdrop.current = e.target === e.currentTarget; }}
        onClick={(e) => { if (pressedOnBackdrop.current && e.target === e.currentTarget) setIsOpen(false); }} // click outside the panel
      >
        <AnimatePresence onExitComplete={() => dialog.current?.close()}>
          {isOpen && (
            <motion.div
              key="panel"
              className="relative mx-auto mt-[4dvh] max-h-[calc(100dvh-2rem-4dvh)] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/10 bg-[#130f24] p-6 text-[#ebeaf2] shadow-[0_40px_100px_rgba(0,0,0,.5)] [--bg:#130f24] [--fg:#ebeaf2] [--line:rgba(255,255,255,.18)] [--muted:#9a948f] [color-scheme:dark] sm:p-10"
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.98 }}
              transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <button type="button" data-sound="own" onClick={() => setIsOpen(false)} aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/15 text-lg leading-none text-[#b8b2ad] transition hover:border-white/40 hover:text-white">
                ×
              </button>
              <p className="mono mb-2 text-[11px] text-[#9a948f]">New project</p>
              <h2 id="hire-title" className="mb-8 pr-10 text-3xl font-bold tracking-tight">Tell me what you need</h2>
              <HireForm />
            </motion.div>
          )}
        </AnimatePresence>
      </dialog>
    </HireModalContext.Provider>
  );
}
