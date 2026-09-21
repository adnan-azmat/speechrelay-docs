import type { Metadata } from "next";
import { Article } from "@/components/article";
import { ERRORS } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/errors");

export default function Page() {
  return <Article page={ERRORS} path="/errors" />;
}
