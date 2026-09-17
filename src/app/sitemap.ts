import type { MetadataRoute } from "next";
import { DOCS_ORIGIN, NAV_ITEMS } from "@/lib/nav";

export default function sitemap(): MetadataRoute.Sitemap {
  return NAV_ITEMS.map((item) => ({
    url: new URL(item.href, DOCS_ORIGIN).href,
  }));
}
