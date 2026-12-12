/**
 * Everything on the Graphic Design page comes from this file. The page is one long case study: a section for
 * each entry of GRAPHIC_WORK below, in this order, then the Brochures section (BROCHURES).
 *
 * TO ADD YOUR WORK
 * 1. Put the image (WebP, longest side about 1800px) in the section's folder inside public/work/graphic/.
 * 2. Add one line to that section's `items`. `width` and `height` are the image's real size in pixels: the
 *    page uses them to show the whole design, never cropped.
 * 3. A brochure is one PDF (for the Download button) plus one image for each of its pages.
 */
export interface WorkImage {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
  readonly width: number;
  readonly height: number;
}

export interface WorkSection {
  readonly id: string;
  readonly title: string;
  readonly short: string; // used in the section index
  readonly headline: string;
  readonly description: string;
  readonly services: readonly string[];
  readonly items: readonly WorkImage[];
}

export interface Brochure {
  readonly id: string;
  readonly title: string;
  readonly client: string;
  readonly kind: string;
  readonly description: string;
  readonly pdf: string;
  readonly pages: readonly WorkImage[];
}

const image = (path: string, width: number, height: number, alt: string, caption: string): WorkImage => ({ src: `/work/graphic/${path}.webp`, width, height, alt, caption });

export const GRAPHIC_WORK: readonly WorkSection[] = [
  {
    id: "connecta", title: "Connecta", short: "Connecta",
    headline: "Ideas that sell, in a scroll",
    description: "Educational social posts for Connecta, a branding studio: sharp headlines, clean blue layouts and one idea for each post.",
    services: ["Social posts","Carousels","Brand layouts"],
    items: [
      image("connecta/connecta-01", 1350, 1800, "Connecta social post 1", "Connecta / Post 01"),
      image("connecta/connecta-02", 1350, 1800, "Connecta social post 2", "Connecta / Post 02"),
      image("connecta/connecta-03", 1350, 1800, "Connecta social post 3", "Connecta / Post 03"),
      image("connecta/connecta-04", 1350, 1800, "Connecta social post 4", "Connecta / Post 04"),
      image("connecta/connecta-05", 1350, 1800, "Connecta social post 5", "Connecta / Post 05"),
      image("connecta/connecta-06", 1350, 1800, "Connecta social post 6", "Connecta / Post 06"),
      image("connecta/connecta-07", 1350, 1800, "Connecta social post 7", "Connecta / Post 07"),
      image("connecta/connecta-08", 1350, 1800, "Connecta social post 8", "Connecta / Post 08"),
      image("connecta/connecta-09", 1350, 1800, "Connecta social post 9", "Connecta / Post 09"),
      image("connecta/connecta-10", 1350, 1800, "Connecta social post 10", "Connecta / Post 10"),
      image("connecta/connecta-11", 1350, 1800, "Connecta social post 11", "Connecta / Post 11"),
    ],
  },
  {
    id: "dhansetu", title: "DhanSetu Wealth", short: "DhanSetu",
    headline: "Trust, in light and dark",
    description: "Creatives for DhanSetu Wealth: demat, IPO and SIP posts, call-to-action banners and a contact card, each in a light or dark look.",
    services: ["Financial posts","Banners","Contact card"],
    items: [
      image("dhansetu/dhansetu-01", 1440, 1800, "DhanSetu Wealth design, CTA Light", "DhanSetu / CTA Light"),
      image("dhansetu/dhansetu-02", 1440, 1800, "DhanSetu Wealth design, Dark CTA", "DhanSetu / Dark CTA"),
      image("dhansetu/dhansetu-03", 1440, 1800, "DhanSetu Wealth design, Demat Light", "DhanSetu / Demat Light"),
      image("dhansetu/dhansetu-05", 1440, 1800, "DhanSetu Wealth design, IPO Light", "DhanSetu / IPO Light"),
      image("dhansetu/dhansetu-06", 1440, 1800, "DhanSetu Wealth design, SIP Dark", "DhanSetu / SIP Dark"),
    ],
  },
  {
    id: "kavish", title: "Kavish Engineers", short: "Kavish",
    headline: "Heavy machines, clear posts",
    description: "Posts for Kavish Engineers, a cold press oil machine maker: dispatch announcements from towns across India.",
    services: ["Dispatch posts","Social posts"],
    items: [
      image("kavish/kavish-01", 1440, 1800, "Kavish Engineers post 01", "Kavish / Post 01"),
      image("kavish/kavish-02", 1440, 1800, "Kavish Engineers post 02", "Kavish / Post 02"),
      image("kavish/kavish-04", 1440, 1800, "Kavish Engineers post 04", "Kavish / Post 04"),
      image("kavish/kavish-05", 1440, 1800, "Kavish Engineers post 05", "Kavish / Post 05"),
      image("kavish/kavish-07", 1440, 1800, "Kavish Engineers post 07", "Kavish / Post 07"),
      image("kavish/kavish-08", 1440, 1800, "Kavish Engineers post 08", "Kavish / Post 08"),
      image("kavish/kavish-09", 1440, 1800, "Kavish Engineers post 09", "Kavish / Post 09"),
      image("kavish/kavish-10", 1440, 1800, "Kavish Engineers post 10", "Kavish / Post 10"),
      image("kavish/kavish-11", 1440, 1800, "Kavish Engineers post 11", "Kavish / Post 11"),
      image("kavish/kavish-12", 1440, 1800, "Kavish Engineers post 12", "Kavish / Post 12"),
      image("kavish/kavish-15", 1350, 1800, "Kavish Engineers dispatch post, Araria, Bihar", "Kavish / Araria, Bihar"),
      image("kavish/kavish-16", 1350, 1800, "Kavish Engineers dispatch post, Banaskantha, Gujarat", "Kavish / Banaskantha, Gujarat"),
      image("kavish/kavish-17", 1350, 1800, "Kavish Engineers dispatch post, Baroda, Gujarat", "Kavish / Baroda, Gujarat"),
      image("kavish/kavish-18", 1350, 1800, "Kavish Engineers dispatch post, Baroda, Gujarat", "Kavish / Baroda, Gujarat"),
      image("kavish/kavish-19", 1350, 1800, "Kavish Engineers dispatch post, Datia, MP", "Kavish / Datia, MP"),
      image("kavish/kavish-20", 1350, 1800, "Kavish Engineers post 20", "Kavish / Post 20"),
      image("kavish/kavish-21", 1350, 1800, "Kavish Engineers dispatch post, Gonda, UP", "Kavish / Gonda, UP"),
      image("kavish/kavish-22", 1350, 1800, "Kavish Engineers dispatch post, Hoshiarpur, Punjab", "Kavish / Hoshiarpur, Punjab"),
      image("kavish/kavish-24", 1350, 1800, "Kavish Engineers dispatch post, Kutch, Gujarat", "Kavish / Kutch, Gujarat"),
      image("kavish/kavish-25", 1350, 1800, "Kavish Engineers post 25", "Kavish / Post 25"),
      image("kavish/kavish-26", 1350, 1800, "Kavish Engineers post 26", "Kavish / Post 26"),
      image("kavish/kavish-27", 1350, 1800, "Kavish Engineers post 27", "Kavish / Post 27"),
    ],
  },
  {
    id: "vedpras", title: "Vedpras", short: "Vedpras",
    headline: "Golden ghee, golden frames",
    description: "Product posts for Vedpras gir cow ghee: warm, rich photography with simple, heritage-led copy.",
    services: ["Product posts","Packshots","Festive creatives"],
    items: [
      image("vedpras/vedpras-01", 1350, 1800, "Vedpras gir cow ghee post 1", "Vedpras / Post 01"),
      image("vedpras/vedpras-02", 1350, 1800, "Vedpras gir cow ghee post 2", "Vedpras / Post 02"),
      image("vedpras/vedpras-03", 1350, 1800, "Vedpras gir cow ghee post 3", "Vedpras / Post 03"),
      image("vedpras/vedpras-04", 1350, 1800, "Vedpras gir cow ghee post 4", "Vedpras / Post 04"),
      image("vedpras/vedpras-05", 1350, 1800, "Vedpras gir cow ghee post 5", "Vedpras / Post 05"),
      image("vedpras/vedpras-06", 1350, 1800, "Vedpras gir cow ghee post 6", "Vedpras / Post 06"),
      image("vedpras/vedpras-07", 1350, 1800, "Vedpras gir cow ghee post 7", "Vedpras / Post 07"),
      image("vedpras/vedpras-08", 1350, 1800, "Vedpras gir cow ghee post 8", "Vedpras / Post 08"),
      image("vedpras/vedpras-09", 1350, 1800, "Vedpras gir cow ghee post 9", "Vedpras / Post 09"),
      image("vedpras/vedpras-10", 1350, 1800, "Vedpras gir cow ghee post 10", "Vedpras / Post 10"),
      image("vedpras/vedpras-11", 1350, 1800, "Vedpras gir cow ghee post 11", "Vedpras / Post 11"),
    ],
  },
  {
    id: "om", title: "Om Engineering Works", short: "Om Card",
    headline: "A card that says it all",
    description: "The visiting card for Om Engineering Works, an oil mill plant and machinery maker: front and back.",
    services: ["Visiting card", "Print stationery"],
    items: [
      image("om/om-01", 1800, 1029, "Om Engineering Works visiting card, front", "Om Engineering / Card front"),
      image("om/om-02", 1800, 1029, "Om Engineering Works visiting card, back", "Om Engineering / Card back"),
    ],
  },
];

