import type { DocPage } from "./blocks";

export const RETENTION: DocPage = {
  title: "Data retention",
  lede: "How long audio, transcripts and related records are kept, and what is not stored.",
  description:
    "How long SpeechRelay keeps playground and API audio and transcripts, what usage records hold, and what is never stored.",
  blocks: [
    {
      kind: "heading",
      id: "playground",
      text: "Playground",
    },
    {
      kind: "paragraph",
      text: "Playground: storage is on by default. Audio and transcripts are kept in your account for 30 days, then deleted automatically. In the dashboard you can choose 7, 30 or 90 days, turn storage off, or delete a session at any time. A shorter period also applies to sessions already stored.",
    },
    {
      kind: "heading",
      id: "api",
      text: "API",
    },
    {
      kind: "paragraph",
      text: "API: storage is off by default and is chosen per project. API access is not open yet.",
    },
    {
      kind: "heading",
      id: "usage-records",
      text: "Usage records",
    },
    {
      kind: "paragraph",
      text: "Usage records survive content deletion. They hold an account identifier, a project identifier and a number of audio-seconds — no audio and no transcript text — and are kept for billing.",
    },
    {
      kind: "heading",
      id: "what-is-not-stored",
      text: "What is not stored",
    },
    {
      kind: "paragraph",
      text: "Voice and biometric enrollment data are not stored.",
    },
    {
      kind: "paragraph",
      text: "Customer audio and transcripts are never used to train models.",
    },
  ],
};
