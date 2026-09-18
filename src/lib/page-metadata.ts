import type { Metadata } from "next";
import { socialMetadata } from "@/design/social";
import { DOC_PAGES } from "@/lib/content";
import { DOCS_ORIGIN } from "@/lib/nav";
import { SITE_TITLE, pageTitle } from "@/lib/page-title";

// A route's head comes from its content module, so the description is reviewed
// beside the copy it summarises. The canonical path is resolved against the
// layout's metadataBase (#141).
export function pageMetadata(route: string): Metadata {
  const page = DOC_PAGES[route];
  if (!page) throw new Error(`no documentation page for ${route}`);
  const title = route === "/" ? SITE_TITLE : pageTitle(page.title);
  return {
    title,
    description: page.description,
    // The share card (#152) carries the same title and description, so a
    // documentation link shared in a chat says which page it is.
    ...socialMetadata({
      origin: DOCS_ORIGIN,
      path: route,
      title,
      description: page.description,
    }),
  };
}
