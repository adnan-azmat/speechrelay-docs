import type { Metadata } from "next";
import { Article } from "@/components/article";
import { QUICKSTART } from "@/lib/content";
import { pageTitle } from "@/lib/page-title";

export const metadata: Metadata = { title: pageTitle(QUICKSTART.title) };

export default function Page() {
  return <Article page={QUICKSTART} />;
}
