import type { Metadata } from "next";
import { DOORS, SERVICES, SITE } from "./data";

// Pages set only title, description and canonical. Next replaces `openGraph` and `twitter` as whole objects,
// so setting either on a page would drop the shared preview image. They live in app/layout.tsx only.
function pageMetadata(path: string, title: string, description: string): Metadata {
  return { title, description, alternates: { canonical: path } };
}

export const HOME_TITLE = `${SITE.fullName} — Web Developer, Graphic Designer & Video Editor`;
export const HOME_DESCRIPTION = `${SITE.fullName} is a web developer, graphic designer and video editor in Rajkot, Gujarat, taking freelance work in websites, branding and video.`;

// /home, /work, /my-story and /contact show the home page, so all of them name "/" as the main version.
const homeAlias = (title: string, description: string) => pageMetadata("/", title, description);
const service = (slug: string) => pageMetadata(`/${slug}`, `${SERVICES[slug].title} in Rajkot — ${SITE.name}`, SERVICES[slug].intro);

export const PAGE_META = {
  home: homeAlias(HOME_TITLE, HOME_DESCRIPTION),
  work: homeAlias(`Work — ${SITE.name}`, `Web development, graphic design and video editing services from ${SITE.fullName}.`),
  story: homeAlias(`My story — ${SITE.name}`, `The experience and education of ${SITE.fullName}, from design training to client work.`),
  contact: homeAlias(`Contact — ${SITE.name}`, `Hire ${SITE.fullName} for a website, design work or video editing.`),
  web: service("web-developer"),
  graphic: service("graphic-designer"),
  video: service("video-editor"),
  privacy: pageMetadata("/privacy", `Privacy & credits — ${SITE.name}`, "What this site stores in your browser, how the contact form works, and credits for the tools used."),
} satisfies Record<string, Metadata>;

/** Pages listed in the sitemap: one entry per distinct page, no aliases or redirects. */
export const SITEMAP_PATHS = ["/", "/web-developer", "/graphic-designer", "/video-editor", "/privacy"] as const;

/** schema.org description of the person. The phone number is deliberately left out. */
export const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.fullName,
  alternateName: SITE.name,
  url: SITE.url,
  image: `${SITE.url}/profile_photo.png`,
  jobTitle: "Graphic Designer & Video Editor",
  worksFor: { "@type": "Organization", name: "Connecta Branding" },
  address: { "@type": "PostalAddress", addressLocality: "Rajkot", addressRegion: "Gujarat", addressCountry: "IN" },
  knowsAbout: DOORS.map((door) => door.title),
};
