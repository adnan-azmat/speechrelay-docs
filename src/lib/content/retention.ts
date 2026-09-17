import type { DocPage } from "./blocks";

export const RETENTION: DocPage = {
  title: "Data retention",
  lede: "How long audio, transcripts and related records are kept, and what is not stored.",
  description:
    "How long SpeechRelay keeps playground and API audio and transcripts, what usage records hold, and what is never stored. Session storage is not yet available.",
  blocks: [
    {
      kind: "paragraph",
      text: "Session storage and the retention controls described here are not yet available, and today no audio or transcript is stored at all.",
    },
    {
      kind: "heading",
      id: "playground",
      text: "Playground",
    },
    {
      kind: "paragraph",
      text: "Playground: storage ON by default, retained 24 hours, then deleted automatically.",
    },
    {
      kind: "heading",
      id: "api",
      text: "API",
    },
    {
      kind: "paragraph",
      text: "API: storage OFF by default, opt-in per project. When enabled, audio and transcripts are retained 7 days, then deleted automatically.",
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
