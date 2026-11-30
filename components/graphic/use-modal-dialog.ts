import { useLayoutEffect, type RefObject } from "react";
import { getLenis } from "@/lib/lenis-instance";

/**
 * Opens `dialog` as a true modal over everything (menu included) and holds the page behind it. It is a layout
 * effect so the dialog is properly closed if the page is merely hidden (Back keeps pages alive).
 */
export function useModalDialog(dialog: RefObject<HTMLDialogElement | null>): void {
  useLayoutEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden"; // also holds the page when the smooth scroller is not running
    getLenis()?.stop();
    return () => {
      element?.close();
      root.style.overflow = before;
      getLenis()?.start();
    };
  }, [dialog]);
}
