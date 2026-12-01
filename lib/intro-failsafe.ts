/**
 * The intro is in the page's first HTML and covers it. If the site's scripts never start (a file fails to
 * load, say), nothing could close it. This tiny script, written straight into the page, lifts it in that case.
 */
export const INTRO_FAILED = "data-intro-failed";
const LIMIT_MS = 15000;

export const introFailsafeScript = `setTimeout(function(){if(!window.__introAlive)document.documentElement.setAttribute("${INTRO_FAILED}","")},${LIMIT_MS})`;

declare global {
  interface Window { __introAlive?: boolean }
}
