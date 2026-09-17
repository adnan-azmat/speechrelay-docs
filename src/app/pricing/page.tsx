import type { Metadata } from "next";
import { Article } from "@/components/article";
import { PRICING } from "@/lib/content";
import { pageTitle } from "@/lib/page-title";

export const metadata: Metadata = { title: pageTitle(PRICING.title) };

export default function Page() {
  return <Article page={PRICING} />;
}
