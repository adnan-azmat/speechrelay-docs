export type NavItem = { href: string; label: string };

export type NavGroup = { label: string; items: readonly NavItem[] };

// The topics, grouped so a reader looking for the stream protocol does not
// have to scan the whole list (#121). The documentation nav renders the groups
// and labels as data; tests read them from here too. No label repeats one in
// the site nav with a different target, so the pricing topic is not just
// "Pricing" (#229).
export const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: "Getting started",
    items: [
      { href: "/", label: "Overview" },
      { href: "/quickstart", label: "Quickstart" },
      { href: "/authentication", label: "Authentication" },
    ],
  },
  {
    label: "Protocol reference",
    items: [
      { href: "/streaming", label: "Streaming" },
      { href: "/resume", label: "Resume" },
      { href: "/batch", label: "Batch" },
      { href: "/errors", label: "Errors" },
      { href: "/limits", label: "Limits" },
      { href: "/endpoints", label: "Service endpoints" },
    ],
  },
  {
    label: "Pricing and policy",
    items: [
      { href: "/pricing", label: "Pricing and quotas" },
      { href: "/retention", label: "Data retention" },
    ],
  },
];

export const NAV_ITEMS: readonly NavItem[] = NAV_GROUPS.flatMap(
  (group) => group.items,
);

// The host the sitemap and robots.txt name.
export const DOCS_ORIGIN = "https://docs.speechrelay.online";
