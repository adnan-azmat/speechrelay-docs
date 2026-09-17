export type NavItem = { href: string; label: string };

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Overview" },
  { href: "/quickstart", label: "Quickstart" },
  { href: "/authentication", label: "Authentication" },
  { href: "/streaming", label: "Streaming" },
  { href: "/resume", label: "Resume" },
  { href: "/batch", label: "Batch" },
  { href: "/errors", label: "Errors" },
  { href: "/limits", label: "Limits" },
  { href: "/pricing", label: "Pricing" },
  { href: "/retention", label: "Data retention" },
];

// The host the sitemap and robots.txt name.
export const DOCS_ORIGIN = "https://docs.speechrelay.online";
