import { QUICKSTART_CLIENT_SOURCE } from "../examples/quickstart-client";
import type { DocPage } from "./blocks";
import { PLAYGROUND_URL, WAITLIST_NOTICE } from "./shared";

export const QUICKSTART: DocPage = {
  title: "Quickstart",
  lede: "The shortest path to a first transcript: one WebSocket connection in multi-talker mode.",
  description:
    "The shortest path to a first transcript: open a WebSocket to /v1/stream, create a multi-talker session, send 16 kHz PCM audio, read partial and final events.",
  blocks: [
    { kind: "paragraph", text: WAITLIST_NOTICE },
    {
      kind: "paragraph",
      text: `The [free playground](${PLAYGROUND_URL}) runs \`mt_asr\` with up to 2 speakers and has limited availability; it needs a Google or GitHub sign-in. It is the way to get a transcript before API access opens.`,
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
      lang: "json",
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
      lang: "json",
      code: '{"type":"transcript.partial","speaker":"speaker_0","revision":7,\n "stable_prefix_words":42,"appended":["quick","brown"],"open_word":"fo",\n "audio_end_s":12.4}',
    },
    {
      kind: "paragraph",
      text: "Final text never revises. If your committed count does not equal `stable_prefix_words`, you missed a partial under backpressure: render a gap and wait for `transcript.final`, which is never dropped.",
    },
    {
      kind: "heading",
      id: "complete-client-example",
      text: "Browser streaming helper",
    },
    {
      kind: "paragraph",
      text: "You supply the audio capture and PCM chunks; this helper handles the stream. Pass an authorized WebSocket URL including `/v1/stream`, a token when required, and your 16 kHz mono signed 16-bit PCM chunks. It does not capture or convert audio.",
    },
    {
      kind: "paragraph",
      text: "Copy the complete helper below once, then call `transcribePcm` with your endpoint, credential and audio chunks. It returns received transcripts even if the connection fails. Check `error` before treating the result as complete.",
    },
    {
      kind: "code",
      lang: "javascript",
      code: "const result = await transcribePcm(url, token, pcmChunks);\n// result.transcripts: a Map of speaker IDs to received transcript updates.\n// result.error: null on normal completion, otherwise a safe error message.",
    },
    {
      kind: "code",
      lang: "javascript",
      disclosure: "Complete stream helper — expand to copy",
      code: QUICKSTART_CLIENT_SOURCE,
    },
    {
      kind: "paragraph",
      text: "Await `ready` before `sendAudio(Int16Array)` or `finish()`. The helper waits for acceptance, sends `stream.start`, and then resolves `ready`. `finish()` sends `stream.end` once; `dispose()` detaches handlers and closes the socket. This example uses an acceptance deadline and does not retry automatically.",
    },
    {
      kind: "paragraph",
      text: "`onTranscript` receives `{speaker, text, final, incomplete}`: helper output fields, not new wire fields. A missed partial marks the speaker incomplete until final `text` replaces the display. `onError` receives a safe message; `onComplete` runs on normal completion. Keep received output on failure; this helper does not reconstruct chronological turns.",
    },
    {
      kind: "paragraph",
      text: "Browsers cannot set an `Authorization` header on a WebSocket. They may offer `bearer.<token>` in the subprotocol list alongside `dicon.v1` instead; the authentication page describes both forms. Optional credentials in the protocol do not mean anonymous public access is available. Never put a token in the URL.",
    },
    {
      kind: "paragraph",
      text: "Target-speaker mode adds one step before `stream.start`: an `enrollment.submit` message carrying the voice to follow. The streaming page covers the full protocol.",
    },
  ],
};
