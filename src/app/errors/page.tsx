import type { Metadata } from "next";
import { Article } from "@/components/article";
import { ERRORS } from "@/lib/content";
import { pageTitle } from "@/lib/page-title";

export const metadata: Metadata = { title: pageTitle(ERRORS.title) };

export default function Page() {
  return <Article page={ERRORS} />;
}
