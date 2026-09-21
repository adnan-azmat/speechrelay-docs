import type { Metadata } from "next";
import { Article } from "@/components/article";
import { STREAMING } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/streaming");

export default function Page() {
  return <Article page={STREAMING} path="/streaming" />;
}
