import type { Metadata } from "next";
import { Geist_Mono, Onest } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Rope } from "@/components/Rope";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Providers } from "@/components/Providers";
import { themeInitScript } from "@/components/ThemeProvider";

const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Darshan — Web Developer, Graphic Designer & Video Editor",
  description: "Graphic designer and video editor at Connecta Branding, also taking freelance work in websites, design and video.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${onest.variable} ${mono.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: themeInitScript }} /></head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:bg-white focus:p-2">Skip to content</a>
        <Providers>
          <SmoothScroll />
          <Nav />
          <Rope />
          {children}
        </Providers>
      </body>
    </html>
  );
}
