import type { DocPage } from "./blocks";

export const ERRORS: DocPage = {
  title: "Ordering, bounds and errors",
  lede: "Delivery semantics under load, which errors to retry, and the limits you can configure.",
  description:
    "Ordering, bounds and errors: audio is never silently dropped, backpressure cancels a slow session, and which SpeechRelay errors are retryable and which are not.",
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
