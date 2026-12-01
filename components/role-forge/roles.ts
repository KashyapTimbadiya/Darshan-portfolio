/** The three crafts shown in the hero. Each is drawn in its own way: as code, as a design, or as an edit. */
export interface CraftRole {
  readonly craft: "code" | "design" | "edit";
  readonly tab: string;
  readonly words: readonly [string, string];
}

export const CRAFT_ROLES: readonly CraftRole[] = [
  { craft: "code", tab: "Code", words: ["Web", "Developer"] },
  { craft: "design", tab: "Design", words: ["Graphic", "Designer"] },
  { craft: "edit", tab: "Edit", words: ["Video", "Editor"] },
];

export const ROLE_HOLD_MS = 4600; // how long each role stays
