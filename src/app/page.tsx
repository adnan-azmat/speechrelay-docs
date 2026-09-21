import type { Metadata } from "next";
import { Article } from "@/components/article";
import { HOME } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/");

export default function Page() {
  return <Article page={HOME} path="/" />;
}
