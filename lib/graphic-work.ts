/**
 * Everything on the Graphic Design page comes from this file. The page is one long case study: a section for
 * each entry below, in this order.
 *
 * TO ADD YOUR WORK
 * 1. Put the image in the section's folder inside public/work/graphic/.
 * 2. Add one line to that section's `items`. `width` and `height` are the image's real size in pixels: the
 *    page uses them to show the whole design, never cropped.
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

const image = (path: string, width: number, height: number, alt: string, caption: string): WorkImage => ({ src: `/work/graphic/${path}.webp`, width, height, alt, caption });

export const GRAPHIC_WORK: readonly WorkSection[] = [
  {
    id: "crustelle", title: "Brand Identity", short: "Brand",
    headline: "Crustelle, an artisan bakery",
    description: "One brand carried across everything it touches: logo, packaging, cups, coasters, business cards, shopfront and promotions.",
    services: ["Logo", "Packaging", "Print", "Signage", "Promotions"],
    items: [
      image("crustelle/hero-croissant", 1254, 1254, "Crustelle logo over a split croissant", "Logo / Key visual"),
      image("crustelle/awning", 1536, 1024, "Crustelle logo on a bakery awning", "Shopfront awning"),
      image("crustelle/cups", 1350, 1800, "Crustelle takeaway cups in cream and brown", "Takeaway cups"),
      image("crustelle/business-cards", 1350, 1800, "Crustelle business cards, front and back", "Business cards"),
      image("crustelle/coasters", 1645, 1800, "Round Crustelle coasters", "Coasters"),
      image("crustelle/classic-crunch", 1441, 1800, "Crustelle poster, The Classic Crunch", "Offer poster"),
      image("crustelle/street-banner", 1800, 1200, "Crustelle street banner, Freshly Baked Everyday", "Street banner"),
      image("crustelle/story-cards", 1298, 1800, "Three Crustelle cards with pastry photos", "Card series"),
      image("crustelle/slice-of-happiness", 1254, 1254, "Crustelle post, A Slice of Happiness Awaits", "Social post"),
    ],
  },
  {
    id: "identity", title: "Logos & Identity", short: "Logos",
    headline: "Marks and the worlds around them",
    description: "Logos and identity pieces, shown on their own and in the places they are meant to live.",
    services: ["Logo design", "Stationery", "Brand story"],
    items: [
      image("identity/zaykora-stationery", 1024, 1536, "Zaykora menu cover and business cards", "Zaykora / Stationery"),
      image("identity/zaykora-store", 1232, 864, "Zaykora logo inside a cafe", "Zaykora / Interior"),
      image("identity/qura-campaign", 1080, 1350, "Qura campaign with three models", "Qura / Campaign"),
      image("identity/qura-confidence", 1080, 1350, "Qura post, Wear Your Confidence", "Qura / Post"),
      image("identity/qura-sketch", 1080, 1350, "Qura logo drawn on paper", "Qura / Origin"),
      image("identity/cafe-nawaab", 1800, 750, "Cafe Nawaab brand story board", "Café Nawaab / Brand story"),
      image("identity/mission-shooting-academy", 1536, 1024, "Mission Shooting Academy logo", "Mission Shooting Academy / Logo"),
    ],
  },
  {
    id: "social", title: "Social & Ads", short: "Social",
    headline: "Made to stop the scroll",
    description: "Social media creatives and advertising visuals, built to be understood at a glance.",
    services: ["Posts", "Product ads", "Banners"],
    items: [
      image("social/mehkara-fragrance", 1800, 844, "Mehkara fragrance banner", "Mehkara / Banner"),
      image("social/purely-skin", 1254, 1254, "Purely Skin vitamin C serum ad", "Purely Skin / Product ad"),
      image("social/spice-bowl", 1083, 1452, "Spice Bowl food post shown on a phone", "Spice Bowl / Post"),
      image("social/white-fumes-cafe", 1344, 1800, "The White Fumes Cafe dinner post", "The White Fumes Café / Post"),
      image("social/lakecity-handicrafts", 1122, 1402, "LakeCity Handicrafts dinnerware ad", "LakeCity Handicrafts / Product ad"),
      image("social/rudrax-creative", 1440, 1800, "Rudrax Creative post with a paper plane", "Rudrax Creative / Post"),
    ],
  },
  {
    id: "posters", title: "Posters & Campaigns", short: "Posters",
    headline: "One idea, seen from across the room",
    description: "Posters for wellness, festival and food campaigns.",
    services: ["Posters", "Festival creatives", "Campaigns"],
    items: [
      image("posters/yoga-signature", 1122, 1402, "Yoga poster, Breathe Stretch Renew", "Signature Dwellings / Yoga"),
      image("posters/navratri-day-4", 1440, 1800, "Navratri day four greeting poster", "Rudrax Creative / Navratri"),
      image("posters/taste-is-back", 1440, 1800, "Pizza poster, The Taste Is Back", "Campaign / The taste is back"),
    ],
  },
];

export const ALL_WORK: readonly WorkImage[] = GRAPHIC_WORK.flatMap((section) => section.items);
