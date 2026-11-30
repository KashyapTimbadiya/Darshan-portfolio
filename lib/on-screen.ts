/**
 * Earlier pages can stay in the document but hidden, so ids and headings may appear more than once.
 * This picks the matching element that is actually being shown.
 */
export const onScreen = (selector: string): HTMLElement | undefined =>
  Array.from(document.querySelectorAll<HTMLElement>(selector)).find((el) => el.getClientRects().length > 0);
