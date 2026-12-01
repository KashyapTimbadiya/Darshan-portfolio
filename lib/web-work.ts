/**
 * The projects on the Web Developer page.
 *
 * TO CONFIRM: `role` is filled in only where it is known (ShaktiMind). Add your part in the others once you
 * are sure of it. A project without `url` gets no "Visit live site" link.
 *
 * RECORDINGS: save each as an ordinary H.264 MP4 with "fast start" (also called "web optimised"), not as a
 * fragmented MP4. A fragmented one takes many seconds to begin on the live site and seems not to play.
 */
export interface WebProject {
  readonly slug: string;
  readonly name: string;
  readonly kind: string;
  readonly blurb: string;
  readonly role?: string;
  /** Things you can see on the site. */
  readonly features: readonly string[];
  readonly url?: string;
  readonly video: string;
  readonly poster: string;
  readonly accent: string;
}

export const WEB_PROJECTS: readonly WebProject[] = [
  {
    slug: "shakti-mind", name: "ShaktiMind", kind: "Sports mind coaching website",
    blurb: "The official website, building its online presence and digital identity, with updates, maintenance and ongoing improvements.",
    role: "Design, development & maintenance",
    features: ["Animated hero", "Training programmes", "Athlete stories", "Contact page"],
    video: "/work/web/shakti-mind.mp4", // a lighter copy of public/work/video/shakti_mind.mp4
    poster: "/work/web/shakti-mind.jpg", accent: "#12a8cf",
  },
  {
    slug: "nens", name: "Nens Informatics", kind: "Software company website",
    blurb: "A site for a team that builds first versions of products: a process you can open step by step, recent launches, services, searchable FAQs and an enquiry form.",
    features: ["Process timeline", "Launch showcase", "Searchable FAQs", "Enquiry form"],
    url: "https://nensinformatics.com/",
    video: "/work/video/nens_informatics.mp4", poster: "/work/web/nens.jpg", accent: "#8b3dff",
  },
  {
    slug: "finark", name: "Finark", kind: "Wealth-tech platform website",
    blurb: "A product site for a wealth-technology platform, with pages for its three products, Connect, Acquire and AI, and an About page.",
    features: ["Product pages", "Dropdown menu", "Dashboard previews", "Partner logos"],
    video: "/work/video/finark.mp4", poster: "/work/web/finark.jpg", accent: "#3f5fe8",
  },
  {
    slug: "asia-spa", name: "Asia Spa Resort", kind: "Hotel & resort website",
    blurb: "A website for a resort in McLeodganj, Dharamshala: rooms, dining, spa, activities and a photo gallery, with an enquiry form and booking links.",
    features: ["Room showcase", "Photo gallery", "Enquiry form", "Booking links"],
    url: "https://www.asiasparesort.com/",
    video: "/work/video/asia_spa_resort.mp4", poster: "/work/web/asia-spa.jpg", accent: "#b98a45",
  },
];

export type LayerId = "front" | "back" | "data";

export interface Layer {
  readonly id: LayerId;
  readonly name: string;
  readonly detail: string;
  readonly tools: readonly string[];
  readonly color: string;
}

/** Top to bottom. The tools are the ones listed on the Web Development door. */
export const LAYERS: readonly Layer[] = [
  { id: "front", name: "Front end", detail: "What visitors see and touch: responsive pages that work on every screen.", tools: ["HTML", "CSS", "JavaScript", "React.js", "Next.js", "Bootstrap"], color: "#5b7cfa" },
  { id: "back", name: "Back end", detail: "The logic behind the page, and the REST APIs the front end talks to.", tools: ["PHP", "Node.js", "Express", "REST APIs"], color: "#9a6bf2" },
  { id: "data", name: "Database", detail: "Where the content is kept, and how it is asked for.", tools: ["MySQL", "PostgreSQL"], color: "#2fae8f" },
];

export const TOOLS: readonly string[] = LAYERS.flatMap((layer) => layer.tools);

export const pad = (n: number): string => String(n).padStart(2, "0");