/** Wide website banners and hero sections from every client, mixed: they live in their own moving section, not the carousels. */
export const BANNERS: WorkSection = {
  id: "banners", title: "Banners", short: "Banners",
  headline: "Wide screens, wide ideas",
  description: "Website banners and hero sections for Kavish Engineers, Om Engineering Works and DhanSetu Wealth, made for wide screens and shown here as they run.",
  services: ["Website banners", "Hero sections", "Web graphics"],
  items: [
    image("kavish/kavish-03", 1800, 800, "Kavish Engineers website banner, cold press oil machine manufacturer", "Kavish / Hero banner"),
    image("kavish/kavish-13", 1800, 800, "Om Engineering Works banner, three generations one legacy", "Om Engineering / About banner"),
    image("dhansetu/dhansetu-04", 1800, 800, "DhanSetu Wealth banner, turn your goals into wealth", "DhanSetu / Web banner"),
    image("kavish/kavish-06", 1800, 800, "Kavish Engineers products banner, oil machine, decorticator and filter", "Kavish / Products banner"),
    image("kavish/kavish-14", 1800, 800, "Om Engineering Works banner, our vision and mission", "Om Engineering / Vision banner"),
    image("kavish/kavish-23", 1800, 800, "Kavish Engineers founder banner, Vishal Davda", "Kavish / Founder banner"),
  ],
};

