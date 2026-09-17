import type { Metadata } from "next";
import { Article } from "@/components/article";
import { RETENTION } from "@/lib/content";
import { pageTitle } from "@/lib/page-title";

export const metadata: Metadata = { title: pageTitle(RETENTION.title) };

export default function Page() {
  return <Article page={RETENTION} />;
}
