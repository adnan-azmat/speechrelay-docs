import type { DocPage } from "./blocks";
import { DASHBOARD_URL, PLAYGROUND_URL } from "./shared";

export const ERRORS: DocPage = {
  title: "Ordering, bounds and errors",
  lede: "Delivery semantics under load, the error envelope, every published error code, and what to retry.",
  description:
    "Ordering, bounds and errors: audio is never silently dropped, backpressure cancels a slow session, and every published error code with its retry behaviour.",
  blocks: [
    {
      kind: "heading",
      id: "nothing-is-silently-dropped",
      text: "Nothing is silently dropped",
    },
    {
      kind: "paragraph",
      text: "Audio is accepted atomically or rejected; it is never silently dropped. Replaceable partials may coalesce for a slow reader. Discovery, final, error and terminal events are retained.",
    },
    {
      kind: "heading",
      id: "backpressure-and-cancellation",
      text: "Backpressure and cancellation",
    },
    {
      kind: "paragraph",
      text: "A persistently full essential-event mailbox cancels the slow session. Cancellation uses a separate high-priority command mailbox and is bounded by the model step already in flight.",
    },
    { kind: "heading", id: "the-error-envelope", text: "The error envelope" },
    {
      kind: "paragraph",
      text: "A stream reports a problem with an `error` event carrying `code`, `message` and a `retryable` boolean:",
    },
    {
      kind: "code",
      lang: "json",
      code: '{"type":"error","code":"overload","message":"capacity","retryable":true,...}',
    },
    {
      kind: "paragraph",
      text: "An HTTP request reports the same fields inside an `error` object:",
    },
    {
      kind: "code",
      lang: "json",
      code: '{"error":{"code":"overload","message":"capacity","retryable":true}}',
    },
    {
      kind: "paragraph",
      text: "`retryable` on the wire is authoritative; read it rather than recalling a table. `true` means the same request may succeed later, after a backoff; `false` means it will not change on its own.",
    },
    {
      kind: "heading",
      id: "which-errors-to-retry",
      text: "Which errors to retry",
    },
    {
      kind: "paragraph",
      text: "Overload and not-ready errors are retryable; validation and internal failures are not. Validation errors contain no filesystem/model internals.",
    },
    {
      kind: "heading",
      id: "streaming-api-codes",
      text: "Streaming API codes",
    },
    {
      kind: "paragraph",
      text: "These codes come from the streaming service. The retryability shown is the `retryable` value it puts on the wire:",
    },
    {
      kind: "list",
      items: [
        "`validation` — the request was malformed or failed validation; not retryable.",
        "`overload` — an admission ceiling was reached; retryable, so back off and retry.",
        "`not_ready` — the worker has not finished loading; retryable.",
        "`not_found` — no such session (and, on the control plane, no such resource); not retryable.",
        "`conflict` — an attach or resume was refused because another live connection already holds the session (close `4409`); not retryable.",
        "`internal` — an internal failure; not retryable.",
        "`unauthorized` — the credential is missing, wrong or expired (`401`); not retryable.",
        "`forbidden` — the credential is valid but lacks the required scope or entitlement (`403`); on `/v1/stream` it arrives as a handshake `error` with `retryable: false` before close `4400`; not retryable.",
        "`quota_exhausted` — the key's audio quota is used up; not retryable until more quota exists.",
      ],
    },
    {
      kind: "heading",
      id: "playground-and-control-plane-codes",
      text: "Playground and control-plane codes",
    },
    {
      kind: "paragraph",
      text: `These codes come from the control plane that issues [playground](${PLAYGROUND_URL}) tokens and serves the [dashboard](${DASHBOARD_URL}). Its responses carry \`code\` and \`message\` but no \`retryable\` field, so the HTTP status and any \`Retry-After\` header are what to act on:`,
    },
    {
      kind: "list",
      items: [
        "`origin_not_allowed` — the request came from an origin the playground does not allow (`403`); not retryable.",
        "`configuration_error` — the playground configuration is invalid (`500`); not retryable.",
        "`no_organization` — the signed-in user has no organization (`403`); not retryable.",
        "`playground_account_unverified` — the signed-in account has no linked Google or GitHub identity to ledger against (`403`); not retryable.",
        "`playground_lifetime_exhausted` — the account has used all of its free lifetime playground audio (`403`); not retryable.",
        "`playground_grant_limit` — the per-day grant limit is reached (`429`, with `Retry-After: 86400`); retry after that.",
        "`projection_failed` — the key could not be written to the store the worker reads, so no usable key was issued (`500`); not retryable as it stands.",
        "`bad_request` — the request body or parameters are invalid (`400`); not retryable.",
        "`rate_limited` — too many requests from this address (`429`, with a `Retry-After` header); retry after that.",
      ],
    },
    {
      kind: "paragraph",
      text: "Both lists together are the complete published set. The limits page shows the codes that a reached limit returns alongside them.",
    },
    {
      kind: "heading",
      id: "configurable-limits",
      text: "Configurable limits",
    },
    {
      kind: "paragraph",
      text: "Transport and service bounds are configured independently; the limits page states the shipped defaults.",
    },
    {
      kind: "paragraph",
      text: "Authentication failures — HTTP `401` and refused WebSocket upgrades — are covered on the authentication page; the stream-level `error` event is listed on the streaming page.",
    },
  ],
};
