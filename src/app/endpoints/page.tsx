import type { Metadata } from "next";
import { Article } from "@/components/article";
import { ENDPOINTS } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/endpoints");

export default function Page() {
  return <Article page={ENDPOINTS} path="/endpoints" />;
}
