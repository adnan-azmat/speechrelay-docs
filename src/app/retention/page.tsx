import type { Metadata } from "next";
import { Article } from "@/components/article";
import { RETENTION } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/retention");

export default function Page() {
  return <Article page={RETENTION} path="/retention" />;
}
