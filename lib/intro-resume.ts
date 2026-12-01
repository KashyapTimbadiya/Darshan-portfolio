/**
 * A refresh (or coming back with the browser's Back button after leaving the site) is not a new visit: the
 * intro film is left out and the visitor stays on the same page, at the same place.
 */
export const INTRO_SKIP = "data-intro-skip";

/** Written straight into the page, so the film is hidden before anything is drawn. */
export const introResumeScript = `try{var n=performance.getEntriesByType("navigation")[0];if(n&&(n.type==="reload"||n.type==="back_forward"))document.documentElement.setAttribute("${INTRO_SKIP}","")}catch(e){}`;

export const introIsSkipped = (): boolean => document.documentElement.hasAttribute(INTRO_SKIP);

export const PLACE_KEY = "scroll-place"; // kept for this tab only

export interface Place { readonly path: string; readonly y: number }

export function readPlace(): Place | null {
  try {
    const place = JSON.parse(window.sessionStorage.getItem(PLACE_KEY) ?? "null") as Place | null;
    return place && typeof place.path === "string" && Number.isFinite(place.y) ? place : null;
  } catch {
    return null; // storage can be blocked: the page then opens at the top
  }
}

let placeClaimed = false;
/**
 * True once, for the page that has just been refreshed, if its place was saved: pages that scroll to a section
 * by themselves must then leave the visitor where they were.
 */
export function claimRefreshedPlace(): boolean {
  if (placeClaimed || !introIsSkipped()) return false;
  placeClaimed = true;
  return readPlace()?.path === window.location.pathname;
}
