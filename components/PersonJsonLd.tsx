import { PERSON_JSON_LD } from "@/lib/seo";

export function PersonJsonLd() {
  // "<" is escaped so no value can close the script tag early
  const json = JSON.stringify(PERSON_JSON_LD).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
