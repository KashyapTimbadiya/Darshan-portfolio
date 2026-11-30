import type { WorkCategory, WorkGroup, WorkImage } from "@/lib/graphic-work";

/** What a display should draw: the real images, or `samples` empty slots while there are none. */
export function pieces(items: readonly WorkImage[], samples: number): readonly (WorkImage | undefined)[] {
  return items.length > 0 ? items : Array.from({ length: samples }, () => undefined);
}

/** The company tabs, plus an "Other" tab if any image was put on the category itself, so none is ever lost. */
export function companyGroups(category: WorkCategory): readonly WorkGroup[] {
  const groups = category.groups ?? [];
  return category.items.length > 0 ? [...groups, { name: "Other", role: "More work", period: "Various", items: category.items }] : groups;
}

export interface Entry { readonly image?: WorkImage; readonly group: string }

/** Everything the "View all" gallery lists. Samples appear only while the whole category has no real work. */
export function galleryEntries(category: WorkCategory): readonly Entry[] {
  if (category.display !== "companies") return pieces(category.items, 6).map((image) => ({ image, group: category.short }));
  const groups = companyGroups(category);
  const real = groups.flatMap((g) => g.items.map((image): Entry => ({ image, group: g.name })));
  return real.length > 0 ? real : groups.flatMap((g) => pieces([], 2).map((image) => ({ image, group: g.name })));
}
