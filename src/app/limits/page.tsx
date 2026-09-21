import type { Metadata } from "next";
import { Article } from "@/components/article";
import { LIMITS } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/limits");

export default function Page() {
  return <Article page={LIMITS} path="/limits" />;
}
