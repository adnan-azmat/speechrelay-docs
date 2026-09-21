import type { DocPage } from "./blocks";
import { PLAYGROUND_URL, WAITLIST_NOTICE } from "./shared";

export const HOME: DocPage = {
  title: "SpeechRelay",
  lede: "SpeechRelay is a streaming speech-to-text API: audio goes in over a WebSocket connection and transcript events come back over the same connection.",
  description:
    "SpeechRelay is a streaming speech-to-text API: send audio over one WebSocket connection and receive transcript events on it. What it does and how keys work.",
  blocks: [
    { kind: "heading", id: "what-it-does", text: "What it does" },
    {
      kind: "paragraph",
      text: "You open one bidirectional WebSocket stream per session, send audio as it is captured, and receive transcript events as they are produced. The protocol defines two modes: `mt_asr` transcribes several talkers in one conversation and tells them apart, and `ts_asr` follows one enrolled target speaker.",
    },
    {
      kind: "paragraph",
      text: "The service exposes `/health`, `/ready`, `/metrics`, `/v1/metadata`, session creation, the bidirectional WebSocket stream, and a whole-file compatibility endpoint.",
    },
    { kind: "heading", id: "availability", text: "Availability" },
    {
      kind: "paragraph",
      text: [
        "These pages document the protocol; they are not an offer of open access.",
        WAITLIST_NOTICE,
        `The [free playground](${PLAYGROUND_URL}) has limited availability.`,
        "Without API access, the playground is the way to get a transcript: it runs `mt_asr` with up to 2 speakers per recording.",
        "The playground needs you to sign in with Google or GitHub. It is free, and each account has a limited amount of free use; signing in again does not add more.",
        "`ts_asr` and speaker counts above 2 are documented here but are not available in the playground yet.",
      ].join(" "),
    },
    { kind: "heading", id: "getting-a-key", text: "Getting a key" },
    {
      kind: "paragraph",
      text: "Authentication comes in two forms. An operator can configure one shared credential for a whole fleet, delivered to the worker as a credential file and rotatable without causing authorization failures. Issued keys are the per-customer form: each one carries scopes, an optional expiry and the project it is attributed to, and each can be revoked. Revocation is not instant — it takes effect within the verification cache window plus storage propagation.",
    },
    {
      kind: "paragraph",
      text: "When a credential is configured, every route except `/health` and `/ready` requires it. The authentication page describes how the credential is configured, checked and rotated.",
    },
    {
      kind: "heading",
      id: "in-this-documentation",
      text: "In this documentation",
    },
    {
      kind: "list",
      items: [
        "[Quickstart](/quickstart) — the shortest path to a first transcript.",
        "[Authentication](/authentication) — how the credential is configured, checked and rotated, and how failures surface.",
        "[Streaming](/streaming) — the production create-and-stream path and the stream protocol.",
        "[Resume](/resume) — reattaching a dropped client to the same worker instance.",
        "[Batch](/batch) — whole-file compatibility for a WAV body in one request.",
        "[Ordering, bounds and errors](/errors) — delivery semantics, retryability and limits.",
        "[Limits](/limits) — the bounds a session is admitted and held under, and what the service does when one is reached.",
        "[Service endpoints](/endpoints) — platform probes, metrics, metadata and the operator drain route.",
        "[Pricing](/pricing) — what the free playground offers and how to join the API waitlist.",
        "[Data retention](/retention) — how long audio, transcripts and related records are kept, and what is not stored.",
      ],
    },
  ],
};
