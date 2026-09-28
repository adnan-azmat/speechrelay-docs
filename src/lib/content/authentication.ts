import type { DocPage } from "./blocks";

export const AUTHENTICATION: DocPage = {
  title: "Authentication",
  lede: "How to send your API key, what a key may do, and how to tell a rejected key from one without permission.",
  description:
    "How to send a SpeechRelay API key, what its scopes allow, 401 versus 403, expiry and revocation, and how a browser sends a key on a WebSocket.",
  blocks: [
    { kind: "heading", id: "the-credential", text: "Sending the key" },
    {
      kind: "paragraph",
      text: "Send the key as a bearer token in the `Authorization` header. A missing or wrong key is `401`. Browsers send it differently; see [Browser credentials](/authentication#browser-credentials).",
    },
    {
      kind: "code",
      lang: "http",
      code: "Authorization: Bearer <token>",
    },
    { kind: "heading", id: "issued-keys", text: "Key format" },
    {
      kind: "paragraph",
      text: "Keys have the form `srk_<16>_<32>`: a 16-character key id and a 32-character secret, both from the alphabet `abcdefghijklmnopqrstuvwxyz234567`.",
    },
    {
      kind: "code",
      lang: "text",
      code: "srk_aaaaaaaaaaaaaaaa_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    },
    {
      kind: "paragraph",
      text: "A key is shown exactly once, when it is issued, and is never recoverable, because the service keeps only a salted SHA-256 verifier. If you lose a key, issue a new one and revoke the old.",
    },
    { kind: "heading", id: "scopes", text: "Scopes" },
    {
      kind: "paragraph",
      text: "Scopes limit what a key may do. An empty scope set means unrestricted. The `asr` scope covers creating sessions, streaming and transcribing; `admin` covers the operator routes. These scopes narrow which sessions a key may create:",
    },
    {
      kind: "list",
      items: [
        "`mode_mt`, `mode_ts` — only the modes named.",
        "`speakers_1` up to the engine's limit, `speakers_8` on HEAT4 and `speakers_4` on `dicon` — `expected_num_speakers` at most the smallest number the key carries; `\"auto\"` counts as the whole limit, eight speakers on HEAT4 and four on `dicon`. A scope above the engine's limit is refused, never ignored.",
        "`store_content` — required to send `store_content: true`, even by a key with no other scopes.",
      ],
    },
    {
      kind: "paragraph",
      text: 'They apply to `POST /v1/sessions`, `WS /v1/stream` and `POST /v1/transcriptions`. A refusal is `403` over HTTP. On `WS /v1/stream` it is an `error` event with `code: "forbidden"` followed by close `4400`, because the mode and speaker count arrive in the first message, after the connection opens.',
    },
    { kind: "heading", id: "401-versus-403", text: "401 versus 403" },
    {
      kind: "code",
      lang: "text",
      code: "401  we do not accept this credential      missing, wrong or expired\n403  we accept it but it may not do this   valid, but outside its scopes",
    },
    {
      kind: "heading",
      id: "expiry-and-revocation",
      text: "Expiry and revocation",
    },
    {
      kind: "paragraph",
      text: "A key may carry an expiry, checked on every request; once it passes, the key is `401`. Revocation is not instant: a revoked key stops working once the service's verification cache and storage catch up, not at the moment you revoke it.",
    },
    {
      kind: "heading",
      id: "browser-credentials",
      text: "Browser credentials",
    },
    {
      kind: "paragraph",
      text: "A browser cannot set an `Authorization` header on a WebSocket, so `/v1/stream` also accepts the key in the `Sec-WebSocket-Protocol` header, as `bearer.<token>` next to `dicon.v1`:",
    },
    {
      kind: "code",
      lang: "javascript",
      code: 'const socket = new WebSocket(url, ["dicon.v1", `bearer.${token}`]);',
    },
    {
      kind: "paragraph",
      text: "If both forms are present, the `Authorization` header wins. The server selects `dicon.v1` and never echoes the credential back. This keeps the key out of URLs and access logs, but a proxy that logs full request headers will still capture it.",
    },
    {
      kind: "paragraph",
      text: "A rejected key on a WebSocket upgrade gets a real HTTP response, `401`, and the connection never opens.",
    },
  ],
};
