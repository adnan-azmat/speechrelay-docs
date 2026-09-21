import type { Metadata } from "next";
import { Article } from "@/components/article";
import { BATCH } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/batch");

export default function Page() {
  return <Article page={BATCH} path="/batch" />;
}
