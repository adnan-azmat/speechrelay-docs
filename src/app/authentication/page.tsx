import type { Metadata } from "next";
import { Article } from "@/components/article";
import { AUTHENTICATION } from "@/lib/content";
import { pageTitle } from "@/lib/page-title";

export const metadata: Metadata = { title: pageTitle(AUTHENTICATION.title) };

export default function Page() {
  return <Article page={AUTHENTICATION} />;
}
