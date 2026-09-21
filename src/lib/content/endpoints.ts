import type { DocPage } from "./blocks";

export const ENDPOINTS: DocPage = {
  title: "Service endpoints",
  lede: "Beside the session protocol, the service exposes two platform probes, a metrics route, a metadata route and an operator drain route. This page documents those, and the routes that are deliberately not served.",
  description:
    "The health, readiness, metrics and metadata endpoints, the operator drain route, and why /openapi.json, /docs and /redoc return 404.",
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
      text: "`GET /ready` returns `200` when the worker is ready and `503` when it is not, with `ready` and `reason` in the JSON body.",
    },
    {
      kind: "paragraph",
      text: "Both are unauthenticated by design, even when a credential is configured, so platform probes keep working. Every other endpoint on this page requires that credential when one is set; the [authentication page](/authentication) describes how it is presented.",
    },
    {
      kind: "heading",
      id: "metrics-and-metadata",
      text: "Metrics and metadata",
    },
    {
      kind: "paragraph",
      text: "`GET /metrics` exports the `dicon_auth_configured` gauge: `1` when a credential is configured and `0` when the service is open. `GET /v1/metadata` reports the same posture as a boolean `auth_configured`.",
    },
    {
      kind: "paragraph",
      text: "Both require the credential when one is configured, so the informative case — `false` or `0`, meaning every route is open — is readable by anyone who can reach the worker at all.",
    },
    {
      kind: "heading",
      id: "administrative-drain",
      text: "Administrative drain",
    },
    {
      kind: "paragraph",
      text: "`POST /v1/admin/drain` is the process-local shutdown hook, not part of the customer API. It removes the worker from readiness, rejects new sessions, waits up to `DICON_DRAIN_TIMEOUT_SECONDS` for active sessions, and then cancels any that remain.",
    },
    {
      kind: "paragraph",
      text: "When a credential is configured it is required from every origin, loopback included; without one, only a genuine loopback peer may drain. Do not expose this endpoint to the public Internet.",
    },
    {
      kind: "paragraph",
      text: "A drain is announced: every live session receives one `drain.notice`, and the worker then closes with `1001` and reason `server draining`. The [streaming page](/streaming) describes both.",
    },
    {
      kind: "heading",
      id: "not-served",
      text: "Interactive documentation is not served",
    },
    {
      kind: "paragraph",
      text: "`/docs`, `/redoc`, `/openapi.json` and `/docs/oauth2-redirect` are deliberately not served and return `404`. Served unauthenticated, they would publish the whole route surface, the administrative drain route included.",
    },
  ],
};
