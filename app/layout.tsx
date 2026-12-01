import type { Metadata } from "next";
import { Geist_Mono, Onest } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/data";
import { HOME_DESCRIPTION, HOME_TITLE } from "@/lib/seo";
import { CursorRing } from "@/components/fx/CursorRing";
import { introFailsafeScript } from "@/lib/intro-failsafe";
import { introResumeScript } from "@/lib/intro-resume";
import { IntroOverlay } from "@/components/intro/IntroOverlay";
import { KeepPlace } from "@/components/intro/KeepPlace";
import { Nav } from "@/components/Nav";
import { Rope } from "@/components/Rope";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Providers } from "@/components/Providers";
import { themeInitScript } from "@/components/ThemeProvider";

const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  // titles, descriptions and the preview image are filled in per page by Next (see lib/seo.ts)
  openGraph: { siteName: SITE.fullName, type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${onest.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: introFailsafeScript }} />
        <script dangerouslySetInnerHTML={{ __html: introResumeScript }} />
        {/* without JavaScript the intro could never be closed, so it is not shown */}
        <noscript><style>{"#intro{display:none}html:has(#intro){overflow:auto}"}</style></noscript>
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:bg-white focus:p-2">Skip to content</a>
        <Providers>
          <IntroOverlay />
          <SmoothScroll />
          <KeepPlace />
          <Nav />
          <Rope />
          <CursorRing />
          {children}
        </Providers>
      </body>
    </html>
  );
}
