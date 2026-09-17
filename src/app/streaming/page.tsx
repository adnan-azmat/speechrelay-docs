import type { Metadata } from "next";
import { Article } from "@/components/article";
import { STREAMING } from "@/lib/content";
import { pageTitle } from "@/lib/page-title";

export const metadata: Metadata = { title: pageTitle(STREAMING.title) };

export default function Page() {
  return <Article page={STREAMING} />;
}
