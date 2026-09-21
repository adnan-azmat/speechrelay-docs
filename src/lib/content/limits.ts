import type { DocPage } from "./blocks";
import { WAITLIST_NOTICE } from "./shared";

export const LIMITS: DocPage = {
  title: "Limits",
  lede: "The bounds a session is admitted and held under, and what the service does when one is reached.",
  description:
    "The bounds a SpeechRelay session is admitted and held under: audio format, session bounds, request fields, audio-second quotas, and the errors a limit returns.",
  blocks: [
    { kind: "paragraph", text: WAITLIST_NOTICE },
    {
      kind: "heading",
      id: "audio-format",
      text: "Audio format",
    },
    {
      kind: "paragraph",
      text: 'Audio is 16 kHz, mono, signed 16-bit little-endian PCM. The `protocol_version` is `"1.0"`.',
    },
    {
      kind: "heading",
      id: "session-bounds",
      text: "Session bounds",
    },
    {
      kind: "list",
      items: [
        "`DICON_MAX_AUDIO_SECONDS` — 3600 — the most audio one session accepts.",
        "`DICON_MAX_CHUNK_SECONDS` — 2 — the most audio one message may carry.",
        "`DICON_MAX_QUEUED_AUDIO_SECONDS` — 8 — the most audio that may be outstanding before the server applies backpressure.",
        "`DICON_MAX_ENROLLMENT_SECONDS` — 12 — target-speaker enrollment audio. Send the full 12 seconds: a shorter enrollment falls short of a prefill threshold inside the diarizer and costs more to set up, not less, so it is not a way to save time.",
        "`DICON_IDLE_TIMEOUT_SECONDS` — 30 — how long a session may sit without audio before it is ended.",
      ],
    },
    {
      kind: "paragraph",
      text: "These are the shipped defaults. An operator configures them independently, so a deployment may differ. Separately, and not operator-configurable, the server holds at most 128 undelivered events per session; a client that stops reading is subject to the backpressure described on the errors page.",
    },
    {
      kind: "heading",
      id: "request-fields",
      text: "Request fields",
    },
    {
      kind: "list",
      items: [
        '`expected_num_speakers` is `"auto"` or an integer from 1 to 4. Four is the ceiling: the diarizer has exactly four speaker slots, and there is no larger one.',
        "`client_request_id` is optional, 1 to 128 characters, matching `^[A-Za-z0-9._:-]+$`.",
      ],
    },
    {
      kind: "heading",
      id: "quotas",
      text: "Quotas",
    },
    {
      kind: "paragraph",
      text: "A quota is expressed in audio seconds and is checked in two places: a session is refused at admission when the key's recorded consumption already meets the quota, and a running session's processed audio is measured against the quota as it streams. Crossing the quota does not cut a session off at once: the service emits one `quota.warning` carrying `quota_audio_seconds`, `consumed_audio_seconds` and `grace_audio_seconds`, and the session continues until a grace threshold (the quota multiplied by 1.25). It is then cancelled with reason `quota exhausted`. The grace multiplier is a chosen policy value, not a measurement.",
    },
    {
      kind: "paragraph",
      text: "Consumption is written back when a session ends. Billing counts audio the service processed, not audio submitted.",
    },
    {
      kind: "paragraph",
      text: "Attaching to an already-created session on `/v1/sessions/{session_id}/stream` is deliberately not quota-checked: the session was already admitted under a quota, and refusing an established stream would kill it mid-stream rather than degrade gracefully. A caller who goes over quota through other concurrent sessions can keep streaming on that session until its own idle or duration bound ends it.",
    },
    {
      kind: "paragraph",
      text: "A key with no quota set is unlimited, not zero. A key with no scopes set is unrestricted, not unauthorized.",
    },
    {
      kind: "paragraph",
      text: "Exceeding a quota is `quota_exhausted`, and it is not retryable — retrying will not succeed until more quota exists.",
    },
    {
      kind: "heading",
      id: "when-a-limit-is-reached",
      text: "When a limit is reached",
    },
    {
      kind: "list",
      items: [
        "`not_ready` — retryable; the worker has not finished loading.",
        "`overload` — retryable; an admission ceiling was reached. Back off and retry.",
        "`quota_exhausted` — not retryable.",
        "`validation` — not retryable; the request was malformed.",
        "`unauthorized` — not retryable; the credential was missing or rejected.",
        "`forbidden` — not retryable; the credential lacks the required scope.",
        "`not_found` — not retryable; no such session.",
      ],
    },
    {
      kind: "paragraph",
      text: "These are the codes a reached limit commonly returns, not the complete set. The errors page lists every published code, grouped by the surface that produces it, with what to retry; it also covers ordering and cancellation. The authentication page covers credentials.",
    },
  ],
};
