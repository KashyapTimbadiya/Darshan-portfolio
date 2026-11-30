import { DOORS } from "@/lib/data";

/** Addresses that open a particular part of the home page, and the id of that part. */
export const SECTION_OF: Readonly<Record<string, string>> = { "/work": "work", "/my-story": "my-story", "/contact": "contact" };
const HOME_ROUTES = ["/home", ...Object.keys(SECTION_OF)];

export const doorIndexOf = (path: string): number => DOORS.findIndex((door) => door.href === path);

/** The home page under any of its addresses ("/" is home too). */
export const isHomeRoute = (path: string): boolean => path === "/" || HOME_ROUTES.includes(path);

/**
 * The address a plain click on one of this site's links is heading to, or null. Anything unusual (new tab,
 * modified click, download, another site, a #hash) is left to the browser.
 */
export function clickedPath(event: MouseEvent): string | null {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = (event.target as Element | null)?.closest?.("a[href]");
  if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== "_self") || link.hasAttribute("download")) return null;
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin || url.hash) return null;
  return url.pathname === "/" ? "/home" : url.pathname;
}

/** If this click should take the visitor back out through the door, returns where to go. */
export function leaveTarget(event: MouseEvent, path: string): string | null {
  const to = clickedPath(event);
  return to && to !== path && (HOME_ROUTES.includes(to) || doorIndexOf(to) >= 0) ? to : null;
}
