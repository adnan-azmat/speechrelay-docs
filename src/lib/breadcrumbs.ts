import { DOCS_ORIGIN, NAV_ITEMS, type NavItem } from "@/lib/nav";

export type Breadcrumb = { name: string; url: string };

// A breadcrumb is the route's real position under the docs root: the overview
// page, then the page itself. It is built from NAV_ITEMS so a renamed or added
// page changes it without a second edit; the nav groups carry no URL and so
// cannot be a level. A route outside the nav has no breadcrumb.
export function breadcrumbsFor(path: string): Breadcrumb[] {
  const root = NAV_ITEMS.find((item) => item.href === "/");
  const current = NAV_ITEMS.find((item) => item.href === path);
  if (!root || !current) return [];
  const at = (item: NavItem) => ({
    name: item.label,
    url: new URL(item.href, DOCS_ORIGIN).href,
  });
  return current.href === root.href ? [at(root)] : [at(root), at(current)];
}

export function breadcrumbJsonLd(path: string): string | null {
  const items = breadcrumbsFor(path);
  if (items.length === 0) return null;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  });
}
