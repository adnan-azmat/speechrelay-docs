import { siteHref } from "@/design/sites";

// Cross-site links used by page copy, taken from the one place that knows a
// surface's origin (src/design/sites.ts). The waitlist is a path on www, which
// is the canonical host (#126); /waitlist is canonical since #118.
export const PLAYGROUND_URL = siteHref("play");
export const DASHBOARD_URL = siteHref("app");
export const WAITLIST_URL = `${siteHref("www")}/waitlist`;

// The waitlist notice lives here once so its wording and link target cannot
// drift between pages (#153).
export const WAITLIST_NOTICE = `API access is not open yet. It is opening gradually; [join the waitlist](${WAITLIST_URL}).`;
