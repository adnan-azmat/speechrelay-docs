import type { DocPage } from "./blocks";

export const STREAMING: DocPage = {
  title: "Streaming",
  lede: "The production create-and-stream path and the stream protocol.",
  description:
    "The SpeechRelay stream protocol: create a session on /v1/stream, enroll a target speaker, send audio, and read partial, final and lifecycle events.",
  blocks: [
    {
      kind: "heading",
      id: "create-a-session-on-the-stream",
      text: "Create a session on the stream",
    },
    {
      kind: "paragraph",
      text: "Connect to `/v1/stream` with subprotocol `dicon.v1`, then make the first message:",
    },
    {
      kind: "code",
      lang: "json",
      code: '{"type":"session.create","protocol_version":"1.0","mode":"mt_asr","expected_num_speakers":"auto"}',
    },
    {
      kind: "paragraph",
      text: "The server replies with `session.accepted`, including stable session and request IDs and the initial lifecycle state. Creation and all mutable streaming state share one connection, so a multi-worker load balancer needs no affinity between an HTTP request and a later WebSocket handshake. This is the production and example-client path; the legacy per-session route `/v1/sessions/{session_id}/stream` also exists.",
    },
    {
      kind: "heading",
      id: "two-request-compatibility-path",
      text: "Two-request compatibility path",
    },
    {
      kind: "paragraph",
      text: "`/v1/stream` is the production path. A legacy two-request form is also available: create the session over HTTP, then connect to the WebSocket it returns. `POST /v1/sessions` takes:",
    },
    {
      kind: "code",
      lang: "json",
      code: '{\n  "protocol_version": "1.0",\n  "mode": "mt_asr",\n  "audio_format": {"encoding": "pcm_s16le", "sample_rate": 16000, "channels": 1},\n  "expected_num_speakers": "auto",\n  "client_request_id": "optional-id"\n}',
    },
    {
      kind: "paragraph",
      text: '`mode` is `mt_asr` or `ts_asr`, and `expected_num_speakers` is `"auto"` or an integer 1 to 4. `client_request_id` is optional; its character bounds are on the limits page.',
    },
    {
      kind: "paragraph",
      text: "The response contains stable `session_id`, `request_id`, the initial lifecycle state and a `websocket_url`. Admission may return a retryable `503` overload response.",
    },
    {
      kind: "paragraph",
      text: "Because the later WebSocket must reach the same in-memory worker, this legacy form requires externally proven worker affinity. Do not use it through a horizontally balanced fleet; use `/v1/stream` instead.",
    },
    { kind: "heading", id: "session-ownership", text: "Session ownership" },
    {
      kind: "paragraph",
      text: "On the legacy per-session route, a session identifier is a correlation identifier, not a bearer token: the caller must be the same principal — the same credential or issued key — that created the session, on both the initial attach and the resume path.",
    },
    {
      kind: "paragraph",
      text: "A refused attach closes `4409` with the reason `unknown or already connected session`. That one response covers a session that does not exist, one that belongs to another principal, and one that is already attached, and the code and reason are identical in all three, so the endpoint cannot be used to enumerate live session ids.",
    },
    { kind: "heading", id: "message-fields", text: "Message fields" },
    {
      kind: "list",
      items: [
        '`protocol_version` — `"1.0"`.',
        "`mode` — `mt_asr` (multi-talker) or `ts_asr` (target speaker).",
        '`expected_num_speakers` — `"auto"` or an integer 1 to 4.',
      ],
    },
    {
      kind: "heading",
      id: "target-speaker-enrollment",
      text: "Target-speaker enrollment",
    },
    {
      kind: "paragraph",
      text: "For TS-ASR, first send the enrollment audio:",
    },
    {
      kind: "code",
      lang: "json",
      code: '{"type":"enrollment.submit","audio_b64":"... little-endian signed 16-bit mono PCM ..."}',
    },
    {
      kind: "paragraph",
      text: "The `audio_b64` payload is little-endian signed 16-bit mono PCM.",
    },
    { kind: "heading", id: "sending-audio", text: "Sending audio" },
    {
      kind: "paragraph",
      text: 'Send `{"type":"stream.start"}`, then send audio. The efficient form is binary messages of little-endian signed 16-bit mono PCM at 16 kHz; a JSON `audio.chunk` message with a base64 payload is available for compatibility. Arbitrary complete-sample chunk boundaries are accepted; empty or odd-byte payloads are rejected.',
    },
    {
      kind: "paragraph",
      text: 'Finish with `{"type":"stream.end"}`, or cancel with `{"type":"session.cancel"}`.',
    },
    { kind: "heading", id: "lifecycle", text: "Lifecycle" },
    {
      kind: "code",
      lang: "text",
      code: "MT: created -> ready -> streaming -> flushing -> completed\nTS: created -> enrolling -> ready -> streaming -> flushing -> completed\nany nonterminal -> cancelled | failed",
    },
    { kind: "heading", id: "server-events", text: "Server events" },
    {
      kind: "paragraph",
      text: "Every server event carries the session and request IDs and a monotonically increasing session `seq`. Speaker discovery or update precedes that row's transcript. The events are:",
    },
    {
      kind: "list",
      items: [
        "`session.state`",
        "`speaker.update` — `candidate`, `admitted`, `suppressed`, `target_locked`, `target_not_found`",
        "`transcript.partial`",
        "`transcript.final`",
        "`session.completed`",
        "`error`",
        "`drain.notice` — once per live session when an intentional drain starts",
        "`session.resumed` — after a successful same-instance resume replay",
      ],
    },
    {
      kind: "paragraph",
      text: "`drain.notice` means the worker is rolling, not that the network broke. Every live session receives one when an intentional drain begins; the worker then delivers a terminal event and closes with `1001` and reason `server draining`. A client that receives it should finish and reconnect on a new session.",
    },
    { kind: "heading", id: "close-codes", text: "Close codes" },
    {
      kind: "paragraph",
      text: "The service closes a stream with one of these codes:",
    },
    {
      kind: "list",
      items: [
        "`1000` — normal completion after `session.completed` is delivered.",
        "`1001`, reason `server draining` — a terminal event during an intentional drain.",
        "`4400`, or `1013` when the failure is retryable — a protocol or validation failure on an established stream.",
        "`1006` — not a code the server sends: it is what the peer sees when there is no close frame at all, after SIGKILL, host loss or a network partition.",
      ],
    },
    {
      kind: "paragraph",
      text: 'A client can therefore tell normal completion or "we are rolling" from "the network broke". A process that no longer exists cannot deliver a close frame, so instance replacement is not transparent to clients. The `4400`, `4404`, `4409` and `4410` codes on the resume path are listed on the resume page; there `4400` means resume is disabled, not only that a stream failed.',
    },
    {
      kind: "heading",
      id: "partial-transcripts",
      text: "Partial transcripts",
    },
    {
      kind: "paragraph",
      text: "Partials are append-only deltas, not the transcript so far, so their size does not grow with session length:",
    },
    {
      kind: "code",
      lang: "json",
      code: '{"type":"transcript.partial","speaker":"speaker_0","revision":7,\n "stable_prefix_words":42,"appended":["quick","brown"],"open_word":"fo",\n "audio_end_s":12.4}',
    },
    {
      kind: "paragraph",
      text: '`stable_prefix_words` is how many committed words you should already hold; append `appended` to them. RNNT greedy output is monotonic, so a committed word never revises. `open_word` is the single in-flight word and replaces whatever `open_word` you were last given (`""` means there is none). `revision` increases per speaker.',
    },
    {
      kind: "heading",
      id: "missed-partials-finals-disconnects",
      text: "Missed partials, finals, disconnects",
    },
    {
      kind: "paragraph",
      text: "If your committed word count does not equal `stable_prefix_words`, you missed a partial under backpressure: render a gap and wait for `transcript.final`, which always carries that speaker's complete text and is never dropped. The server merges rather than discards partials wherever it can, so a gap means the connection was already flagged as a slow consumer.",
    },
    {
      kind: "paragraph",
      text: "Final text never revises, and there is exactly one terminal event. By default a disconnected session cannot be resumed; create a new session.",
    },
  ],
};
