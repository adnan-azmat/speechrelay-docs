import type { DocPage } from "./blocks";

// Operator material (metrics, metadata posture, the drain route's rules) left
// the public docs by owner decision; dicon_serve's docs/DEPLOYMENT.md and
// API.md hold it (DECISIONS 2026-09-24, #230).
export const ENDPOINTS: DocPage = {
  title: "Service endpoints",
  lede: "For callers checking whether the service is up. By the end you will know the probe routes and which other routes are not part of the customer API.",
  description:
    "The health and readiness probes, the operator routes outside the customer API, and why /openapi.json, /docs and /redoc return 404.",
  blocks: [
    {
      kind: "heading",
      id: "health-and-readiness",
      text: "Health and readiness",
    },
    {
      kind: "paragraph",
      text: "`GET /health` returns a fixed body:",
    },
    { kind: "code", lang: "json", code: '{"status":"ok"}' },
    {
      kind: "paragraph",
      text: "`GET /ready` returns `200` when the server can take sessions and `503` when it cannot, with `ready` and `reason` in the JSON body. Both are unauthenticated. Every other route needs a key ([Authentication](/authentication)).",
    },
    {
      kind: "heading",
      id: "operator-routes",
      text: "Operator routes",
    },
    {
      kind: "paragraph",
      text: "`/metrics`, `/v1/metadata` and `/v1/admin/drain` are for the people running the service and need the `admin` scope; they are not part of the customer API. A drain reaches your client as `drain.notice`, described on [Streaming](/streaming#server-events).",
    },
    {
      kind: "heading",
      id: "not-served",
      text: "Interactive documentation is not served",
    },
    {
      kind: "paragraph",
      text: "`/docs`, `/redoc`, `/openapi.json` and `/docs/oauth2-redirect` are deliberately not served and return `404`. These pages are the reference.",
    },
  ],
};
