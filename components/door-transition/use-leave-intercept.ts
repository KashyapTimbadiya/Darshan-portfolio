import { useEffect, useRef } from "react";
import { doorIndexOf, leaveTarget } from "./destinations";

/** While on a work page, catches clicks on links to other parts of the site so we can walk back out first. */
export function useLeaveIntercept(path: string, enabled: boolean, onLeave: (to: string) => void): void {
  const leave = useRef(onLeave);
  useEffect(() => { leave.current = onLeave; });

  useEffect(() => {
    if (!enabled || doorIndexOf(path) < 0) return;
    const onClick = (event: MouseEvent) => {
      const to = leaveTarget(event, path);
      if (!to) return;
      event.preventDefault(); // the link component sees this and does not navigate by itself
      leave.current(to);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [path, enabled]);
}
