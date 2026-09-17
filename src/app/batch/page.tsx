import type { Metadata } from "next";
import { Article } from "@/components/article";
import { BATCH } from "@/lib/content";
import { pageTitle } from "@/lib/page-title";

export const metadata: Metadata = { title: pageTitle(BATCH.title) };

export default function Page() {
  return <Article page={BATCH} />;
}
