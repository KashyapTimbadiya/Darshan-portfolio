import { HomePage } from "@/components/HomePage";
import type { Metadata } from "next";
import { PAGE_META } from "@/lib/seo";

export const metadata: Metadata = PAGE_META.home;

export default function Page() { return <HomePage />; }
