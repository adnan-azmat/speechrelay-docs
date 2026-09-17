import type { MetadataRoute } from "next";
import { DOCS_ORIGIN } from "@/lib/nav";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", DOCS_ORIGIN).href,
  };
}
