import { QUICKSTART_CLIENT_SOURCE } from "../examples/quickstart-client";
import { QUICKSTART_WAV_SOURCE } from "../examples/quickstart-wav";
import type { DocPage } from "./blocks";

export const QUICKSTART: DocPage = {
  title: "Quickstart",
  lede: "For developers with an API key who want a first transcript. By the end you will have streamed a WAV file and printed each speaker's text.",
  description:
    "Stream a WAV file to /v1/stream with a short Node.js script, print each speaker's final text, then see what each step of the protocol does.",
  blocks: [
    {
      kind: "paragraph",
      text: "You need an API key and your stream URL, which ends in `/v1/stream`. API access is not open yet; the [Overview](/#integrate-with-the-api) says how to get it.",
    },
    {
      kind: "heading",
      id: "transcribe-a-wav-file",
      text: "Transcribe a WAV file",
    },
    {
      kind: "paragraph",
      text: "Save this as `transcribe.mjs` and run it with Node.js 22 or later (`node --version`). The WAV file must hold 16 kHz little-endian signed 16-bit mono PCM; the script stops if it does not, and ffmpeg can convert any recording:",
    },
    {
      kind: "code",
      lang: "text",
      code: "ffmpeg -i recording.m4a -ar 16000 -ac 1 -c:a pcm_s16le meeting.wav",
    },
    {
      kind: "code",
      lang: "javascript",
      code: QUICKSTART_WAV_SOURCE,
    },
    {
      kind: "code",
      lang: "text",
      code: "SPEECHRELAY_URL=<your stream URL> SPEECHRELAY_KEY=<your key> node transcribe.mjs meeting.wav",
    },
    { kind: "heading", id: "steps", text: "What the script does" },
    {
      kind: "list",
      ordered: true,
      items: [
        "Connects to your stream URL, offering the subprotocol `dicon.v1` and the key as `bearer.<key>`. [Authentication](/authentication) covers both ways to send a key.",
        "Sends `session.create` and waits for `session.accepted`, which carries the session and request IDs.",
        "Sends `stream.start`, then the audio as binary messages. It sends one second of audio each second because one message may carry at most 2 seconds and at most 8 seconds may wait on the server ([Limits](/limits)).",
        "Prints each `transcript.final`: the speaker label and that speaker's complete text.",
        "Sends `stream.end`. The server finishes, sends `session.completed` and closes with `1000`.",
      ],
    },
    {
      kind: "code",
      lang: "json",
      code: '{"type":"session.create","protocol_version":"1.0","mode":"mt_asr","expected_num_speakers":"auto"}',
    },
    {
      kind: "paragraph",
      text: '`mode` is `mt_asr` or `ts_asr`, and `expected_num_speakers` is `"auto"` or an integer from 1 to 4. `mt_asr` transcribes everyone in the conversation and labels each speaker; `ts_asr` follows one person whose voice you enroll first.',
    },
    { kind: "heading", id: "next-steps", text: "Next steps" },
    {
      kind: "list",
      items: [
        "Show text while people talk: read `transcript.partial` as [Streaming](/streaming#partial-transcripts) describes.",
        "Follow one speaker: in `ts_asr`, send `enrollment.submit` before `stream.start` ([Streaming](/streaming#target-speaker-enrollment)).",
        "Handle failures: a wrong key fails the connection with HTTP `401` before it opens, and other problems arrive as `error` events. [Errors](/errors) says which codes to retry.",
      ],
    },
    {
      kind: "heading",
      id: "complete-client-example",
      text: "Browser streaming helper",
    },
    {
      kind: "paragraph",
      text: "For a browser app that already captures 16 kHz mono PCM, this helper runs the stream, applies partials and reports errors. It does not capture or convert audio. Call it with your stream URL, key and chunks, and check `error` before treating the result as complete:",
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
      text: "For finer control, `createSpeechRelayStream` returns `ready`, `sendAudio(Int16Array)`, `finish()` and `dispose()`; await `ready` before sending. `onTranscript` receives `{speaker, text, final, incomplete}`, which are helper fields, not wire fields: `incomplete` marks a missed partial until the final text arrives. The helper does not retry.",
    },
    {
      kind: "paragraph",
      text: "The helper sends the key in the subprotocol list because a browser cannot set a header on a WebSocket. Never put a key in the URL.",
    },
  ],
};
