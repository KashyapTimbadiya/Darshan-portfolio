/**
 * Everything on the Graphic Design page comes from this file.
 *
 * TO ADD YOUR WORK
 * 1. Put the images in public/work/graphic/ (for example public/work/graphic/branding/logo.jpg).
 * 2. Add them to the matching list below:
 *      items: [{ src: "/work/graphic/branding/logo.jpg", alt: "Logo for ...", caption: "Client / Logo" }]
 * For "Company Work", put each image in that company's own list (groups -> items), not the category's.
 * (Anything left in the category's own list is shown under an extra "Other" tab.)
 *
 * Images fill their frames and may be cropped. For logos or anything that must show whole, add
 * fit: "contain" to that image.
 *
 * While a list is empty, the page draws clearly marked sample layouts in its place.
 */
export interface WorkImage {
  readonly src: string;
  readonly alt: string;
  readonly caption?: string;
  /** "contain" shows the whole image (logos); the default fills the frame and may crop. */
  readonly fit?: "cover" | "contain";
}

/** How a category is displayed. */
export type Display = "board" | "carousel" | "line" | "companies" | "sheet";

export interface WorkGroup {
  readonly name: string;
  readonly role: string;
  readonly period: string;
  readonly items: readonly WorkImage[];
}

/**
 * A category with a caseStudy opens as a full-screen story instead of a simple gallery. To give another
 * category the same treatment, copy the block under "branding" and change the words.
 */
export interface CaseStudy {
  readonly label: string; // small line above the giant title
  readonly lead: string;
  readonly facts: readonly (readonly [string, string])[]; // the info box: [name, value]
  readonly stats: readonly (readonly [string, string])[]; // number tiles. Only put numbers you can stand behind.
  readonly goal: string;
  readonly challenge: string;
  readonly result: string;
  readonly link?: { readonly label: string; readonly href: string };
}

export interface WorkCategory {
  readonly id: string;
  readonly short: string; // used in the index and progress bar
  readonly title: readonly string[]; // one entry per line of the big heading
  readonly type: string;
  readonly services: readonly string[];
  readonly description: string;
  readonly display: Display;
  readonly items: readonly WorkImage[];
  readonly groups?: readonly WorkGroup[]; // "companies" display only: one tab per company
  readonly caseStudy?: CaseStudy;
}

export const GRAPHIC_WORK: readonly WorkCategory[] = [
  {
    id: "branding", short: "Branding", title: ["Brand", "Identity"], type: "Identity design",
    services: ["Logo design", "Stickers", "Brand assets"],
    description: "Logos, colours, type and the everyday pieces that make a brand look like itself wherever it appears.",
    display: "board", items: [],
    caseStudy: {
      label: "Logos, stickers and brand assets",
      lead: "Brand work from the places I design for: logos, stickers and promotional assets for Mind Lab, branding and marketing visuals for Mind Gym, and consistent branded content for ShaktiMind and Connecta Branding.",
      facts: [
        ["Companies", "Connecta Branding, ShaktiMind, Mind Gym, Mind Lab"],
        ["Type", "Brand identity"],
        ["Services", "Logo design, stickers, brand assets"],
        ["Tools", "Photoshop, Illustrator, Canva"],
      ],
      stats: [["Companies", "04"], ["Kinds of brand work", "03"], ["Design tools", "03"]],
      goal: "Give each brand a look people can recognise at a glance, and keep it the same across posts, posters, stickers and print.",
      challenge: "A mark has to work as a tiny sticker and as a large banner. That means keeping it simple, and testing it small before it ever goes big.",
      result: "One visual language per brand: the same colours, type and style wherever the brand shows up.",
    },
  },
  {
    id: "social", short: "Social & Ads", title: ["Social", "& Ads"], type: "Social media creatives",
    services: ["Posts", "Stories", "Carousels", "Ad creatives"],
    description: "Social media creatives and advertising visuals, designed to be understood in the second before someone scrolls on.",
    display: "carousel", items: [],
  },
  {
    id: "posters", short: "Posters", title: ["Posters &", "Campaigns"], type: "Posters and promotions",
    services: ["Sports promotions", "Achievement posters", "Event posters"],
    description: "Athlete achievement posters, sports promotions and campaign artwork, hung on one line. Scroll to walk along it.",
    display: "line", items: [],
  },
  {
    id: "company", short: "Company Work", title: ["Company", "Work"], type: "Work by company",
    services: ["Branding", "Social creatives", "Marketing visuals"],
    description: "Design work grouped by where it was made. Pick a company to see its pieces.",
    display: "companies", items: [],
    groups: [
      { name: "Connecta Branding", role: "Graphic Designer & Video Editor", period: "Nov 2026 — Present", items: [] },
      { name: "ShaktiMind", role: "Creative & digital projects", period: "Aug 2026 — Present", items: [] },
      { name: "Mind Gym", role: "Graphic design collaborator", period: "Jul — Sep 2026", items: [] },
      { name: "Mind Lab", role: "Graphic design collaborator", period: "Sep 2025 — Feb 2026", items: [] },
    ],
  },
  {
    id: "practice", short: "Practice", title: ["Practice &", "Concepts"], type: "Self-initiated work",
    services: ["Concepts", "Experiments", "Study work"],
    description: "Self-set briefs, experiments and training pieces: where new styles and tools get tried first.",
    display: "sheet", items: [],
  },
];
