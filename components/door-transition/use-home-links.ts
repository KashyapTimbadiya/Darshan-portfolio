import { useEffect, useRef } from "react";
import { clickedPath, doorIndexOf, isHomeRoute } from "./destinations";
import { glideTo } from "./landing";

/**
 * Links clicked while on the home page.
 * - Home, All work, My story and Contact are places on this page: scroll there from where you are and update
 *   the address, instead of opening a fresh copy that would start again from the top.
 * - A work page lies behind a door: `onDoor` takes the visitor to the doors and through the right one.
 */
export function useHomeLinks(path: string, enabled: boolean, reduced: boolean, onDoor: (to: string) => void): void {
  const door = useRef(onDoor);
  useEffect(() => { door.current = onDoor; });

  useEffect(() => {
    if (!enabled || !isHomeRoute(path)) return;
    const onClick = (event: MouseEvent) => {
      const to = clickedPath(event);
      if (!to) return;
      if (isHomeRoute(to)) {
        event.preventDefault(); // the link component sees this and does not navigate by itself
        // Next.js keeps its pathname in step with pushState, so the menu's underline follows along
        if (to !== window.location.pathname) window.history.pushState(null, "", to);
        glideTo(to, reduced);
      } else if (doorIndexOf(to) >= 0 && !reduced) {
        event.preventDefault();
        door.current(to);
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [path, enabled, reduced]);
}
