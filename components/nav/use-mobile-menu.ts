import { playSound } from "@/lib/sound/engine";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getLenis } from "@/lib/lenis-instance";

const DESKTOP_QUERY = "(min-width: 1024px)"; // matches Tailwind's lg, where the inline links appear

interface MobileMenu {
  readonly isOpen: boolean;
  readonly toggle: () => void;
  readonly close: () => void;
  /** Closes and puts focus on the menu button, so focus is not lost with the menu and a popup opened next can return it. */
  readonly closeAndRefocus: () => void;
  readonly buttonRef: React.RefObject<HTMLButtonElement | null>;
}

/** Stops the page behind the menu from scrolling. Returns the function that undoes it. */
function lockScroll(): () => void {
  const lenis = getLenis();
  if (lenis) {
    lenis.stop(); // also adds .lenis-stopped, which hides overflow for touch scrolling
    return () => lenis.start();
  }
  const root = document.documentElement; // no Lenis when the visitor asked for reduced motion
  const before = root.style.overflow;
  root.style.overflow = "hidden";
  return () => { root.style.overflow = before; };
}

/** Marks everything outside the header inert, so screen readers cannot wander behind the menu. Returns the undo. */
function hidePageBehind(): () => void {
  const others = Array.from(document.body.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.tagName !== "HEADER" && !el.inert,
  );
  others.forEach((el) => { el.inert = true; });
  return () => others.forEach((el) => { el.inert = false; });
}

export function useMobileMenu(): MobileMenu {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null); // the page the menu was opened on
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isOpen = openOn === pathname;

  // Forget the menu after a route change, so going back does not reopen it.
  if (openOn !== null && !isOpen) setOpenOn(null);

  const close = useCallback(() => setOpenOn(null), []);
  const closeAndRefocus = useCallback(() => {
    buttonRef.current?.focus();
    close();
  }, [close]);
  const toggle = useCallback(() => {
    playSound(isOpen ? "close" : "open");
    setOpenOn((v) => (v === pathname ? null : pathname));
  }, [isOpen, pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    const unlockScroll = lockScroll();
    const showPage = hidePageBehind();
    root.dataset.navOpen = "";

    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      showPage();
      unlockScroll();
    };
    // The home page's own link handler scrolls during the click, and Lenis ignores that while stopped.
    // It listens on the document, so listening on the window releases the page first.
    const onLinkClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("header a")) release();
    };
    window.addEventListener("click", onLinkClick, true);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAndRefocus();
    };
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onResize = () => { if (desktop.matches) close(); };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);

    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      window.removeEventListener("click", onLinkClick, true);
      delete root.dataset.navOpen;
      release();
    };
  }, [isOpen, close, closeAndRefocus]);

  return { isOpen, toggle, close, closeAndRefocus, buttonRef };
}
