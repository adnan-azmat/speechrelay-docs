import type { Metadata } from "next";
import { Article } from "@/components/article";
import { RESUME } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/resume");

export default function Page() {
  return <Article page={RESUME} path="/resume" />;
}
