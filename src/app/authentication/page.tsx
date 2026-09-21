import type { Metadata } from "next";
import { Article } from "@/components/article";
import { AUTHENTICATION } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/authentication");

export default function Page() {
  return <Article page={AUTHENTICATION} path="/authentication" />;
}
