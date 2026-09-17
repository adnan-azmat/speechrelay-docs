import type { Metadata } from "next";
import { DOC_PAGES } from "@/lib/content";
import { SITE_TITLE, pageTitle } from "@/lib/page-title";

// A route's head comes from its content module, so the description is reviewed
// beside the copy it summarises. The canonical path is resolved against the
// layout's metadataBase (#141).
export function pageMetadata(route: string): Metadata {
  const page = DOC_PAGES[route];
  if (!page) throw new Error(`no documentation page for ${route}`);
  return {
    title: route === "/" ? SITE_TITLE : pageTitle(page.title),
    description: page.description,
    alternates: { canonical: route },
  };
}
