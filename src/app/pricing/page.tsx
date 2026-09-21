import type { Metadata } from "next";
import { Article } from "@/components/article";
import { PRICING } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/pricing");

export default function Page() {
  return <Article page={PRICING} path="/pricing" />;
}
