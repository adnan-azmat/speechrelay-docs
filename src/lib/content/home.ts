import type { DocPage } from "./blocks";

export const HOME: DocPage = {
  title: "SpeechRelay",
  lede: "SpeechRelay is a streaming speech-to-text API: audio goes in over a WebSocket connection and transcript events come back over the same connection.",
  blocks: [
    { kind: "heading", id: "what-it-does", text: "What it does" },
    {
      kind: "paragraph",
      text: "You open one bidirectional WebSocket stream per session, send audio as it is captured, and receive transcript events as they are produced. Two modes are offered: `mt_asr` transcribes several talkers in one conversation and tells them apart, and `ts_asr` follows one enrolled target speaker.",
    },
    {
      kind: "paragraph",
      text: "The service exposes `/health`, `/ready`, `/metrics`, `/v1/metadata`, session creation, the bidirectional WebSocket stream, and a whole-file compatibility endpoint.",
    },
    { kind: "heading", id: "getting-a-key", text: "Getting a key" },
    {
      kind: "paragraph",
      text: "Authentication today is one shared credential per fleet. The operator provisions it — in a deployment it is delivered to the worker as a credential file — and it can be rotated without causing authorization failures. Self-service issuance, per-project scoping and revocation do not exist yet: until they do, a key is provisioned by whoever runs the fleet, not created by you.",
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
        "Quickstart — the shortest path to a first transcript.",
        "Authentication — how the credential is configured, checked and rotated, and how failures surface.",
        "Streaming — the production create-and-stream path and the stream protocol.",
        "Resume — reattaching a dropped client to the same worker instance.",
        "Batch — whole-file compatibility for a WAV body in one request.",
        "Ordering, bounds and errors — delivery semantics, retryability and limits.",
      ],
    },
  ],
};
