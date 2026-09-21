import type { Metadata } from "next";
import { Article } from "@/components/article";
import { QUICKSTART } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/quickstart");

export default function Page() {
  return <Article page={QUICKSTART} path="/quickstart" />;
}