/** The Brochures section: each one opens page by page, and can be downloaded whole. */
export const BROCHURES: readonly Brochure[] = [
  {
    id: "kavish", title: "Kavish Engineers brochure", client: "Kavish Engineers", kind: "Company brochure",
    description: "The company brochure for a cold press oil machine maker: cover, products, specifications and contact.",
    pdf: "/work/graphic/brochure/kavish-brochure.pdf",
    pages: [
      image("brochure/kavish-brochure-01", 1191, 1684, "Kavish Engineers brochure, page 1", "Page 01"),
      image("brochure/kavish-brochure-02", 1191, 1684, "Kavish Engineers brochure, page 2", "Page 02"),
      image("brochure/kavish-brochure-03", 1191, 1684, "Kavish Engineers brochure, page 3", "Page 03"),
      image("brochure/kavish-brochure-04", 1191, 1684, "Kavish Engineers brochure, page 4", "Page 04"),
      image("brochure/kavish-brochure-05", 1191, 1684, "Kavish Engineers brochure, page 5", "Page 05"),
      image("brochure/kavish-brochure-06", 1191, 1684, "Kavish Engineers brochure, page 6", "Page 06"),
    ],
  },
  {
    id: "om", title: "Om Engineering Works brochure", client: "Om Engineering Works", kind: "Product brochure",
    description: "A machinery brochure with product photos and specification tables for oil mill plant machines.",
    pdf: "/work/graphic/brochure/om-brochure.pdf",
    pages: [
      image("brochure/om-brochure-01", 1191, 1684, "Om Engineering Works brochure, page 1", "Page 01"),
      image("brochure/om-brochure-02", 1191, 1684, "Om Engineering Works brochure, page 2", "Page 02"),
      image("brochure/om-brochure-03", 1191, 1684, "Om Engineering Works brochure, page 3", "Page 03"),
      image("brochure/om-brochure-04", 1191, 1684, "Om Engineering Works brochure, page 4", "Page 04"),
      image("brochure/om-brochure-05", 1191, 1684, "Om Engineering Works brochure, page 5", "Page 05"),
      image("brochure/om-brochure-06", 1191, 1684, "Om Engineering Works brochure, page 6", "Page 06"),
    ],
  },
];

export const ALL_WORK: readonly WorkImage[] = [...GRAPHIC_WORK, BANNERS].flatMap((section) => section.items);
export const BROCHURE_PAGES: number = BROCHURES.reduce((n, b) => n + b.pages.length, 0);
