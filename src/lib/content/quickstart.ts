import type { DocPage } from "./blocks";

export const QUICKSTART: DocPage = {
  title: "Quickstart",
  lede: "The shortest path to a first transcript: one WebSocket connection in multi-talker mode.",
  description:
    "The shortest path to a first transcript: open a WebSocket to /v1/stream, create a multi-talker session, send 16 kHz PCM audio, read partial and final events.",
  blocks: [
    {
      kind: "paragraph",
      text: "API access is not open yet. It is opening gradually; join the waitlist.",
    },
    { kind: "heading", id: "steps", text: "Steps" },
    {
      kind: "list",
      ordered: true,
      items: [
        "Open a WebSocket connection to `/v1/stream` with the subprotocol `dicon.v1`. When a credential is configured, send it in the `Authorization` header.",
        "Send a `session.create` message.",
        "Wait for `session.accepted`, which carries stable session and request IDs and the initial lifecycle state.",
        'Send `{"type":"stream.start"}`.',
        "Send audio as binary messages: little-endian signed 16-bit mono PCM at 16 kHz. Any chunk boundary that falls on complete samples is accepted.",
        "Receive `transcript.partial` events as speech is transcribed, then `transcript.final` with each speaker's complete text.",
        'Send `{"type":"stream.end"}`. The session flushes, ends with exactly one terminal event, and the server closes with `1000` on normal completion. The streaming page lists the other close codes.',
      ],
    },
    {
      kind: "code",
      code: '{"type":"session.create","protocol_version":"1.0","mode":"mt_asr","expected_num_speakers":"auto"}',
    },
    {
      kind: "paragraph",
      text: '`mode` is `mt_asr` for multi-talker sessions and `ts_asr` to follow one enrolled speaker; `expected_num_speakers` is `"auto"` or an integer 1 to 4.',
    },
    {
      kind: "heading",
      id: "reading-partials",
      text: "Reading partial transcripts",
    },
    {
      kind: "paragraph",
      text: "Partials are append-only deltas, not the transcript so far. Keep the committed words you hold; when a partial arrives, check `stable_prefix_words` against your count, append `appended`, and replace your in-flight word with `open_word` (an empty string means there is none).",
    },
    {
      kind: "code",
      code: '{"type":"transcript.partial","speaker":"speaker_0","revision":7,\n "stable_prefix_words":42,"appended":["quick","brown"],"open_word":"fo",\n "audio_end_s":12.4}',
    },
    {
      kind: "paragraph",
      text: "Final text never revises. If your committed count does not equal `stable_prefix_words`, you missed a partial under backpressure: render a gap and wait for `transcript.final`, which is never dropped.",
    },
    {
      kind: "paragraph",
      text: "Target-speaker mode adds one step before `stream.start`: an `enrollment.submit` message carrying the voice to follow. The streaming page covers the full protocol.",
    },
  ],
};
