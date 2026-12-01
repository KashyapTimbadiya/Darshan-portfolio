import { HomePage } from "@/components/HomePage";
import type { Metadata } from "next";
import { PAGE_META } from "@/lib/seo";

export const metadata: Metadata = PAGE_META.story;

export default function Page() { return <HomePage scrollTo="my-story" />; }
