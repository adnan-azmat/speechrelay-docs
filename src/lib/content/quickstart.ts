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
      text: "A complete client example",
    },
    {
      kind: "paragraph",
      text: "The steps above in one browser client. It opens the stream, creates the session, sends audio and keeps each speaker's text as the append-only partials arrive.",
    },
    {
      kind: "code",
      lang: "javascript",
      code: '// url is the worker origin; the stream path is /v1/stream.\nconst socket = new WebSocket(url + "/v1/stream", "dicon.v1");\nconst words = new Map(); // speaker -> committed words\nconst open = new Map(); // speaker -> in-flight word\n\nsocket.addEventListener("open", () => {\n  socket.send(\n    JSON.stringify({\n      type: "session.create",\n      protocol_version: "1.0",\n      mode: "mt_asr",\n      expected_num_speakers: "auto",\n    })\n  );\n});\n\nsocket.addEventListener("message", (event) => {\n  const message = JSON.parse(event.data);\n  if (message.type === "session.accepted") {\n    socket.send(JSON.stringify({ type: "stream.start" }));\n  } else if (message.type === "transcript.partial") {\n    const committed = words.get(message.speaker) ?? [];\n    if (committed.length !== message.stable_prefix_words) {\n      committed.push("[gap]");\n    }\n    words.set(message.speaker, committed.concat(message.appended));\n    open.set(message.speaker, message.open_word);\n  } else if (message.type === "transcript.final") {\n    // The final carries this speaker\'s complete text and never revises, so it\n    // settles any gap left by a missed partial.\n    open.delete(message.speaker);\n  } else if (message.type === "session.completed") {\n    socket.close();\n  }\n});\n\n// Binary messages are little-endian signed 16-bit mono PCM at 16 kHz; any\n// chunk boundary on a complete sample is accepted. Call sendAudio for each\n// chunk your capture produces, then finish:\nfunction sendAudio(chunk) {\n  socket.send(chunk);\n}\nfunction finish() {\n  socket.send(JSON.stringify({ type: "stream.end" }));\n}',
    },
    {
      kind: "paragraph",
      text: "Browsers cannot set an `Authorization` header on a WebSocket. They may offer `bearer.<token>` in the subprotocol list alongside `dicon.v1` instead; the authentication page describes both forms.",
    },
    {
      kind: "paragraph",
      text: "Target-speaker mode adds one step before `stream.start`: an `enrollment.submit` message carrying the voice to follow. The streaming page covers the full protocol.",
    },
  ],
};
