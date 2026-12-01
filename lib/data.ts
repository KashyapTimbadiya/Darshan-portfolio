export const SITE = {
  name: "Darshan",
  fullName: "Darshan Timbadiya", // used in the footer copyright line
  handle: "Darshan",
  url: "https://darshan-portfolio-tt69.vercel.app",
  email: "darshantimbadiya685@gmail.com",
  phone: "+91 82000 27305",
  location: "Rajkot, Gujarat, India",
  tagline: "Web · Graphic design · Video editing",
} as const;

export const ROLES = [
  "Web Developer",
  "Graphic Designer",
  "Video Editor",
] as const;

export const NAV_LINKS = [
  { label: "Home", href: "/home" },
  { label: "Web Development", href: "/web-developer" },
  { label: "Graphic Design", href: "/graphic-designer" },
  { label: "Video Editor", href: "/video-editor" },
  { label: "My story", href: "/my-story" },
  { label: "Contact", href: "/contact" },
] as const;

export interface Door {
  readonly slug: string;
  readonly plate: string;
  readonly title: string;
  readonly tagline: string;
  readonly href: string;
  readonly color: string;
  readonly points: readonly string[];
}

export const DOORS: readonly Door[] = [
  {
    slug: "web",
    plate: "Web Developer",
    title: "Web Development",
    tagline: "End to end, from sketch to live site",
    href: "/web-developer",
    color: "#262b4b",
    points: [
      "Responsive websites with HTML, CSS & JavaScript",
      "React.js, Next.js & Bootstrap front ends",
      "PHP, Node.js & Express back ends, REST APIs",
      "MySQL & PostgreSQL databases",
      "Website updates & maintenance",
    ],
  },
  {
    slug: "graphic",
    plate: "Graphic Designer",
    title: "Graphic Design",
    tagline: "Brand visuals that stay consistent",
    href: "/graphic-designer",
    color: "#a44d22",
    points: [
      "Photoshop, Illustrator & Canva",
      "Posters, logos & stickers",
      "Social media creatives",
      "Branding & consistent visual identity",
      "Visual concepts for brands & campaigns",
    ],
  },
  {
    slug: "video",
    plate: "Video Editor",
    title: "Video Editing",
    tagline: "Reels and promos that hold attention",
    href: "/video-editor",
    color: "#71866a",
    points: [
      "Promotional videos",
      "Instagram reels & short-form content",
      "Sports video content",
      "Editing in CapCut & VN",
      "Learning Premiere Pro & After Effects",
    ],
  },
] as const;

export interface StoryEntry {
  readonly year: string;
  readonly range: string;
  readonly title: string;
  readonly org: string;
  readonly points: readonly string[];
  readonly gradient: string;
}

export const STORY: readonly StoryEntry[] = [
  { year: "2026", range: "Nov 2026 — Present", title: "Graphic Designer & Video Editor", org: "Connecta Branding · Full-time", points: ["Creating branding and graphic design work, along with social media content and ad creatives.", "Editing videos and working on content production, while also taking on freelance projects."], gradient: "#a995ff, #7fb4ff" },
  { year: "2026", range: "Aug 2026 — Present", title: "Creative & digital projects", org: "ShaktiMind, Rajkot", points: ["Designed and developed the official ShaktiMind website, and handle its updates, maintenance and ongoing improvements.", "Create athlete achievement posters, sports promotions, social content, promo videos and Instagram reels with consistent branding."], gradient: "#a995ff, #7fb4ff" },
  { year: "2026", range: "Jul 2026 — Sep 2026 · 3 months", title: "Graphic design collaborator", org: "Mind Gym · Karnavati School, Rajkot", points: ["Designed branding and promotional materials, social media creatives and marketing visuals for the Mind Gym initiative.", "Developed visual concepts aligned with the school's brand identity."], gradient: "#a995ff, #7fb4ff" },
  { year: "2025", range: "Sep 2025 — Feb 2026 · 6 months", title: "Graphic design collaborator", org: "Mind Lab · Marwadi University, Rajkot", points: ["Designed branding materials, including logos, stickers and promotional assets.", "Created social media creatives and reel concepts for brand awareness, working with the team on visual identity and marketing content."], gradient: "#a995ff, #7fb4ff" },
  { year: "2025", range: "Feb 2025 — Present", title: "Design & animation training", org: "Arena Animation, Rajkot", points: ["Completed professional training in Graphic Design.", "Now training in Video Editing and 2D & 3D Animation, while learning Premiere Pro, After Effects and Autodesk Maya."], gradient: "#e58ad8, #a995ff" },
  { year: "2024", range: "Jul 2024 — Present", title: "Bachelor of Computer Applications", org: "Marwadi University, Rajkot", points: ["Pursuing the third year of BCA, alongside hands-on work in design, video and web development.", "Earned a CGPA of 8.33 in the first year and 8.59 in the second year."], gradient: "#7fe3d0, #a995ff" },
] as const;

export const ABILITIES = [
  { label: "Web development", value: 90 },
  { label: "Graphic design", value: 85 },
  { label: "Video editing", value: 85 },
] as const;

export interface Project {
  readonly name: string;
  readonly kind: string;
  readonly blurb: string;
  readonly href?: string;
}

export interface ServicePageData {
  readonly slug: string;
  readonly title: string;
  readonly heading: string;
  readonly intro: string;
  readonly projects: readonly Project[];
}

export const SERVICES: Record<string, ServicePageData> = {
  "web-developer": {
    slug: "web-developer", title: "Freelance Web Developer", heading: "Web Development",
    intro: "Responsive websites, from the front end to the database: React.js, Next.js, PHP, Node.js, MySQL and PostgreSQL.",
    projects: [
      { name: "ShaktiMind", kind: "Official website", blurb: "Designed and developed the official website, building its online presence and digital identity. I also handle updates, maintenance and ongoing improvements." },
    ],
  },
  "graphic-designer": {
    slug: "graphic-designer", title: "Freelance Graphic Designer", heading: "Graphic Design",
    intro: "Branding, social media creatives, posters and promotional visuals made with Photoshop, Illustrator and Canva.",
    projects: [
      { name: "Connecta Branding", kind: "Full-time role", blurb: "Branding and graphic design, plus social media and advertising creatives." },
      { name: "ShaktiMind", kind: "Sports & social creatives", blurb: "Athlete achievement posters, sports promotional graphics and branded social content." },
      { name: "Mind Lab", kind: "Branding", blurb: "Logos, stickers and promotional assets, plus social creatives for brand awareness." },
      { name: "Mind Gym", kind: "Branding & marketing", blurb: "Branding, promotional material and marketing visuals aligned with Karnavati School's identity." },
    ],
  },
  "video-editor": {
    slug: "video-editor", title: "Freelance Video Editor", heading: "Video Editing",
    intro: "Promotional videos, Instagram reels and sports content, edited in CapCut and VN. Currently learning Premiere Pro and After Effects.",
    projects: [
      { name: "Connecta Branding", kind: "Full-time role", blurb: "Video editing and content production, including work for social media." },
      { name: "ShaktiMind", kind: "Promos & reels", blurb: "Editing promotional videos, Instagram reels and sports-related video content." },
      { name: "Mind Lab", kind: "Reel concepts", blurb: "Created reel concepts for brand awareness, together with the team." },
    ],
  },
};
