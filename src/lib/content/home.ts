import type { DocPage } from "./blocks";
import { PLAYGROUND_URL, WAITLIST_NOTICE } from "./shared";

// The one page that states access status and the playground's terms; the
// others link here rather than repeating them (#230).
export const HOME: DocPage = {
  title: "SpeechRelay",
  lede: "SpeechRelay is a streaming speech-to-text API: you send audio over a WebSocket connection and transcript events come back on it. Start here to see how to get access, what the terms on these pages mean, and where to go next.",
  description:
    "Try SpeechRelay’s free playground or integrate with the API: how access works, the terms these pages use, and where to start.",
  blocks: [
    { kind: "heading", id: "availability", text: "Try the playground" },
    {
      kind: "paragraph",
      text: `The [free playground](${PLAYGROUND_URL}) is the way to try SpeechRelay today. It runs \`mt_asr\` with up to 2 speakers per recording and has limited availability. You sign in with Google or GitHub; each account has a limited amount of free use, and signing in again does not add more.`,
    },
    {
      kind: "heading",
      id: "integrate-with-the-api",
      text: "Integrate with the API",
    },
    {
      kind: "paragraph",
      text: `${WAITLIST_NOTICE} These pages document the protocol for callers who already have an API key; start with the [Quickstart](/quickstart). \`ts_asr\` and speaker counts above 2 are documented here but are not available in the playground yet.`,
    },
    { kind: "heading", id: "terms", text: "Terms used on these pages" },
    {
      kind: "list",
      items: [
        "Session — one transcription, from the `session.create` message to its final event. Each session has its own WebSocket connection.",
        "`mt_asr` — multi-talker mode. It transcribes a conversation between up to four people and labels each speaker.",
        "`ts_asr` — target-speaker mode. It follows one person, whose voice you send first as a short enrollment clip.",
        "`dicon.v1` — the WebSocket subprotocol name. Every stream connection offers it.",
        "Partial and final — a `transcript.partial` adds words while someone is talking; a `transcript.final` carries that speaker's complete text. [Streaming](/streaming#partial-transcripts) explains how to read them.",
      ],
    },
    {
      kind: "heading",
      id: "in-this-documentation",
      text: "In this documentation",
    },
    {
      kind: "list",
      items: [
        "[Quickstart](/quickstart) — stream a WAV file and print its transcript.",
        "[Authentication](/authentication) — send your key, and tell a rejected key from one without permission.",
        "[Streaming](/streaming) — every message on the stream, and how a stream ends.",
        "[Resume](/resume) — reattach after a dropped connection, where the service enables it.",
        "[Batch](/batch) — send a whole WAV file in one request.",
        "[Ordering, bounds and errors](/errors) — the error format, every code, and what to retry.",
        "[Limits](/limits) — session bounds and quotas.",
        "[Service endpoints](/endpoints) — health and readiness probes.",
        "[Pricing and quotas](/pricing) — the planned API price and the playground.",
        "[Data retention](/retention) — what is kept, for how long, and what is not stored.",
      ],
    },
  ],
};
